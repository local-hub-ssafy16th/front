# 동네방네 API 명세서 v2

공공데이터 기반 지역 정보 공유 커뮤니티 — **서울(SEL) 권역**

| 항목 | 내용 |
|------|------|
| 문서 버전 | **v2.0** |
| 작성일 | 2026-07-16 |
| 이전 버전 | v1.0 (2026-07-15) |
| 변경 범위 | **커뮤니티(게시글) 영역 한정** — 지역 정보·챗봇·공통 규약은 v1과 동일 |
| 근거 문서 | 02_3일차_팀프로젝트_개발_의뢰서, 동네방네 기능 명세서, SCHEMA.md, SOURCE.md |
| 대상 권역 | 서울 (SEL) — `lDongRegnCd = "11"` |
| 백엔드 | FastAPI + SQLAlchemy ORM + SQLite |
| 배포 | Render (Backend) / Netlify (Frontend) |

---

## 0. v2 변경 요약

### 0.1 추가 기능

의뢰서 [참고 2] '커뮤니티 게시판 추가기능'(조회수 표시, 게시글 검색, 북마크, 좋아요, 이미지 첨부, 태그) 중 아래 5개를 채택한다.

| # | 기능 | 구현 방식 | 우선순위 |
|---|------|----------|---------|
| 1 | 조회수 표시 | 상세 조회 시 증가, `post_views`로 중복 방지 | Must |
| 2 | 게시글 검색 | **v1에 이미 구현됨** → 검색 범위(`search_scope`) · 정렬(`sort`) 옵션 확장 | Must |
| 3 | 좋아요 | `X-Client-Id` 기준 1인 1회, 등록/취소 | Must |
| 4 | 댓글 | 게시글과 동일한 평문 비밀번호 방식 CRUD | Should |
| 5 | 이미지 첨부 | SQLite BLOB 저장, 게시글당 최대 3장 | Could |

> **우선순위 근거**: 납기 2026-07-16(목) 15:00. 시간 부족 시 이미지 첨부 → 댓글 순으로 축소한다. 조회수·좋아요는 컬럼 추가 수준이라 비용이 낮다.

### 0.2 버전 정책

**변경이 없는 엔드포인트는 v1 URL을 그대로 유지하고, 변경이 발생한 엔드포인트만 `/api/v2/` 프리픽스를 부여한다.**

| Endpoint | 버전 | 변경 여부 및 사유 |
|----------|------|------------------|
| `GET /api/locations` 외 지역 정보 전체 | **v1 유지** | 변경 없음 |
| `POST /api/chat` | **v1 유지** | 변경 없음 (`post_references` 응답 구조 불변) |
| `GET /api/health` | **v1 유지** | 변경 없음 |
| `POST /api/posts/{id}/verify` | **v1 유지** | 요청·응답 계약 불변 |
| `DELETE /api/posts/{id}` | **v1 유지** | 요청·응답 계약 불변. 하위 리소스 CASCADE 삭제는 내부 동작 변경이므로 버전 불변 |
| `GET /api/posts` | **→ v2** | 응답 필드 추가, `search_scope`·`sort` 파라미터 추가 |
| `GET /api/posts/{id}` | **→ v2** | 응답 필드 추가, 조회수 증가 부수효과 발생 |
| `POST /api/posts` | **→ v2** | **Content-Type이 `application/json` → `multipart/form-data`로 변경 (파괴적 변경)** |
| `PUT /api/posts/{id}` | **→ v2** | 동일 사유 + `keep_image_ids` 필드 추가 |
| 좋아요 · 댓글 · 이미지 서빙 | **버전 없음** | v1 대응물이 없는 신규 리소스이므로 버전 프리픽스를 부여하지 않음 |

**검토 필요 사항 2건**

1. **v1 게시글 엔드포인트를 계속 유지할지**: 응답 필드 추가는 기술적으로 하위 호환(additive)이므로 `GET` 계열은 v2 없이도 무방했으나, 문서 명확성과 `POST`/`PUT`의 Content-Type 파괴적 변경에 맞춰 게시글 조회 계열도 v2로 통일했다. 다만 v1과 v2를 동시 유지하면 **핸들러·스키마가 2벌**이 되어 유지보수 비용이 발생한다. 프론트엔드가 유일한 소비자이므로, v1 게시글 엔드포인트는 **문서상 Deprecated 표기 후 v2로 일원화**하는 방안을 권장한다.
2. **기능 명세서 4.3/4.4절 갱신 필수**: 현행 기능 명세서 4.4 '제외 기능(Won't Have)'에 **댓글·좋아요·조회수·이미지 첨부가 제외 사유와 함께 명시**되어 있어 본 v2와 정면으로 충돌한다. 산출물 간 모순을 없애기 위해 해당 절을 반드시 갱신해야 한다. (→ 12장 참조)

### 0.3 스키마 변경 요약

| 테이블 | 변경 |
|--------|------|
| `posts` | 컬럼 3개 추가 (`view_count`, `like_count`, `comment_count`) |
| `comments` | **신규** |
| `post_likes` | **신규** |
| `post_views` | **신규** |
| `post_images` | **신규** |
| `locations` | 변경 없음 |

---

## 1. 공통 규약

> **v1과 동일.** 아래는 v2 추가분만 표기한다.

### 1.1 Base URL

| 환경 | URL |
|------|-----|
| 로컬 | `http://localhost:8000` |
| 운영 | `https://{render-service}.onrender.com` |

모든 엔드포인트는 `/api` 프리픽스를 가진다. 변경된 게시글 엔드포인트는 `/api/v2` 프리픽스를 가진다. API 문서는 FastAPI 자동 생성 `/docs`(Swagger UI)로 검증한다.

### 1.2 공통 헤더

| 구분 | 헤더 | 값 | 비고 |
|------|------|-----|------|
| Request | `Content-Type` | `application/json` | Body 있는 요청 |
| Request | `Content-Type` | `multipart/form-data` | **v2 게시글 작성·수정** |
| Request | `X-Client-Id` | UUID v4 문자열 | **v2 추가**. 아래 1.3절 참조 |
| Response | `Content-Type` | `application/json; charset=utf-8` | |

### 1.3 `X-Client-Id` — 익명 사용자 식별자 **(v2 신규)**

의뢰서 III-커뮤니티 가항에 따라 인증·권한 체계를 적용하지 않으므로, **좋아요 중복 방지**와 **조회수 중복 집계 방지**를 위한 최소 식별자를 클라이언트가 생성하여 전달한다.

**동작 규칙**

1. 프론트엔드는 최초 진입 시 UUID v4를 생성하여 `localStorage`에 영구 보관한다.
2. 이후 모든 요청의 `X-Client-Id` 헤더에 해당 값을 전송한다.
3. 서버는 이 값을 인증 수단으로 취급하지 않으며, 오직 중복 판정 키로만 사용한다.

```javascript
// 프론트엔드 예시
function getClientId() {
  let id = localStorage.getItem('dongne_client_id');
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem('dongne_client_id', id);
  }
  return id;
}
// axios 기본 헤더 등록
axios.defaults.headers.common['X-Client-Id'] = getClientId();
```

**설계 근거 및 한계**

| 항목 | 내용 |
|------|------|
| 채택 사유 | 로그인 없이 사용자를 구분할 최소 수단. IP+User-Agent 해시 방식은 공유망(NAT)·모바일 캐리어 환경에서 서로 다른 사용자를 동일인으로 오판하며, IP라는 개인정보를 다루게 되어 배제 |
| **한계 (의도된 설계)** | 브라우저 저장소 초기화·시크릿 모드로 **우회 가능**. 게시글 비밀번호를 평문 저장·비교하는 본 프로젝트의 보안 수준과 동일한 맥락의 교육 목적 설계이며, 엄밀한 중복 방지를 보장하지 않음 |
| 미전송 시 | 좋아요 API는 `400 CLIENT_ID_REQUIRED`. 조회수는 집계 없이 조회만 정상 처리 |
| 검증 | UUID v4 형식 검증만 수행. 형식 위반 시 `400 INVALID_CLIENT_ID` |

