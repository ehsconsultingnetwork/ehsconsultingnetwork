import Image from 'next/image';
import Link from 'next/link';

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg-primary">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between">
        <Link href="/">
          <Image
            src="/images/ehs-logo-color.png"
            alt="EHS Consulting Network"
            width={180}
            height={40}
            className="h-10 w-auto"
          />
        </Link>
        <span className="text-sm text-text-muted font-body">Profile Setup</span>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-10">{children}</main>
    </div>
  );
}
