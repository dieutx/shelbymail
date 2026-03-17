"use client";
import { useState } from "react";
import { useMail } from "./MailContext";

export default function UsernameSetup() {
  const { claimUsername } = useMail();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const name = input.trim().toLowerCase();
    if (name.length < 3) { setError("Username must be at least 3 characters"); return; }
    setSaving(true);
    try {
      await claimUsername(name);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#e8f0fe] mb-4">
            <svg className="w-6 h-6 text-[#1a73e8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-xl text-[#202124] font-normal mb-1">Choose your email address</h2>
          <p className="text-sm text-[#5f6368]">This will be your permanent ShelbyMail address. You can only set this once.</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="flex items-center gap-2 bg-[#fce8e6] text-[#c5221f] text-sm px-3 py-2 rounded-lg mb-4">
              <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              {error}
            </div>
          )}

          <div className="flex items-center border border-[#dadce0] rounded-lg focus-within:border-[#1a73e8] focus-within:ring-1 focus-within:ring-[#1a73e8] transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/[^a-zA-Z0-9._-]/g, ""))}
              placeholder="yourname"
              className="flex-1 px-4 py-3 text-sm text-[#202124] outline-none rounded-l-lg placeholder-[#b0b5b9]"
              autoFocus
              required
              maxLength={30}
            />
            <span className="text-sm text-[#5f6368] pr-4 flex-shrink-0 select-none">@shelmail.xyz</span>
          </div>

          <p className="text-xs text-[#5f6368] mt-2 mb-6">
            3-30 characters. Letters, numbers, dots, hyphens, underscores.
          </p>

          <button type="submit" disabled={saving || input.trim().length < 3}
            className="w-full bg-[#0b57d0] text-white py-2.5 rounded-full text-sm font-medium hover:bg-[#0842a0] hover:shadow-[0_1px_3px_0_rgba(60,64,67,0.3)] disabled:opacity-50 transition-all">
            {saving ? "Saving..." : "Claim this address"}
          </button>
        </form>
      </div>
    </div>
  );
}
