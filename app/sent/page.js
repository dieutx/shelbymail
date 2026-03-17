"use client";
import { useMail } from "../../components/MailContext";
import MessageList from "../../components/mail/MessageList";

export default function SentPage() {
  const { sent } = useMail();
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4">Sent</h1>
      <MessageList messages={sent} emptyText="No sent messages" />
    </div>
  );
}