### 1.4 CORS

```python
allow_origins  = ["http://localhost:5173", "https://{netlify-site}.netlify.app"]
allow_methods  = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
allow_headers  = ["Content-Type", "X-Client-Id"]   # v2: X-Client-Id 추가
allow_credentials = False   # 인증 체계 미적용(익명 커뮤니티)
```

> **주의**: `allow_headers`에 `X-Client-Id`를 추가하지 않으면 브라우저 preflight(OPTIONS)에서 차단된다. v1 설정을 그대로 쓰면 좋아요 기능이 로컬에서는 되고 배포 환경에서만 실패하는 현상이 발생한다.

### 1.5 공통 에러 응답

```json
{
  "detail": {
    "code": "PASSWORD_MISMATCH",
    "message": "비밀번호가 일치하지 않습니다."
  }
}
```

| 상태코드 | code | 발생 조건 | 버전 |
|---------|------|----------|------|
| 400 | `INVALID_PARAMETER` | 파라미터 값이 허용 범위를 벗어남 | v1 |
| 400 | `CLIENT_ID_REQUIRED` | 좋아요 요청에 `X-Client-Id` 헤더 누락 | **v2** |
| 400 | `INVALID_CLIENT_ID` | `X-Client-Id`가 UUID v4 형식 위반 | **v2** |
| 400 | `IMAGE_LIMIT_EXCEEDED` | 게시글당 이미지 3장 초과 | **v2** |
| 403 | `PASSWORD_MISMATCH` | 게시글·댓글 수정·삭제 시 비밀번호 불일치 | v1 |
| 404 | `POST_NOT_FOUND` | 존재하지 않는 게시글 ID | v1 |
| 404 | `COMMENT_NOT_FOUND` | 존재하지 않는 댓글 ID | **v2** |
| 404 | `IMAGE_NOT_FOUND` | 존재하지 않는 이미지 ID | **v2** |
| 404 | `LOCATION_NOT_FOUND` | 존재하지 않는 `content_id` | v1 |
| 413 | `IMAGE_TOO_LARGE` | 이미지 파일 크기 2MB 초과 | **v2** |
| 415 | `UNSUPPORTED_IMAGE_TYPE` | 허용되지 않는 이미지 MIME 타입 | **v2** |
| 422 | (FastAPI 기본) | Pydantic 검증 실패 | v1 |
| 500 | `INTERNAL_ERROR` | 서버 내부 오류 | v1 |
| 502 | `CHATBOT_UPSTREAM_ERROR` | OpenAI API 호출 실패·타임아웃 | v1 |

### 1.6 페이지네이션 공통 응답

v1과 동일.

```json
{ "items": [ ... ], "page": 1, "size": 10, "total": 783, "total_pages": 79 }
```

| 파라미터 | 타입 | 필수 | 기본값 | 제약 |
|---------|------|------|--------|------|
| `page` | integer | N | 1 | ≥ 1 |
| `size` | integer | N | 10 | 1 ~ 100 |

### 1.7 환경변수 (.env)

`.env`는 반드시 `.gitignore`에 등록한다. (의뢰서 III-백엔드 나항)

| 변수 | 설명 | 예시 | 버전 |
|------|------|------|------|
| `DATABASE_URL` | SQLite 경로 | `sqlite:///./dongne.db` | v1 |
| `OPENAI_API_KEY` | 챗봇용 OpenAI API 키 | `sk-...` | v1 |
| `OPENAI_MODEL` | 사용 모델명 | `gpt-4o-mini` | v1 |
| `CORS_ORIGINS` | 허용 오리진 (콤마 구분) | `https://xxx.netlify.app` | v1 |
| `DATA_DIR` | 원본 JSON 디렉토리 | `./data/seoul` | v1 |
| `MAX_IMAGE_SIZE_MB` | 이미지 1장 최대 크기 | `2` | **v2** |
| `MAX_IMAGES_PER_POST` | 게시글당 최대 이미지 수 | `3` | **v2** |
| `IMAGE_MAX_DIMENSION` | 리사이즈 기준 최대 변 길이(px) | `1280` | **v2** |

---

## 2. 데이터 기준

> **v1과 완전히 동일.** 아래는 요약이며, 상세는 v1 명세서 2장을 따른다.

| 항목 | 내용 |
|------|------|
| 제공 기관 | 한국관광공사 |
| 데이터명 | 국문 관광정보 서비스 (TourAPI 4.0) |
| 원본 URL | https://www.data.go.kr/data/15101578/openapi.do |
| 라이선스 | 공공누리 제3유형 (출처 표시 + 변경 금지) |
| 확보 건수 | **6,518건** (전체 8,150건 중 음식점 1,632건 미확보) |

**변경 금지 조항 준수를 위해 지역 정보 응답 필드명은 TourAPI 원본 필드명을 그대로 유지한다.**

### 2.1 데이터 미확보 항목 (v1과 동일 — 유지)

| 항목 | 처리 방침 |
|------|----------|
| **음식점 데이터 미확보** (`서울_음식점.json` 1,632건) | `content_type_id=39` 조회 시 `total: 0`, `items: []` 반환. 카테고리 메타 API에서 `available: false`. **커뮤니티 게시판의 `food` 카테고리는 지역 정보와 무관하므로 v2에서도 정상 운영** |
| **축제 일정 필드 부재** (`eventstartdate`/`eventenddate` 없음) | 챗봇이 일정 질의에 정보 미보유 응답 반환. 축제 목록·위치·이미지 조회는 정상 |

### 2.2 커뮤니티 게시판 카테고리 (v1과 동일)

| code | 표시명 |
|------|--------|
| `tour` | 관광지 |
| `food` | 맛집 |
| `festival` | 축제·행사 |

### 2.3 서울 자치구 코드 (v1과 동일)

| 코드 | 자치구 | 코드 | 자치구 | 코드 | 자치구 |
|------|--------|------|--------|------|--------|
| 110 | 종로구 | 350 | 노원구 | 590 | 동작구 |
| 140 | 중구 | 380 | 은평구 | 620 | 관악구 |
| 170 | 용산구 | 410 | 서대문구 | 650 | 서초구 |
| 200 | 성동구 | 440 | 마포구 | 680 | 강남구 |
| 215 | 광진구 | 470 | 양천구 | 710 | 송파구 |
| 230 | 동대문구 | 500 | 강서구 | 740 | 강동구 |
| 260 | 중랑구 | 530 | 구로구 | | |
| 290 | 성북구 | 545 | 금천구 | | |
| 305 | 강북구 | 560 | 영등포구 | | |
| 320 | 도봉구 | | | | |

---

## 3. DB 스키마 (v2)

### 3.0 SQLite 필수 설정 — CASCADE 동작

> **SQLite는 외래키 제약을 기본적으로 강제하지 않는다.** `PRAGMA foreign_keys = ON`을 커넥션마다 설정하지 않으면 `ON DELETE CASCADE`가 **조용히 무시되어**, 게시글 삭제 후 댓글·좋아요·이미지가 고아 레코드로 남는다. 개발 중에는 증상이 드러나지 않다가 데이터가 꼬이므로 반드시 아래를 적용한다.

```python
from sqlalchemy import event
from sqlalchemy.engine import Engine
import sqlite3

@event.listens_for(Engine, "connect")
def set_sqlite_pragma(dbapi_connection, connection_record):
    if isinstance(dbapi_connection, sqlite3.Connection):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()
```

