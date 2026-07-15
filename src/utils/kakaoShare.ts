declare global {
  interface Window {
    Kakao: any
  }
}

const KAKAO_APP_KEY = import.meta.env.VITE_KAKAO_JS_KEY as string | undefined

let loadPromise: Promise<void> | null = null

function loadKakaoShareSdk(): Promise<void> {
  if (!KAKAO_APP_KEY) {
    return Promise.reject(new Error('KAKAO_JS_KEY_MISSING'))
  }

  if (window.Kakao?.isInitialized?.()) {
    return Promise.resolve()
  }

  if (!loadPromise) {
    loadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.7.2/kakao.min.js'
      script.crossOrigin = 'anonymous'
      script.onload = () => {
        window.Kakao.init(KAKAO_APP_KEY)
        resolve()
      }
      script.onerror = () => reject(new Error('KAKAO_SHARE_SDK_LOAD_FAILED'))
      document.head.appendChild(script)
    })
  }

  return loadPromise
}

export async function shareToKakao(options: { title: string; description: string; url: string }) {
  await loadKakaoShareSdk()

  window.Kakao.Share.sendDefault({
    objectType: 'feed',
    content: {
      title: options.title,
      description: options.description,
      imageUrl: `${window.location.origin}/og-image.svg`,
      link: {
        mobileWebUrl: options.url,
        webUrl: options.url,
      },
    },
    buttons: [
      {
        title: '자세히 보기',
        link: {
          mobileWebUrl: options.url,
          webUrl: options.url,
        },
      },
    ],
  })
}
