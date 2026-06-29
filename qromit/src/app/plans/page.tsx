import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import PlansClient from './PlansClient'

export default async function PlansPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier')
    .eq('id', user.id)
    .single()

  return <PlansClient currentTier={profile?.tier || 'free'} />
}
