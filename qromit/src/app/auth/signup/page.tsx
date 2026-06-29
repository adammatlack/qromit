'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import Link from 'next/link'

export default function SignupPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', minHeight:'100vh', padding:'24px', background:'#f8fafc' }}>
      <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:'20px', padding:'40px', width:'100%', maxWidth:'400px' }}>
        <div style={{ textAlign:'center', marginBottom:'24px' }}>
          <Image src="/logo-wide.png" alt="Qromit" width={160} height={40} style={{ objectFit:'contain', margin:'0 auto' }} />
        </div>
        <h1 style={{ fontSize:'22px', fontWeight:700, textAlign:'center', marginBottom:'6px' }}>Create your account</h1>
        <p style={{ fontSize:'14px', color:'#6b7280', textAlign:'center', marginBottom:'24px' }}>Start generating QR codes for free</p>

        {error && (
          <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', borderRadius:'8px', padding:'10px 14px', fontSize:'14px', color:'#dc2626', marginBottom:'16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSignup}>
          <div className="field">
            <label>Full name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" required />
          </div>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={8} required />
          </div>
          <button className="btn" type="submit" disabled={loading} style={{ width:'100%', padding:'11px', fontSize:'15px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign:'center', fontSize:'13px', color:'#6b7280', marginTop:'16px' }}>
          Already have an account?{' '}
          <Link href="/auth/login" style={{ color:'#111827', fontWeight:600, textDecoration:'underline' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
