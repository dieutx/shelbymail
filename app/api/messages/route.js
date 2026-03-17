import { NextResponse } from 'next/server'
import { getInbox, getSent, getUnreadCount } from '@/lib/db'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const address = searchParams.get('address')
  const folder = searchParams.get('folder') || 'inbox'
  if (!address) return NextResponse.json({ error: 'address required' }, { status: 400 })
  try {
    let messages = []
    if (folder === 'inbox') messages = getInbox(address)
    else if (folder === 'sent') messages = getSent(address)
    const unread = getUnreadCount(address)
    return NextResponse.json({ messages, unread })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}
