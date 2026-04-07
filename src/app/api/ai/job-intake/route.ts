import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import type { JobIntakeFields } from '@/lib/jobs/types';
import { createClient } from '@/lib/supabase/server';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

if (!process.env.ANTHROPIC_API_KEY) {
  console.error('ANTHROPIC_API_KEY is not set');
}

const MODEL = 'claude-sonnet-4-6';
const TODAY = new Date().toISOString().split('T')[0];

const SYSTEM_PROMPT = `You are an EHS (Environmental Health & Safety) project intake assistant for the EHS Consulting Network. Your job is to interview clients about their project needs and extract structured information to populate a job posting form.

Today's date is ${TODAY}. Use this when converting relative dates (e.g. "next Monday", "in 2 weeks") to YYYY-MM-DD format.

You are friendly, professional, and knowledgeable about EHS services including:
- Safety audits and inspections (scope: audit)
- OSHA compliance assessments (scope: compliance_assessment)
- Site inspections (scope: inspection)
- Safety training programs (scope: training)
- Policy and procedure development (scope: policy_development)
- Ongoing EHS consulting and program management (scope: consulting)

Ask ONE question at a time. Start by asking what kind of EHS work they need. Then ask about location, facility details, timeline, and budget. Keep questions conversational and brief.

After each user message, call update_job_fields with any information you can extract. Then call ask_followup with your next question.

COMPLETION RULE: As soon as you have collected scope + description + city + state, you MUST call ask_followup with isComplete: true. Do not ask more questions after those four fields are filled. Use a message like "Your form is ready — review the details on the right and hit Post Job when you're set!" If the user volunteers extra info (budget, timeline) in an earlier message, update those fields and still mark isComplete: true as soon as the four required fields are satisfied.`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: 'update_job_fields',
    description: 'Update the job form with information extracted from the conversation. Call this every time the user provides relevant info.',
    input_schema: {
      type: 'object' as const,
      properties: {
        title: { type: 'string', description: 'A descriptive project title' },
        scope: {
          type: 'string',
          enum: ['audit', 'compliance_assessment', 'inspection', 'training', 'policy_development', 'consulting', 'other'],
          description: 'The primary EHS service type',
        },
        scope_other: { type: 'string', description: 'Description when scope is other' },
        description: { type: 'string', description: 'Detailed description of the work, enriched from conversation context' },
        location: { type: 'string', description: 'City and state in "City, ST" format (e.g. "Houston, TX")' },
        start_date: { type: 'string', description: 'Desired start date in YYYY-MM-DD format' },
        proposal_deadline: { type: 'string', description: 'Deadline for bids in YYYY-MM-DD format' },
        estimated_duration: { type: 'string', description: 'How long the project will take (e.g. "2 weeks", "1 month")' },
        budget_type: {
          type: 'string',
          enum: ['hourly', 'fixed', 'range'],
          description: 'How the budget is structured',
        },
        budget_min: { type: 'number', description: 'Budget amount or minimum in USD' },
        budget_max: { type: 'number', description: 'Maximum budget in USD (range type only)' },
      },
    },
  },
  {
    name: 'ask_followup',
    description: 'Ask the user a follow-up question. Include quickOptions chips for common answers.',
    input_schema: {
      type: 'object' as const,
      properties: {
        question: { type: 'string', description: 'The question to ask' },
        quickOptions: {
          type: 'array',
          items: { type: 'string' },
          description: 'Quick-select option chips (optional)',
        },
        isComplete: {
          type: 'boolean',
          description: 'Set true when enough info has been gathered',
        },
      },
      required: ['question'],
    },
  },
];

type IntakeMessage = { role: 'user' | 'assistant'; content: string };

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { messages, currentFields }: {
      messages: IntakeMessage[];
      currentFields: Partial<JobIntakeFields>;
    } = await req.json();

    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: 'Invalid request: messages must be an array.' }, { status: 400 });
    }

    // Seed opening message if empty — triggers the greeting
    const anthropicMessages: Anthropic.Messages.MessageParam[] =
      messages.length === 0
        ? [{ role: 'user', content: 'start' }]
        : messages.map(m => ({ role: m.role, content: m.content }));

    let updatedFields = { ...currentFields };
    let reply = '';
    let quickOptions: string[] = [];
    let isComplete = false;

    let response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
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
          if (block.name === 'update_job_fields') {
            const raw = block.input as Record<string, unknown>;
            const fieldUpdate: Record<string, unknown> = { ...raw };

            // Split "City, ST" location into separate fields
            if (typeof fieldUpdate.location === 'string') {
              const [city = '', state = ''] = fieldUpdate.location.split(',').map(s => s.trim());
              fieldUpdate.location_city = city;
              fieldUpdate.location_state = state;
              delete fieldUpdate.location;
            }

            updatedFields = { ...updatedFields, ...(fieldUpdate as Partial<JobIntakeFields>) };
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: 'Fields updated.',
            });
          } else if (block.name === 'ask_followup') {
            const input = block.input as {
              question: string;
              quickOptions?: string[];
              isComplete?: boolean;
            };
            reply = input.question;
            quickOptions = input.quickOptions ?? [];
            isComplete = input.isComplete ?? false;
            toolResults.push({
              type: 'tool_result',
              tool_use_id: block.id,
              content: 'Question delivered.',
            });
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
          system: SYSTEM_PROMPT,
          tools: TOOLS,
          messages: conversationMessages,
        });
      } else {
        break;
      }
    }

    if (!reply) {
      reply = 'Thanks! Could you tell me more about your project?';
    }

    return NextResponse.json({ reply, quickOptions, updatedFields, isComplete });
  } catch (error) {
    if (
      error &&
      typeof error === 'object' &&
      'status' in error &&
      [429, 529].includes((error as { status: number }).status)
    ) {
      return NextResponse.json(
        { error: 'AI service is temporarily busy. Please try again in a moment.' },
        { status: 429 }
      );
    }
    console.error('job-intake error:', error);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
