import type {
  ImageMeta,
  LikeResponse,
  PostCreatePayload,
  PostDetail,
  PostListResponse,
  PostQuery,
  PostUpdatePayload,
} from '@/types/post'
import type {
  Comment,
  CommentCreatePayload,
  CommentListResponse,
  CommentUpdatePayload,
} from '@/types/comment'

const MOCK_DELAY_MS = 250

function mockError(code: string, message: string) {
  const error = new Error(message) as Error & { isAxiosError: boolean; response: unknown }
  error.isAxiosError = true
  error.response = { data: { detail: { code, message } } }
  return error
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), MOCK_DELAY_MS))
}

interface MockPost extends PostDetail {
  password: string
}

interface MockComment extends Comment {
  password: string
}

let imageIdSeq = 1

function makeImage(seed: string): ImageMeta {
  const id = imageIdSeq++
  return {
    id,
    url: `https://picsum.photos/seed/${seed}${id}/480/320`,
    filename: `${seed}.jpg`,
    content_type: 'image/jpeg',
    size_bytes: 180000,
    width: 480,
    height: 320,
    sort_order: 0,
  }
}

function fileToImage(file: File, sortOrder: number): ImageMeta {
  return {
    id: imageIdSeq++,
    url: URL.createObjectURL(file),
    filename: file.name,
    content_type: file.type,
    size_bytes: file.size,
    width: null,
    height: null,
    sort_order: sortOrder,
  }
}

const posts: MockPost[] = [
  {
    id: 1,
    category: 'tour',
    title: '양화한강공원 야경 좋네요',
    content: '저녁 8시쯤 가면 사람도 적고 좋습니다. 강바람 쐬면서 산책하기 딱이에요.',
    password: '1234',
    view_count: 152,
    like_count: 24,
    comment_count: 0,
    thumbnail_url: null,
    liked: false,
    images: [],
    created_at: '2026-07-10T14:03:22',
    updated_at: '2026-07-10T14:03:22',
  },
  {
    id: 2,
    category: 'tour',
    title: '경복궁 근처 주차 꿀팁',
    content: '경복궁 서쪽 주차장이 상대적으로 여유 있어요. 참고하세요.',
    password: '1234',
    view_count: 88,
    like_count: 5,
    comment_count: 0,
    thumbnail_url: null,
    liked: false,
    images: [makeImage('gyeongbok')],
    created_at: '2026-07-09T09:12:00',
    updated_at: '2026-07-09T09:12:00',
  },
  {
    id: 3,
    category: 'food',
    title: '강남 맛집 아시는 분?',
    content: '회사 회식 장소 추천 좀 부탁드려요. 인원은 8명입니다.',
    password: '1234',
    view_count: 240,
    like_count: 12,
    comment_count: 0,
    thumbnail_url: null,
    liked: false,
    images: [],
    created_at: '2026-07-11T11:30:00',
    updated_at: '2026-07-11T11:30:00',
  },
  {
    id: 4,
    category: 'food',
    title: '분리수거 요일 바뀌었나요?',
    content: '이번 주부터 재활용 요일이 바뀐 것 같은데 확인해주실 분?',
    password: '1234',
    view_count: 34,
    like_count: 1,
    comment_count: 0,
    thumbnail_url: null,
    liked: false,
    images: [],
    created_at: '2026-07-08T18:20:00',
    updated_at: '2026-07-08T18:20:00',
  },
  {
    id: 5,
    category: 'festival',
    title: '한강 불꽃축제 명당 자리 공유해요',
    content: '작년에 가봤는데 여의도 쪽보다 반포 쪽이 훨씬 여유 있었어요.',
    password: '1234',
    view_count: 512,
    like_count: 63,
    comment_count: 0,
    thumbnail_url: null,
    liked: true,
    images: [makeImage('fireworks-a'), makeImage('fireworks-b')],
    created_at: '2026-07-12T20:00:00',
    updated_at: '2026-07-12T20:00:00',
  },
  {
    id: 6,
    category: 'festival',
    title: '이번 주 동네 청소 같이 하실 분?',
    content: '토요일 오전 10시에 공원 앞에서 모이려고 합니다.',
    password: '1234',
    view_count: 41,
    like_count: 3,
    comment_count: 0,
    thumbnail_url: null,
    liked: false,
    images: [],
    created_at: '2026-07-07T08:00:00',
    updated_at: '2026-07-07T08:00:00',
  },
]

