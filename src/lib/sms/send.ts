import 'server-only';

import twilio from 'twilio';

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  return twilio(sid, token);
}

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://ehsconsultingnetwork.com';

export async function sendSms(to: string, body: string): Promise<void> {
  const client = getClient();
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!client || !from) {
    console.warn('[sms] Twilio not configured — skipping message to', to);
    return;
  }
  await client.messages.create({ from, to, body });
}

export async function sendOnboardingWelcomeSms(phone: string, name: string): Promise<void> {
  await sendSms(
    phone,
    `Hi ${name}! Welcome to EHSCN. Finish your profile to start bidding on jobs: ${BASE_URL}/onboarding`
  );
}

export async function sendOnboardingNudgeSms(phone: string, name: string, step: number): Promise<void> {
  const messages: Record<number, string> = {
    1: `Hi ${name}, you're almost set up on EHSCN. Finish your profile to see jobs in your area: ${BASE_URL}/onboarding`,
    2: `Hi ${name}, one more step on EHSCN — add your credentials to start bidding: ${BASE_URL}/onboarding`,
    3: `Hi ${name}, upload your insurance cert to become a Verified Consultant on EHSCN: ${BASE_URL}/onboarding`,
  };
  const message = messages[step];
  if (!message) {
    console.warn('[sms] Unknown onboarding step', step, '— falling back to step 1');
  }
  await sendSms(phone, message ?? messages[1]);
}

export async function sendDocumentsApprovedSms(phone: string, name: string): Promise<void> {
  await sendSms(
    phone,
    `Hi ${name}, your documents have been approved! You can now bid on jobs at EHSCN: ${BASE_URL}/dashboard/discover`
  );
}
