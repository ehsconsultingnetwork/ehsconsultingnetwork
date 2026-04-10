'use client';

import { OnboardingChat } from './onboarding-chat';
import { saveOnboardingStep } from '@/lib/profile/actions';
import type { OnboardingFields } from '@/lib/profile/types';

export function StepCredentials() {
  async function handleComplete(fields: Partial<OnboardingFields>) {
    await saveOnboardingStep(2, fields);
    window.location.reload();
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">
        Now, your <span className="gradient-text">credentials</span>
      </h2>
      <p className="text-sm text-text-muted font-body mb-6">
        Tell us about your certifications and areas of expertise.
      </p>
      <OnboardingChat step={2} onComplete={handleComplete} />
      <p className="mt-4 text-xs text-text-muted text-center font-body">
        Add certifications manually in{' '}
        <a href="/dashboard/profile/edit/certifications" className="text-aqua hover:underline">
          your profile
        </a>
      </p>
    </div>
  );
}