posts.forEach((post) => {
  if (post.images[0]) post.thumbnail_url = post.images[0].url
})

const comments: MockComment[] = [
  {
    id: 1,
    post_id: 1,
    content: '저도 어제 다녀왔어요! 진짜 좋더라고요.',
    password: '1234',
    created_at: '2026-07-10T18:00:00',
    updated_at: '2026-07-10T18:00:00',
  },
  {
    id: 2,
    post_id: 1,
    content: '주차는 어디에 하셨어요?',
    password: '1234',
    created_at: '2026-07-10T19:10:00',
    updated_at: '2026-07-10T19:10:00',
  },
  {
    id: 3,
    post_id: 5,
    content: '반포 쪽 몇 시부터 자리 잡으셨나요?',
    password: '1234',
    created_at: '2026-07-12T21:00:00',
    updated_at: '2026-07-12T21:00:00',
  },
]

function syncCommentCount(postId: number) {
  const post = posts.find((item) => item.id === postId)
  if (post) post.comment_count = comments.filter((comment) => comment.post_id === postId).length
}

posts.forEach((post) => syncCommentCount(post.id))

let nextPostId = Math.max(...posts.map((post) => post.id)) + 1
let nextCommentId = Math.max(...comments.map((comment) => comment.id)) + 1
const viewedPostIds = new Set<number>()

function toListItem(post: MockPost) {
  const { password: _password, content: _content, liked: _liked, images: _images, ...rest } = post
  return { ...rest }
}

// ---------- posts ----------

export function getPostsMock(query: PostQuery): Promise<PostListResponse> {
  const category = query.category
  const keyword = query.keyword?.toLowerCase()
  const scope = query.search_scope ?? 'all'
  const sort = query.sort ?? 'latest'
  const page = query.page ?? 1
  const size = query.size ?? 10

  const filtered = posts.filter((post) => {
    if (category && post.category !== category) return false
    if (keyword) {
      const inTitle = post.title.toLowerCase().includes(keyword)
      const inContent = post.content.toLowerCase().includes(keyword)
      if (scope === 'title') return inTitle
      if (scope === 'content') return inContent
      return inTitle || inContent
    }
    return true
  })

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'views') return b.view_count - a.view_count
    if (sort === 'likes') return b.like_count - a.like_count
    if (sort === 'comments') return b.comment_count - a.comment_count
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  })

  const total = sorted.length
  const start = (page - 1) * size
  const items = sorted.slice(start, start + size).map(toListItem)

  return delay({
    items,
    page,
    size,
    total,
    total_pages: Math.max(1, Math.ceil(total / size)),
  })
}

export function getPostMock(postId: number): Promise<PostDetail> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))

  if (!viewedPostIds.has(postId)) {
    viewedPostIds.add(postId)
    post.view_count += 1
  }

  const { password: _password, ...detail } = post
  return delay({ ...detail })
}

export function createPostMock(payload: PostCreatePayload): Promise<PostDetail> {
  const images = payload.images.map((file, index) => fileToImage(file, index))
  const now = new Date().toISOString()

  const post: MockPost = {
    id: nextPostId++,
    category: payload.category,
    title: payload.title,
    content: payload.content,
    password: payload.password,
    view_count: 0,
    like_count: 0,
    comment_count: 0,
    thumbnail_url: images[0]?.url ?? null,
    liked: false,
    images,
    created_at: now,
    updated_at: now,
  }
  posts.unshift(post)

  const { password: _password, ...detail } = post
  return delay({ ...detail })
}

