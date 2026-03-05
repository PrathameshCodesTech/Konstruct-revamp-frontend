import { useState, useEffect, useCallback } from 'react'
import { authApi } from '../../lib/api/auth'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FormModal, Field, inputSt } from '../../components/ui/FormModal'

const tabSt = a => ({ padding: '8px 20px', background: a ? 'var(--primary)' : 'transparent', color: a ? 'var(--primary-foreground)' : 'var(--muted-foreground)', border: '2px solid var(--border)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer', letterSpacing: '0.5px' })
const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }
const TH = ({ c }) => <th style={{ padding: '10px 16px', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', color: 'var(--muted-foreground)', letterSpacing: '1px', textTransform: 'uppercase', borderBottom: '2px solid var(--border)', background: 'var(--muted)' }}>{c}</th>
const TD = ({ children, mono }) => <td style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', fontFamily: mono ? 'var(--font-mono)' : 'var(--font-sans)', fontSize: mono ? '12px' : '13px', color: 'var(--foreground)', verticalAlign: 'middle' }}>{children}</td>
const Btn = ({ children, onClick, color }) => <button onClick={onClick} style={{ padding: '5px 14px', background: 'transparent', color, border: `1.5px solid ${color}`, borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '10px', fontWeight: '700', textTransform: 'uppercase', cursor: 'pointer' }}>{children}</button>
const Tag = ({ v }) => <span style={{ padding: '2px 8px', borderRadius: 'var(--radius)', background: 'var(--muted)', color: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)', fontSize: '10px', marginRight: 4, display: 'inline-block' }}>{v}</span>

function Toggle({ checked, onChange }) {
  return (
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 36, height: 20, borderRadius: 10, flexShrink: 0, cursor: 'pointer',
        background: checked ? 'var(--primary)' : 'var(--muted)',
        border: `2px solid ${checked ? 'var(--primary)' : 'var(--border)'}`,
        position: 'relative', transition: 'background 0.2s, border-color 0.2s',
      }}
    >
      <div style={{
        position: 'absolute', top: 1, left: checked ? 16 : 1,
        width: 14, height: 14, borderRadius: '50%',
        background: checked ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
        transition: 'left 0.2s',
      }} />
    </div>
  )
}

const PERM_GROUPS = [
  { label: 'View', prefix: 'can_view_' },
  { label: 'Manage', prefix: 'can_manage_' },
  { label: 'Create', prefix: 'can_create_' },
  { label: 'Edit', prefix: 'can_edit_' },
  { label: 'Delete', prefix: 'can_delete_' },
  { label: 'Submit / Approve / Reject', prefix: 'can_submit_' },
]

function groupPermissions(permissions) {
  const grouped = {}
  const used = new Set()
  for (const g of PERM_GROUPS) grouped[g.label] = []
  grouped['Other'] = []

  for (const p of permissions) {
    const grp = PERM_GROUPS.find(g => p.codename.startsWith(g.prefix)) ?? null
    if (grp) {
      grouped[grp.label].push(p)
    } else if (p.codename.startsWith('can_approve_') || p.codename.startsWith('can_reject_')) {
      grouped['Submit / Approve / Reject'].push(p)
    } else {
      grouped['Other'].push(p)
    }
    used.add(p.id)
  }
  return Object.entries(grouped).filter(([, items]) => items.length > 0)
}

function RoleForm({ initial, permissions, onSave, onClose, loading }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [selected, setSelected] = useState(new Set(initial?.permissions?.map(p => typeof p === 'object' ? p.id : p) ?? []))
  const [errs, setErrs] = useState({})

  const toggle = id => setSelected(s => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const handleSave = () => {
    if (!name.trim()) { setErrs({ name: 'Required' }); return }
    onSave({ name, description, permissions: [...selected] })
  }

  const groups = groupPermissions(permissions)

  return (
    <FormModal title={initial ? `Edit Role: ${initial.name}` : 'New Role'} subtitle="Role with assigned permissions" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Role Name" error={errs.name}>
        <input style={inputSt(errs.name)} value={name} onChange={e => setName(e.target.value)} placeholder="site-engineer" />
      </Field>
      <Field label="Description">
        <textarea style={{ ...inputSt(), minHeight: 60, resize: 'vertical' }} value={description} onChange={e => setDescription(e.target.value)} placeholder="Optional description" />
      </Field>
      <Field label="Permissions">
        {permissions.length === 0
          ? <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>No permissions defined yet</span>
          : (
            <div style={{ border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', maxHeight: 320, overflowY: 'auto' }}>
              {groups.map(([groupLabel, items]) => (
                <div key={groupLabel}>
                  <div style={{ padding: '8px 14px 4px', fontFamily: 'var(--font-mono)', fontSize: '9px', fontWeight: '700', letterSpacing: '1.5px', textTransform: 'uppercase', color: 'var(--muted-foreground)', background: 'var(--muted)', borderBottom: '1px solid var(--border)' }}>
                    {groupLabel}
                  </div>
                  {items.map(p => (
                    <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '9px 14px', borderBottom: '1px solid var(--border)', cursor: 'pointer' }} onClick={() => toggle(p.id)}>
                      <div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: '700', color: 'var(--foreground)' }}>{p.codename}</span>
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: '11px', color: 'var(--muted-foreground)', marginLeft: 8 }}>{p.label}</span>
                      </div>
                      <Toggle checked={selected.has(p.id)} onChange={() => toggle(p.id)} />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )
        }
      </Field>
    </FormModal>
  )
}

function PermissionForm({ initial, onSave, onClose, loading }) {
  const [codename, setCodename] = useState(initial?.codename ?? '')
  const [label, setLabel] = useState(initial?.label ?? '')
  const [errs, setErrs] = useState({})

  const handleSave = () => {
    const e = {}
    if (!codename.trim()) e.codename = 'Required'
    if (!label.trim()) e.label = 'Required'
    setErrs(e)
    if (Object.keys(e).length) return
    onSave({ codename, label })
  }

  return (
    <FormModal title={initial ? 'Edit Permission' : 'New Permission'} subtitle="System permission codename" onClose={onClose} onSubmit={handleSave} loading={loading}>
      <Field label="Codename" error={errs.codename}>
        <input style={inputSt(errs.codename)} value={codename} onChange={e => setCodename(e.target.value)} placeholder="view_checklist" />
      </Field>
      <Field label="Label" error={errs.label}>
        <input style={inputSt(errs.label)} value={label} onChange={e => setLabel(e.target.value)} placeholder="Can view checklists" />
      </Field>
    </FormModal>
  )
}

export default function RolesPage() {
  const { toast } = useToast()
  const [tab, setTab] = useState('roles')
  const [roles, setRoles] = useState([])
  const [permissions, setPermissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [rD, pD] = await Promise.all([authApi.roles.list(), authApi.permissions.list()])
      setRoles(Array.isArray(rD) ? rD : rD.results ?? [])
      setPermissions(Array.isArray(pD) ? pD : pD.results ?? [])
    } catch { toast.error('Failed to load roles') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const permMap = Object.fromEntries(permissions.map(p => [p.id, p]))

  const handleSaveRole = async data => {
    setSaving(true)
    try {
      formModal.item ? await authApi.roles.update(formModal.item.id, data) : await authApi.roles.create(data)
      toast.success(formModal.item ? 'Role updated' : 'Role created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save role') }
    finally { setSaving(false) }
  }

  const handleSavePerm = async data => {
    setSaving(true)
    try {
      formModal.item ? await authApi.permissions.update(formModal.item.id, data) : await authApi.permissions.create(data)
      toast.success(formModal.item ? 'Permission updated' : 'Permission created')
      setFormModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to save permission') }
    finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      deleteModal.type === 'role' ? await authApi.roles.delete(deleteModal.id) : await authApi.permissions.delete(deleteModal.id)
      toast.success(`"${deleteModal.name}" deleted`)
      setDeleteModal(null); load()
    } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Admin" title="Roles & Permissions" subtitle="Define access control roles and permission codenames" />
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button style={tabSt(tab === 'roles')} onClick={() => setTab('roles')}>Roles</button>
        <button style={tabSt(tab === 'permissions')} onClick={() => setTab('permissions')}>Permissions</button>
      </div>

      {loading ? <Loader /> : tab === 'roles' ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{roles.length} role{roles.length !== 1 ? 's' : ''}</span>
            <button style={btnP} onClick={() => setFormModal({ type: 'role', item: null })}>+ New Role</button>
          </div>
          <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><TH c="Name"/><TH c="Description"/><TH c="Permissions"/><TH c="Actions"/></tr></thead>
              <tbody>
                {roles.map((r, i) => {
                  const perms = (r.permissions ?? []).map(pid => typeof pid === 'object' ? pid : permMap[pid]).filter(Boolean)
                  return (
                    <tr key={r.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                      <TD mono>{r.name}</TD>
                      <TD>{r.description || '—'}</TD>
                      <TD><div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{perms.slice(0, 4).map(p => <Tag key={p.id} v={p.codename} />)}{perms.length > 4 && <Tag v={`+${perms.length - 4}`} />}</div></TD>
                      <TD><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => setFormModal({ type: 'role', item: r })} color="var(--foreground)">Edit</Btn><Btn onClick={() => setDeleteModal({ type: 'role', id: r.id, name: r.name })} color="#dc2626">Delete</Btn></div></TD>
                    </tr>
                  )
                })}
                {!roles.length && <tr><td colSpan={4} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No roles yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--muted-foreground)' }}>{permissions.length} permission{permissions.length !== 1 ? 's' : ''}</span>
            <button style={btnP} onClick={() => setFormModal({ type: 'perm', item: null })}>+ New Permission</button>
          </div>
          <div style={{ border: '2px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr><TH c="Codename"/><TH c="Label"/><TH c="Actions"/></tr></thead>
              <tbody>
                {permissions.map((p, i) => (
                  <tr key={p.id} style={{ background: i % 2 === 0 ? 'var(--card)' : 'var(--background)' }}>
                    <TD mono>{p.codename}</TD>
                    <TD>{p.label}</TD>
                    <TD><div style={{ display: 'flex', gap: 6 }}><Btn onClick={() => setFormModal({ type: 'perm', item: p })} color="var(--foreground)">Edit</Btn><Btn onClick={() => setDeleteModal({ type: 'perm', id: p.id, name: p.codename })} color="#dc2626">Delete</Btn></div></TD>
                  </tr>
                ))}
                {!permissions.length && <tr><td colSpan={3} style={{ padding: '40px', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>No permissions yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formModal?.type === 'role' && <RoleForm initial={formModal.item} permissions={permissions} onSave={handleSaveRole} onClose={() => setFormModal(null)} loading={saving} />}
      {formModal?.type === 'perm' && <PermissionForm initial={formModal.item} onSave={handleSavePerm} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete "${deleteModal.name}"?`} description="This action cannot be undone." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}

function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
