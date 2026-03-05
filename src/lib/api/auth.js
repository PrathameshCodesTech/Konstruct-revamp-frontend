import axios from 'axios'
import client from './client'

const BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const authApi = {
  /** POST /api/accounts/login/ → { access, refresh, username } */
  login: async (username, password) => {
    const { data } = await axios.post(`${BASE_URL}/accounts/login/`, { username, password })
    return data
  },

  /** POST /api/accounts/logout/ */
  logout: async () => {
    await client.post('/accounts/logout/')
  },

  /** GET /api/accounts/me/ */
  me: async () => {
    const { data } = await client.get('/accounts/me/')
    return data
  },

  /** GET /api/accounts/me/memberships/ */
  memberships: async () => {
    const { data } = await client.get('/accounts/me/memberships/')
    return data
  },

  /** POST /api/accounts/me/select-scope/ */
  selectScope: async (membershipId) => {
    const { data } = await client.post('/accounts/me/select-scope/', { membership_id: membershipId })
    return data
  },

  /** CRUD: Permissions */
  permissions: {
    list: () => client.get('/accounts/permissions/').then(r => r.data),
    create: (payload) => client.post('/accounts/permissions/', payload).then(r => r.data),
    get: (id) => client.get(`/accounts/permissions/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/accounts/permissions/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/accounts/permissions/${id}/`),
  },

  /** CRUD: Roles */
  roles: {
    list: () => client.get('/accounts/roles/').then(r => r.data),
    create: (payload) => client.post('/accounts/roles/', payload).then(r => r.data),
    get: (id) => client.get(`/accounts/roles/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/accounts/roles/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/accounts/roles/${id}/`),
  },

  /** CRUD: Memberships */
  memberships_admin: {
    list: () => client.get('/accounts/memberships/').then(r => r.data),
    create: (payload) => client.post('/accounts/memberships/', payload).then(r => r.data),
    get: (id) => client.get(`/accounts/memberships/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/accounts/memberships/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/accounts/memberships/${id}/`),
  },

  /** CRUD: Users */
  users: {
    list: () => client.get('/accounts/users/').then(r => r.data),
    create: (payload) => client.post('/accounts/users/', payload).then(r => r.data),
    get: (id) => client.get(`/accounts/users/${id}/`).then(r => r.data),
    update: (id, payload) => client.patch(`/accounts/users/${id}/`, payload).then(r => r.data),
    delete: (id) => client.delete(`/accounts/users/${id}/`),
  },
}
