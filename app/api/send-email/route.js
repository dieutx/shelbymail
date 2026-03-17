import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { getUsername } from "@/lib/db";

const MAIL_DOMAIN = process.env.MAIL_DOMAIN || "shelmail.xyz";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 25),
  secure: false,
  tls: { rejectUnauthorized: false },
});

function walletToFallbackEmail(walletAddress) {
  const clean = walletAddress.startsWith("0x") ? walletAddress.slice(2) : walletAddress;
  return `${clean.toLowerCase()}@${MAIL_DOMAIN}`;
}

export async function POST(request) {
  try {
    const { to, subject, body, fromAddress } = await request.json();
    if (!to || !subject || !body || !fromAddress) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const username = getUsername(fromAddress);
    const senderEmail = username ? `${username}@${MAIL_DOMAIN}` : walletToFallbackEmail(fromAddress);
    const displayName = username || `${fromAddress.slice(0, 8)}...${fromAddress.slice(-4)}`;

    const info = await transporter.sendMail({
      from: `${displayName} <${senderEmail}>`,
      to,
      subject,
      text: body,
      html: `
        <div style="font-family: sans-serif; max-width: 600px;">
          <div style="background: #1a1a2e; color: white; padding: 16px 20px; border-radius: 8px 8px 0 0;">
            <strong>ShelbyMail</strong>
            <span style="float: right; font-size: 12px; opacity: 0.7;">Decentralized Mail on Aptos</span>
          </div>
          <div style="padding: 20px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
            <p style="font-size: 12px; color: #6b7280;">From: <code>${senderEmail}</code></p>
            <hr style="border: none; border-top: 1px solid #e5e7eb;" />
            <div style="white-space: pre-wrap; line-height: 1.6;">${body}</div>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin-top: 24px;" />
            <p style="font-size: 11px; color: #9ca3af;">Sent via <a href="https://shelmail.xyz" style="color: #6366f1;">ShelbyMail</a> on Aptos Network.</p>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true, id: info.messageId });
  } catch (err) {
    console.error("Email send error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
