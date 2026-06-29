import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PLANS } from '@/lib/stripe'
import Link from 'next/link'
import Image from 'next/image'

export default async function SettingsPage({ searchParams }: { searchParams: { success?: string } }) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { count: codeCount } = await supabase
    .from('qr_codes')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', user.id)

  const { data: scanData } = await supabase
    .from('qr_codes')
    .select('scan_count')
    .eq('user_id', user.id)

  const totalScans = scanData?.reduce((sum, c) => sum + (c.scan_count || 0), 0) || 0
  const tier = (profile?.tier || 'free') as keyof typeof PLANS
  const plan = PLANS[tier]
  const limit = plan.limit

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <nav className="nav">
        <Image src="/logo-wide.png" alt="Qromit" width={140} height={32} style={{ objectFit:'contain' }} />
        <div style={{ display:'flex', gap:'4px' }}>
          <Link href="/dashboard" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Dashboard</Link>
          <Link href="/plans" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Plans</Link>
          <Link href="/settings" style={{ padding:'6px 12px', background:'#111827', color:'#fff', borderRadius:'6px', fontSize:'13px', fontWeight:600, textDecoration:'none' }}>Settings</Link>
        </div>
        <div />
      </nav>

      <div style={{ maxWidth:'640px', margin:'0 auto', padding:'32px 24px' }}>
        <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'20px' }}>Settings</h1>

        {searchParams.success && (
          <div style={{ background:'#f0fdf4', border:'1px solid #86efac', borderRadius:'8px', padding:'12px 16px', fontSize:'14px', color:'#166534', marginBottom:'20px' }}>
            🎉 Your plan has been upgraded successfully!
          </div>
        )}

        {/* Account */}
        <div className="card" style={{ marginBottom:'16px' }}>
          <h3 style={{ fontSize:'16px', fontWeight:700, marginBottom:'16px' }}>Account</h3>
          {[
            ['Name', profile?.full_name || '—'],
            ['Email', user.email || '—'],
            ['Member since', new Date(user.created_at).toLocaleDateString('en-US', { month:'long', year:'numeric' })],
          ].map(([label, value]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #f3f4f6' }}>
              <span style={{ fontSize:'13px', color:'#6b7280' }}>{label}</span>
              <span style={{ fontSize:'13px', fontWeight:600 }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Subscription */}
        <div className="card" style={{ marginBottom:'16px' }}>
          <h3 style={{ fontSize:'16px', fontWeight:700, marginBottom:'16px' }}>Subscription</h3>
          {[
            ['Current plan', plan.name],
            ['QR codes used', `${codeCount || 0} / ${limit === Infinity ? '∞' : limit}`],
            ['Total scans', totalScans.toLocaleString()],
            ['Status', profile?.subscription_status || 'active'],
          ].map(([label, value]) => (
            <div key={label} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 0', borderBottom:'1px solid #f3f4f6' }}>
              <span style={{ fontSize:'13px', color:'#6b7280' }}>{label}</span>
              <span style={{ fontSize:'13px', fontWeight:600 }}>{value}</span>
            </div>
          ))}
          <div style={{ marginTop:'16px', display:'flex', gap:'10px', flexWrap:'wrap' }}>
            <Link href="/plans" className="btn" style={{ fontSize:'14px' }}>View plans</Link>
            <form action="/api/auth/signout" method="POST">
              <button type="submit" className="btn-outline" style={{ fontSize:'14px' }}>Sign out</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
