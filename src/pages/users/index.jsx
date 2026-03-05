import { useState, useEffect, useCallback } from 'react'
import { authApi } from '../../lib/api/auth'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FormModal, Field, Checkbox, inputSt } from '../../components/ui/FormModal'

const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>
const TD = ({ children, mono }) => <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: mono ? '12px' : '13px', color: 'var(--foreground)', verticalAlign: 'middle' }}>{children}</td>
const Btn = ({ children, onClick, color }) => <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button>

function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', userSelect: 'none' }}>
      <div
        onClick={() => onChange(!checked)}
        style={{
          width: 40, height: 22, borderRadius: 11,
          background: checked ? 'var(--primary)' : 'var(--muted)',
          border: `2px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
          position: 'relative', transition: 'background 0.2s, border-color 0.2s',
          flexShrink: 0, cursor: 'pointer',
        }}
      >
        <div style={{
          position: 'absolute', top: 1, left: checked ? 18 : 1,
          width: 16, height: 16, borderRadius: '50%',
          background: checked ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
          transition: 'left 0.2s',
        }} />
      </div>
      {label && <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--foreground)' }}>{label}</span>}
    </label>
  )
}

function UserForm({ initial, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    username: initial?.username ?? '',
    email: initial?.email ?? '',
    password: '',
    is_active: initial?.is_active ?? true,
    is_staff: initial?.is_staff ?? false,
  })
  const [errs, setErrs] = useState({})
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const handleSave = () => {
    const e = {}
    if (!form.username.trim()) e.username = 'Required'
    if (!initial && !form.password.trim()) e.password = 'Required for new users'
    setErrs(e)
    if (Object.keys(e).length) return
    const payload = { username: form.username, email: form.email, is_active: form.is_active, is_staff: form.is_staff }
    if (form.password) payload.password = form.password
    onSave(payload)
  }

  return (
    <FormModal title={initial ? `Edit User: ${initial.username}` : 'New User'} subtitle="System account credentials and flags" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Username" error={errs.username}>
        <input style={inputSt(errs.username)} value={form.username} onChange={e => set('username', e.target.value)} placeholder="john_doe" autoComplete="off" />
      </Field>
      <Field label="Email">
        <input type="email" style={inputSt()} value={form.email} onChange={e => set('email', e.target.value)} placeholder="john@example.com" />
      </Field>
      <Field label={initial ? 'New Password (leave blank to keep)' : 'Password'} error={errs.password}>
        <input type="password" style={inputSt(errs.password)} value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" autoComplete="new-password" />
      </Field>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', paddingTop: 4 }}>
        <Toggle checked={form.is_active} onChange={v => set('is_active', v)} label="Active" />
        <Toggle checked={form.is_staff} onChange={v => set('is_staff', v)} label="Staff (Admin access)" />
      </div>
    </FormModal>
  )
}

function Loader() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}>
      <div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  )
}

export default function UsersPage() {
  const { toast } = useToast()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await authApi.users.list()
      setUsers(Array.isArray(data) ? data : data.results ?? [])
    } catch { toast.error('Failed to load users') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const handleSave = async data => {
    setSaving(true)
    try {
      formModal.item ? await authApi.users.update(formModal.item.id, data) : await authApi.users.create(data)
      toast.success(formModal.item ? 'User updated' : 'User created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? JSON.stringify(e.response?.data) ?? 'Failed to save') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await authApi.users.delete(deleteModal.id)
      toast.success('User deleted')
      setDeleteModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete user') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Admin" title="Users" subtitle="System accounts — create users and set credentials" actions={<button style={btnP} onClick={() => setFormModal({ item: null })}>+ New User</button>} />

      {loading ? <Loader /> : (
        <>
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{users.length} user{users.length !== 1 ? 's' : ''}</span>
          </div>
          <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <TH c="Username" />
                  <TH c="Email" />
                  <TH c="Active" />
                  <TH c="Staff" />
                  <TH c="Superuser" />
                  <TH c="Actions" />
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                    <TD mono>{u.username}</TD>
                    <TD>{u.email || '—'}</TD>
                    <TD>
                      <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: u.is_active ? '#22c55e22' : 'var(--muted)', color: u.is_active ? '#22c55e' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', border: `1px solid ${u.is_active ? '#22c55e' : 'var(--border)'}` }}>
                        {u.is_active ? 'Yes' : 'No'}
                      </span>
                    </TD>
                    <TD>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: u.is_staff ? 'var(--primary)' : 'var(--muted-foreground)' }}>{u.is_staff ? 'Yes' : '—'}</span>
                    </TD>
                    <TD>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: u.is_superuser ? '#f59e0b' : 'var(--muted-foreground)' }}>{u.is_superuser ? 'Yes' : '—'}</span>
                    </TD>
                    <TD>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Btn onClick={() => setFormModal({ item: u })} color="var(--foreground)">Edit</Btn>
                        {!u.is_superuser && <Btn onClick={() => setDeleteModal({ id: u.id, name: u.username })} color="#dc2626">Delete</Btn>}
                      </div>
                    </TD>
                  </tr>
                ))}
                {!users.length && (
                  <tr><td colSpan={6} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No users yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {formModal && <UserForm initial={formModal.item} onSave={handleSave} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete "${deleteModal.name}"?`} description="This will permanently remove the user and all associated data." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}
