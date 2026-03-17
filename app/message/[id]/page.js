"use client";
import { use, useState, useEffect } from "react";
import { useMail } from "../../../components/MailContext";
import MessageView from "../../../components/mail/MessageView";

export default function MessagePage({ params }) {
  const { id } = use(params);
  const { readMail } = useMail();
  const [message, setMessage] = useState(() => readMail(id));

  // If not found locally, try fetching from incoming API (full body)
  useEffect(() => {
    if (message) return;
    fetch(`/api/incoming?id=${encodeURIComponent(id)}`)
      .then(r => r.json())
      .then(data => {
        if (data.message) {
          setMessage({
            id: data.message.id,
            from: data.message.from_email,
            to: data.message.to_email,
            subject: data.message.subject,
            body: data.message.body_text || data.message.body_html || "",
            bodyHtml: data.message.body_html,
            timestamp: data.message.created_at,
            read: true,
            type: "incoming",
          });
        }
      })
      .catch(() => {});
  }, [id, message]);

  return <div><MessageView message={message} /></div>;
}
