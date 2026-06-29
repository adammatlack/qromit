'use client'
import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'

type Tier = 'free' | 'pro' | 'unlimited'

const PLANS = [
  {
    id: 'free' as Tier,
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect to try it out.',
    features: ['5 QR codes', 'Adjust redirects anytime', 'Scan tracking'],
    cta: 'Current plan',
  },
  {
    id: 'pro' as Tier,
    name: 'Pro',
    price: '$5',
    period: '/ month',
    desc: 'For individuals and small teams.',
    features: ['25 QR codes', 'Adjust redirects anytime', 'Scan tracking', 'Priority support'],
    cta: 'Upgrade to Pro',
    featured: true,
  },
  {
    id: 'unlimited' as Tier,
    name: 'Unlimited',
    price: '$200',
    period: '/ year',
    desc: 'For power users and businesses.',
    features: ['Unlimited QR codes', 'Adjust redirects anytime', 'Scan tracking', 'Custom colors & logos', 'Priority support'],
    cta: 'Get Unlimited',
    bestValue: true,
  },
]

export default function PlansClient({ currentTier }: { currentTier: string }) {
  const [loading, setLoading] = useState<Tier | null>(null)
  const [error, setError] = useState('')

  async function handleUpgrade(tier: Tier) {
    if (tier === 'free' || tier === currentTier) return
    setLoading(tier)
    setError('')
    const res = await fetch('/api/stripe/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tier }),
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error || 'Something went wrong'); setLoading(null); return }
    window.location.href = data.url
  }

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      <nav className="nav">
        <Image src="/logo-wide.png" alt="Qromit" width={140} height={32} style={{ objectFit:'contain' }} />
        <div style={{ display:'flex', gap:'4px' }}>
          <Link href="/dashboard" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Dashboard</Link>
          <Link href="/plans" style={{ padding:'6px 12px', background:'#111827', color:'#fff', borderRadius:'6px', fontSize:'13px', fontWeight:600, textDecoration:'none' }}>Plans</Link>
          <Link href="/settings" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Settings</Link>
        </div>
        <div />
      </nav>

      <div style={{ maxWidth:'900px', margin:'0 auto', padding:'48px 24px' }}>
        <div style={{ textAlign:'center', marginBottom:'40px' }}>
          <h1 style={{ fontSize:'28px', fontWeight:700, marginBottom:'8px' }}>Simple, transparent pricing</h1>
          <p style={{ fontSize:'15px', color:'#6b7280' }}>Generate, track, and redirect QR codes. No hidden fees.</p>
        </div>

        {error && (
          <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', borderRadius:'8px', padding:'12px 16px', fontSize:'14px', color:'#dc2626', marginBottom:'24px', textAlign:'center' }}>
            {error}
          </div>
        )}

        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(240px, 1fr))', gap:'20px' }}>
          {PLANS.map(plan => {
            const isCurrent = currentTier === plan.id
            return (
              <div key={plan.id} style={{ background:'#fff', border: plan.featured ? '2px solid #111827' : '1px solid #e5e7eb', borderRadius:'16px', padding:'28px', display:'flex', flexDirection:'column', position:'relative' }}>
                {plan.featured && (
                  <div style={{ position:'absolute', top:-13, left:'50%', transform:'translateX(-50%)', background:'#111827', color:'#fff', fontSize:'11px', fontWeight:700, padding:'3px 14px', borderRadius:'20px', whiteSpace:'nowrap' }}>
                    Most popular
                  </div>
                )}
                <div style={{ fontSize:'17px', fontWeight:700, marginBottom:'4px', display:'flex', alignItems:'center', gap:'8px' }}>
                  {plan.name}
                  {plan.bestValue && <span style={{ fontSize:'11px', background:'#fdf4ff', color:'#7c3aed', border:'1px solid #e9d5ff', padding:'2px 8px', borderRadius:'20px', fontWeight:700 }}>BEST VALUE</span>}
                </div>
                <div style={{ fontSize:'32px', fontWeight:800, marginBottom:'2px' }}>{plan.price} <span style={{ fontSize:'14px', fontWeight:400, color:'#6b7280' }}>{plan.period}</span></div>
                <div style={{ fontSize:'13px', color:'#6b7280', marginBottom:'20px' }}>{plan.desc}</div>
                <ul style={{ listStyle:'none', display:'flex', flexDirection:'column', gap:'8px', marginBottom:'24px', flex:1 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ fontSize:'13px', color:'#374151', display:'flex', alignItems:'center', gap:'7px' }}>
                      <div style={{ width:16, height:16, background:'#111827', borderRadius:'50%', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center' }}>
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none"><path d="M1.5 4.5L3.5 6.5L7.5 2.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => handleUpgrade(plan.id)}
                  disabled={isCurrent || plan.id === 'free' || loading !== null}
                  style={{
                    width:'100%', padding:'11px', borderRadius:'9px', fontSize:'14px', fontWeight:700,
                    border: isCurrent || plan.id === 'free' ? '1px solid #e5e7eb' : 'none',
                    background: isCurrent || plan.id === 'free' ? '#f3f4f6' : '#111827',
                    color: isCurrent || plan.id === 'free' ? '#9ca3af' : '#fff',
                    cursor: isCurrent || plan.id === 'free' ? 'default' : 'pointer',
                    opacity: loading === plan.id ? 0.7 : 1,
                    fontFamily:'inherit',
                  }}
                  onMouseEnter={e => { if (!isCurrent && plan.id !== 'free') (e.currentTarget as HTMLButtonElement).style.background = 'linear-gradient(135deg,#2a2ef5,#9b30d9)' }}
                  onMouseLeave={e => { if (!isCurrent && plan.id !== 'free') (e.currentTarget as HTMLButtonElement).style.background = '#111827' }}
                >
                  {isCurrent ? 'Current plan' : loading === plan.id ? 'Loading...' : plan.cta}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
