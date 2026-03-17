import { NextResponse } from 'next/server'
import Database from 'better-sqlite3'
import path from 'path'

const DB_PATH = path.join(process.cwd(), 'shelbymail.db')

function getDb() {
  const db = new Database(DB_PATH)
  db.pragma('journal_mode = WAL')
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
  `)
  return db
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const username = searchParams.get('username')
  const id = searchParams.get('id')

  if (!username && !id) {
    return NextResponse.json({ error: 'username or id required' }, { status: 400 })
  }

  try {
    const db = getDb()

    if (id) {
      const msg = db.prepare('SELECT * FROM incoming WHERE id = ?').get(id)
      if (!msg) return NextResponse.json({ error: 'Not found' }, { status: 404 })
      db.prepare('UPDATE incoming SET is_read = 1 WHERE id = ?').run(id)
      db.close()
      return NextResponse.json({ message: msg })
    }

    const messages = db.prepare(
      'SELECT id, from_email, to_email, to_username, subject, body_text, is_read, created_at FROM incoming WHERE to_username = ? AND is_deleted = 0 ORDER BY created_at DESC'
    ).all(username.toLowerCase())
    const unread = db.prepare(
      'SELECT COUNT(*) as count FROM incoming WHERE to_username = ? AND is_read = 0 AND is_deleted = 0'
    ).get(username.toLowerCase()).count
    db.close()

    return NextResponse.json({ messages, unread })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

export async function DELETE(request) {
  const { searchParams } = new URL(request.url)
  const id = searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 })
  try {
    const db = getDb()
    db.prepare('UPDATE incoming SET is_deleted = 1 WHERE id = ?').run(id)
    db.close()
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 })
  }
}
