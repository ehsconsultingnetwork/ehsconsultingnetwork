// src/components/demo/demo-steps.ts

export type DemoCtaAction =
  | 'none'              // advance via platform action (form submit)
  | 'switch-to-consultant'
  | 'switch-to-client'
  | 'summary';

export type DemoStepConfig = {
  step: number;
  role: 'client' | 'consultant';
  title: string;
  narrative: string;
  callout?: { label: string; old: string; new: string };
  cta: { label: string; action: DemoCtaAction };
};

export const DEMO_STEPS: DemoStepConfig[] = [
  {
    step: 2,
    role: 'client',
    title: 'Post a Job with AI',
    narrative:
      "The old platform had a 3-step form that took ~8 minutes on average. Just describe your project in the chat — the AI fills the form as you talk.",
    callout: {
      label: 'Time to post',
      old: '~8 min (3-step form)',
      new: '~90 sec (1 conversation)',
    },
    cta: {
      label: 'Fill the form and click "Post Job" to continue →',
      action: 'none',
    },
  },
  {
    step: 3,
    role: 'client',
    title: 'Job Posted',
    narrative:
      "Your job is live and visible to qualified consultants immediately — no admin bottleneck. Let's see what they experience on their side.",
    cta: { label: 'Switch to Consultant View →', action: 'switch-to-consultant' },
  },
  {
    step: 4,
    role: 'consultant',
    title: "The Consultant's View",
    narrative:
      "This is what an EHS consultant sees when they log in. Your job is already in their feed. They review it and place a bid in minutes — no phone calls, no waiting.",
    callout: {
      label: 'Time to match',
      old: 'YellowBird: 24–48 hr',
      new: 'EHSCN: instant',
    },
    cta: {
      label: 'Fill in the bid form and submit to continue →',
      action: 'none',
    },
  },
  {
    step: 5,
    role: 'client',
    title: 'Hire the Consultant',
    narrative:
      "You have a bid. Review the proposal, amount, and timeline — then hire with one click. The consultant is notified instantly.",
    cta: { label: 'Click "Accept Bid" to see the summary →', action: 'none' },
  },
];

export function getDemoStep(step: number): DemoStepConfig | undefined {
  return DEMO_STEPS.find((s) => s.step === step);
}
