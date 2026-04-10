'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { OnboardingChat } from './onboarding-chat';
import { saveOnboardingStep } from '@/lib/profile/actions';
import type { OnboardingFields } from '@/lib/profile/types';

export function StepCoreProfile() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  async function handleComplete(fields: Partial<OnboardingFields>) {
    setError(null);
    try {
      await saveOnboardingStep(1, fields);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save your profile. Please try again.');
    }
  }

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-text-primary mb-1">
        Let's build your <span className="gradient-text">profile</span>
      </h2>
      <p className="text-sm text-text-muted font-body mb-6">
        Answer a few quick questions and we'll fill in your profile automatically.
      </p>
      {error && (
        <p className="mb-4 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-lg px-4 py-3 font-body">
          {error}
        </p>
      )}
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
