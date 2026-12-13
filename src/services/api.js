import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 5000,
  headers: { 'X-XKLD-Client': 'web' },
})

export const getSession = async () => (await api.get('/auth/session')).data.user
export const signIn = async (credentials) => (await api.post('/auth/login', credentials)).data.user
export const register = async (credentials) => (await api.post('/auth/register', credentials)).data.user
export const signOut = () => api.post('/auth/logout')
export const getSave = async () => (await api.get('/save')).data.save
export const saveDraft = async (draft, version) => (await api.put('/save', { draft, ...version })).data.save
export const submitCommand = async (command, value, version) => (await api.post('/save/command', { command, value, ...version })).data.save
export const deleteSave = (version) => api.delete('/save', { data: version })

export function apiError(error) {
  const message = error.response?.data?.message
  if (typeof message === 'string') return message
  return 'Không kết nối được API. Hãy kiểm tra máy chủ và thử lại.'
}
