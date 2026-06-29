'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { PLANS } from '@/lib/stripe'
import type { Tier } from '@/lib/stripe'

type QRCode = {
  id: string
  name: string
  slug: string
  destination_url: string
  scan_count: number
  fg_color: string
  bg_color: string
  qr_data_url?: string
}

type Props = {
  user: { id: string; email: string; name: string }
  codes: QRCode[]
  tier: Tier
  plan: typeof PLANS[Tier]
}

const FG_COLORS = ['#000000','#1e3a8a','#7c3aed','#065f46','#92400e','#7f1d1d']
const BG_COLORS = ['#ffffff','#eff6ff','#faf5ff','#f0fdf4','#fffbeb','#fef2f2']

export default function DashboardClient({ user, codes: initialCodes, tier, plan }: Props) {
  const [codes, setCodes] = useState(initialCodes)
  const [modal, setModal] = useState<null | 'create' | number>(null)
  const [form, setForm] = useState({ name: '', url: '', fg: '#000000', bg: '#ffffff' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState('')
  const router = useRouter()

  const used = codes.length
  const limit = plan.limit
  const pct = limit === Infinity ? 0 : Math.min(100, Math.round(used / limit * 100))
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://qromit.com'

  function showToast(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(''), 2600)
  }

  function openCreate() {
    if (used >= limit && limit !== Infinity) {
      router.push('/plans')
      return
    }
    setForm({ name: '', url: '', fg: '#000000', bg: '#ffffff' })
    setModal('create')
  }

  function openEdit(i: number) {
    const c = codes[i]
    setForm({ name: c.name, url: c.destination_url, fg: c.fg_color, bg: c.bg_color })
    setModal(i)
  }

  async function handleCreate() {
    if (!form.name || !form.url) { showToast('Fill in all fields'); return }
    setLoading(true)
    const res = await fetch('/api/qr', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, destinationUrl: form.url, fgColor: form.fg, bgColor: form.bg }),
    })
    const data = await res.json()
    if (!res.ok) { showToast(data.error || 'Something went wrong'); setLoading(false); return }
    setCodes(prev => [data.code, ...prev])
    setModal(null)
    showToast('QR code created!')
    setLoading(false)
  }

  async function handleEdit() {
    if (typeof modal !== 'number') return
    if (!form.name || !form.url) { showToast('Fill in all fields'); return }
    setLoading(true)
    const code = codes[modal]
    const res = await fetch(`/api/qr/${code.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, destinationUrl: form.url, fgColor: form.fg, bgColor: form.bg }),
    })
    const data = await res.json()
    if (!res.ok) { showToast(data.error || 'Something went wrong'); setLoading(false); return }
    setCodes(prev => prev.map((c, i) => i === modal ? data.code : c))
    setModal(null)
    showToast('Changes saved!')
    setLoading(false)
  }

  async function handleDelete(i: number) {
    const code = codes[i]
    const res = await fetch(`/api/qr/${code.id}`, { method: 'DELETE' })
    if (!res.ok) { showToast('Delete failed'); return }
    setCodes(prev => prev.filter((_, idx) => idx !== i))
    showToast('Code deleted')
  }

  async function handleSignOut() {
    await fetch('/api/auth/signout', { method: 'POST' })
    router.push('/auth/login')
    router.refresh()
  }

  const isUnlimited = plan.customizable

  return (
    <div style={{ minHeight:'100vh', background:'#f8fafc' }}>
      {/* NAV */}
      <nav className="nav">
        <Image src="/logo-wide.png" alt="Qromit" width={140} height={32} style={{ objectFit:'contain' }} />
        <div style={{ display:'flex', gap:'4px' }}>
          <Link href="/dashboard" style={{ padding:'6px 12px', background:'#111827', color:'#fff', borderRadius:'6px', fontSize:'13px', fontWeight:600, textDecoration:'none' }}>Dashboard</Link>
          <Link href="/plans" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Plans</Link>
          <Link href="/settings" style={{ padding:'6px 12px', background:'transparent', color:'#374151', borderRadius:'6px', fontSize:'13px', textDecoration:'none' }}>Settings</Link>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
          <span style={{ fontSize:'13px', color:'#6b7280' }}>{user.name || user.email}</span>
          <button onClick={handleSignOut} style={{ padding:'6px 14px', background:'transparent', border:'1.5px solid #d1d5db', borderRadius:'6px', fontSize:'13px', cursor:'pointer', color:'#374151' }}>Sign out</button>
        </div>
      </nav>

      <div style={{ maxWidth:'1100px', margin:'0 auto', padding:'28px 24px' }}>
        {/* HEADER */}
        <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:'12px', marginBottom:'20px' }}>
          <div>
            <h1 style={{ fontSize:'22px', fontWeight:700, marginBottom:'4px' }}>Your QR codes</h1>
            <p style={{ fontSize:'14px', color:'#6b7280' }}>{plan.name} plan · {used} of {limit === Infinity ? '∞' : limit} codes used</p>
          </div>
          <button className="btn" onClick={openCreate}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v11M1 6.5h11" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></svg>
            New QR code
          </button>
        </div>

        {/* USAGE BAR */}
        {limit !== Infinity && (
          <div style={{ marginBottom:'16px' }}>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'12px', color:'#6b7280', marginBottom:'4px' }}>
              <span>{used} of {limit} codes</span>
              <span>{plan.name} plan</span>
            </div>
            <div style={{ height:'6px', background:'#e5e7eb', borderRadius:'3px', overflow:'hidden' }}>
              <div style={{ height:'100%', width:`${pct}%`, background: pct >= 100 ? '#dc2626' : pct >= 80 ? '#f59e0b' : '#111827', borderRadius:'3px', transition:'width .4s' }} />
            </div>
          </div>
        )}

        {/* UPGRADE BANNER */}
        {tier === 'free' && pct >= 80 && (
          <div style={{ background:'#ede9fe', border:'1px solid #c4b5fd', borderRadius:'10px', padding:'14px 16px', marginBottom:'20px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:'12px', flexWrap:'wrap' }}>
            <p style={{ fontSize:'13px', color:'#5b21b6', flex:1 }}>
              {pct >= 100 ? "You've reached your 5-code limit." : "Almost at your limit."} Upgrade for more codes.
            </p>
            <Link href="/plans" className="btn" style={{ padding:'7px 14px', fontSize:'13px' }}>See plans</Link>
          </div>
        )}

        {/* QR GRID */}
        {codes.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 20px' }}>
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none" style={{ margin:'0 auto 14px', display:'block' }}>
              <rect x="8" y="8" width="22" height="22" rx="4" stroke="#9ca3af" strokeWidth="2"/>
              <rect x="34" y="8" width="22" height="22" rx="4" stroke="#9ca3af" strokeWidth="2"/>
              <rect x="8" y="34" width="22" height="22" rx="4" stroke="#9ca3af" strokeWidth="2"/>
              <rect x="12" y="12" width="14" height="14" rx="2" fill="#e5e7eb"/>
              <rect x="38" y="12" width="14" height="14" rx="2" fill="#e5e7eb"/>
              <rect x="12" y="38" width="14" height="14" rx="2" fill="#e5e7eb"/>
              <rect x="38" y="38" width="6" height="6" rx="1" fill="#e5e7eb"/>
              <rect x="50" y="38" width="6" height="6" rx="1" fill="#e5e7eb"/>
              <rect x="38" y="50" width="6" height="6" rx="1" fill="#e5e7eb"/>
              <rect x="50" y="50" width="6" height="6" rx="1" fill="#e5e7eb"/>
            </svg>
            <h3 style={{ fontSize:'16px', fontWeight:600, marginBottom:'6px' }}>No QR codes yet</h3>
            <p style={{ fontSize:'14px', color:'#6b7280', marginBottom:'20px' }}>Create your first code and start tracking scans.</p>
            <button className="btn" onClick={openCreate}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1v11M1 6.5h11" stroke="#fff" strokeWidth="2.5" strokeLinecap="round"/></svg>
              Create your first code
            </button>
          </div>
        ) : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(260px, 1fr))', gap:'16px' }}>
            {codes.map((code, i) => (
              <div key={code.id} style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:'12px', overflow:'hidden' }}>
                <div style={{ background:'#f9fafb', padding:'20px', display:'flex', justifyContent:'center', borderBottom:'1px solid #e5e7eb' }}>
                  {code.qr_data_url ? (
                    <img src={code.qr_data_url} alt="QR" style={{ width:100, height:100, borderRadius:'4px' }} />
                  ) : (
                    <div style={{ width:100, height:100, background:'#e5e7eb', borderRadius:'4px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'12px', color:'#9ca3af' }}>QR</div>
                  )}
                </div>
                <div style={{ padding:'14px' }}>
                  <div style={{ fontSize:'14px', fontWeight:600, marginBottom:'2px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{code.name}</div>
                  <div style={{ fontSize:'12px', color:'#9ca3af', marginBottom:'4px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{code.destination_url}</div>
                  <div style={{ fontSize:'11px', color:'#9ca3af', marginBottom:'10px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    🔗 {appUrl}/r/{code.slug}
                  </div>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                    <span style={{ fontSize:'13px', fontWeight:600, display:'flex', alignItems:'center', gap:'4px' }}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="5.5" stroke="#111827" strokeWidth="1.4"/><path d="M7 4.5V7.3l1.8 1" stroke="#111827" strokeWidth="1.3" strokeLinecap="round"/></svg>
                      {code.scan_count} scan{code.scan_count !== 1 ? 's' : ''}
                    </span>
                    <div style={{ display:'flex', gap:'6px' }}>
                      <button onClick={() => openEdit(i)} title="Edit" style={{ width:32, height:32, background:'#fff', color:'#111827', border:'2px solid #111827', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background='#111827'; (e.currentTarget as HTMLButtonElement).style.color='#fff'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background='#fff'; (e.currentTarget as HTMLButtonElement).style.color='#111827'; }}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M8.5 2.5l3 3-6 6L2 12l.5-3.5 6-6z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                      <button onClick={() => handleDelete(i)} title="Delete" style={{ width:32, height:32, background:'#fff', color:'#dc2626', border:'2px solid #dc2626', borderRadius:'7px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}
                        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background='#dc2626'; (e.currentTarget as HTMLButtonElement).style.color='#fff'; }}
                        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background='#fff'; (e.currentTarget as HTMLButtonElement).style.color='#dc2626'; }}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 4h10M5.5 4V3h3v1M4.5 6v5M9.5 6v5M3 4l.6 7.5h6.8L11 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {modal !== null && (
        <div onClick={e => { if ((e.target as HTMLElement).classList.contains('modal-bg')) setModal(null) }}
          className="modal-bg"
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:'24px' }}>
          <div style={{ background:'#fff', borderRadius:'16px', padding:'28px', width:'100%', maxWidth:'440px', border:'1px solid #e5e7eb' }}>
            <h2 style={{ fontSize:'18px', fontWeight:700, marginBottom:'20px' }}>
              {modal === 'create' ? 'New QR code' : 'Edit QR code'}
            </h2>
            <div className="field">
              <label>Name</label>
              <input type="text" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Menu card, Product page"/>
            </div>
            <div className="field">
              <label>Redirect URL</label>
              <input type="url" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))} placeholder="https://"/>
            </div>
            {isUnlimited && (
              <>
                <div className="field">
                  <label>QR color</label>
                  <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'4px' }}>
                    {FG_COLORS.map(c => (
                      <div key={c} onClick={() => setForm(f => ({ ...f, fg: c }))}
                        style={{ width:30, height:30, borderRadius:'6px', background:c, border:`2px solid ${form.fg === c ? '#111827' : 'transparent'}`, cursor:'pointer', transform: form.fg === c ? 'scale(1.15)' : 'scale(1)', transition:'transform .15s' }} />
                    ))}
                  </div>
                </div>
                <div className="field">
                  <label>Background color</label>
                  <div style={{ display:'flex', gap:'8px', flexWrap:'wrap', marginTop:'4px' }}>
                    {BG_COLORS.map(c => (
                      <div key={c} onClick={() => setForm(f => ({ ...f, bg: c }))}
                        style={{ width:30, height:30, borderRadius:'6px', background:c, border:`2px solid ${form.bg === c ? '#111827' : '#e5e7eb'}`, cursor:'pointer', transform: form.bg === c ? 'scale(1.15)' : 'scale(1)', transition:'transform .15s' }} />
                    ))}
                  </div>
                </div>
              </>
            )}
            <div style={{ display:'flex', gap:'8px', justifyContent:'flex-end', marginTop:'20px' }}>
              <button className="btn-outline" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn" onClick={modal === 'create' ? handleCreate : handleEdit} disabled={loading} style={{ opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Saving...' : modal === 'create' ? 'Create code' : 'Save changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