### 3.1 `posts` — 커뮤니티 게시글 **(컬럼 3개 추가)**

```sql
CREATE TABLE posts (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    category      VARCHAR(20)  NOT NULL,          -- tour | food | festival
    title         VARCHAR(200) NOT NULL,
    content       TEXT         NOT NULL,
    password      VARCHAR(100) NOT NULL,          -- 평문 저장(의뢰서 III-커뮤니티 나항)
    view_count    INTEGER      NOT NULL DEFAULT 0,   -- [v2 추가]
    like_count    INTEGER      NOT NULL DEFAULT 0,   -- [v2 추가] 비정규화 카운터
    comment_count INTEGER      NOT NULL DEFAULT 0,   -- [v2 추가] 비정규화 카운터
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX ix_posts_category   ON posts (category);
CREATE INDEX ix_posts_created_at ON posts (created_at DESC);
CREATE INDEX ix_posts_view_count ON posts (view_count DESC);    -- [v2] 정렬용
CREATE INDEX ix_posts_like_count ON posts (like_count DESC);    -- [v2] 정렬용
```

**비정규화 카운터 정책**

`like_count` / `comment_count`는 `post_likes` / `comments`에서 매번 `COUNT(*)`로 계산할 수도 있으나, **목록 조회 시 N+1 집계가 발생**하므로 비정규화한다.

- 갱신은 **원본 테이블 INSERT/DELETE와 동일 트랜잭션 내에서 애플리케이션 레벨로 수행**한다. (DB 트리거 미사용 — 로직 분산 방지)
- 정합성 검증용 재계산 쿼리를 문서화한다.

```sql
-- 카운터 정합성 재계산 (점검용)
UPDATE posts SET
  like_count    = (SELECT COUNT(*) FROM post_likes WHERE post_id = posts.id),
  comment_count = (SELECT COUNT(*) FROM comments   WHERE post_id = posts.id);
```

> `view_count`는 `post_views` 테이블에 대한 비정규화 카운터이나, 조회 시마다 재계산하지 않는다.

### 3.2 `comments` — 댓글 **(신규)**

```sql
CREATE TABLE comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id    INTEGER      NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    content    TEXT         NOT NULL,
    password   VARCHAR(100) NOT NULL,          -- 평문 저장(게시글과 동일 정책)
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX ix_comments_post_id ON comments (post_id, created_at);
```

| 설계 결정 | 내용 |
|----------|------|
| 작성자명 | **없음.** 익명 커뮤니티이며 게시글에도 작성자 필드가 없으므로 일관성 유지 |
| 대댓글 | **제외.** `parent_id` 미도입. 범위 관리 목적 |
| 권한 확인 | 게시글과 동일하게 등록 비밀번호 평문 비교 |
| 게시글 삭제 시 | `ON DELETE CASCADE`로 함께 삭제 (3.0절 PRAGMA 필수) |

### 3.3 `post_likes` — 좋아요 **(신규)**

```sql
CREATE TABLE post_likes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id    INTEGER     NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    client_id  VARCHAR(36) NOT NULL,           -- X-Client-Id (UUID v4)
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (post_id, client_id)
);
CREATE INDEX ix_post_likes_post_id ON post_likes (post_id);
```

`UNIQUE (post_id, client_id)` 제약으로 DB 레벨에서 1인 1회를 보장한다.

### 3.4 `post_views` — 조회 이력 **(신규)**

```sql
CREATE TABLE post_views (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    post_id    INTEGER     NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    client_id  VARCHAR(36) NOT NULL,
    created_at DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (post_id, client_id)
);
CREATE INDEX ix_post_views_post_id ON post_views (post_id);
```

**조회수 집계 방식**

| 항목 | 내용 |
|------|------|
| 정의 | **순 방문자 수(unique viewer)**. 동일 `client_id`의 재방문·새로고침은 중복 집계하지 않음 |
| 채택 사유 | 중복 방지가 없으면 새로고침만으로 조회수가 무한 증가하여 시연 시 신뢰도 문제 발생. 좋아요용 `client_id` 인프라를 그대로 재사용하므로 추가 비용이 낮음 |
| 대안 | 단순 증가 방식(`UPDATE posts SET view_count = view_count + 1`). 테이블 불필요하나 중복 집계 발생. **시간 부족 시 이 방식으로 축소 가능** |
| 트레이드오프 | 상세 조회가 읽기 전용에서 **쓰기 발생**으로 바뀜. SQLite 쓰기 락이 걸리나 본 프로젝트 트래픽 규모에서는 무영향 |
| `X-Client-Id` 없을 때 | 집계하지 않고 조회만 정상 처리 (에러 아님) |

### 3.5 `post_images` — 첨부 이미지 **(신규)**

```sql
CREATE TABLE post_images (
    id           INTEGER      PRIMARY KEY AUTOINCREMENT,
    post_id      INTEGER      NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
    filename     VARCHAR(255) NOT NULL,
    content_type VARCHAR(50)  NOT NULL,        -- image/jpeg | image/png | image/webp
    size_bytes   INTEGER      NOT NULL,        -- 리사이즈 후 크기
    width        INTEGER,
    height       INTEGER,
    data         BLOB         NOT NULL,        -- 이미지 바이너리
    sort_order   INTEGER      NOT NULL DEFAULT 0,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX ix_post_images_post_id ON post_images (post_id, sort_order);
```

**저장 방식 결정: SQLite BLOB**

| 항목 | 내용 |
|------|------|
| **채택 사유** | Render 무료 플랜은 **파일시스템이 휘발성**이라 로컬 디스크 저장 시 재배포·재시작마다 이미지 소실. 외부 스토리지(Cloudinary·S3·Supabase)는 계정·API 키·SDK 도입이 필요하여 잔여 일정에 부적합. DB 저장 시 제출물인 `.db` 파일이 자기완결적이 되는 이점도 있음 |
| **제한** | 파일당 **2MB**, 게시글당 **3장**, 허용 타입 `image/jpeg` `image/png` `image/webp` |
| **서버 리사이즈** | 업로드 시 Pillow로 최대 변 **1280px**로 축소 후 저장. `requirements.txt`에 `Pillow` 추가 필요 |
| **리스크 1** | `.db` 파일 크기 팽창 → 제출물 용량 증가. 리사이즈·장수 제한으로 완화 |
| **리스크 2** | Render 무료 플랜 메모리 512MB. BLOB 응답이 메모리에 적재되므로 리사이즈가 필수 |
| **리스크 3 (중요)** | **SQLite 자체도 Render에서 휘발성이다.** 재배포 시 게시글·이미지가 모두 소실된다. v1부터 존재하던 제약이며, Persistent Disk는 유료 플랜 전용. 대응: 시드 `.db`를 repo에 커밋하거나 시연 직전 데이터 입력 |

**이미지 서빙**: `GET /api/posts/{post_id}/images/{image_id}` (6.9절)

### 3.6 `locations` — 지역 정보 **(v1과 동일, 변경 없음)**

