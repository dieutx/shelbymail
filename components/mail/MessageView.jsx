"use client";
import { useRouter } from "next/navigation";
import { useMail } from "../MailContext";

export default function MessageView({ message }) {
  const router = useRouter();
  const { removeMail } = useMail();
  if (!message) return <div className="text-gray-400 p-8">Message not found</div>;
  const time = new Date(message.timestamp).toLocaleString();
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">{message.subject || "(no subject)"}</h2>
        <div className="mt-2 space-y-1 text-sm text-gray-500">
          <p><span className="text-gray-400">From:</span> <span className="font-mono">{message.from}</span></p>
          <p><span className="text-gray-400">To:</span> <span className="font-mono">{message.to}</span></p>
          <p><span className="text-gray-400">Date:</span> {time}</p>
          {message.encrypted && <p className="text-green-600 text-xs font-medium">End-to-end encrypted</p>}
        </div>
      </div>
      <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-800 whitespace-pre-wrap leading-relaxed min-h-[200px]">{message.body}</div>
      <div className="mt-6 flex gap-3">
        <button onClick={() => router.push(`/compose?reply=${message.id}`)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 transition-colors">Reply</button>
        <button onClick={() => { removeMail(message.id); router.push("/inbox"); }}
          className="text-red-600 px-4 py-2 rounded-lg text-sm hover:bg-red-50 transition-colors">Delete</button>
        <button onClick={() => router.back()}
          className="text-gray-600 px-4 py-2 rounded-lg text-sm hover:bg-gray-100 transition-colors">Back</button>
      </div>
    </div>
  );
}
