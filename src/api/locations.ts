import { http } from './http'
import type { LocationDetail, LocationListResponse, LocationQuery } from '@/types/location'
import { getLocationDetailMock, getLocationsMock } from './locations.mock'

export function getLocationsFromApi(query: LocationQuery) {
  return http
    .get<LocationListResponse>('/locations', { params: query })
    .then((res) => res.data)
}

export function getLocations(query: LocationQuery) {
  return getLocationsMock(query)
}

export function getLocationDetailFromApi(contentId: string) {
  return http
    .get<LocationDetail>(`/locations/${contentId}`)
    .then((res) => res.data)
}

export function getLocationDetail(contentId: string) {
  return getLocationDetailMock(contentId)
}
