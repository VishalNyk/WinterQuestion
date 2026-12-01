"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "sending" | "sent" | "error" | "duplicate";

export default function AnswerForm({ question }: { question: string }) {
  const [name, setName] = useState("");
  const [answer, setAnswer] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [showConfirm, setShowConfirm] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const resizeTextarea = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  };

  useEffect(() => {
    resizeTextarea();
  }, [answer]);

  const isValid = name.trim().length > 0 && answer.trim().length > 0;
  const isSending = status === "sending";
  const isSent = status === "sent";
  const isDisabled = isSending || isSent || !isValid;

  function handleNameChange(value: string) {
    setName(value);
    if (status === "sent" || status === "duplicate" || status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  function handleAnswerChange(value: string) {
    setAnswer(value);
    if (status === "sent" || status === "duplicate" || status === "error") {
      setStatus("idle");
      setErrorMessage("");
    }
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isDisabled) return;
    setShowConfirm(true);
  }

  async function confirmAndSend() {
    if (isSending || !isValid) return;

    setShowConfirm(false);
    setStatus("sending");
    setErrorMessage("");

    try {
      const res = await fetch("/api/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, answer, website }),
      });

      if (res.status === 409) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMessage(
          data.error ||
            "This name and response have already been recorded."
        );
        setStatus("duplicate");
        return;
      }

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setErrorMessage(data.error || "Something went wrong.");
        setStatus("error");
        return;
      }

      setName(name.trim());
      setAnswer(answer.trim());
      setStatus("sent");
    } catch {
      setErrorMessage("Something went wrong.");
      setStatus("error");
    }
  }

  return (
    <>
      <form onSubmit={handleFormSubmit} className="w-full" noValidate>
        <h1
          className="font-[family-name:var(--font-serif)] font-normal leading-[1.2] text-[var(--text)]"
          style={{ fontSize: "clamp(2rem, 4.5vw, 3.25rem)" }}
        >
          {question}
        </h1>

        {/* Honeypot */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
        >
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="mt-[64px]">
          <label
            htmlFor="name"
            className="block text-xs tracking-wide text-[var(--muted)]"
          >
            Your name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            maxLength={80}
            value={name}
            disabled={isSending}
            onChange={(e) => handleNameChange(e.target.value)}
            className="mt-2 w-full border-b border-[var(--muted)] bg-transparent pb-2 text-[18px] text-[var(--text)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="mt-[40px]">
          <label
            htmlFor="answer"
            className="block text-xs tracking-wide text-[var(--muted)]"
          >
            Your answer
          </label>
          <textarea
            ref={textareaRef}
            id="answer"
            name="answer"
            rows={2}
            maxLength={1000}
            value={answer}
            disabled={isSending}
            onChange={(e) => handleAnswerChange(e.target.value)}
            className="mt-2 w-full resize-none overflow-hidden border-b border-[var(--muted)] bg-transparent pb-2 text-[18px] leading-relaxed text-[var(--text)] transition-colors duration-200 focus:border-[var(--accent)] focus:outline-none disabled:opacity-60"
          />
        </div>

        <div className="mt-[48px] flex flex-col items-end">
          <div className="relative w-full min-[480px]:w-auto">
            {status === "duplicate" && (
              <div
                role="alert"
                className="fade-in mb-3 w-full border border-[var(--accent)] bg-[var(--bg)] p-4 text-left shadow-lg min-[480px]:absolute min-[480px]:bottom-full min-[480px]:right-0 min-[480px]:mb-3 min-[480px]:w-72"
              >
                <p className="text-xs leading-relaxed text-[var(--text)]">
                  {errorMessage}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setErrorMessage("");
                  }}
                  className="mt-2 cursor-pointer text-[11px] uppercase tracking-[0.12em] text-[var(--accent)] hover:underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isDisabled}
              className="w-full cursor-pointer border border-[var(--accent)] bg-transparent px-7 py-3 text-xs uppercase tracking-[0.12em] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--bg)] disabled:pointer-events-none disabled:opacity-40 min-[480px]:w-auto"
            >
              {isSending ? "Sending..." : isSent ? "Sent" : "Send"}
            </button>
          </div>

          {status === "error" && (
            <p className="mt-3 text-xs text-[var(--muted)]">{errorMessage}</p>
          )}

          {isSent && (
            <p className="fade-in mt-4 text-sm text-[var(--muted)]">
              Thank you, {name}.
            </p>
          )}
        </div>
      </form>

      {showConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
          className="fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-6"
        >
          <div className="w-full max-w-sm border border-[var(--muted)]/40 bg-[var(--bg)] p-6">
            <h2
              id="confirm-title"
              className="font-[family-name:var(--font-serif)] text-2xl font-normal text-[var(--text)]"
            >
              Confirm submission
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
              Once submitted, your response cannot be edited or sent again. Do
              you wish to proceed?
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 min-[480px]:flex-row min-[480px]:justify-end">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                className="w-full cursor-pointer border border-[var(--muted)]/50 bg-transparent px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[var(--muted)] transition-colors duration-200 hover:border-[var(--text)] hover:text-[var(--text)] min-[480px]:w-auto"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAndSend}
                className="w-full cursor-pointer border border-[var(--accent)] bg-transparent px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--bg)] min-[480px]:w-auto"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
