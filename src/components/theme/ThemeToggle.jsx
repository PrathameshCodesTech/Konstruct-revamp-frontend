import { useTheme } from '../../contexts/ThemeContext'

const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4"/>
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
  </svg>
)

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
  </svg>
)

/* Primary colour of each theme — used for the swatch dot */
const SWATCHES = {
  brutalist: '#ff3333',
  warmcraft:  '#B45309',
  sketch:     '#606060',
}

const LABELS = {
  brutalist: 'Neo-Brutalist',
  warmcraft:  'Warm Craft',
  sketch:     'Sketch',
}

export function ThemeToggle({ compact = false }) {
  const { theme, setTheme, dark, toggleDark, themes } = useTheme()

  const dotSize = compact ? 16 : 20

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: compact ? '6px' : '8px' }}>

      {/* ── Colour dot swatches ── */}
      {Object.keys(themes).map(id => {
        const active = theme === id
        return (
          <button
            key={id}
            onClick={() => setTheme(id)}
            title={LABELS[id]}
            style={{
              width: dotSize,
              height: dotSize,
              borderRadius: '50%',
              background: SWATCHES[id],
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              flexShrink: 0,
              /* Active ring: white gap then foreground ring */
              boxShadow: active
                ? `0 0 0 2px var(--background), 0 0 0 4px ${SWATCHES[id]}`
                : `0 0 0 1px rgba(0,0,0,0.12)`,
              transform: active ? 'scale(1.15)' : 'scale(1)',
              transition: 'transform 0.15s, box-shadow 0.15s',
            }}
          />
        )
      })}

      {/* ── Divider ── */}
      <div style={{
        width: 1,
        height: compact ? 14 : 18,
        background: 'var(--border)',
        flexShrink: 0,
        opacity: 0.6,
      }} />

      {/* ── Dark / light toggle ── */}
      <button
        onClick={toggleDark}
        title={dark ? 'Switch to light' : 'Switch to dark'}
        style={{
          width: compact ? 24 : 30,
          height: compact ? 24 : 30,
          borderRadius: '50%',
          border: '1.5px solid var(--border)',
          background: dark ? 'var(--foreground)' : 'var(--card)',
          color: dark ? 'var(--background)' : 'var(--foreground)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          flexShrink: 0,
          transition: 'background 0.2s, color 0.2s, border-color 0.2s',
        }}
      >
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>
    </div>
  )
}
