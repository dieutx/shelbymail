"use client";
import { useMail } from "../../components/MailContext";
import MessageList from "../../components/mail/MessageList";

export default function InboxPage() {
  const { inbox } = useMail();
  return <MessageList messages={inbox} emptyText="Your inbox is empty" />;
}
