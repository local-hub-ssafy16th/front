export interface PageMeta {
  page: number
  size: number
  total: number
  total_pages: number
}

export interface LocationListItem {
  content_id: string
  content_type_id: string
  content_type_name: string
  title: string
  addr1: string | null
  addr2: string | null
  sigungu_name: string | null
  firstimage: string | null
  firstimage2: string | null
  mapx: number | null
  mapy: number | null
}

export interface LocationListResponse extends PageMeta {
  items: LocationListItem[]
}

export interface DataSource {
  provider: string
  dataset: string
  url: string
  license: string
}

export interface LocationDetail extends LocationListItem {
  zipcode: string | null
  tel: string | null
  mlevel: string | null
  l_dong_regn_cd: string | null
  l_dong_signgu_cd: string | null
  lcls_systm1: string | null
  lcls_systm2: string | null
  lcls_systm3: string | null
  cpyrht_div_cd: string | null
  createdtime: string | null
  modifiedtime: string | null
  source: DataSource
}

export interface LocationQuery {
  content_type_id?: string
  sigungu?: string
  keyword?: string
  page?: number
  size?: number
}
