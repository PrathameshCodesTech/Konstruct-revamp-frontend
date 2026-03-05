import { useState, useEffect, useCallback } from 'react'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { RoomList } from './RoomList'
import { RoomForm } from './RoomForm'

const btnP = { padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)', border: '2px solid var(--primary)', borderRadius: 'var(--radius)', fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer', boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)` }

export default function RoomsPage() {
  const { toast } = useToast()
  const [rooms, setRooms] = useState([])
  const [units, setUnits] = useState([])
  const [zones, setZones] = useState([])
  const [floors, setFloors] = useState([])
  const [towers, setTowers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-rooms-view') || 'grid')
  const [formModal, setFormModal] = useState(null)
  const [deleteModal, setDeleteModal] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [rD, uD, zD, fD, tD] = await Promise.all([
        coreApi.rooms.list(), coreApi.units.list(), coreApi.zones.list(),
        coreApi.floors.list(), coreApi.towers.list(),
      ])
      setRooms(Array.isArray(rD) ? rD : rD.results ?? [])
      setUnits(Array.isArray(uD) ? uD : uD.results ?? [])
      setZones(Array.isArray(zD) ? zD : zD.results ?? [])
      setFloors(Array.isArray(fD) ? fD : fD.results ?? [])
      setTowers(Array.isArray(tD) ? tD : tD.results ?? [])
    } catch { toast.error('Failed to load rooms') }
    finally { setLoading(false) }
  }, [toast])

  useEffect(() => { load() }, [load])

  const towerMap = Object.fromEntries(towers.map(t => [t.id, t.name]))
  const floorMap = Object.fromEntries(floors.map(f => [f.id, f]))
  const zoneMap = Object.fromEntries(zones.map(z => [z.id, z]))
  const unitMap = Object.fromEntries(units.map(u => [u.id, u]))

  const unitLabel = unitOrId => {
    const u = typeof unitOrId === 'object' ? unitOrId : unitMap[unitOrId]
    if (!u) return `Unit #${unitOrId}`
    const z = zoneMap[u.zone]
    const f = z ? floorMap[z.floor] : null
    return `${u.unit_number} · ${z?.label ?? '?'} · Fl.${f?.floor_number ?? '?'} · ${towerMap[f?.tower] ?? ''}`
  }

  const changeView = v => { setView(v); localStorage.setItem('kst-rooms-view', v) }

  const handleCreate = async data => { setSaving(true); try { await coreApi.rooms.create(data); toast.success('Room created'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to create room') } finally { setSaving(false) } }
  const handleEdit = async data => { setSaving(true); try { await coreApi.rooms.update(formModal.room.id, data); toast.success('Room updated'); setFormModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Failed to update room') } finally { setSaving(false) } }
  const handleDelete = async () => { setDeleting(true); try { await coreApi.rooms.delete(deleteModal.id); toast.success(`Room "${deleteModal.name}" deleted`); setDeleteModal(null); load() } catch (e) { toast.error(e.response?.data?.detail ?? 'Cannot delete') } finally { setDeleting(false) } }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader eyebrow="Physical" title="Rooms" subtitle="Individual rooms within units" actions={<button style={btnP} onClick={() => setFormModal({ room: null })}>+ New Room</button>} />
      {loading ? <Loader /> : <RoomList rooms={rooms} unitLabel={unitLabel} view={view} setView={changeView} onEdit={r => setFormModal({ room: r })} onDelete={r => setDeleteModal({ id: r.id, name: r.name })} loading={loading} />}
      {formModal && <RoomForm initial={formModal.room} units={units} unitLabel={unitLabel} onSave={formModal.room ? handleEdit : handleCreate} onClose={() => setFormModal(null)} loading={saving} />}
      {deleteModal && <DeleteModal title={`Delete Room "${deleteModal.name}"?`} description="This will permanently delete the room." onConfirm={handleDelete} onCancel={() => setDeleteModal(null)} loading={deleting} />}
    </div>
  )
}

function Loader() { return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}><div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} /><span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading…</span><style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style></div> }
