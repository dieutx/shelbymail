#!/usr/bin/env node
/**
 * Postfix pipe delivery script.
 * Receives email on stdin, parses it, saves to SQLite.
 * Called by Postfix via transport pipe for all @shelmail.xyz addresses.
 */

const { simpleParser } = require("mailparser");
const Database = require("better-sqlite3");
const path = require("path");
const crypto = require("crypto");

const DB_PATH = path.join("/var/www/shelbymail", "shelbymail.db");

function getDb() {
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.exec(`
    CREATE TABLE IF NOT EXISTS incoming (
      id TEXT PRIMARY KEY,
      from_email TEXT NOT NULL,
      to_email TEXT NOT NULL,
      to_username TEXT,
      subject TEXT NOT NULL DEFAULT '(no subject)',
      body_text TEXT,
      body_html TEXT,
      raw_headers TEXT,
      is_read INTEGER DEFAULT 0,
      is_deleted INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_incoming_to ON incoming(to_username);
    CREATE INDEX IF NOT EXISTS idx_incoming_to_email ON incoming(to_email);
  `);
  return db;
}

function lookupWallet(db, username) {
  const row = db.prepare("SELECT wallet_address FROM users WHERE username = ?").get(username);
  return row ? row.wallet_address : null;
}

async function main() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(chunk);
  }
  const rawEmail = Buffer.concat(chunks);

  const parsed = await simpleParser(rawEmail);

  const fromEmail = parsed.from?.value?.[0]?.address || parsed.from?.text || "unknown";
  const toAddresses = parsed.to?.value || [];
  const subject = parsed.subject || "(no subject)";
  const bodyText = parsed.text || "";
  const bodyHtml = parsed.html || "";

  const db = getDb();

  for (const recipient of toAddresses) {
    const toEmail = recipient.address.toLowerCase();
    const match = toEmail.match(/^(.+)@shelmail\.xyz$/);
    if (!match) continue;

    const toUsername = match[1];
    const id = crypto.randomUUID();

    db.prepare(`
      INSERT INTO incoming (id, from_email, to_email, to_username, subject, body_text, body_html, is_read, is_deleted, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0, ?)
    `).run(id, fromEmail, toEmail, toUsername, subject, bodyText, bodyHtml, Date.now());
  }

  db.close();
}

main().catch((err) => {
  console.error("Incoming mail error:", err);
  process.exit(0); // Return 0 so Postfix doesn't bounce
});