```sql
CREATE TABLE locations (
    content_id       VARCHAR(20)  PRIMARY KEY,   -- contentid
    content_type_id  VARCHAR(5)   NOT NULL,      -- contenttypeid
    title            VARCHAR(300) NOT NULL,
    addr1            VARCHAR(300),
    addr2            VARCHAR(300),
    zipcode          VARCHAR(20),
    tel              VARCHAR(100),
    mapx             REAL,                       -- 원본 string → float 변환
    mapy             REAL,
    mlevel           VARCHAR(5),
    l_dong_regn_cd   VARCHAR(5),                 -- lDongRegnCd  (서울 = 11)
    l_dong_signgu_cd VARCHAR(5),                 -- lDongSignguCd (자치구)
    lcls_systm1      VARCHAR(10),
    lcls_systm2      VARCHAR(10),
    lcls_systm3      VARCHAR(20),
    firstimage       VARCHAR(500),
    firstimage2      VARCHAR(500),
    cpyrht_div_cd    VARCHAR(10),
    createdtime      VARCHAR(14),                -- YYYYMMDDHHmmss 원본 유지
    modifiedtime     VARCHAR(14)
);
CREATE INDEX ix_locations_type   ON locations (content_type_id);
CREATE INDEX ix_locations_signgu ON locations (l_dong_signgu_cd);
CREATE INDEX ix_locations_title  ON locations (title);
```

### 3.7 ERD

```
posts (1) ──< (N) comments      [ON DELETE CASCADE]
posts (1) ──< (N) post_likes    [ON DELETE CASCADE]  UNIQUE(post_id, client_id)
posts (1) ──< (N) post_views    [ON DELETE CASCADE]  UNIQUE(post_id, client_id)
posts (1) ──< (N) post_images   [ON DELETE CASCADE]  최대 3장

locations  (독립 — 관계 없음)
```

---

## 4. API 목록

| # | Method | Endpoint | 설명 | 버전 |
|---|--------|----------|------|------|
| 1 | GET | `/api/health` | 서버 상태 확인 | v1 |
| 2 | GET | `/api/locations` | 지역 정보 목록 조회 | v1 |
| 3 | GET | `/api/locations/{content_id}` | 지역 정보 상세 조회 | v1 |
| 4 | GET | `/api/locations/meta/categories` | 콘텐츠 유형 목록·건수 | v1 |
| 5 | GET | `/api/locations/meta/sigungu` | 자치구 목록 | v1 |
| 6 | GET | `/api/v2/posts` | 게시글 목록 조회 (검색·정렬·페이징) | **v2** |
| 7 | GET | `/api/v2/posts/{post_id}` | 게시글 상세 조회 (조회수 증가) | **v2** |
| 8 | POST | `/api/v2/posts` | 게시글 작성 (이미지 포함) | **v2** |
| 9 | PUT | `/api/v2/posts/{post_id}` | 게시글 수정 (이미지 교체) | **v2** |
| 10 | POST | `/api/posts/{post_id}/verify` | 수정용 비밀번호 확인 | v1 |
| 11 | DELETE | `/api/posts/{post_id}` | 게시글 삭제 (CASCADE) | v1 |
| 12 | POST | `/api/posts/{post_id}/like` | 좋아요 등록 | **신규** |
| 13 | DELETE | `/api/posts/{post_id}/like` | 좋아요 취소 | **신규** |
| 14 | GET | `/api/posts/{post_id}/images/{image_id}` | 첨부 이미지 조회 (바이너리) | **신규** |
| 15 | GET | `/api/posts/{post_id}/comments` | 댓글 목록 조회 | **신규** |
| 16 | POST | `/api/posts/{post_id}/comments` | 댓글 작성 | **신규** |
| 17 | POST | `/api/comments/{comment_id}/verify` | 댓글 비밀번호 확인 | **신규** |
| 18 | PUT | `/api/comments/{comment_id}` | 댓글 수정 | **신규** |
| 19 | DELETE | `/api/comments/{comment_id}` | 댓글 삭제 | **신규** |
| 20 | POST | `/api/chat` | 챗봇 질의응답 | v1 |

---

## 5. 지역 정보 API

> **v1과 완전히 동일하며 변경 없음.** 상세 규격은 v1 명세서 5장을 그대로 따른다.

| Endpoint | 설명 |
|----------|------|
| `GET /api/locations` | `content_type_id` · `sigungu` · `keyword` · `page` · `size`로 필터링. `title` 가나다순 정렬. `content_type_id=39`는 `total: 0` 반환(음식점 미확보) |
| `GET /api/locations/{content_id}` | 전체 필드 + 공공누리 출처 표시용 `source` 객체 포함 |
| `GET /api/locations/meta/categories` | 유형별 건수 + `available` 플래그. 프론트는 `false` 항목 비노출 |
| `GET /api/locations/meta/sigungu` | 자치구 25개 코드·명칭·건수 |

---

## 6. 커뮤니티 API (v2)

### 6.1 `GET /api/v2/posts` — 게시글 목록 조회 **[v2 변경]**

**v1 대비 변경점**

| 구분 | 변경 내용 |
|------|----------|
| 쿼리 파라미터 추가 | `search_scope`, `sort` |
| 응답 필드 추가 | `view_count`, `like_count`, `comment_count`, `thumbnail_url` |

**Query Parameters**

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| `category` | string | N | (전체) | `tour` \| `food` \| `festival` |
| `keyword` | string | N | — | 검색어 (1~100자) |
| `search_scope` | string | N | `all` | **[v2]** `title` \| `content` \| `all` — 검색 대상 필드 |
| `sort` | string | N | `latest` | **[v2]** `latest` \| `views` \| `likes` \| `comments` |
| `page` | integer | N | 1 | ≥ 1 |
| `size` | integer | N | 10 | 1 ~ 100 |

**정렬 옵션**

| `sort` | 정렬 기준 |
|--------|----------|
| `latest` | `created_at DESC` (기본값, 와이어프레임 번호 역순 표기와 일치) |
| `views` | `view_count DESC, created_at DESC` |
| `likes` | `like_count DESC, created_at DESC` |
| `comments` | `comment_count DESC, created_at DESC` |

**검색 범위**

| `search_scope` | 대상 |
|---------------|------|
| `title` | `title` LIKE `%keyword%` |
| `content` | `content` LIKE `%keyword%` |
| `all` | `title` OR `content` (기본값, v1 동작과 동일) |

> `keyword` 없이 `search_scope`만 전달하면 무시된다.

**Response 200**

```json
{
  "items": [
    {
      "id": 7,
      "category": "tour",
      "title": "양화한강공원 야경 좋네요",
      "view_count": 142,
      "like_count": 12,
      "comment_count": 3,
      "thumbnail_url": "/api/posts/7/images/5",
      "created_at": "2026-07-01T14:03:22",
      "updated_at": "2026-07-01T14:03:22"
    }
  ],
  "page": 1,
  "size": 10,
  "total": 21,
  "total_pages": 3
}
```

| 필드 | 타입 | 설명 |
|------|------|------|
| `view_count` | integer | **[v2]** 순 방문자 수 |
| `like_count` | integer | **[v2]** 좋아요 수 |
| `comment_count` | integer | **[v2]** 댓글 수 |
| `thumbnail_url` | string \| null | **[v2]** `sort_order`가 가장 낮은 이미지의 경로. 이미지 없으면 `null`. **Base URL을 제외한 상대 경로**이므로 프론트가 API Base URL을 붙여 사용 |

목록 응답에 `content` · `password` · `images` 배열은 포함하지 않는다.

**Error**

| 상태코드 | 조건 |
|---------|------|
| 400 `INVALID_PARAMETER` | `category` · `search_scope` · `sort`가 정의된 값이 아님 |
| 422 | `page` < 1, `size` 범위 초과 |

---

### 6.2 `GET /api/v2/posts/{post_id}` — 게시글 상세 조회 **[v2 변경]**

**v1 대비 변경점**

| 구분 | 변경 내용 |
|------|----------|
| 부수효과 | **조회수 집계 발생** (아래 규칙) |
| 응답 필드 추가 | `view_count`, `like_count`, `comment_count`, `liked`, `images` |

**Request Headers**

