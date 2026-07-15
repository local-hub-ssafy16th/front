import type {
  DataSource,
  LocationDetail,
  LocationListItem,
  LocationListResponse,
  LocationQuery,
} from '@/types/location'
import { TOURISM_CATEGORIES } from '@/constants/tourismCategory'
import { SEOUL_SIGUNGU } from '@/constants/sigungu'

interface MockLocation extends LocationListItem {
  sigunguCode: string
}

function categoryName(contentTypeId: string) {
  return TOURISM_CATEGORIES.find((category) => category.content_type_id === contentTypeId)?.name ?? ''
}

function sigunguName(code: string) {
  return SEOUL_SIGUNGU.find((sigungu) => sigungu.code === code)?.name ?? null
}

const SAMPLE_PLACES: { contentTypeId: string; title: string; sigunguCode: string; hasImage: boolean }[] = [
  { contentTypeId: '12', title: '양화한강공원', sigunguCode: '560', hasImage: true },
  { contentTypeId: '12', title: '경복궁', sigunguCode: '110', hasImage: true },
  { contentTypeId: '12', title: '남산서울타워', sigunguCode: '140', hasImage: true },
  { contentTypeId: '12', title: '북서울꿈의숲', sigunguCode: '305', hasImage: false },
  { contentTypeId: '28', title: '잠실종합운동장', sigunguCode: '710', hasImage: true },
  { contentTypeId: '28', title: '한강 자전거길', sigunguCode: '590', hasImage: false },
  { contentTypeId: '28', title: '올림픽공원 스포츠센터', sigunguCode: '710', hasImage: true },
  { contentTypeId: '14', title: '국립중앙박물관', sigunguCode: '740', hasImage: true },
  { contentTypeId: '14', title: '예술의전당', sigunguCode: '650', hasImage: true },
  { contentTypeId: '14', title: '서울시립미술관', sigunguCode: '140', hasImage: false },
  { contentTypeId: '38', title: '명동거리', sigunguCode: '140', hasImage: true },
  { contentTypeId: '38', title: '동대문디자인플라자', sigunguCode: '230', hasImage: true },
  { contentTypeId: '38', title: '가로수길', sigunguCode: '680', hasImage: false },
  { contentTypeId: '32', title: '서울 신라호텔', sigunguCode: '140', hasImage: true },
  { contentTypeId: '32', title: '롯데호텔월드', sigunguCode: '710', hasImage: false },
  { contentTypeId: '25', title: '한양도성 순성길', sigunguCode: '110', hasImage: false },
  { contentTypeId: '25', title: '서울숲 산책 코스', sigunguCode: '230', hasImage: true },
  { contentTypeId: '15', title: '한강 불꽃축제', sigunguCode: '560', hasImage: true },
  { contentTypeId: '15', title: '서울거리예술축제', sigunguCode: '140', hasImage: true },
]

// 여행코스(25)는 실제 데이터에서도 addr1/zipcode가 비어있는 경우가 많아 그 특성을 재현한다.
const MOCK_LOCATIONS: MockLocation[] = SAMPLE_PLACES.map((place, index) => ({
  content_id: `mock-${index + 1}`,
  content_type_id: place.contentTypeId,
  content_type_name: categoryName(place.contentTypeId),
  title: place.title,
  addr1: place.contentTypeId === '25' ? null : `서울특별시 ${sigunguName(place.sigunguCode)} 어딘가 123`,
  addr2: null,
  sigungu_name: sigunguName(place.sigunguCode),
  firstimage: place.hasImage
    ? `https://picsum.photos/seed/${place.contentTypeId}-${index}/480/320`
    : null,
  firstimage2: null,
  mapx: 126.9 + index * 0.01,
  mapy: 37.5 + index * 0.01,
  sigunguCode: place.sigunguCode,
}))

const MOCK_SOURCE: DataSource = {
  provider: '한국관광공사',
  dataset: '국문 관광정보 서비스 (TourAPI 4.0)',
  url: 'https://www.data.go.kr/data/15101578/openapi.do',
  license: '공공누리 제3유형',
}

const MOCK_DELAY_MS = 300

export function getLocationsMock(query: LocationQuery): Promise<LocationListResponse> {
  const page = query.page ?? 1
  const size = query.size ?? 10

  const filtered = MOCK_LOCATIONS.filter((location) => {
    if (query.content_type_id && location.content_type_id !== query.content_type_id) return false
    if (query.sigungu && location.sigunguCode !== query.sigungu) return false
    if (query.keyword && !location.title.toLowerCase().includes(query.keyword.toLowerCase())) {
      return false
    }
    return true
  })

  const total = filtered.length
  const start = (page - 1) * size
  const items = filtered.slice(start, start + size)

  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        items,
        page,
        size,
        total,
        total_pages: Math.max(1, Math.ceil(total / size)),
      })
    }, MOCK_DELAY_MS)
  })
}

export function getLocationDetailMock(contentId: string): Promise<LocationDetail> {
  const location = MOCK_LOCATIONS.find((item) => item.content_id === contentId)

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (!location) {
        reject(new Error('LOCATION_NOT_FOUND'))
        return
      }

      const isFestival = location.content_type_id === '15'

      resolve({
        ...location,
        zipcode: location.addr1 ? '04524' : null,
        tel: isFestival ? '02-1234-5678' : null,
        mlevel: '6',
        l_dong_regn_cd: '11',
        l_dong_signgu_cd: location.sigunguCode,
        lcls_systm1: 'AA',
        lcls_systm2: 'AA01',
        lcls_systm3: 'AA010100',
        cpyrht_div_cd: 'Type3',
        createdtime: '20240101120000',
        modifiedtime: '20260701120000',
        source: MOCK_SOURCE,
      })
    }, MOCK_DELAY_MS)
  })
}
