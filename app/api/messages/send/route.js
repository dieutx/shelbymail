import { NextResponse } from 'next/server'
import { insertMessage } from '@/lib/db'

export async function POST(request) {
  try {
    const body = await request.json()
    const { id, from_address, to_address, subject, blob_id, encrypted_body, parent_id } = body
    if (!id || !from_address || !to_address || !subject || !blob_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    insertMessage({ id, from_address, to_address, subject, blob_id, encrypted_body: encrypted_body || null, parent_id: parent_id || null, created_at: Date.now() })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to save message' }, { status: 500 })
  }
}