| 헤더 | 필수 | 설명 |
|------|------|------|
| `X-Client-Id` | N | 있으면 조회수 집계 및 `liked` 판정에 사용. 없으면 집계 생략, `liked`는 항상 `false` |

**조회수 집계 규칙**

1. `X-Client-Id`가 없으면 → 집계하지 않고 조회만 처리
2. `post_views`에 `(post_id, client_id)` INSERT 시도
3. `UNIQUE` 충돌 → 이미 본 사용자이므로 무시 (`INSERT OR IGNORE`)
4. 신규 INSERT 성공 시에만 `posts.view_count` +1
5. 위 2~4는 **응답 반환 전 동일 트랜잭션에서 처리**하며, 응답의 `view_count`는 증가 후 값이다

**Response 200**

```json
{
  "id": 7,
  "category": "tour",
  "title": "양화한강공원 야경 좋네요",
  "content": "저녁 8시쯤 가면 사람도 적고 좋습니다.",
  "view_count": 143,
  "like_count": 12,
  "comment_count": 3,
  "liked": false,
  "images": [
    {
      "id": 5,
      "url": "/api/posts/7/images/5",
      "filename": "hangang_night.jpg",
      "content_type": "image/jpeg",
      "size_bytes": 284133,
      "width": 1280,
      "height": 853,
      "sort_order": 0
    }
  ],
  "created_at": "2026-07-01T14:03:22",
  "updated_at": "2026-07-01T14:03:22"
}
```

| 필드 | 타입 | 설명 |
|------|------|------|
| `liked` | boolean | **[v2]** 요청자(`X-Client-Id`)의 좋아요 여부. 헤더 없으면 `false` |
| `images` | array | **[v2]** 첨부 이미지 메타데이터. 없으면 `[]`. `sort_order` 오름차순 |
| `images[].url` | string | 상대 경로. 프론트가 Base URL을 붙여 `<img src>`에 사용 |

`password`는 **어떤 경우에도 응답에 포함하지 않는다.**

**Error**

| 상태코드 | 조건 |
|---------|------|
| 400 `INVALID_CLIENT_ID` | `X-Client-Id`가 UUID v4 형식 위반 |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.3 `POST /api/v2/posts` — 게시글 작성 **[v2 변경]**

> **파괴적 변경**: v1은 `application/json`, v2는 **`multipart/form-data`**. 이미지 파일을 함께 전송하기 위함이며, 단일 요청으로 원자성을 확보한다(게시글만 생성되고 이미지가 누락되는 상태 방지).

**Request — `multipart/form-data`**

| 필드 | 타입 | 필수 | 제약 |
|------|------|------|------|
| `category` | Form (string) | Y | `tour` \| `food` \| `festival` |
| `title` | Form (string) | Y | 1 ~ 200자, 공백만 입력 불가 |
| `content` | Form (string) | Y | 1 ~ 5000자, 공백만 입력 불가 |
| `password` | Form (string) | Y | 4 ~ 20자 |
| `images` | File[] | N | 0 ~ 3개. 각 2MB 이하, `image/jpeg` \| `image/png` \| `image/webp` |

```javascript
// 프론트엔드 호출 예시
const fd = new FormData();
fd.append('category', 'tour');
fd.append('title', '양화한강공원 야경 좋네요');
fd.append('content', '저녁 8시쯤 가면 사람도 적고 좋습니다.');
fd.append('password', '1234');
files.forEach(f => fd.append('images', f));   // 동일 키로 반복 append
await axios.post('/api/v2/posts', fd);        // Content-Type 자동 설정
```

**서버 처리 순서**

1. Form 필드 검증 → 위반 시 422
2. 이미지 개수 검증 (≤ 3) → 초과 시 400 `IMAGE_LIMIT_EXCEEDED`
3. 각 이미지 MIME 타입 검증 → 위반 시 415 `UNSUPPORTED_IMAGE_TYPE`
4. 각 이미지 크기 검증 (≤ 2MB) → 초과 시 413 `IMAGE_TOO_LARGE`
5. Pillow로 최대 변 1280px 리사이즈 (EXIF 회전 보정 포함)
6. `posts` INSERT → `post_images` INSERT (`sort_order`는 전송 순서)
7. 위 6은 **단일 트랜잭션**. 이미지 처리 실패 시 게시글도 롤백

**Response 201** — 6.2의 게시글 상세 객체와 동일 구조 (`view_count: 0`, `like_count: 0`, `comment_count: 0`, `liked: false`)

**Error**

| 상태코드 | 조건 |
|---------|------|
| 400 `INVALID_PARAMETER` | `category` 미정의 값 |
| 400 `IMAGE_LIMIT_EXCEEDED` | 이미지 3장 초과 |
| 413 `IMAGE_TOO_LARGE` | 이미지 1장이 2MB 초과 |
| 415 `UNSUPPORTED_IMAGE_TYPE` | 허용되지 않는 MIME 타입 |
| 422 | 필수 필드 누락, 길이 제약 위반 |

---

### 6.4 `PUT /api/v2/posts/{post_id}` — 게시글 수정 **[v2 변경]**

**Request — `multipart/form-data`**

| 필드 | 타입 | 필수 | 제약 |
|------|------|------|------|
| `title` | Form (string) | Y | 1 ~ 200자 |
| `content` | Form (string) | Y | 1 ~ 5000자 |
| `password` | Form (string) | Y | 등록된 비밀번호와 평문 비교 |
| `keep_image_ids` | Form (string) | N | **[v2]** 유지할 기존 이미지 ID 콤마 구분 (예: `5,6`). **미전송 시 기존 이미지 전체 삭제** |
| `images` | File[] | N | 신규 추가할 이미지 |

`category`는 수정 대상에서 제외한다. `password` 변경도 제공하지 않는다. (v1과 동일)

**이미지 교체 규칙**

1. `keep_image_ids`에 포함되지 않은 기존 이미지는 **삭제**
2. `images`로 전송된 신규 파일은 **추가**
3. `len(keep_image_ids) + len(images) > 3` → 400 `IMAGE_LIMIT_EXCEEDED`
4. `keep_image_ids`에 해당 게시글 소유가 아닌 ID가 있으면 → 400 `INVALID_PARAMETER`
5. 신규 이미지의 `sort_order`는 유지된 이미지 다음 순번부터 부여

> **주의**: `keep_image_ids`를 전송하지 않으면 기존 이미지가 모두 삭제된다. 프론트는 수정 화면 진입 시 `GET /api/v2/posts/{id}`로 받은 `images[].id`를 항상 채워 보내야 한다.

**서버 처리 순서**

1. `post_id` 존재 확인 → 없으면 404
2. `password` 일치 확인 → 불일치 시 403
3. 이미지 개수·타입·크기 검증
4. `title`, `content` 갱신 및 `updated_at` = 현재 시각
5. 이미지 삭제·추가
6. 위 전체를 단일 트랜잭션으로 처리

**Response 200** — 6.2의 게시글 상세 객체

**Error**

| 상태코드 | 조건 |
|---------|------|
| 400 `INVALID_PARAMETER` | `keep_image_ids`에 타 게시글 이미지 ID 포함 |
| 400 `IMAGE_LIMIT_EXCEEDED` | 유지 + 신규 합계 3장 초과 |
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |
| 413 / 415 / 422 | 6.3과 동일 |

---

### 6.5 `POST /api/posts/{post_id}/verify` — 수정용 비밀번호 확인 **[v1 유지]**

와이어프레임 ③(게시글 상세)의 비밀번호 확인 모달에 대응한다. **요청·응답 계약이 v2에서 변경되지 않으므로 v1 URL을 유지한다.**

**Request Body** — `application/json`

```json
{ "password": "1234" }
```

**Response 200**

```json
{ "verified": true }
```

