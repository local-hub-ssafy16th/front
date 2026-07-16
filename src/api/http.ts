import axios from 'axios'
import { getClientId } from '@/utils/clientId'

export const http = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/api`,
})

http.defaults.headers.common['X-Client-Id'] = getClientId()
