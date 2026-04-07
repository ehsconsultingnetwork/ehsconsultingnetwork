"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { JobIntakeFields } from "@/lib/jobs/types";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  quickOptions?: string[];
  hidden?: boolean;
}

interface JobIntakeChatProps {
  onFieldsUpdate: (fields: Partial<JobIntakeFields>) => void;
  onComplete: () => void;
  isComplete: boolean;
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-1 px-4 py-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-text-muted"
          style={{ animation: `typing-bounce 1s ease-in-out ${i * 0.15}s infinite` }}
        />
      ))}
    </div>
  );
}

export function JobIntakeChat({ onFieldsUpdate, onComplete, isComplete }: JobIntakeChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentFields, setCurrentFields] = useState<Partial<JobIntakeFields>>({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initialized = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);
  const fieldsRef = useRef<Partial<JobIntakeFields>>({});

  // Keep refs in sync with state
  useEffect(() => { messagesRef.current = messages; }, [messages]);
  useEffect(() => { fieldsRef.current = currentFields; }, [currentFields]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = useCallback(
    async (userText: string | null) => {
      const baseMessages = messagesRef.current;
      const updatedMessages: ChatMessage[] = userText
        ? [...baseMessages, { role: "user" as const, content: userText }]
        : baseMessages;

      if (userText) {
        setMessages(updatedMessages);
        setInput("");
      }

      setLoading(true);
      try {
        const res = await fetch("/api/ai/job-intake", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
            currentFields: fieldsRef.current,
          }),
        });

        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          const errMsg = (body as { error?: string }).error ?? "Something went wrong. Please try again.";
          setMessages((prev) => [...prev, { role: "assistant", content: errMsg }]);
          return;
        }

        const data: {
          reply: string;
          quickOptions: string[];
          updatedFields: Partial<JobIntakeFields>;
          isComplete: boolean;
        } = await res.json();

        setMessages((prev) => [
          ...(userText === null && prev.length === 0
            ? [{ role: "user" as const, content: "start", hidden: true }]
            : []),
          ...prev,
          { role: "assistant", content: data.reply, quickOptions: data.quickOptions },
        ]);

        if (data.updatedFields && Object.keys(data.updatedFields).length > 0) {
          setCurrentFields((prev) => ({ ...prev, ...data.updatedFields }));
          onFieldsUpdate(data.updatedFields);
        }

        if (data.isComplete) {
          onComplete();
        }
      } catch {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Connection issue — please try again." },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [onFieldsUpdate, onComplete]
  );

  // Trigger opening greeting exactly once on mount
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    sendMessage(null);
  }, [sendMessage]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    sendMessage(input.trim());
  }

  if (collapsed) {
    return (
      <div className="bg-bg-card border border-aqua/40 rounded-[var(--radius-lg)] p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-aqua" />
          <span className="font-display text-sm font-semibold text-aqua">
            AI assisted — form filled
          </span>
        </div>
        <button
          onClick={() => setCollapsed(false)}
          className="text-xs text-text-muted hover:text-aqua transition-colors"
        >
          Show chat
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-bg-card border border-border rounded-[var(--radius-lg)] overflow-hidden h-full min-h-[520px]">
      {/* Header */}
      <div className="px-5 py-4 border-b border-border flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-aqua/10 flex items-center justify-center">
          <span className="text-aqua text-sm">✦</span>
        </div>
        <div>
          <p className="font-display font-semibold text-sm">EHS Intake Assistant</p>
          <p className="text-xs text-text-muted">Filling your form as we chat</p>
        </div>
      </div>

      {/* Completion banner */}
      {isComplete && (
        <div className="mx-4 mt-3 px-4 py-2.5 bg-aqua/10 border border-aqua/30 rounded-[var(--radius-default)] flex items-center justify-between gap-3">
          <p className="text-xs font-display font-semibold text-aqua">
            Form is ready — review and post when you&rsquo;re set.
          </p>
          <button
            onClick={() => setCollapsed(true)}
            className="text-xs text-text-muted hover:text-aqua transition-colors md:hidden"
          >
            Collapse
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.filter(msg => !msg.hidden).map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col gap-2 ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-amber/10 text-text-primary rounded-br-sm"
                  : "bg-bg-secondary text-text-primary rounded-bl-sm"
              }`}
            >
              {msg.content}
            </div>
            {msg.role === "assistant" && msg.quickOptions && msg.quickOptions.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-1">
                {msg.quickOptions.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => !loading && sendMessage(opt)}
                    disabled={loading}
                    className="px-3 py-1.5 text-xs font-display font-medium border border-aqua/40 text-aqua rounded-full hover:bg-aqua/5 transition-colors disabled:opacity-50"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-start">
            <div className="bg-bg-secondary rounded-2xl rounded-bl-sm">
              <TypingIndicator />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        className="px-4 py-3 border-t border-border flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          placeholder={loading ? "Thinking..." : "Type your answer..."}
          className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-[var(--radius-default)] text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-aqua transition-colors disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-4 py-2.5 bg-aqua text-white text-sm font-display font-semibold rounded-[var(--radius-default)] hover:bg-aqua-dark transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </form>
    </div>
  );
}
