import { useState, useEffect, useCallback } from 'react'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { FloorList } from './FloorList'
import { FloorForm } from './FloorForm'

const btnPrimary = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

export default function FloorsPage() {
  const { toast } = useToast()
  const [floors, setFloors] = useState([])
  const [towers, setTowers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-floors-view') || 'list')
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [fData, tData] = await Promise.all([coreApi.floors.list(), coreApi.towers.list()])
      setFloors(Array.isArray(fData) ? fData : fData.results ?? [])
      setTowers(Array.isArray(tData) ? tData : tData.results ?? [])
    } catch { toast.error('Failed to load floors') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const towerMap = Object.fromEntries(towers.map(t => [t.id, t]))
  const changeView = v => { setView(v); localStorage.setItem('kst-floors-view', v) }

  const handleCreate = async data => {
    setSaving(true)
    try { await coreApi.floors.create(data); toast.success('Floor created'); setFormModal(null); load() }
    catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to create floor') }
    finally { setSaving(false) }
  }
  const handleEdit = async data => {
    setSaving(true)
    try { await coreApi.floors.update(formModal.floor.id, data); toast.success('Floor updated'); setFormModal(null); load() }
    catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to update floor') }
    finally { setSaving(false) }
  }
  const handleDelete = async () => {
    setDeleting(true)
    try { await coreApi.floors.delete(deleteModal.id); toast.success(`Floor ${deleteModal.name} deleted`); setDeleteModal(null); load() }
    catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete — may have zones') }
    finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Physical" title="Floors" subtitle="Floors within towers" actions={<button style={btnPrimary} onClick={() => setFormModal({ floor: null })}>+ New Floor</button>} />
      {loading ? <Loader /> : <FloorList floors={floors} towerMap={towerMap} view={view} setView={changeView} onEdit={f => setFormModal({ floor: f })} onDelete={f => setDeleteModal({ id: f.id, name: `Floor ${f.floor_number}` })} loading={loading} />}
      {formModal && <FloorForm initial={formModal.floor} towers={towers} onSave={formModal.floor ? handleEdit : handleCreate} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete ${deleteModal.name}?`} description="This will delete the floor and all zones, units and rooms within it." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}

function Loader() {
  return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div>
}
