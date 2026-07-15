import type { PostCategory } from '@/types/post'

export interface PostCategoryOption {
  value: PostCategory | ''
  label: string
}

export const POST_CATEGORIES: PostCategoryOption[] = [
  { value: '', label: '전체' },
  { value: 'tour', label: '관광지' },
  { value: 'food', label: '맛집' },
  { value: 'festival', label: '축제·행사' },
]

export function postCategoryLabel(category: PostCategory): string {
  return POST_CATEGORIES.find((option) => option.value === category)?.label ?? category
}
