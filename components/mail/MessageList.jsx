"use client";
import Link from "next/link";

function formatDate(ts) {
  const d = new Date(ts);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  if (isToday) return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  const isThisYear = d.getFullYear() === now.getFullYear();
  if (isThisYear) return d.toLocaleDateString([], { month: "short", day: "numeric" });
  return d.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function displayAddr(msg) {
  if (msg.to?.includes("@")) return msg.to;
  if (msg.from?.includes("@")) return msg.from;
  const addr = msg.from || msg.to || "";
  return addr.length > 12 ? `${addr.slice(0, 8)}..${addr.slice(-4)}` : addr;
}

export default function MessageList({ messages, emptyText = "No messages" }) {
  if (!messages || messages.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-80 text-[#5f6368]">
        <svg className="w-20 h-20 mb-4 text-[#dadce0]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
          <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" />
          <path d="M22 6l-10 7L2 6" />
        </svg>
        <p className="text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div>
      {messages.map((msg) => {
        const isUnread = !msg.read;
        return (
          <Link key={msg.id} href={`/message/${msg.id}`}
            className={`flex items-center gap-4 px-4 py-2 border-b border-[#f1f3f4] cursor-pointer transition-colors hover:shadow-[inset_1px_0_0_#dadce0,inset_-1px_0_0_#dadce0,0_-1px_0_0_#dadce0,0_1px_0_0_#dadce0] hover:z-10 relative ${
              isUnread ? "bg-[#f2f6fc]" : "bg-white hover:bg-[#f5f5f5]"
            }`}>
            {/* Checkbox area */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium text-white flex-shrink-0 ${
                isUnread ? "bg-[#1a73e8]" : "bg-[#bdc1c6]"
              }`}>
                {displayAddr(msg).slice(0, 1).toUpperCase()}
              </div>
            </div>

            {/* Sender */}
            <div className={`w-[200px] flex-shrink-0 truncate text-sm ${isUnread ? "font-semibold text-[#202124]" : "text-[#5f6368]"}`}>
              {displayAddr(msg)}
            </div>

            {/* Subject + preview */}
            <div className="flex-1 min-w-0 flex items-baseline gap-1">
              <span className={`truncate text-sm ${isUnread ? "font-semibold text-[#202124]" : "text-[#202124]"}`}>
                {msg.subject || "(no subject)"}
              </span>
              {msg.body && (
                <span className="text-sm text-[#5f6368] truncate flex-shrink">
                  {" "}&mdash; {msg.body.slice(0, 80)}
                </span>
              )}
            </div>

            {/* Tags */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              {msg.encrypted && (
                <svg className="w-4 h-4 text-[#188038]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              )}
              {msg.type === "email" && (
                <svg className="w-4 h-4 text-[#1a73e8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              )}
            </div>

            {/* Date */}
            <div className={`text-xs flex-shrink-0 w-[70px] text-right ${isUnread ? "font-semibold text-[#202124]" : "text-[#5f6368]"}`}>
              {formatDate(msg.timestamp)}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
