import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateSlug, generateQRDataUrl } from '@/lib/qr'
import { PLANS } from '@/lib/stripe'

export async function GET() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: codes } = await supabase
    .from('qr_codes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return NextResponse.json({ codes })
}

export async function POST(req: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Check plan limits
  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  const tier = (profile?.tier || 'free') as keyof typeof PLANS
  const plan = PLANS[tier]

  const { count } = await supabase
    .from('qr_codes')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  if (plan.limit !== Infinity && (count || 0) >= plan.limit) {
    return NextResponse.json({ error: 'Code limit reached for your plan' }, { status: 403 })
  }

  const body = await req.json()
  const { name, destinationUrl, fgColor = '#000000', bgColor = '#ffffff' } = body

  if (!name || !destinationUrl) {
    return NextResponse.json({ error: 'Name and URL are required' }, { status: 400 })
  }

  // Generate unique slug
  let slug = generateSlug()
  let attempts = 0
  while (attempts < 5) {
    const { data: existing } = await supabase.from('qr_codes').select('id').eq('slug', slug).single()
    if (!existing) break
    slug = generateSlug()
    attempts++
  }

  // Generate QR data URL
  const qrDataUrl = await generateQRDataUrl(slug, { fgColor, bgColor })

  const { data: code, error } = await supabase
    .from('qr_codes')
    .insert({
      user_id: user.id,
      name,
      slug,
      destination_url: destinationUrl,
      fg_color: fgColor,
      bg_color: bgColor,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ code: { ...code, qr_data_url: qrDataUrl } })
}
