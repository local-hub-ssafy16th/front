export interface TourismCategory {
  content_type_id: string
  name: string
  icon: string
}

export const TOURISM_CATEGORIES: TourismCategory[] = [
  { content_type_id: '12', name: '관광지', icon: '🏞️' },
  { content_type_id: '28', name: '레포츠', icon: '🏃' },
  { content_type_id: '14', name: '문화시설', icon: '🏛️' },
  { content_type_id: '38', name: '쇼핑', icon: '🛍️' },
  { content_type_id: '32', name: '숙박', icon: '🛏️' },
  { content_type_id: '25', name: '여행코스', icon: '🗺️' },
  { content_type_id: '15', name: '축제공연행사', icon: '🎪' },
]