export function updatePostMock(postId: number, payload: PostUpdatePayload): Promise<PostDetail> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))
  if (post.password !== payload.password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }

  const keptImages = post.images.filter((image) => payload.keepImageIds.includes(image.id))
  const newImages = payload.images.map((file, index) => fileToImage(file, keptImages.length + index))

  post.title = payload.title
  post.content = payload.content
  post.images = [...keptImages, ...newImages]
  post.thumbnail_url = post.images[0]?.url ?? null
  post.updated_at = new Date().toISOString()

  const { password: _password, ...detail } = post
  return delay({ ...detail })
}

export function verifyPostPasswordMock(
  postId: number,
  password: string,
): Promise<{ verified: boolean }> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))
  if (post.password !== password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }
  return delay({ verified: true })
}

export function deletePostMock(postId: number, password: string): Promise<void> {
  const index = posts.findIndex((item) => item.id === postId)
  if (index === -1) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))
  if (posts[index].password !== password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }
  posts.splice(index, 1)
  return delay(undefined)
}

export function likePostMock(postId: number): Promise<LikeResponse> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))
  if (!post.liked) {
    post.liked = true
    post.like_count += 1
  }
  return delay({ post_id: post.id, like_count: post.like_count, liked: post.liked })
}

export function unlikePostMock(postId: number): Promise<LikeResponse> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))
  if (post.liked) {
    post.liked = false
    post.like_count = Math.max(0, post.like_count - 1)
  }
  return delay({ post_id: post.id, like_count: post.like_count, liked: post.liked })
}

// ---------- comments ----------

export function getCommentsMock(
  postId: number,
  page = 1,
  size = 20,
): Promise<CommentListResponse> {
  const filtered = comments.filter((comment) => comment.post_id === postId)
  const total = filtered.length
  const start = (page - 1) * size
  const items = filtered
    .slice(start, start + size)
    .map(({ password: _password, ...rest }) => rest)

  return delay({
    items,
    page,
    size,
    total,
    total_pages: Math.max(1, Math.ceil(total / size)),
  })
}

export function createCommentMock(
  postId: number,
  payload: CommentCreatePayload,
): Promise<Comment> {
  const post = posts.find((item) => item.id === postId)
  if (!post) return Promise.reject(mockError('POST_NOT_FOUND', '존재하지 않는 게시글입니다.'))

  const now = new Date().toISOString()
  const comment: MockComment = {
    id: nextCommentId++,
    post_id: postId,
    content: payload.content,
    password: payload.password,
    created_at: now,
    updated_at: now,
  }
  comments.push(comment)
  syncCommentCount(postId)

  const { password: _password, ...rest } = comment
  return delay({ ...rest })
}

export function verifyCommentPasswordMock(
  commentId: number,
  password: string,
): Promise<{ verified: boolean }> {
  const comment = comments.find((item) => item.id === commentId)
  if (!comment) return Promise.reject(mockError('COMMENT_NOT_FOUND', '존재하지 않는 댓글입니다.'))
  if (comment.password !== password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }
  return delay({ verified: true })
}

export function updateCommentMock(
  commentId: number,
  payload: CommentUpdatePayload,
): Promise<Comment> {
  const comment = comments.find((item) => item.id === commentId)
  if (!comment) return Promise.reject(mockError('COMMENT_NOT_FOUND', '존재하지 않는 댓글입니다.'))
  if (comment.password !== payload.password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }
  comment.content = payload.content
  comment.updated_at = new Date().toISOString()

  const { password: _password, ...rest } = comment
  return delay({ ...rest })
}

export function deleteCommentMock(commentId: number, password: string): Promise<void> {
  const index = comments.findIndex((item) => item.id === commentId)
  if (index === -1) return Promise.reject(mockError('COMMENT_NOT_FOUND', '존재하지 않는 댓글입니다.'))
  if (comments[index].password !== password) {
    return Promise.reject(mockError('PASSWORD_MISMATCH', '비밀번호가 일치하지 않습니다.'))
  }
  const postId = comments[index].post_id
  comments.splice(index, 1)
  syncCommentCount(postId)
  return delay(undefined)
}
