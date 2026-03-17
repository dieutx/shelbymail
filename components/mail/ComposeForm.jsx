"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMail } from "../MailContext";

function isEmail(str) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str); }
function isAptosAddress(str) { return str.startsWith("0x") && str.length >= 10; }

export default function ComposeForm({ replyTo = null }) {
  const { sendMail, address } = useMail();
  const router = useRouter();
  const [to, setTo] = useState(replyTo?.from || "");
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
    <form onSubmit={handleSend} className="space-y-4 max-w-2xl">
      {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-3 py-2 rounded">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-600 text-sm px-3 py-2 rounded">{success}</div>}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
        <input type="text" value={to} onChange={(e) => setTo(e.target.value)}
          placeholder="0x... (Aptos) or email@example.com"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" required />
        {recipientType && (
          <p className={`text-xs mt-1 ${recipientType === "email" ? "text-orange-500" : "text-green-600"}`}>
            {recipientType === "email" ? "Will send via email (SMTP)" : "Will send on-chain (encrypted)"}
          </p>
        )}
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
        <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={10} placeholder="Write your message..."
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y" required />
      </div>
      <div className="flex gap-3">
        <button type="submit" disabled={sending}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors">
          {sending ? "Sending..." : "Send"}
        </button>
        <button type="button" onClick={() => router.back()}
          className="text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-100 transition-colors">Cancel</button>
      </div>
    </form>
  );
}
