import { StepNumber } from "@/components/ui/badge";

const STEPS = [
  {
    step: 1,
    title: "Describe Your Need",
    description:
      "Tell us about your project, timeline, and required expertise. Our intake form takes less than 3 minutes to complete.",
  },
  {
    step: 2,
    title: "Get Matched",
    description:
      "Within 48 hours, we surface vetted EHS professionals whose credentials, experience, and availability match your requirements.",
  },
  {
    step: 3,
    title: "Execute with Confidence",
    description:
      "Review profiles, book a discovery call, and engage your consultant — backed by our quality guarantee and ongoing support.",
  },
];

export function HowSteps() {
  return (
    <section className="section-padding bg-bg-primary">
      <div className="max-w-[var(--width-max)] mx-auto px-8">
        {/* Header — centered */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span
              className="block w-8 h-[2px]"
              style={{ background: "var(--color-aqua)" }}
              aria-hidden="true"
            />
            <span className="font-display text-xs font-bold uppercase tracking-widest text-aqua">
              How It Works
            </span>
            <span
              className="block w-8 h-[2px]"
              style={{ background: "var(--color-aqua)" }}
              aria-hidden="true"
            />
          </div>
          <h2 className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] leading-tight tracking-tight text-text-primary mb-4">
            From Need to Expert in 48 Hours
          </h2>
          <p className="text-text-secondary max-w-xl mx-auto leading-relaxed">
            Our streamlined matching process eliminates the guesswork and delays of traditional
            EHS staffing.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {STEPS.map(({ step, title, description }) => (
            <div key={step} className="text-center flex flex-col items-center">
              <StepNumber step={step} className="mb-6" />
              <h3 className="font-display font-semibold text-lg text-text-primary mb-3">
                {title}
              </h3>
              <p className="text-[0.9rem] text-text-secondary leading-relaxed max-w-xs">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
