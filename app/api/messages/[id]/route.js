import { NextResponse } from 'next/server'
import { getMessage, markRead, softDelete } from '@/lib/db'

export async function GET(request, { params }) {
  const { id } = await params
  try {
    const message = getMessage(id)
    if (!message) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    markRead(id)
    return NextResponse.json({ message })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to fetch message' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params
  const { searchParams } = new URL(request.url)
  const address = searchParams.get('address')
  if (!address) return NextResponse.json({ error: 'address required' }, { status: 400 })
  try {
    softDelete(id, address)
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}
