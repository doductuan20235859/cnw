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

export const listJourneys = async () => (await api.get('/journeys')).data.slots
export const getJourney = async id => (await api.get('/journeys/'+id)).data.save
export const createJourney = async (player,challenge) => (await api.post('/journeys',{player,challenge})).data.save
export const editPlayer = async ({id,revision},player) => (await api.put('/journeys/'+id+'/player',{revision,player})).data.save
export const selectJourney = async ({id,revision}) => (await api.post('/journeys/'+id+'/select',{revision})).data.save
export const play = async ({id,revision},command,args) =>
  (await api.post('/journeys/'+id+'/commands',{revision,command,args})).data

export const getLeaderboard = async (page = 1, limit = 20) =>
  (await api.get('/leaderboard', { params: { page, limit } })).data

export function apiError(error) {
  const message = error.response?.data?.message
  if (typeof message === 'string') return message
  return 'Không kết nối được API. Hãy kiểm tra máy chủ và thử lại.'
}
