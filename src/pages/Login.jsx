import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ThemeToggle } from '../components/theme/ThemeToggle'

const EyeIcon = ({ open }) => open ? (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
) : (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/>
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/>
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/>
    <line x1="2" x2="22" y1="2" y2="22"/>
  </svg>
)

export default function Login() {
  const navigate = useNavigate()
  const { login, loading, error } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})

  const validate = () => {
    const errs = {}
    if (!username.trim()) errs.username = 'Username is required'
    if (!password) errs.password = 'Password is required'
    setFieldErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    const result = await login(username.trim(), password)
    if (result.ok) navigate('/dashboard')
  }

  const inputStyle = (hasError) => ({
    width: '100%',
    padding: '12px 16px',
    background: 'var(--card)',
    border: `2px solid ${hasError ? 'var(--destructive)' : 'var(--border)'}`,
    borderRadius: 'var(--radius)',
    color: 'var(--foreground)',
    fontFamily: 'var(--font-sans)',
    fontSize: '15px',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxShadow: hasError
      ? 'none'
      : `inset 0 1px 2px rgba(0,0,0,0.04)`,
  })

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--background)',
      display: 'flex',
      flexDirection: 'column',
    }}>
      {/* ── Navbar ── */}
      <header style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 40px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--card)',
      }}>
        <Link to="/" style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '20px',
          fontWeight: '700',
          color: 'var(--foreground)',
          textDecoration: 'none',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{
            background: 'var(--primary)',
            color: 'var(--primary-foreground)',
            padding: '2px 8px',
            fontSize: '13px',
            fontWeight: '900',
          }}>
            KST
          </span>
          KONSTRUCT
        </Link>
        <ThemeToggle compact />
      </header>

      {/* ── Main ── */}
      <main style={{
        flex: 1,
        display: 'flex',
        alignItems: 'stretch',
      }}>
        {/* Left panel — decorative */}
        <div style={{
          flex: 1,
          background: 'var(--primary)',
          display: 'none',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: '60px',
          position: 'relative',
          overflow: 'hidden',
        }}
          className="login-left-panel"
        >
          {/* Grid pattern */}
          <div style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
          }} />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: '700',
              color: 'rgba(255,255,255,0.6)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginBottom: '16px',
            }}>
              Construction OS
            </div>
            <h2 style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(32px, 4vw, 52px)',
              fontWeight: '900',
              color: 'var(--primary-foreground)',
              lineHeight: '1',
              marginBottom: '20px',
            }}>
              MANAGE<br />YOUR<br />PROJECTS
            </h2>
            <p style={{
              fontFamily: 'var(--font-sans)',
              color: 'rgba(255,255,255,0.75)',
              fontSize: '15px',
              lineHeight: '1.6',
              maxWidth: '320px',
            }}>
              From towers to individual rooms — every checklist, workflow, and approval in one place.
            </p>
          </div>
        </div>

        {/* Right panel — login form */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          minWidth: 0,
        }}>
          <div style={{
            width: '100%',
            maxWidth: '400px',
          }}>
            {/* Form header */}
            <div style={{ marginBottom: '40px' }}>
              <h1 style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '30px',
                fontWeight: '800',
                color: 'var(--foreground)',
                marginBottom: '8px',
                letterSpacing: '-0.5px',
              }}>
                Welcome back
              </h1>
              <p style={{
                fontFamily: 'var(--font-sans)',
                color: 'var(--muted-foreground)',
                fontSize: '14px',
                lineHeight: '1.5',
              }}>
                Sign in to your Konstruct account to continue.
              </p>
            </div>

            {/* Error banner */}
            {error && (
              <div style={{
                background: 'rgba(220, 38, 38, 0.08)',
                border: '2px solid var(--destructive)',
                borderRadius: 'var(--radius)',
                padding: '12px 16px',
                marginBottom: '24px',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                color: 'var(--destructive)',
              }}>
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

              {/* Username */}
              <div>
                <label style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: '700',
                  color: 'var(--foreground)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}>
                  Username
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setFieldErrors(p => ({ ...p, username: '' })) }}
                  placeholder="your.username"
                  autoComplete="username"
                  autoFocus
                  style={inputStyle(!!fieldErrors.username)}
                  onFocus={e => {
                    e.target.style.borderColor = 'var(--primary)'
                    e.target.style.boxShadow = `0 0 0 3px rgba(var(--primary), 0.1)`
                  }}
                  onBlur={e => {
                    if (!fieldErrors.username) e.target.style.borderColor = 'var(--border)'
                    e.target.style.boxShadow = 'none'
                  }}
                />
                {fieldErrors.username && (
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--destructive)', marginTop: '6px' }}>
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              {/* Password */}
              <div>
                <label style={{
                  display: 'block',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: '700',
                  color: 'var(--foreground)',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                }}>
                  Password
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setFieldErrors(p => ({ ...p, password: '' })) }}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    style={{ ...inputStyle(!!fieldErrors.password), paddingRight: '44px' }}
                    onFocus={e => {
                      e.target.style.borderColor = 'var(--primary)'
                    }}
                    onBlur={e => {
                      if (!fieldErrors.password) e.target.style.borderColor = 'var(--border)'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(s => !s)}
                    style={{
                      position: 'absolute',
                      right: '14px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      color: 'var(--muted-foreground)',
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0',
                    }}
                  >
                    <EyeIcon open={showPw} />
                  </button>
                </div>
                {fieldErrors.password && (
                  <p style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--destructive)', marginTop: '6px' }}>
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: loading ? 'var(--muted)' : 'var(--primary)',
                  color: loading ? 'var(--muted-foreground)' : 'var(--primary-foreground)',
                  border: `2px solid ${loading ? 'var(--border)' : 'var(--primary)'}`,
                  borderRadius: 'var(--radius)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '14px',
                  fontWeight: '700',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  boxShadow: loading ? 'none' : `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
                  transition: 'transform 0.1s, box-shadow 0.1s',
                  marginTop: '4px',
                }}
                onMouseEnter={e => {
                  if (!loading) {
                    e.target.style.transform = 'translate(-1px,-1px)'
                    e.target.style.boxShadow = `calc(var(--shadow-offset-x) + 1px) calc(var(--shadow-offset-y) + 1px) 0px var(--shadow-color)`
                  }
                }}
                onMouseLeave={e => {
                  e.target.style.transform = 'translate(0,0)'
                  e.target.style.boxShadow = loading ? 'none' : `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`
                }}
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            {/* Footer */}
            <div style={{
              marginTop: '32px',
              paddingTop: '24px',
              borderTop: '1px solid var(--border)',
              textAlign: 'center',
            }}>
              <p style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '13px',
                color: 'var(--muted-foreground)',
              }}>
                Back to{' '}
                <Link to="/" style={{
                  color: 'var(--primary)',
                  fontWeight: '600',
                  textDecoration: 'none',
                }}>
                  home
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Responsive: show left panel on md+ screens */}
      <style>{`
        @media (min-width: 768px) {
          .login-left-panel { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
