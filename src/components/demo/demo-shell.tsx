// src/components/demo/demo-shell.tsx
import { DemoStepSidebar } from './demo-step-sidebar';
import type { DemoStepConfig } from './demo-steps';

interface DemoShellProps {
  children: React.ReactNode;
  stepConfig: DemoStepConfig;
  jobId?: string;
}

export function DemoShell({ children, stepConfig, jobId }: DemoShellProps) {
  return (
    <div className="flex min-h-screen">
      {/* Platform content — 65% */}
      <div className="flex-1 min-w-0 overflow-y-auto">
        {children}
      </div>

      {/* Narrative sidebar — fixed 380px */}
      <div className="w-95 shrink-0 border-l border-border bg-bg-card sticky top-0 h-screen overflow-y-auto">
        <DemoStepSidebar stepConfig={stepConfig} jobId={jobId} />
      </div>
    </div>
  );
}
