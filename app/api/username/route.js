import { NextResponse } from 'next/server'
import { getUsername, getUsernameByName, setUsername } from '@/lib/db'

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const address = searchParams.get('address')
  if (!address) return NextResponse.json({ error: 'address required' }, { status: 400 })
  try {
    const username = getUsername(address)
    return NextResponse.json({ username })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch username' }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const { address, username } = await request.json()
    if (!address || !username) {
      return NextResponse.json({ error: 'address and username required' }, { status: 400 })
    }

    const clean = username.toLowerCase().trim()

    if (!/^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(clean)) {
      return NextResponse.json({ error: 'Username must be 3-30 characters: letters, numbers, dots, hyphens, underscores. Must start and end with a letter or number.' }, { status: 400 })
    }

    const reserved = ['admin', 'mail', 'postmaster', 'root', 'support', 'info', 'noreply', 'no-reply', 'abuse', 'webmaster', 'hostmaster', 'www', 'ftp', 'smtp', 'imap', 'pop']
    if (reserved.includes(clean)) {
      return NextResponse.json({ error: 'This username is reserved' }, { status: 400 })
    }

    const existing = getUsername(address)
    if (existing) {
      return NextResponse.json({ error: 'Username already set. You can only set it once.' }, { status: 409 })
    }

    const taken = getUsernameByName(clean)
    if (taken) {
      return NextResponse.json({ error: 'Username is already taken' }, { status: 409 })
    }

    setUsername(address, clean)
    return NextResponse.json({ success: true, username: clean })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to set username' }, { status: 500 })
  }
}
