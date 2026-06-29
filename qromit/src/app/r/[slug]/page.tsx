import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'

export default async function RedirectPage({ params }: { params: { slug: string } }) {
  const supabase = createServiceClient()
  const { slug } = params

  // Look up the QR code
  const { data: code } = await supabase
    .from('qr_codes')
    .select('id, destination_url, is_active')
    .eq('slug', slug)
    .single()

  if (!code || !code.is_active) {
    redirect('/?error=not_found')
  }

  // Increment scan count atomically
  await supabase.rpc('increment_scan_count', { code_slug: slug })

  // Log scan event (fire and forget — don't block redirect)
  const headersList = headers()
  const userAgent = headersList.get('user-agent') || ''
  const deviceType = /mobile/i.test(userAgent) ? 'mobile' : /tablet/i.test(userAgent) ? 'tablet' : 'desktop'

  supabase.from('scan_events').insert({
    qr_code_id: code.id,
    device_type: deviceType,
    referrer: headersList.get('referer') || null,
  }).then(() => {})

  // Redirect to destination
  redirect(code.destination_url)
}
