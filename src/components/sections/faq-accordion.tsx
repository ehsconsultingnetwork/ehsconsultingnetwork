"use client";

import { useState } from "react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  label: string;
  items: FAQItem[];
}

const FAQ_CATEGORIES: FAQCategory[] = [
  {
    label: "🔍 General",
    items: [
      {
        question: "What is EHSCN?",
        answer:
          "EHSCN is a marketplace connecting organizations with vetted EHS professionals on demand. Think of us as the trusted bridge between companies that need environmental, health, and safety expertise and the independent consultants who provide it — without the overhead of traditional staffing agencies or large consulting firms.",
      },
      {
        question: "How does the matching process work?",
        answer:
          "Submit your request and our team reviews your scope, industry, location, and timeline. Within 24–48 hours we send you a curated shortlist of qualified consultants. You review profiles, select your preferred match, and we handle the onboarding and contracting so you can get started immediately.",
      },
      {
        question: "What industries do you serve?",
        answer:
          "We serve a broad range of industries including construction, manufacturing, logistics and transportation, energy and utilities, commercial real estate (CRE), automotive, insurance, and general EHS compliance across virtually every sector that has environmental, health, or safety obligations.",
      },
      {
        question: "Is EHSCN a staffing agency?",
        answer:
          "No. EHSCN is a consulting marketplace, not a staffing agency. We connect you with independent EHS professionals for project-based engagements. Consultants operate independently, and engagements are scoped by project rather than as long-term placements — giving you maximum flexibility without employment obligations.",
      },
    ],
  },
  {
    label: "🏢 For Companies",
    items: [
      {
        question: "How quickly can I get matched?",
        answer:
          "Most clients receive a curated shortlist within 24–48 business hours of submitting their request. For urgent situations — imminent audits, incident response, regulatory deadlines — we offer same-day matching for qualifying engagements. Just flag your urgency when you submit.",
      },
      {
        question: "What if I'm not satisfied with my match?",
        answer:
          "Your satisfaction is our priority. If a match isn't the right fit for any reason, contact your account manager and we'll identify and present alternatives quickly — typically within one business day. We stand behind every placement and won't leave you without qualified support.",
      },
      {
        question: "How are consultants vetted?",
        answer:
          "Every consultant goes through our 17-point vetting process covering credentials, certifications, work history, client references, liability insurance, and domain expertise. Fewer than 30% of applicants are accepted into the network. You only see professionals who have already passed our rigorous quality bar.",
      },
      {
        question: "Do I sign a contract with EHSCN or the consultant?",
        answer:
          "You work directly through EHSCN. We handle the master service agreement, project scoping, invoicing, and payment — so you have one point of accountability and consistent contract terms across every engagement. The consultant delivers the work; EHSCN backs the engagement.",
      },
    ],
  },
  {
    label: "👤 For Consultants",
    items: [
      {
        question: "How do I join the EHSCN network?",
        answer:
          "Submit your application through the Become a Consultant page. Our team reviews your credentials, experience, and references and typically responds within 5–7 business days. If accepted, you'll complete a brief onboarding to set your profile, availability, and rate preferences before going live in the marketplace.",
      },
      {
        question: "What certifications are required?",
        answer:
          "We look for recognized EHS credentials such as CSP (Certified Safety Professional), CIH (Certified Industrial Hygienist), CHST (Construction Health & Safety Technician), or ARM (Associate in Risk Management), combined with a minimum of 7 years of relevant field experience. Equivalent combinations of credentials and experience are considered on a case-by-case basis.",
      },
      {
        question: "How does payment work?",
        answer:
          "Consultants are paid within 15 business days of an approved timesheet or project milestone via direct deposit (ACH). No chasing invoices, no accounts-receivable headaches — EHSCN handles client billing and passes payment to you on a reliable, predictable schedule.",
      },
      {
        question: "Can I set my own availability and rates?",
        answer:
          "Yes — you have full control. Set the geographic markets you serve, the days and hours you're available, and your hourly or project rates. Update your availability at any time through your consultant dashboard. We match clients to consultants based on fit, not just whoever's cheapest.",
      },
    ],
  },
  {
    label: "💰 Pricing",
    items: [
      {
        question: "How much does it cost?",
        answer:
          "There are no subscription fees or retainers to access the marketplace. Consultant rates typically range from $95 to $250+ per hour depending on specialty, geography, and engagement complexity. You receive a transparent rate quote before committing to any engagement — no surprises.",
      },
      {
        question: "How do rates compare to traditional consulting firms?",
        answer:
          "Clients typically save 25–35% compared to large EHS consulting firms for equivalent expertise and scope. By removing the overhead layers of traditional firms — account managers, bench time, office costs — EHSCN passes those savings directly to you while ensuring consultants earn competitive market rates.",
      },
      {
        question: "Are there any hidden fees?",
        answer:
          "None. EHSCN operates with total transparency. The rate quoted is the rate billed. There are no placement fees, no platform access charges, no markup surprises after the fact. Our business model is straightforward: we earn a margin on the engagement rate, which is already factored into the quote you receive.",
      },
      {
        question: "What payment methods are accepted?",
        answer:
          "We accept ACH bank transfer, major credit cards, wire transfer, and Net-30 invoicing for qualified clients. For larger organizations with procurement requirements, we can accommodate purchase-order–based billing and custom invoicing formats upon request.",
      },
    ],
  },
  {
    label: "📋 Services",
    items: [
      {
        question: "What types of EHS services are available?",
        answer:
          "We cover the full spectrum of EHS services: safety audits and gap assessments, OSHA compliance consulting, employee and supervisor training, written safety program and policy development, environmental permitting and reporting, incident investigation and root cause analysis, industrial hygiene monitoring, and ongoing fractional EHS support.",
      },
      {
        question: "Can consultants work on-site at our facility?",
        answer:
          "Yes — on-site delivery is the primary mode for most engagements. Our consultants travel to your location to conduct audits, deliver training, perform inspections, and provide hands-on support. Remote and hybrid engagements are also available for program development, document review, and virtual training.",
      },
      {
        question: "Is ongoing support available, not just one-time projects?",
        answer:
          "Absolutely. Beyond one-time projects, EHSCN supports retainer arrangements, monthly program oversight, quarterly compliance reviews, and fractional EHS Director services where a senior consultant acts as your part-time EHS leader. Many clients start with a single project and transition into ongoing support as the relationship develops.",
      },
    ],
  },
];

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{
        transition: "transform 0.25s ease",
        transform: open ? "rotate(180deg)" : "rotate(0deg)",
        flexShrink: 0,
      }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

