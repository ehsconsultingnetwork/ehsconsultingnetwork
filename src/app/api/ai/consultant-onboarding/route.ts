// src/app/api/ai/consultant-onboarding/route.ts
import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { createClient } from '@/lib/supabase/server';
import { INDUSTRIES, EXPERTISE_FLAGS } from '@/lib/profile/types';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set');
}
const MODEL = 'claude-sonnet-4-6';

const INDUSTRY_LIST = INDUSTRIES.join(', ');
const EXPERTISE_LIST = EXPERTISE_FLAGS.map((f) => f.label).join(', ');

// Step 1 covers: name, phone, location, years of experience, services, industries, bio
const STEP_1_SYSTEM = `You are an onboarding coordinator for EHSCN, the EHS Consulting Network. Your job is to help new consultants build their professional profile quickly and conversationally.

Ask ONE question at a time. Be warm and encouraging. Use the consultant's name once you know it.

Available industries: ${INDUSTRY_LIST}
Available expertise areas: ${EXPERTISE_LIST}

After each user message, call update_profile_fields with any information you can extract. Then call ask_followup with your next question.

COMPLETION RULE: Once you have full_name + service_locations (at least one state/city) + industries_served (at least one) + years_of_experience, call ask_followup with isComplete: true. Say something like "Great — your core profile is all set! Let's move on to your credentials."`;

// Step 2 covers: certifications, expertise flags, bio refinement, willing_to_travel
const STEP_2_SYSTEM = `You are an onboarding coordinator for EHSCN. The consultant has completed their basic profile. Now help them document their credentials and expertise.

Ask ONE question at a time. Be specific and encouraging.

Available expertise areas: ${EXPERTISE_LIST}

After each user message, call update_profile_fields with extracted info. Then call ask_followup.

COMPLETION RULE: Once you have at least one certification name AND at least one expertise flag set to true, call ask_followup with isComplete: true. Say "Perfect — your credentials are on file. The last step is uploading your insurance certificate."`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'update_profile_fields',
    description: 'Update the profile with information extracted from the conversation.',
    input_schema: {
      type: 'object' as const,
      properties: {
        // Base profile fields (profiles table)
        full_name: { type: 'string' },
        phone: { type: 'string' },
        company: { type: 'string' },
        // Consultant profile fields (consultant_profiles table)
        bio: { type: 'string' },
        years_of_experience: { type: 'number' },
        education: { type: 'string' },
        willing_to_travel: { type: 'boolean' },
        travel_distance_miles: { type: 'number' },
        languages: { type: 'array', items: { type: 'string' } },
        industries_served: { type: 'array', items: { type: 'string' } },
        service_locations: { type: 'array', items: { type: 'string' } },
        // Expertise flags (boolean fields)
        exp_osha_1910: { type: 'boolean' },
        exp_osha_1926: { type: 'boolean' },
        exp_osha_1917: { type: 'boolean' },
        exp_iso_14001: { type: 'boolean' },
        exp_iso_45001: { type: 'boolean' },
        exp_psm: { type: 'boolean' },
        exp_industrial_hygiene: { type: 'boolean' },
        exp_ergonomics: { type: 'boolean' },
        exp_fire_protection: { type: 'boolean' },
        exp_hazmat: { type: 'boolean' },
        exp_environmental_permitting: { type: 'boolean' },
        exp_contractor_safety: { type: 'boolean' },
        exp_training: { type: 'boolean' },
        exp_incident_investigation: { type: 'boolean' },
        exp_compliance_assessment: { type: 'boolean' },
        exp_auditing: { type: 'boolean' },
        expertise_other: { type: 'array', items: { type: 'string' } },
        // Certifications — collected as a list of names for now
        certification_names: { type: 'array', items: { type: 'string' }, description: 'Names of certifications the consultant holds (e.g. CSP, CHST, OSHA 30)' },
      },
    },
  },
  {
    name: 'ask_followup',
    description: 'Ask the consultant a follow-up question.',
    input_schema: {
      type: 'object' as const,
      properties: {
        question: { type: 'string' },
        quickOptions: { type: 'array', items: { type: 'string' } },
        isComplete: { type: 'boolean' },
      },
      required: ['question'],
    },
  },
];

