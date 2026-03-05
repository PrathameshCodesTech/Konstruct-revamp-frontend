import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { TowerList } from './TowerList'
import { TowerForm } from './TowerForm'

const btnPrimary = {
  padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)',
  border: '2px solid var(--primary)', borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
  boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
}

export default function TowersPage() {
  const { toast } = useToast()
  const navigate = useNavigate()
  const [towers, setTowers] = useState([])
  const [physicalNodes, setPhysicalNodes] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-towers-view') || 'grid')
  const [formModal, setFormModal] = useState(null)   // null | { tower: null|obj }
  const [deleteModal, setDeleteModal] = useState(null) // null | { id, name }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [tData, nData] = await Promise.all([
        coreApi.towers.list(),
        coreApi.nodes.list(),
      ])
      const towers = Array.isArray(tData) ? tData : tData.results ?? []
      const nodes  = Array.isArray(nData) ? nData : nData.results ?? []
      setTowers(towers)
      // Fetch node types to filter physical_root nodes
      const types = await coreApi.nodeTypes.list()
      const typeArr = Array.isArray(types) ? types : types.results ?? []
      const physRootTypeIds = new Set(typeArr.filter(t => t.is_physical_root).map(t => t.id))
      setPhysicalNodes(nodes.filter(n => physRootTypeIds.has(n.node_type)))
    } catch (e) {
      toast.error('Failed to load towers')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => { load() }, [load])

  const changeView = (v) => { setView(v); localStorage.setItem('kst-towers-view', v) }

  const handleCreate = async (data) => {
    setSaving(true)
    try {
      await coreApi.towers.create(data)
      toast.success('Tower created successfully')
      setFormModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? Object.values(e.response?.data ?? {})[0]?.[0] ?? 'Failed to create tower')
    } finally { setSaving(false) }
  }

  const handleEdit = async (data) => {
    setSaving(true)
    try {
      await coreApi.towers.update(formModal.tower.id, data)
      toast.success('Tower updated successfully')
      setFormModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? 'Failed to update tower')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await coreApi.towers.delete(deleteModal.id)
      toast.success(`Tower "${deleteModal.name}" deleted`)
      setDeleteModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? 'Cannot delete — may have dependent floors')
    } finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader
        eyebrow="Physical"
        title="Towers"
        subtitle="Physical building structures linked to project nodes"
        actions={<button style={btnPrimary} onClick={() => setFormModal({ tower: null })}>+ New Tower</button>}
      />

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 200, gap: 12 }}>
          <div style={{ width: 28, height: 28, border: '3px solid var(--muted)', borderTop: '3px solid var(--primary)', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--muted-foreground)' }}>Loading towers…</span>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      ) : (
        <TowerList towers={towers} view={view} setView={changeView} onEdit={t => setFormModal({ tower: t })} onDelete={t => setDeleteModal({ id: t.id, name: t.name })} onOpenTree={t => navigate(`/dashboard/nodes?root=${t.node}`)} loading={loading} />
      )}

      {formModal && (
        <TowerForm
          initial={formModal.tower}
          physicalNodes={physicalNodes}
          onSave={formModal.tower ? handleEdit : handleCreate}
          onClose={() => setFormModal(null)}
          loading={saving}
        />
      )}

      {deleteModal && (
        <DeleteModal
          title={`Delete "${deleteModal.name}"?`}
          description="This will permanently delete the tower and all associated floors, zones, units and rooms."
          onConfirm={handleDelete}
          onCancel={() => setDeleteModal(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
