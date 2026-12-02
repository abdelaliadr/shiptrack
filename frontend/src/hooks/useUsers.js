import { useQuery } from '@tanstack/react-query'
import { getAgents } from '../api/userApi'

export const useAgents = () =>
  useQuery({ queryKey: ['agents'], queryFn: getAgents })