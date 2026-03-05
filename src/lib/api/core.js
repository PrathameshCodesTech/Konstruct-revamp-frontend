import client from './client'

export const coreApi = {
  /** Node Types */
  nodeTypes: {
    list: () => client.get('/core/node-types/').then(r => r.data),
    create: (payload) => client.post('/core/node-types/', payload).then(r => r.data),
    get: (id) => client.get(`/core/node-types/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/node-types/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/node-types/${id}/`),
  },

  /** Project Nodes */
  nodes: {
    list: (params) => client.get('/core/nodes/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/nodes/', payload).then(r => r.data),
    get: (id) => client.get(`/core/nodes/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/nodes/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/nodes/${id}/`),
    children: (id) => client.get(`/core/nodes/${id}/children/`).then(r => r.data),
    descendants: (id) => client.get(`/core/nodes/${id}/descendants/`).then(r => r.data),
  },

  /** Towers */
  towers: {
    list: (params) => client.get('/core/towers/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/towers/', payload).then(r => r.data),
    get: (id) => client.get(`/core/towers/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/towers/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/towers/${id}/`),
  },

  /** Floors */
  floors: {
    list: (params) => client.get('/core/floors/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/floors/', payload).then(r => r.data),
    get: (id) => client.get(`/core/floors/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/floors/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/floors/${id}/`),
  },

  /** Zones */
  zones: {
    list: (params) => client.get('/core/zones/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/zones/', payload).then(r => r.data),
    get: (id) => client.get(`/core/zones/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/zones/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/zones/${id}/`),
  },

  /** Units */
  units: {
    list: (params) => client.get('/core/units/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/units/', payload).then(r => r.data),
    get: (id) => client.get(`/core/units/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/units/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/units/${id}/`),
  },

  /** Rooms */
  rooms: {
    list: (params) => client.get('/core/rooms/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/rooms/', payload).then(r => r.data),
    get: (id) => client.get(`/core/rooms/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/rooms/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/rooms/${id}/`),
  },

  /** Stage Physical Mappings */
  stageMappings: {
    list: (params) => client.get('/core/stage-mappings/', { params }).then(r => r.data),
    create: (payload) => client.post('/core/stage-mappings/', payload).then(r => r.data),
    get: (id) => client.get(`/core/stage-mappings/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/core/stage-mappings/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/core/stage-mappings/${id}/`),
  },
}
