"use client";
import { useMail } from "../../components/MailContext";
import MessageList from "../../components/mail/MessageList";

export default function SentPage() {
  const { sent } = useMail();
  return <MessageList messages={sent} emptyText="No sent messages" />;
}
