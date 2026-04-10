const STEPS = [
  { label: 'Core Profile', description: 'Name, location, services' },
  { label: 'Credentials', description: 'Certifications, expertise' },
  { label: 'Documents', description: 'Insurance certificates' },
];

export function OnboardingProgress({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <div className="mb-10">
      <div className="flex items-center gap-0">
        {STEPS.map((step, i) => {
          const stepNum = i + 1;
          const isComplete = stepNum < currentStep;
          const isCurrent = stepNum === currentStep;
          return (
            <div key={step.label} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-display font-bold border-2 transition-colors
                    ${isComplete ? 'bg-aqua border-aqua text-bg-primary' : ''}
                    ${isCurrent ? 'bg-aqua/10 border-aqua text-aqua' : ''}
                    ${!isComplete && !isCurrent ? 'bg-bg-secondary border-border text-text-muted' : ''}
                  `}
                >
                  {isComplete ? '✓' : stepNum}
                </div>
                <span className={`mt-1.5 text-xs font-display font-medium ${isCurrent ? 'text-aqua' : 'text-text-muted'}`}>
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 mb-5 ${isComplete ? 'bg-aqua' : 'bg-border'}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
