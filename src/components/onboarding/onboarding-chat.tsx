'use client';

import { useState, useRef, useEffect } from 'react';
import type { OnboardingFields } from '@/lib/profile/types';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  step: 1 | 2;
  initialFields?: Partial<OnboardingFields>;
  onComplete: (fields: Partial<OnboardingFields>) => Promise<void>;
}

export function OnboardingChat({ step, initialFields = {}, onComplete }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickOptions, setQuickOptions] = useState<string[]>([]);
  const [fields, setFields] = useState<Partial<OnboardingFields>>(initialFields);
  const bottomRef = useRef<HTMLDivElement>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    };
  }, []);

  // Kick off conversation on mount
  useEffect(() => { sendMessage(''); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function sendMessage(userText: string) {
    const newMessages: Message[] = userText
      ? [...messages, { role: 'user', content: userText }]
      : messages;

    if (userText) setMessages(newMessages);
    setInput('');
    setQuickOptions([]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/consultant-onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, currentFields: fields, step }),
      });

      const data: {
        reply: string;
        quickOptions: string[];
        updatedFields: Partial<OnboardingFields>;
        isComplete: boolean;
        error?: string;
      } = await res.json();

      if (!res.ok) {
        throw new Error(data?.error ?? 'Request failed');
      }

      setMessages((prev) => [...(userText ? prev : newMessages), { role: 'assistant', content: data.reply }]);
      setFields(data.updatedFields);
      setQuickOptions(data.quickOptions ?? []);

      if (data.isComplete) {
        completeTimerRef.current = setTimeout(() => onComplete(data.updatedFields), 800);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setMessages((prev) => [...prev, { role: 'assistant', content: message }]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
  }

  return (
    <div className="flex flex-col h-[520px] bg-bg-secondary border border-border rounded-2xl overflow-hidden">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm font-body leading-relaxed
                ${m.role === 'user'
                  ? 'bg-aqua text-bg-primary rounded-br-sm'
                  : 'bg-bg-primary border border-border text-text-primary rounded-bl-sm'
                }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-bg-primary border border-border px-4 py-3 rounded-2xl rounded-bl-sm">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 rounded-full bg-text-muted animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick options */}
      {quickOptions.length > 0 && !loading && (
        <div className="px-4 pb-2 flex flex-wrap gap-2">
          {quickOptions.map((opt) => (
            <button
              key={opt}
              onClick={() => sendMessage(opt)}
              disabled={loading}
              className="px-3 py-1.5 text-xs font-display font-medium rounded-full border border-aqua/40 text-aqua hover:bg-aqua/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-border p-4 flex gap-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your answer…"
          disabled={loading}
          className="flex-1 bg-bg-primary border border-border rounded-lg px-4 py-2.5 text-sm font-body text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua transition-colors disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-5 py-2.5 bg-aqua text-bg-primary text-sm font-display font-semibold rounded-lg hover:bg-aqua-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
}