> 본 API는 UX 목적의 사전 확인이며 세션·토큰을 발급하지 않는다. 서버는 무상태로 동작하므로 `PUT` / `DELETE` 시에도 `password`를 다시 전송해야 하며, 최종 권한 판정은 그 시점에 이루어진다.

**Error**

| 상태코드 | 조건 |
|---------|------|
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.6 `DELETE /api/posts/{post_id}` — 게시글 삭제 **[v1 유지]**

**요청·응답 계약이 불변하므로 v1 URL을 유지한다.** 하위 리소스 CASCADE 삭제는 내부 동작 변경이며 클라이언트 계약에 영향을 주지 않는다.

**Request Body** — `application/json`

```json
{ "password": "1234" }
```

> DELETE에 Body를 사용한다. `axios.delete(url, { data: { password } })` 형태로 호출한다.

**처리 순서**

1. `post_id` 존재 확인 → 없으면 404
2. `password` 일치 확인 → 불일치 시 403
3. 레코드 물리 삭제 (Hard delete)
4. **[v2 내부 변경]** `comments`, `post_likes`, `post_views`, `post_images`가 `ON DELETE CASCADE`로 함께 삭제됨 — **3.0절 `PRAGMA foreign_keys=ON` 설정 필수**

**Response 204** — No Content

**Error**

| 상태코드 | 조건 |
|---------|------|
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.7 `POST /api/posts/{post_id}/like` — 좋아요 등록 **[신규]**

**Request Headers**

| 헤더 | 필수 | 설명 |
|------|------|------|
| `X-Client-Id` | **Y** | UUID v4 |

Request Body 없음.

**동작**

- `post_likes`에 `(post_id, client_id)` INSERT
- **멱등(idempotent)**: 이미 좋아요한 상태에서 재요청 시 에러가 아니라 **200 + 현재 상태**를 반환한다. (409를 반환하면 프론트가 더블클릭·네트워크 재시도마다 예외 처리를 해야 하므로 배제)
- 신규 INSERT 성공 시에만 `posts.like_count` +1 (동일 트랜잭션)

**Response 200**

```json
{
  "post_id": 7,
  "like_count": 13,
  "liked": true
}
```

**Error**

| 상태코드 | 조건 |
|---------|------|
| 400 `CLIENT_ID_REQUIRED` | `X-Client-Id` 헤더 누락 |
| 400 `INVALID_CLIENT_ID` | UUID v4 형식 위반 |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.8 `DELETE /api/posts/{post_id}/like` — 좋아요 취소 **[신규]**

**Request Headers**

| 헤더 | 필수 | 설명 |
|------|------|------|
| `X-Client-Id` | **Y** | UUID v4 |

**동작**

- `post_likes`에서 `(post_id, client_id)` 삭제
- **멱등**: 좋아요하지 않은 상태에서 요청해도 200 + 현재 상태 반환
- 삭제된 행이 있을 때만 `posts.like_count` -1 (동일 트랜잭션, 0 미만 방지)

**Response 200**

```json
{
  "post_id": 7,
  "like_count": 12,
  "liked": false
}
```

**Error** — 6.7과 동일

> **설계 메모**: 단일 토글 엔드포인트(`POST .../like/toggle`)가 아니라 POST/DELETE를 분리했다. 토글 방식은 네트워크 재시도 시 의도와 반대 상태가 되는 문제가 있어, 멱등한 POST/DELETE 쌍이 안전하다.

---

### 6.9 `GET /api/posts/{post_id}/images/{image_id}` — 첨부 이미지 조회 **[신규]**

이미지 바이너리를 직접 반환한다. `<img src="{BASE_URL}/api/posts/7/images/5">` 형태로 사용한다.

**Response 200**

| 항목 | 값 |
|------|-----|
| `Content-Type` | 저장된 `content_type` (예: `image/jpeg`) |
| `Content-Length` | `size_bytes` |
| `Cache-Control` | `public, max-age=86400` |
| Body | 이미지 바이너리 |

```python
return Response(
    content=image.data,
    media_type=image.content_type,
    headers={"Cache-Control": "public, max-age=86400"},
)
```

> **인증 없음**: 익명 커뮤니티이므로 이미지도 공개 리소스다. 게시글 비밀번호와 무관하게 URL을 아는 누구나 조회 가능하다.

**Error**

| 상태코드 | 조건 |
|---------|------|
| 404 `IMAGE_NOT_FOUND` | 이미지 없음, 또는 해당 `post_id`에 속하지 않는 `image_id` |
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.10 `GET /api/posts/{post_id}/comments` — 댓글 목록 조회 **[신규]**

**Query Parameters**

| 파라미터 | 타입 | 필수 | 기본값 | 제약 |
|---------|------|------|--------|------|
| `page` | integer | N | 1 | ≥ 1 |
| `size` | integer | N | 20 | 1 ~ 100 |

**Response 200**

```json
{
  "items": [
    {
      "id": 11,
      "post_id": 7,
      "content": "저도 어제 다녀왔어요!",
      "created_at": "2026-07-01T18:20:10",
      "updated_at": "2026-07-01T18:20:10"
    }
  ],
  "page": 1,
  "size": 20,
  "total": 3,
  "total_pages": 1
}
```

**정렬**: `created_at` 오름차순 (등록순 — 대화 흐름 유지)

`password`는 응답에 포함하지 않는다. 작성자명 필드는 없다(익명).

**Error**

| 상태코드 | 조건 |
|---------|------|
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |

---

### 6.11 `POST /api/posts/{post_id}/comments` — 댓글 작성 **[신규]**

**Request Body** — `application/json`

```json
{
  "content": "저도 어제 다녀왔어요!",
  "password": "1234"
}
```

| 필드 | 타입 | 필수 | 제약 |
|------|------|------|------|
| `content` | string | Y | 1 ~ 1000자, 공백만 입력 불가 |
| `password` | string | Y | 4 ~ 20자 |

**처리 순서**

1. `post_id` 존재 확인 → 없으면 404
2. `comments` INSERT
3. `posts.comment_count` +1 (동일 트랜잭션)

**Response 201**

```json
{
  "id": 12,
  "post_id": 7,
  "content": "저도 어제 다녀왔어요!",
  "created_at": "2026-07-16T09:11:04",
  "updated_at": "2026-07-16T09:11:04"
}
```

**Error**

| 상태코드 | 조건 |
|---------|------|
| 404 `POST_NOT_FOUND` | 해당 `post_id` 없음 |
| 422 | 필수 필드 누락, 길이 제약 위반 |

---

### 6.12 `POST /api/comments/{comment_id}/verify` — 댓글 비밀번호 확인 **[신규]**

게시글의 `verify`와 동일한 정책. 댓글 수정·삭제 클릭 시 사전 확인용이며 토큰을 발급하지 않는다.

**Request Body**

```json
{ "password": "1234" }
```

**Response 200**

```json
{ "verified": true }
```

**Error**

| 상태코드 | 조건 |
|---------|------|
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `COMMENT_NOT_FOUND` | 해당 `comment_id` 없음 |

---

### 6.13 `PUT /api/comments/{comment_id}` — 댓글 수정 **[신규]**

`post_id`가 URL에 없는 평면(flat) 경로를 쓴다. `comment_id`가 전역 고유이므로 상위 경로가 불필요하다.

**Request Body**

```json
{
  "content": "저도 어제 다녀왔어요. 야경 진짜 좋더라고요.",
  "password": "1234"
}
```

**처리 순서**

1. `comment_id` 존재 확인 → 없으면 404
2. `password` 일치 확인 → 불일치 시 403
3. `content` 갱신 및 `updated_at` = 현재 시각

**Response 200** — 6.11과 동일한 댓글 객체

