'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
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
        <h1 style={{ fontSize:'22px', fontWeight:700, textAlign:'center', marginBottom:'6px' }}>Welcome back</h1>
        <p style={{ fontSize:'14px', color:'#6b7280', textAlign:'center', marginBottom:'24px' }}>Sign in to manage your QR codes</p>

        {error && (
          <div style={{ background:'#fef2f2', border:'1px solid #fca5a5', borderRadius:'8px', padding:'10px 14px', fontSize:'14px', color:'#dc2626', marginBottom:'16px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button className="btn" type="submit" disabled={loading} style={{ width:'100%', padding:'11px', fontSize:'15px', opacity: loading ? 0.7 : 1 }}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p style={{ textAlign:'center', fontSize:'13px', color:'#6b7280', marginTop:'16px' }}>
          Don't have an account?{' '}
          <Link href="/auth/signup" style={{ color:'#111827', fontWeight:600, textDecoration:'underline' }}>Create one</Link>
        </p>
      </div>
    </div>
  )
}
