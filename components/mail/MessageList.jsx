"use client";
import Link from "next/link";

export default function MessageList({ messages, emptyText = "No messages" }) {
  if (!messages || messages.length === 0) {
    return <div className="flex items-center justify-center h-64 text-gray-400">{emptyText}</div>;
  }
  return (
    <div className="divide-y divide-gray-100">
      {messages.map((msg) => {
        const time = new Date(msg.timestamp).toLocaleString();
        const isUnread = !msg.read;
        return (
          <Link key={msg.id} href={`/message/${msg.id}`}
            className={`block px-4 py-3 hover:bg-gray-50 transition-colors ${isUnread ? "bg-blue-50" : ""}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 min-w-0">
                {isUnread && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                <span className={`text-sm truncate ${isUnread ? "font-semibold" : "text-gray-700"}`}>
                  {msg.from?.slice(0, 8)}...{msg.from?.slice(-4)}
                </span>
              </div>
              <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{time}</span>
            </div>
            <div className={`text-sm mt-1 truncate ${isUnread ? "font-medium" : "text-gray-600"}`}>
              {msg.subject || "(no subject)"}
            </div>
            {msg.encrypted && <span className="inline-block text-xs text-green-600 mt-1">encrypted</span>}
          </Link>
        );
      })}
    </div>
  );
}
