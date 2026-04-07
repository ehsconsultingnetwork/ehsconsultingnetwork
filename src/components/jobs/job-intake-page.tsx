"use client";

import { useState } from "react";
import { JobIntakeChat } from "@/components/jobs/job-intake-chat";
import { JobForm } from "@/components/jobs/job-form";
import type { JobIntakeFields } from "@/lib/jobs/types";

interface JobIntakePageProps {
  postSubmitRedirectBase?: string;
}

export function JobIntakePage({ postSubmitRedirectBase }: JobIntakePageProps = {}) {
  const [currentFields, setCurrentFields] = useState<Partial<JobIntakeFields>>({});
  // In demo mode (postSubmitRedirectBase set), always allow posting — AI still fills the form.
  const [isComplete, setIsComplete] = useState(!!postSubmitRedirectBase);

  function handleFieldsUpdate(fields: Partial<JobIntakeFields>) {
    setCurrentFields((prev) => ({ ...prev, ...fields }));
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start">
      {/* Chat panel — left on desktop, top on mobile */}
      <div className="w-full md:w-[45%] md:sticky md:top-6">
        <JobIntakeChat
          onFieldsUpdate={handleFieldsUpdate}
          onComplete={() => setIsComplete(true)}
          isComplete={isComplete}
        />
      </div>

      {/* Form panel — right on desktop, bottom on mobile */}
      <div className="w-full md:w-[55%]">
        <JobForm prefilledValues={currentFields} isReady={isComplete} postSubmitRedirectBase={postSubmitRedirectBase} />
      </div>
    </div>
  );
}
