"use client";
import { use } from "react";
import { useMail } from "../../../components/MailContext";
import MessageView from "../../../components/mail/MessageView";

export default function MessagePage({ params }) {
  const { id } = use(params);
  const { readMail } = useMail();
  const message = readMail(id);
  return <div><MessageView message={message} /></div>;
}