**Error**

| 상태코드 | 조건 |
|---------|------|
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `COMMENT_NOT_FOUND` | 해당 `comment_id` 없음 |
| 422 | 길이 제약 위반 |

---

### 6.14 `DELETE /api/comments/{comment_id}` — 댓글 삭제 **[신규]**

**Request Body**

```json
{ "password": "1234" }
```

**처리 순서**

1. `comment_id` 존재 확인 → 없으면 404
2. `password` 일치 확인 → 불일치 시 403
3. 레코드 물리 삭제
4. `posts.comment_count` -1 (동일 트랜잭션, 0 미만 방지)

**Response 204** — No Content

**Error**

| 상태코드 | 조건 |
|---------|------|
| 403 `PASSWORD_MISMATCH` | 비밀번호 불일치 |
| 404 `COMMENT_NOT_FOUND` | 해당 `comment_id` 없음 |

---

## 7. 챗봇 API

> **v1과 완전히 동일하며 변경 없음.** `post_references` 응답 구조도 불변이다. (게시글 통계 필드를 추가하면 v2가 되므로 추가하지 않는다)

`POST /api/chat` — 상세 규격은 v1 명세서 7장을 따른다.

| 질의 유형 | 지원 |
|----------|------|
| 관광지 추천 | O (783건) |
| 축제 목록·위치 | O (201건) |
| **축제 일정(날짜)** | **X — 데이터 미확보, 정보 미보유 응답** |
| 음식점·모범음식점 위치 | **X — 데이터 미확보, 정보 미보유 응답** |
| 커뮤니티 게시글 검색 | O |
| 문화시설·숙박·쇼핑·레포츠·여행코스 | O |

---

## 8. 공통 API

`GET /api/health` — v1과 동일.

```json
{
  "status": "ok",
  "region": "서울",
  "locations_loaded": 6518
}
```

---

## 9. Pydantic 스키마 정의 (v2)

```python
from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, Field

Category    = Literal["tour", "food", "festival"]
SearchScope = Literal["title", "content", "all"]        # [v2]
SortOption  = Literal["latest", "views", "likes", "comments"]  # [v2]

# ---------- 공통 ----------
class ErrorDetail(BaseModel):
    code: str
    message: str

class Page(BaseModel):
    page: int
    size: int
    total: int
    total_pages: int

# ---------- images [v2] ----------
class ImageMeta(BaseModel):
    id: int
    url: str                      # "/api/posts/{post_id}/images/{id}"
    filename: str
    content_type: str
    size_bytes: int
    width: Optional[int] = None
    height: Optional[int] = None
    sort_order: int
    model_config = {"from_attributes": True}

# ---------- posts ----------
class PostListItem(BaseModel):
    id: int
    category: Category
    title: str
    view_count: int = 0                            # [v2]
    like_count: int = 0                            # [v2]
    comment_count: int = 0                         # [v2]
    thumbnail_url: Optional[str] = None            # [v2]
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}

class PostDetail(PostListItem):
    content: str
    liked: bool = False                            # [v2]
    images: list[ImageMeta] = []                   # [v2]
    # password 미포함

class PostListResponse(Page):
    items: list[PostListItem]

# PostCreate / PostUpdate 는 multipart/form-data 이므로
# Pydantic 모델이 아닌 FastAPI Form/File 파라미터로 선언한다. (아래 10장 참조)

class PasswordVerify(BaseModel):
    password: str = Field(min_length=4, max_length=20)

class PostDelete(BaseModel):
    password: str = Field(min_length=4, max_length=20)

# ---------- likes [v2] ----------
class LikeResponse(BaseModel):
    post_id: int
    like_count: int
    liked: bool

# ---------- comments [v2] ----------
class CommentCreate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)
    password: str = Field(min_length=4, max_length=20)

class CommentUpdate(BaseModel):
    content: str = Field(min_length=1, max_length=1000)
    password: str = Field(min_length=4, max_length=20)

class CommentDelete(BaseModel):
    password: str = Field(min_length=4, max_length=20)

class CommentItem(BaseModel):
    id: int
    post_id: int
    content: str
    created_at: datetime
    updated_at: datetime
    model_config = {"from_attributes": True}
    # password 미포함

class CommentListResponse(Page):
    items: list[CommentItem]

# ---------- locations (v1과 동일) ----------
class LocationListItem(BaseModel):
    content_id: str
    content_type_id: str
    content_type_name: str
    title: str
    addr1: Optional[str] = None
    addr2: Optional[str] = None
    sigungu_name: Optional[str] = None
    firstimage: Optional[str] = None
    firstimage2: Optional[str] = None
    mapx: Optional[float] = None
    mapy: Optional[float] = None

class DataSource(BaseModel):
    provider: str = "한국관광공사"
    dataset: str = "국문 관광정보 서비스 (TourAPI 4.0)"
    url: str = "https://www.data.go.kr/data/15101578/openapi.do"
    license: str = "공공누리 제3유형"

class LocationDetail(LocationListItem):
    zipcode: Optional[str] = None
    tel: Optional[str] = None
    mlevel: Optional[str] = None
    l_dong_regn_cd: Optional[str] = None
    l_dong_signgu_cd: Optional[str] = None
    lcls_systm1: Optional[str] = None
    lcls_systm2: Optional[str] = None
    lcls_systm3: Optional[str] = None
    cpyrht_div_cd: Optional[str] = None
    createdtime: Optional[str] = None
    modifiedtime: Optional[str] = None
    source: DataSource = DataSource()

class LocationListResponse(Page):
    items: list[LocationListItem]

# ---------- chat (v1과 동일) ----------
class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=2000)

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)
    history: list[ChatMessage] = []

class LocationRef(BaseModel):
    content_id: str
    content_type_id: str
    title: str
    addr1: Optional[str] = None

class PostRef(BaseModel):
    id: int
    category: Category
    title: str

class ChatResponse(BaseModel):
    reply: str
    references: list[LocationRef] = []
    post_references: list[PostRef] = []
```

---

## 10. multipart 엔드포인트 시그니처 참고 **[v2]**

Pydantic 모델은 `multipart/form-data`를 직접 바인딩하지 못하므로, 게시글 작성·수정은 `Form` / `File` 파라미터로 선언한다.

```python
from fastapi import APIRouter, Form, File, UploadFile, Header
from typing import Optional

router = APIRouter()

@router.post("/api/v2/posts", status_code=201, response_model=PostDetail)
async def create_post_v2(
    category: Category = Form(...),
    title: str = Form(..., min_length=1, max_length=200),
    content: str = Form(..., min_length=1, max_length=5000),
    password: str = Form(..., min_length=4, max_length=20),
    images: list[UploadFile] = File(default=[]),
):
    ...

@router.put("/api/v2/posts/{post_id}", response_model=PostDetail)
async def update_post_v2(
    post_id: int,
    title: str = Form(..., min_length=1, max_length=200),
    content: str = Form(..., min_length=1, max_length=5000),
    password: str = Form(..., min_length=4, max_length=20),
    keep_image_ids: str = Form(default=""),      # "5,6" 콤마 구분
    images: list[UploadFile] = File(default=[]),
):
    ...

@router.get("/api/v2/posts/{post_id}", response_model=PostDetail)
async def get_post_v2(
    post_id: int,
    x_client_id: Optional[str] = Header(default=None, alias="X-Client-Id"),
):
    ...
```

> `python-multipart` 패키지가 `requirements.txt`에 없으면 FastAPI가 기동 시점에 오류를 발생시킨다. `Pillow`와 함께 추가한다.

**추가 의존성**

```
python-multipart>=0.0.9
Pillow>=10.0.0
```

---

