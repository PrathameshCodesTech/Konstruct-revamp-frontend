import { useNavigate } from 'react-router-dom'
import { ThemeToggle } from '../components/theme/ThemeToggle'
import { useAuth } from '../contexts/AuthContext'
import { useEffect } from 'react'

export default function Hero() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard')
  }, [isAuthenticated, navigate])

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden' }}>

      {/* ── Background Video ── */}
      <video
        autoPlay
        muted
        loop
        playsInline
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0,
        }}
      >
        {/* Drop a construction.mp4 in /public/videos/ — fallback gradient shown otherwise */}
        <source src="/videos/construction.mp4" type="video/mp4" />
      </video>

      {/* ── Overlay ── */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(135deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0.7) 100%)',
        zIndex: 1,
      }} />

      {/* Fallback gradient (shows when no video) */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 40%, #16213e 70%, #0f0f0f 100%)',
        zIndex: -1,
      }} />

      {/* ── Noise Texture ── */}
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 2,
        opacity: 0.04,
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat',
        backgroundSize: '128px',
        pointerEvents: 'none',
      }} />

      {/* ── Navbar ── */}
      <header style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '20px 40px',
      }}>
        {/* Logo */}
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '22px',
          fontWeight: '700',
          color: '#ffffff',
          letterSpacing: '-0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }}>
          <span style={{
            background: 'var(--primary)',
            color: 'var(--primary-foreground)',
            padding: '2px 8px',
            fontSize: '14px',
            fontWeight: '900',
          }}>
            KST
          </span>
          KONSTRUCT
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <ThemeToggle compact />
          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
              border: '2px solid var(--primary)',
              padding: '8px 20px',
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              fontWeight: '700',
              cursor: 'pointer',
              borderRadius: 'var(--radius)',
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
              transition: 'transform 0.1s',
            }}
            onMouseEnter={e => e.target.style.transform = 'translate(-2px,-2px)'}
            onMouseLeave={e => e.target.style.transform = 'translate(0,0)'}
          >
            Login
          </button>
        </div>
      </header>

      {/* ── Hero Content ── */}
      <main style={{
        position: 'absolute',
        inset: 0,
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '0 24px',
      }}>
        {/* Eyebrow tag */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.2)',
          borderLeft: '3px solid var(--primary)',
          padding: '6px 16px',
          marginBottom: '32px',
          fontFamily: 'var(--font-mono)',
          fontSize: '11px',
          fontWeight: '600',
          color: 'rgba(255,255,255,0.9)',
          letterSpacing: '2px',
          textTransform: 'uppercase',
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: 'var(--primary)',
            display: 'inline-block',
            animation: 'pulse 2s infinite',
          }} />
          Construction Management Platform
        </div>

        {/* Main Heading */}
        <h1 style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'clamp(42px, 8vw, 96px)',
          fontWeight: '900',
          color: '#ffffff',
          lineHeight: '0.95',
          letterSpacing: '-2px',
          marginBottom: '24px',
          maxWidth: '900px',
        }}>
          BUILD{' '}
          <span style={{ color: 'var(--primary)' }}>SMARTER</span>
          <br />
          TRACK{' '}
          <span style={{
            WebkitTextStroke: '2px #ffffff',
            color: 'transparent',
          }}>
            EVERYTHING
          </span>
        </h1>

        {/* Subtitle */}
        <p style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'clamp(15px, 2vw, 20px)',
          color: 'rgba(255,255,255,0.65)',
          maxWidth: '560px',
          lineHeight: '1.6',
          marginBottom: '48px',
          fontWeight: '400',
        }}>
          End-to-end project management for construction teams —
          checklists, workflows, approvals, and physical asset tracking in one platform.
        </p>

        {/* CTA Buttons */}
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/login')}
            style={{
              background: 'var(--primary)',
              color: 'var(--primary-foreground)',
              border: '2px solid var(--primary)',
              padding: '14px 36px',
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              borderRadius: 'var(--radius)',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
              transition: 'transform 0.1s, box-shadow 0.1s',
            }}
            onMouseEnter={e => {
              e.target.style.transform = 'translate(-2px,-2px)'
              e.target.style.boxShadow = `calc(var(--shadow-offset-x) + 2px) calc(var(--shadow-offset-y) + 2px) 0px var(--shadow-color)`
            }}
            onMouseLeave={e => {
              e.target.style.transform = 'translate(0,0)'
              e.target.style.boxShadow = `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`
            }}
          >
            Get Started
          </button>

          <button
            style={{
              background: 'transparent',
              color: '#ffffff',
              border: '2px solid rgba(255,255,255,0.4)',
              padding: '14px 36px',
              fontFamily: 'var(--font-mono)',
              fontSize: '14px',
              fontWeight: '700',
              cursor: 'pointer',
              borderRadius: 'var(--radius)',
              letterSpacing: '1px',
              textTransform: 'uppercase',
              transition: 'border-color 0.2s, background 0.2s',
            }}
            onMouseEnter={e => {
              e.target.style.borderColor = '#ffffff'
              e.target.style.background = 'rgba(255,255,255,0.1)'
            }}
            onMouseLeave={e => {
              e.target.style.borderColor = 'rgba(255,255,255,0.4)'
              e.target.style.background = 'transparent'
            }}
          >
            Learn More
          </button>
        </div>

        {/* Stats Row */}
        <div style={{
          display: 'flex',
          gap: '48px',
          marginTop: '80px',
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          {[
            { value: '500+', label: 'Projects Managed' },
            { value: '99.9%', label: 'Uptime' },
            { value: '10k+', label: 'Checklists Completed' },
          ].map(stat => (
            <div key={stat.label} style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'clamp(28px, 4vw, 40px)',
                fontWeight: '900',
                color: 'var(--primary)',
                lineHeight: '1',
              }}>
                {stat.value}
              </div>
              <div style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '12px',
                color: 'rgba(255,255,255,0.5)',
                marginTop: '4px',
                letterSpacing: '1px',
                textTransform: 'uppercase',
              }}>
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* ── Bottom Marquee ── */}
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 10,
        overflow: 'hidden',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(0,0,0,0.5)',
        padding: '10px 0',
      }}>
        <div style={{
          display: 'flex',
          gap: '48px',
          animation: 'marquee 25s linear infinite',
          whiteSpace: 'nowrap',
        }}>
          {Array(6).fill([
            'CHECKLISTS', 'WORKFLOWS', 'APPROVALS', 'TOWERS', 'FLOORS', 'UNITS', 'QA TRACKING', 'AUDIT TRAIL',
          ]).flat().map((item, i) => (
            <span key={i} style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '11px',
              fontWeight: '600',
              color: i % 2 === 0 ? 'rgba(255,255,255,0.4)' : 'var(--primary)',
              letterSpacing: '2px',
              textTransform: 'uppercase',
            }}>
              {item}
            </span>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}
