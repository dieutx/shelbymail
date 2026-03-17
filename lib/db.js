import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'shelbymail.db')
let db

function getDb() {
  if (!db) {
    db = new Database(DB_PATH)
    db.pragma('journal_mode = WAL')
    db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        from_address TEXT NOT NULL,
        to_address TEXT NOT NULL,
        subject TEXT NOT NULL,
        blob_id TEXT NOT NULL,
        encrypted_body TEXT,
        parent_id TEXT,
        is_read INTEGER DEFAULT 0,
        is_deleted_sender INTEGER DEFAULT 0,
        is_deleted_recipient INTEGER DEFAULT 0,
        created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_to ON messages(to_address);
      CREATE INDEX IF NOT EXISTS idx_from ON messages(from_address);
      CREATE TABLE IF NOT EXISTS users (
        wallet_address TEXT PRIMARY KEY,
        username TEXT NOT NULL UNIQUE,
        created_at INTEGER NOT NULL
      );
    `)
  }
  return db
}

export function insertMessage({ id, from_address, to_address, subject, blob_id, encrypted_body, parent_id, created_at }) {
  getDb().prepare(`INSERT INTO messages (id, from_address, to_address, subject, blob_id, encrypted_body, parent_id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(id, from_address, to_address, subject, blob_id, encrypted_body || null, parent_id || null, created_at)
}
export function getInbox(address) {
  return getDb().prepare(`SELECT * FROM messages WHERE to_address = ? AND is_deleted_recipient = 0 ORDER BY created_at DESC`).all(address)
}
export function getSent(address) {
  return getDb().prepare(`SELECT * FROM messages WHERE from_address = ? AND is_deleted_sender = 0 ORDER BY created_at DESC`).all(address)
}
export function getMessage(id) {
  return getDb().prepare(`SELECT * FROM messages WHERE id = ?`).get(id)
}
export function markRead(id) {
  getDb().prepare(`UPDATE messages SET is_read = 1 WHERE id = ?`).run(id)
}
export function softDelete(id, address) {
  const db = getDb()
  const msg = db.prepare(`SELECT * FROM messages WHERE id = ?`).get(id)
  if (!msg) return
  if (msg.from_address === address) db.prepare(`UPDATE messages SET is_deleted_sender = 1 WHERE id = ?`).run(id)
  else if (msg.to_address === address) db.prepare(`UPDATE messages SET is_deleted_recipient = 1 WHERE id = ?`).run(id)
}
export function getUnreadCount(address) {
  return getDb().prepare(`SELECT COUNT(*) as count FROM messages WHERE to_address = ? AND is_read = 0 AND is_deleted_recipient = 0`).get(address).count
}

export function getUsername(walletAddress) {
  const row = getDb().prepare(`SELECT username FROM users WHERE wallet_address = ?`).get(walletAddress)
  return row ? row.username : null
}
export function getUsernameByName(username) {
  const row = getDb().prepare(`SELECT wallet_address FROM users WHERE username = ?`).get(username.toLowerCase())
  return row ? row.wallet_address : null
}
export function setUsername(walletAddress, username) {
  getDb().prepare(`INSERT INTO users (wallet_address, username, created_at) VALUES (?, ?, ?)`).run(walletAddress, username.toLowerCase(), Date.now())
}
