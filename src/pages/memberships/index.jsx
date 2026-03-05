import { useState, useEffect, useCallback } from 'react'
import { authApi } from '../../lib/api/auth'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FormModal, Field, selectSt } from '../../components/ui/FormModal'

const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>
const TD = ({ children, mono }) => <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: mono ? '12px' : '13px', color: 'var(--foreground)', verticalAlign: 'middle' }}>{children}</td>
const Btn = ({ children, onClick, color }) => <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button>
const Pill = ({ v, a }) => <span style={{ padding: '2px 10px', borderRadius: 'var(--radius)', background: a ? 'var(--primary)' : 'var(--muted)', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase' }}>{v}</span>

function MembershipForm({ initial, roles, nodes, nodeTypes, users, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    user: initial?.user ?? '',
    role: initial?.role ?? '',
    node: initial?.node ?? '',
    node_type: initial?.node_type ?? '',
  })
  const [errs, setErrs] = useState({})
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrs(e => ({ ...e, [k]: '' })) }

  const handleSave = () => {
    const e = {}
    if (!form.user) e.user = 'Required'
    if (!form.role) e.role = 'Required'
    setErrs(e)
    if (Object.keys(e).length) return
    onSave({
      user: +form.user,
      role: +form.role,
      node: form.node ? +form.node : null,
      node_type: form.node_type ? +form.node_type : null,
    })
  }

  return (
    <FormModal title={initial ? 'Edit Membership' : 'New Membership'} subtitle="Assign a user to a role with optional scope" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="User" error={errs.user}>
        <select style={selectSt(errs.user)} value={form.user} onChange={e => set('user', e.target.value)}>
          <option value="">— select user —</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.username}{u.email ? ` (${u.email})` : ''}</option>)}
        </select>
      </Field>
      <Field label="Role" error={errs.role}>
        <select style={selectSt(errs.role)} value={form.role} onChange={e => set('role', e.target.value)}>
          <option value="">— select role —</option>
          {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Node Scope (optional)">
          <select style={selectSt()} value={form.node} onChange={e => set('node', e.target.value)}>
            <option value="">— none —</option>
            {nodes.map(n => <option key={n.id} value={n.id}>{n.name}</option>)}
          </select>
        </Field>
        <Field label="Node Type Scope (optional)">
          <select style={selectSt()} value={form.node_type} onChange={e => set('node_type', e.target.value)}>
            <option value="">— none —</option>
            {nodeTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>
      </div>
    </FormModal>
  )
}

export default function MembershipsPage() {
  const { toast } = useToast()
  const [memberships, setMemberships] = useState([])
  const [roles, setRoles] = useState([])
  const [nodes, setNodes] = useState([])
  const [nodeTypes, setNodeTypes] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [mD, rD, nD, tD, uD] = await Promise.all([
        authApi.memberships_admin.list(), authApi.roles.list(), coreApi.nodes.list(), coreApi.nodeTypes.list(), authApi.users.list(),
      ])
      setMemberships(Array.isArray(mD) ? mD : mD.results ?? [])
      setRoles(Array.isArray(rD) ? rD : rD.results ?? [])
      setNodes(Array.isArray(nD) ? nD : nD.results ?? [])
      setNodeTypes(Array.isArray(tD) ? tD : tD.results ?? [])
      setUsers(Array.isArray(uD) ? uD : uD.results ?? [])
    } catch { toast.error('Failed to load memberships') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const roleMap = Object.fromEntries(roles.map(r => [r.id, r.name]))
  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n.name]))
  const typeMap = Object.fromEntries(nodeTypes.map(t => [t.id, t.name]))

  const handleSave = async data => {
    setSaving(true)
    try {
      formModal.item ? await authApi.memberships_admin.update(formModal.item.id, data) : await authApi.memberships_admin.create(data)
      toast.success(formModal.item ? 'Membership updated' : 'Membership created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save membership') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await authApi.memberships_admin.delete(deleteModal.id)
      toast.success('Membership removed')
      setDeleteModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Admin" title="Memberships" subtitle="Assign users to roles with optional node scope" actions={<button style={btnP} onClick={() => setFormModal({ item: null })}>+ New Membership</button>} />
      {loading ? <Loader /> : (
        <>
          <div style={{ marginBottom: 12 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{memberships.length} membership{memberships.length !== 1 ? 's' : ''}</span>
          </div>
          <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><TH c="User"/><TH c="Role"/><TH c="Node Scope"/><TH c="Type Scope"/><TH c="Actions"/></tr></thead>
              <tbody>
                {memberships.map((m, i) => (
                  <tr key={m.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                    <TD mono>{m.user_detail?.username ?? m.user}</TD>
                    <TD><Pill v={roleMap[m.role] ?? `Role #${m.role}`} a={true} /></TD>
                    <TD mono>{m.node ? (nodeMap[m.node] ?? `Node #${m.node}`) : '—'}</TD>
                    <TD mono>{m.node_type ? (typeMap[m.node_type] ?? `Type #${m.node_type}`) : '—'}</TD>
                    <TD><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => setFormModal({ item: m })} color="var(--foreground)">Edit</Btn><Btn onClick={() => setDeleteModal({ id: m.id })} color="#dc2626">Delete</Btn></div></TD>
                  </tr>
                ))}
                {!memberships.length && <tr><td colSpan={5} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No memberships yet</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}
      {formModal && <MembershipForm initial={formModal.item} roles={roles} nodes={nodes} nodeTypes={nodeTypes} users={users} onSave={handleSave} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title="Remove membership?" description="This will revoke the user's role access." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}

function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
