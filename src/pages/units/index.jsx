import { useState, useEffect, useCallback } from 'react'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { UnitList } from './UnitList'
import { UnitForm } from './UnitForm'

const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

export default function UnitsPage() {
  const { toast } = useToast()
  const [units, setUnits] = useState([])
  const [zones, setZones] = useState([])
  const [floors, setFloors] = useState([])
  const [towers, setTowers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-units-view') || 'grid')
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [uD, zD, fD, tD] = await Promise.all([coreApi.units.list(), coreApi.zones.list(), coreApi.floors.list(), coreApi.towers.list()])
      setUnits(Array.isArray(uD) ? uD : uD.results ?? [])
      setZones(Array.isArray(zD) ? zD : zD.results ?? [])
      setFloors(Array.isArray(fD) ? fD : fD.results ?? [])
      setTowers(Array.isArray(tD) ? tD : tD.results ?? [])
    } catch { toast.error('Failed to load units') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const towerMap = Object.fromEntries(towers.map(t => [t.id, t.name]))
  const floorMap = Object.fromEntries(floors.map(f => [f.id, f]))
  const zoneLabel = id => { const z = zones.find(x => x.id === id); if (!z) return `Zone #${id}`; const f = floorMap[z.floor]; return `${z.label} · Floor ${f?.floor_number ?? '?'} · ${towerMap[f?.tower] ?? ''}` }
  const changeView = v => { setView(v); localStorage.setItem('kst-units-view', v) }

  const handleCreate = async data => { setSaving(true); try { await coreApi.units.create(data); toast.success('Unit created'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to create unit') } finally { setSaving(false) } }
  const handleEdit = async data => { setSaving(true); try { await coreApi.units.update(formModal.unit.id, data); toast.success('Unit updated'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to update unit') } finally { setSaving(false) } }
  const handleDelete = async () => { setDeleting(true); try { await coreApi.units.delete(deleteModal.id); toast.success(`Unit "${deleteModal.name}" deleted`); setDeleteModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') } finally { setDeleting(false) } }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Physical" title="Units" subtitle="Apartments and units within zones" actions={<button style={btnP} onClick={() => setFormModal({ unit: null })}>+ New Unit</button>} />
      {loading ? <Loader /> : <UnitList units={units} zoneLabel={zoneLabel} view={view} setView={changeView} onEdit={u => setFormModal({ unit: u })} onDelete={u => setDeleteModal({ id: u.id, name: u.unit_number })} loading={loading} />}
      {formModal && <UnitForm initial={formModal.unit} zones={zones} zoneLabel={zoneLabel} onSave={formModal.unit ? handleEdit : handleCreate} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete Unit "${deleteModal.name}"?`} description="All rooms within this unit will also be deleted." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}
function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
