import { useState, useEffect, useCallback } from 'react'
import { coreApi } from '../../lib/api/core'
import { useToast } from '../../contexts/ToastContext'
import { PageHeader } from '../../components/ui/PageHeader'
import { DeleteModal } from '../../components/ui/DeleteModal'
import { MappingList } from './MappingList'
import { MappingForm } from './MappingForm'

const btnP = {
  padding: '9px 20px', background: 'var(--primary)', color: 'var(--primary-foreground)',
  border: '2px solid var(--primary)', borderRadius: 'var(--radius)',
  fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: '700',
  textTransform: 'uppercase', letterSpacing: '0.5px', cursor: 'pointer',
  boxShadow: `var(--shadow-offset-x) var(--shadow-offset-y) 0px var(--shadow-color)`,
}

export default function StageMappingsPage() {
  const { toast } = useToast()
  const [mappings, setMappings] = useState([])
  const [contextNodes, setContextNodes] = useState([])
  const [physicalNodes, setPhysicalNodes] = useState([])
  const [nodeMap, setNodeMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [view, setView] = useState(() => localStorage.getItem('kst-stagemappings-view') || 'grid')
  const [formModal, setFormModal] = useState(null)   // null | { mapping: null|obj }
  const [deleteModal, setDeleteModal] = useState(null) // null | { id, label }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [mData, nData, tData, twData] = await Promise.all([
        coreApi.stageMappings.list(),
        coreApi.nodes.list(),
        coreApi.nodeTypes.list(),
        coreApi.towers.list(),
      ])
      const maps   = Array.isArray(mData)  ? mData  : mData.results  ?? []
      const nodes  = Array.isArray(nData)  ? nData  : nData.results  ?? []
      const types  = Array.isArray(tData)  ? tData  : tData.results  ?? []
      const towers = Array.isArray(twData) ? twData : twData.results ?? []

      const typeById     = Object.fromEntries(types.map(t => [t.id, t]))
      const nMap         = Object.fromEntries(nodes.map(n => [n.id, n]))
      const towerNodeIds = new Set(towers.map(t => t.node))

      setMappings(maps)
      setNodeMap(nMap)
      setContextNodes(nodes.filter(n => typeById[n.node_type]?.is_checklist_context))
      // Only show the actual tower root nodes — not the auto-created Floor/Zone/Unit/Room nodes
      // that incorrectly inherit is_physical_root=True from the Physical Tower node_type
      setPhysicalNodes(nodes.filter(n => towerNodeIds.has(n.id)))
    } catch {
      toast.error('Failed to load stage mappings')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => { load() }, [load])

  const nodeName = id => nodeMap[id]?.name ?? `Node #${id}`
  const changeView = v => { setView(v); localStorage.setItem('kst-stagemappings-view', v) }

  const handleCreate = async data => {
    setSaving(true)
    try {
      await coreApi.stageMappings.create(data)
      toast.success('Mapping created')
      setFormModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? Object.values(e.response?.data ?? {})[0]?.[0] ?? 'Failed to create mapping')
    } finally { setSaving(false) }
  }

  const handleEdit = async data => {
    setSaving(true)
    try {
      await coreApi.stageMappings.update(formModal.mapping.id, data)
      toast.success('Mapping updated')
      setFormModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? 'Failed to update mapping')
    } finally { setSaving(false) }
  }

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await coreApi.stageMappings.delete(deleteModal.id)
      toast.success('Mapping deleted')
      setDeleteModal(null)
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail ?? 'Cannot delete mapping')
    } finally { setDeleting(false) }
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1200, margin: '0 auto' }}>
      <PageHeader
        eyebrow="Configuration"
        title="Stage Mappings"
        subtitle="Link construction stage nodes to physical tower nodes with boundary scoping"
        actions={<button style={btnP} onClick={() => setFormModal({ mapping: null })}>+ New Mapping</button>}
      />

      {loading ? <Loader /> : (
        <MappingList
          mappings={mappings}
          nodeName={nodeName}
          view={view}
          setView={changeView}
          onEdit={m => setFormModal({ mapping: m })}
          onDelete={m => setDeleteModal({ id: m.id, label: `${nodeName(m.context_node)} → ${nodeName(m.physical_node)}` })}
          loading={loading}
        />
      )}

      {formModal && (
        <MappingForm
          initial={formModal.mapping}
          contextNodes={contextNodes}
          physicalNodes={physicalNodes}
          onSave={formModal.mapping ? handleEdit : handleCreate}
          onClose={() => setFormModal(null)}
          loading={saving}
        />
      )}

      {deleteModal && (
        <DeleteModal
          title={`Delete mapping?`}
          description={`"${deleteModal.label}" will be permanently removed.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteModal(null)}
          loading={deleting}
        />
      )}
    </div>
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
