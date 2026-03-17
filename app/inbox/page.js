"use client";
import { useMail } from "../../components/MailContext";
import MessageList from "../../components/mail/MessageList";

export default function InboxPage() {
  const { inbox } = useMail();
  return (
    <div>
      <h1 className="text-lg font-semibold text-gray-900 mb-4">Inbox</h1>
      <MessageList messages={inbox} emptyText="Your inbox is empty" />
    </div>
  );
}
