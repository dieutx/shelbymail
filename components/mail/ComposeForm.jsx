"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMail } from "../MailContext";

function isEmail(str) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str); }
function isAptosAddress(str) { return str.startsWith("0x") && str.length >= 10; }

export default function ComposeForm() {
  const { sendMail, saveSentEmail, address, readMail, emailAddress } = useMail();
  const router = useRouter();
  const searchParams = useSearchParams();
  const replyId = searchParams.get("reply");
  const replyTo = replyId ? readMail(replyId) : null;
  const [to, setTo] = useState(replyTo?.from || replyTo?.to || "");
  const [subject, setSubject] = useState(replyTo ? `Re: ${replyTo.subject}` : "");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const recipientType = isEmail(to) ? "email" : isAptosAddress(to) ? "aptos" : null;

  const handleSend = async (e) => {
    e.preventDefault();
    setError(""); setSuccess("");
    const trimmedTo = to.trim();
    if (!isEmail(trimmedTo) && !isAptosAddress(trimmedTo)) {
      setError("Enter a valid email or Aptos address (0x...)"); return;
    }
    if (isAptosAddress(trimmedTo) && trimmedTo.toLowerCase() === address?.toLowerCase()) {
      setError("Cannot send to yourself"); return;
    }
    setSending(true);
    try {
      if (isEmail(trimmedTo)) {
        const res = await fetch("/api/send-email", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ to: trimmedTo, subject, body, fromAddress: address }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to send email");
        saveSentEmail({ to: trimmedTo, subject, body, messageId: data.id });
        setSuccess(`Email sent to ${trimmedTo}`);
        setTo(""); setSubject(""); setBody("");
      } else {
        sendMail({ to: trimmedTo, subject, body });
        router.push("/sent");
      }
    } catch (err) { setError(err.message); }
    finally { setSending(false); }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#f1f3f4]">
        <h2 className="text-lg text-[#202124]">{replyTo ? "Reply" : "New Message"}</h2>
        <button onClick={() => router.back()}
          className="p-1.5 rounded-full hover:bg-[#e8eaed] transition-colors">
          <svg className="w-5 h-5 text-[#5f6368]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form onSubmit={handleSend} className="px-4 py-2">
        {/* From */}
        <div className="flex items-center border-b border-[#f1f3f4] py-2">
          <span className="text-sm text-[#5f6368] w-12">From</span>
          <span className="text-sm text-[#202124]">{emailAddress || address || "..."}</span>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-[#fce8e6] text-[#c5221f] text-sm px-4 py-2 rounded-lg mb-2">
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 bg-[#e6f4ea] text-[#188038] text-sm px-4 py-2 rounded-lg mb-2">
            <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
            {success}
          </div>
        )}

        {/* To */}
        <div className="flex items-center border-b border-[#f1f3f4] py-2">
          <span className="text-sm text-[#5f6368] w-12">To</span>
          <input type="text" value={to} onChange={(e) => setTo(e.target.value)}
            placeholder="0x... or email@example.com"
            className="flex-1 text-sm text-[#202124] outline-none placeholder-[#b0b5b9]" required />
          {recipientType && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              recipientType === "email"
                ? "bg-[#fef7e0] text-[#ea8600]"
                : "bg-[#e6f4ea] text-[#188038]"
            }`}>
              {recipientType === "email" ? "SMTP" : "On-chain"}
            </span>
          )}
        </div>

        {/* Subject */}
        <div className="flex items-center border-b border-[#f1f3f4] py-2">
          <span className="text-sm text-[#5f6368] w-12">Subject</span>
          <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            className="flex-1 text-sm text-[#202124] outline-none placeholder-[#b0b5b9]" />
        </div>

        {/* Body */}
        <div className="py-3">
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={14}
            placeholder="Write your message..."
            className="w-full text-sm text-[#202124] outline-none resize-none placeholder-[#b0b5b9] leading-6" required />
        </div>

        {/* Send bar */}
        <div className="flex items-center gap-3 py-3 border-t border-[#f1f3f4]">
          <button type="submit" disabled={sending}
            className="bg-[#0b57d0] text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-[#0842a0] hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3)] disabled:opacity-50 transition-all">
            {sending ? "Sending..." : "Send"}
          </button>
          <button type="button" onClick={() => router.back()}
            className="p-2 rounded-full hover:bg-[#e8eaed] transition-colors" title="Discard">
            <svg className="w-5 h-5 text-[#5f6368]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
