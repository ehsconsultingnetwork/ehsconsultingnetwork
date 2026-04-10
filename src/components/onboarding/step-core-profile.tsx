'use client';

import { OnboardingChat } from './onboarding-chat';
import { saveOnboardingStep } from '@/lib/profile/actions';
import type { OnboardingFields } from '@/lib/profile/types';

export function StepCoreProfile() {
  async function handleComplete(fields: Partial<OnboardingFields>) {
    await saveOnboardingStep(1, fields);
    window.location.reload();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">
        Let's build your <span className="gradient-text">profile</span>
      </h2>
      <p className="text-sm text-text-muted font-body mb-6">
        Answer a few quick questions and we'll fill in your profile automatically.
      </p>
      <OnboardingChat step={1} onComplete={handleComplete} />
      <p className="mt-4 text-xs text-text-muted text-center font-body">
        Prefer to fill it in manually?{' '}
        <a href="/dashboard/profile/edit/basic" className="text-aqua hover:underline">
          Use the form instead
        </a>
      </p>
    </div>
  );
}
