import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PLANS } from '@/lib/stripe'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: codes } = await supabase
    .from('qr_codes')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const tier = (profile?.tier || 'free') as keyof typeof PLANS
  const plan = PLANS[tier]

  return (
    <DashboardClient
      user={{ id: user.id, email: user.email!, name: profile?.full_name || '' }}
      codes={codes || []}
      tier={tier}
      plan={plan}
    />
  )
}
