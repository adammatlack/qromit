import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateQRDataUrl } from '@/lib/qr'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await req.json()
  const { name, destinationUrl, fgColor, bgColor } = body

  // Verify ownership
  const { data: existing } = await supabase
    .from('qr_codes')
    .select('*')
    .eq('id', params.id)
    .eq('user_id', user.id)
    .single()

  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
  if (name) updates.name = name
  if (destinationUrl) updates.destination_url = destinationUrl
  if (fgColor) updates.fg_color = fgColor
  if (bgColor) updates.bg_color = bgColor

  const { data: code, error } = await supabase
    .from('qr_codes')
    .update(updates)
    .eq('id', params.id)
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  // Regenerate QR image with new colors
  const qrDataUrl = await generateQRDataUrl(existing.slug, {
    fgColor: fgColor || existing.fg_color,
    bgColor: bgColor || existing.bg_color,
  })

  return NextResponse.json({ code: { ...code, qr_data_url: qrDataUrl } })
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { error } = await supabase
    .from('qr_codes')
    .delete()
    .eq('id', params.id)
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