export type OnboardingFields = {
  // base profile
  full_name?: string;
  phone?: string;
  company?: string;
  // consultant profile
  bio?: string;
  years_of_experience?: number;
  education?: string;
  willing_to_travel?: boolean;
  travel_distance_miles?: number;
  languages?: string[];
  industries_served?: string[];
  service_locations?: string[];
  exp_osha_1910?: boolean;
  exp_osha_1926?: boolean;
  exp_osha_1917?: boolean;
  exp_iso_14001?: boolean;
  exp_iso_45001?: boolean;
  exp_psm?: boolean;
  exp_industrial_hygiene?: boolean;
  exp_ergonomics?: boolean;
  exp_fire_protection?: boolean;
  exp_hazmat?: boolean;
  exp_environmental_permitting?: boolean;
  exp_contractor_safety?: boolean;
  exp_training?: boolean;
  exp_incident_investigation?: boolean;
  exp_compliance_assessment?: boolean;
  exp_auditing?: boolean;
  expertise_other?: string[];
  certification_names?: string[];
};

type IntakeMessage = { role: 'user' | 'assistant'; content: string };

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  try {
    const { messages, currentFields, step }: {
      messages: IntakeMessage[];
      currentFields: Partial<OnboardingFields>;
      step: 1 | 2;
    } = await req.json();

    if (step !== 1 && step !== 2) {
      return NextResponse.json({ error: 'Invalid step.' }, { status: 400 });
    }

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid request: messages must be an array.' }, { status: 400 });
    }

    const systemPrompt = step === 2 ? STEP_2_SYSTEM : STEP_1_SYSTEM;

    const anthropicMessages: Anthropic.Messages.MessageParam[] =
      messages.length === 0
        ? [{ role: 'user', content: 'start' }]
        : messages.map((m) => ({ role: m.role, content: m.content }));

    let updatedFields = { ...currentFields };
    let reply = '';
    let quickOptions: string[] = [];
    let isComplete = false;

    let response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      tools: TOOLS,
      messages: anthropicMessages,
    });

    let conversationMessages = [...anthropicMessages];
    let rounds = 0;

    while (rounds < 3) {
      rounds++;
      const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];

      for (const block of response.content) {
        if (block.type === 'tool_use') {
          if (block.name === 'update_profile_fields') {
            updatedFields = { ...updatedFields, ...(block.input as Partial<OnboardingFields>) };
            toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: 'Fields updated.' });
          } else if (block.name === 'ask_followup') {
            const input = block.input as { question: string; quickOptions?: string[]; isComplete?: boolean };
            reply = input.question;
            quickOptions = input.quickOptions ?? [];
            isComplete = input.isComplete ?? false;
            toolResults.push({ type: 'tool_result', tool_use_id: block.id, content: 'Question delivered.' });
          }
        } else if (block.type === 'text' && !reply) {
          reply = block.text;
        }
      }

      if (reply) break;

      if (response.stop_reason === 'tool_use' && toolResults.length > 0) {
        conversationMessages = [
          ...conversationMessages,
          { role: 'assistant', content: response.content },
          { role: 'user', content: toolResults },
        ];
        response = await anthropic.messages.create({
          model: MODEL,
          max_tokens: 1024,
          system: systemPrompt,
          tools: TOOLS,
          messages: conversationMessages,
        });
      } else {
        break;
      }
    }

    if (!reply) reply = 'Tell me more about your EHS background.';

    return NextResponse.json({ reply, quickOptions, updatedFields, isComplete });
  } catch (error) {
    if (error && typeof error === 'object' && 'status' in error && [429, 529].includes((error as { status: number }).status)) {
      return NextResponse.json({ error: 'AI service is temporarily busy. Please try again.' }, { status: 429 });
    }
    console.error('consultant-onboarding error:', error);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