export function FAQAccordion() {
  // Track open item by a composite key: "categoryIndex-itemIndex"
  // First question ("What is EHSCN?") starts open → key "0-0"
  const [openKey, setOpenKey] = useState<string>("0-0");

  function toggle(key: string) {
    setOpenKey((prev) => (prev === key ? "" : key));
  }

  return (
    <div className="flex flex-col gap-10">
      {FAQ_CATEGORIES.map((category, catIdx) => (
        <div key={catIdx}>
          {/* Category heading */}
          <h2 className="font-display font-bold text-lg text-text-primary mb-4">
            {category.label}
          </h2>

          {/* Accordion card */}
          <div className="bg-bg-card border border-[rgba(0,0,0,0.08)] rounded-[var(--radius-lg)] overflow-hidden">
            {category.items.map((item, itemIdx) => {
              const key = `${catIdx}-${itemIdx}`;
              const isOpen = openKey === key;
              const isLast = itemIdx === category.items.length - 1;

              return (
                <div
                  key={itemIdx}
                  className={!isLast ? "border-b border-[rgba(0,0,0,0.08)]" : undefined}
                >
                  <button
                    type="button"
                    onClick={() => toggle(key)}
                    aria-expanded={isOpen}
                    className="w-full flex items-center justify-between gap-4 px-6 py-5 text-left transition-colors duration-150 hover:bg-bg-secondary"
                  >
                    <span className="font-display font-semibold text-base text-text-primary">
                      {item.question}
                    </span>
                    <ChevronIcon open={isOpen} />
                  </button>

                  {/* Answer panel */}
                  <div
                    style={{
                      display: isOpen ? "block" : "none",
                    }}
                  >
                    <p className="px-6 pb-6 text-text-secondary leading-relaxed text-base">
                      {item.answer}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
