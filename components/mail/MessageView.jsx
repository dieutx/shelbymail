"use client";
import { useRouter } from "next/navigation";
import { useMail } from "../MailContext";

function displayAddr(addr) {
  if (!addr) return "Unknown";
  if (addr.includes("@")) return addr;
  return addr.length > 16 ? `${addr.slice(0, 10)}...${addr.slice(-6)}` : addr;
}

export default function MessageView({ message }) {
  const router = useRouter();
  const { removeMail } = useMail();

  if (!message) {
    return (
      <div className="flex items-center justify-center h-64 text-[#5f6368] text-sm">
        Message not found
      </div>
    );
  }

  const time = new Date(message.timestamp).toLocaleString([], {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
  });

  return (
    <div className="max-w-4xl mx-auto">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-[#f1f3f4]">
        <button onClick={() => router.back()}
          className="p-2 rounded-full hover:bg-[#e8eaed] transition-colors" title="Back">
          <svg className="w-5 h-5 text-[#5f6368]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <button onClick={() => { removeMail(message.id); router.push("/inbox"); }}
          className="p-2 rounded-full hover:bg-[#e8eaed] transition-colors" title="Delete">
          <svg className="w-5 h-5 text-[#5f6368]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Subject */}
      <div className="px-6 pt-5 pb-3">
        <div className="flex items-start gap-3">
          <h1 className="text-xl text-[#202124] font-normal flex-1">
            {message.subject || "(no subject)"}
          </h1>
          {message.encrypted && (
            <span className="flex items-center gap-1 text-xs text-[#188038] bg-[#e6f4ea] px-2 py-1 rounded-full font-medium flex-shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Encrypted
            </span>
          )}
          {message.type === "email" && (
            <span className="flex items-center gap-1 text-xs text-[#1a73e8] bg-[#e8f0fe] px-2 py-1 rounded-full font-medium flex-shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email
            </span>
          )}
        </div>
      </div>

      {/* Sender info */}
      <div className="px-6 pb-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-[#1a73e8] text-white flex items-center justify-center text-sm font-medium flex-shrink-0">
          {displayAddr(message.from).slice(0, 1).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold text-[#202124] truncate">{displayAddr(message.from)}</span>
            <span className="text-xs text-[#5f6368]">{time}</span>
          </div>
          <div className="text-xs text-[#5f6368] mt-0.5">
            to {displayAddr(message.to)}
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="px-6 pb-6 pl-[76px]">
        <div className="text-sm text-[#202124] whitespace-pre-wrap leading-6 min-h-[200px]">
          {message.body}
        </div>
      </div>

      {/* Reply bar */}
      <div className="px-6 pb-6 pl-[76px]">
        <button onClick={() => router.push(`/compose?reply=${message.id}`)}
          className="flex items-center gap-2 border border-[#dadce0] rounded-full px-6 py-2.5 text-sm text-[#5f6368] font-medium hover:bg-[#f6f8fc] hover:shadow-sm transition-all">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
          Reply
        </button>
      </div>
    </div>
  );
}
