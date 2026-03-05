import { useState, useEffect, useCallback } from 'react'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { ZoneList } from './ZoneList'
import { ZoneForm } from './ZoneForm'

const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

export default function ZonesPage() {
  const { toast } = useToast()
  const [zones, setZones] = useState([])
  const [floors, setFloors] = useState([])
  const [towers, setTowers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-zones-view') || 'grid')
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [zD, fD, tD] = await Promise.all([coreApi.zones.list(), coreApi.floors.list(), coreApi.towers.list()])
      setZones(Array.isArray(zD) ? zD : zD.results ?? [])
      setFloors(Array.isArray(fD) ? fD : fD.results ?? [])
      setTowers(Array.isArray(tD) ? tD : tD.results ?? [])
    } catch { toast.error('Failed to load zones') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const towerMap = Object.fromEntries(towers.map(t => [t.id, t.name]))
  const floorLabel = id => { const f = floors.find(x => x.id === id); return f ? `Floor ${f.floor_number} — ${towerMap[f.tower] ?? ''}` : `Floor #${id}` }
  const floorMap = Object.fromEntries(floors.map(f => [f.id, towerMap[f.tower] ?? '']))
  const changeView = v => { setView(v); localStorage.setItem('kst-zones-view', v) }

  const handleCreate = async data => { setSaving(true); try { await coreApi.zones.create(data); toast.success('Zone created'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to create zone') } finally { setSaving(false) } }
  const handleEdit = async data => { setSaving(true); try { await coreApi.zones.update(formModal.zone.id, data); toast.success('Zone updated'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to update zone') } finally { setSaving(false) } }
  const handleDelete = async () => { setDeleting(true); try { await coreApi.zones.delete(deleteModal.id); toast.success(`Zone "${deleteModal.name}" deleted`); setDeleteModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') } finally { setDeleting(false) } }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Physical" title="Zones" subtitle="Wings, blocks or areas within floors" actions={<button style={btnP} onClick={() => setFormModal({ zone: null })}>+ New Zone</button>} />
      {loading ? <Loader /> : <ZoneList zones={zones} floorLabel={floorLabel} view={view} setView={changeView} onEdit={z => setFormModal({ zone: z })} onDelete={z => setDeleteModal({ id: z.id, name: z.label })} loading={loading} />}
      {formModal && <ZoneForm initial={formModal.zone} floors={floors} floorMap={floorMap} onSave={formModal.zone ? handleEdit : handleCreate} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete Zone "${deleteModal.name}"?`} description="All units and rooms within this zone will also be deleted." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}
function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
