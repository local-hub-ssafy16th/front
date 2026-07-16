export function resolveImageUrl(relativeUrl: string): string {
  if (/^https?:\/\//.test(relativeUrl) || relativeUrl.startsWith('blob:')) {
    return relativeUrl
  }
  return `${import.meta.env.VITE_API_BASE_URL}${relativeUrl}`
}
