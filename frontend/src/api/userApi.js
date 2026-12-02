import api from './axios'

// ADMIN
export const getAgents = () =>
  api.get('/users/agents').then((res) => res.data)