## 11. 화면 ↔ API 매핑 (v2)

의뢰서 [참고 4] 화면 구성(안) 기준.

| 화면 | 사용 API | 버전 |
|------|---------|------|
| ① 홈 (메인) | `GET /api/locations/meta/categories` (카테고리 바로가기, `available=false` 비노출) | v1 |
| | `GET /api/v2/posts?size=4` (최근 게시글 — 조회수·좋아요 뱃지 표시 가능) | **v2** |
| ② 게시판 목록 | `GET /api/v2/posts?category=&keyword=&search_scope=&sort=&page=&size=10` | **v2** |
| ③ 게시글 상세 | `GET /api/v2/posts/{id}` (조회수 자동 증가, `images`·`liked` 포함) | **v2** |
| | `POST /api/posts/{id}/like` · `DELETE /api/posts/{id}/like` (좋아요 버튼) | 신규 |
| | `GET /api/posts/{post_id}/images/{image_id}` (`<img src>`) | 신규 |
| | `GET /api/posts/{id}/comments` · `POST /api/posts/{id}/comments` (댓글) | 신규 |
| | `POST /api/comments/{id}/verify` · `PUT` · `DELETE /api/comments/{id}` (댓글 수정·삭제 모달) | 신규 |
| | `POST /api/posts/{id}/verify` (수정·삭제 클릭 시 모달) | v1 |
| | `DELETE /api/posts/{id}` | v1 |
| ④ 게시글 작성 | `POST /api/v2/posts` (multipart, 이미지 첨부) | **v2** |
| ④ 게시글 수정 | `GET /api/v2/posts/{id}` → `PUT /api/v2/posts/{id}` (`keep_image_ids` 필수 전달) | **v2** |
| ⑤ 챗봇 위젯 | `POST /api/chat` | v1 |
| 지역 정보 목록·상세 | `GET /api/locations`, `GET /api/locations/{content_id}`, `GET /api/locations/meta/sigungu` | v1 |

**프론트엔드 화면 추가 요소**

| 화면 | 추가 UI |
|------|--------|
| ② 게시판 목록 | 조회수·좋아요·댓글수 컬럼, 썸네일, 검색 범위 셀렉트, 정렬 셀렉트 |
| ③ 게시글 상세 | 조회수 표시, 좋아요 버튼(`liked` 상태 반영), 이미지 갤러리, 댓글 목록·작성 폼 |
| ④ 게시글 작성·수정 | 이미지 첨부 인풋(최대 3장, 미리보기), 수정 시 기존 이미지 삭제 체크박스 |

---

## 12. 기능 명세서 갱신 필요 사항 **[중요]**

현행 기능 명세서와 본 v2 사이에 **명시적 충돌**이 존재한다. 산출물 간 모순을 제거하려면 아래를 반드시 반영해야 한다.

### 12.1 4.4절 '제외 기능(Won't Have)'에서 제거할 항목

| 현행 제외 항목 | 현행 제외 사유 | v2 처리 |
|--------------|--------------|--------|
| **댓글 기능** | "게시글 CRUD와 유사하나 개발·테스트 범위가 크게 증가" | **→ 4.3 선택 기능으로 이동** |
| **좋아요·북마크·조회수·태그** | "로그인 없는 서비스에서 사용자 식별 방식이 추가로 필요하거나 필수 기능 아님" | **→ 좋아요·조회수만 4.3으로 이동.** 식별 방식은 `X-Client-Id`(1.3절)로 해결. **북마크·태그는 제외 유지** |
| **이미지 첨부** | "Render 파일 영속성·저장소 설계 문제 발생" | **→ 4.3으로 이동.** SQLite BLOB 저장으로 해결(3.5절). 단 제외 사유였던 영속성 문제는 **완전히 해소된 것이 아님** — Render 무료 플랜에서는 `.db` 자체가 휘발성 |

### 12.2 4.3절 '선택 기능'에 추가할 항목

의뢰서 [참고 2]는 선택 기능 **최소 1개**를 요구하며, 기존에 '소셜 공유' 1개로 충족하고 있었다. v2는 5개를 추가하여 **총 6개**가 된다.

| 구분 | 구현 범위 | 우선순위 |
|------|----------|---------|
| 조회수 표시 | 상세 조회 시 순 방문자 기준 집계, 목록·상세 표시 | Must Have |
| 게시글 검색 (확장) | 검색 범위 선택(제목/내용/전체), 정렬 옵션(최신/조회수/좋아요/댓글수) | Must Have |
| 좋아요 | `X-Client-Id` 기준 1인 1회 등록·취소, 목록·상세 표시 | Must Have |
| 댓글 | 평문 비밀번호 기반 CRUD, 대댓글 제외, 작성자명 없음 | Should Have |
| 이미지 첨부 | SQLite BLOB, 게시글당 3장, 2MB/장, 1280px 리사이즈 | Could Have |
| 소셜 공유 (기존) | 링크 복사·KakaoTalk 공유·기본 OG | Must Have |

### 12.3 그 외 갱신 필요 절

| 절 | 갱신 내용 |
|----|----------|
| 2. 기술 스택 및 개발 환경 | 의존성에 `python-multipart`, `Pillow` 추가 |
| 5. 핵심 기능 명세 (MVP) | 조회수·좋아요·댓글·이미지 첨부 항목 및 완료 기준 추가 |
| 6. 일정 개요 (WBS) | v2 개발 항목 반영 |

---

## 13. 미결·확인 필요 사항

| # | 항목 | 내용 | 심각도 |
|---|------|------|-------|
| 1 | **납기 일정** | 납기 **2026-07-16(목) 15:00**. 본 v2는 5개 기능 추가로, 잔여 시간 내 전량 구현은 현실적으로 어렵다. 축소 순서: **이미지 첨부 → 댓글**. 조회수·좋아요·검색 확장은 컬럼·파라미터 추가 수준이라 비용이 낮다 | **높음** |
| 2 | **기능 명세서 충돌** | 4.4절이 댓글·좋아요·조회수·이미지 첨부를 제외 기능으로 명시. 12장에 따라 반드시 갱신 | **높음** |
| 3 | **SQLite 휘발성** | Render 무료 플랜은 디스크가 휘발성이라 재배포 시 게시글·이미지 전량 소실. Persistent Disk는 유료. 대응: 시드 `.db` repo 커밋 또는 시연 직전 데이터 입력 | **높음** |
| 4 | **v1 게시글 엔드포인트 유지 여부** | v1/v2 동시 유지 시 핸들러·스키마 2벌 관리. 소비자가 자사 프론트뿐이므로 v1 Deprecated 후 일원화 권장 | 중간 |
| 5 | **`X-Client-Id` 우회 가능성** | 브라우저 저장소 초기화로 좋아요·조회수 중복 가능. 평문 비밀번호와 동일한 교육 목적 수준으로 허용 | 낮음 |
| 6 | 음식점 데이터 | 의뢰서 [참고 3]·기능 명세서 3.3절에 명시된 서울 8개 파일 중 음식점 1,632건 미제공. 고객사 확인 필요. 미확보 상태로 진행 확정 | 중간 |
| 7 | 축제 일정 필드 | 의뢰서 III-챗봇 나항의 '축제 일정' 질의 유형은 데이터 부재로 미충족. 정보 미보유 응답으로 처리 확정 | 중간 |
| 8 | `lclsSystemCode.json` | `lclsSystm1~3` 코드→한글명 매핑 테이블 미제공. 응답에 코드만 포함하며 화면 표기는 하지 않음 | 낮음 |
| 9 | Render 콜드 스타트 | 무료 플랜 첫 요청 지연(최대 50초). 시연 전 `GET /api/health` 워밍업 필요 | 중간 |
