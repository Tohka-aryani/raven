import type { RssItem } from '../types/article'
import { ARTICLE_LIMIT } from './locationExtract'

// In dev, Vite proxy at /api/rss avoids CORS entirely.
// In prod, try multiple public CORS proxies as fallback.
const DEV_RSS_PROXY = '/api/rss?url='
const CORS_PROXIES = [
  'https://corsproxy.io/?url=',
  'https://api.allorigins.win/raw?url=',
]

function getProxyUrl(feedUrl: string): string {
  if (import.meta.env.DEV) {
    return `${DEV_RSS_PROXY}${encodeURIComponent(feedUrl)}`
  }
  return `${CORS_PROXIES[0]}${encodeURIComponent(feedUrl)}`
}

const CONCURRENCY = 6
const FEED_TIMEOUT = 12000

const ASEAN_RELEVANCE = /\b(malaysia|malaysian|kuala lumpur|penang|johor|sabah|sarawak|singapore|indonesia|thailand|vietnam|philippines|myanmar|cambodia|laos|brunei|asean|south.?east asia|bangkok|jakarta|manila|hanoi|ho chi minh|yangon|phnom penh|vientiane)\b/i

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000

function getSourceName(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'Unknown'
  }
}

function parseRssXml(xml: string, sourceUrl: string): RssItem[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xml, 'text/xml')
  const sourceName = getSourceName(sourceUrl)
  const items: RssItem[] = []
  const nodes = doc.querySelectorAll('item, entry')
  nodes.forEach((node) => {
    const title =
      node.querySelector('title')?.textContent?.trim() || ''
    const rawLink =
      node.querySelector('link')?.textContent?.trim() ||
      node.querySelector('link')?.getAttribute('href') ||
      node.querySelector('id')?.textContent?.trim() ||
      ''
    const pubDate =
      node.querySelector('pubDate')?.textContent?.trim() ||
      node.querySelector('published')?.textContent?.trim() ||
      node.querySelector('updated')?.textContent?.trim() ||
      ''
    const descNode = node.querySelector('description, summary, content\\:encoded, content')
    const description = descNode?.textContent?.trim() || ''
    if (title) items.push({ title, link: rawLink, pubDate, description, sourceUrl, sourceName })
  })
  return items
}

async function fetchFeed(url: string): Promise<RssItem[]> {
  const proxyUrl = getProxyUrl(url)
  const res = await fetch(proxyUrl, { signal: AbortSignal.timeout(FEED_TIMEOUT) })
  if (!res.ok) return []
  const text = await res.text()
  return parseRssXml(text, url)
}

function isWithinLast30Days(item: RssItem): boolean {
  if (!item.pubDate) return true
  try {
    const d = new Date(item.pubDate)
    if (isNaN(d.getTime())) return true
    return Date.now() - d.getTime() <= THIRTY_DAYS_MS
  } catch {
    return true
  }
}

function isRelevant(item: RssItem): boolean {
  if (!ASEAN_RELEVANCE.test(item.title) && !ASEAN_RELEVANCE.test(item.description)) return false
  return isWithinLast30Days(item)
}

export async function fetchAllFeeds(
  urls: string[],
  limit: number = ARTICLE_LIMIT,
  onBatch?: (items: RssItem[]) => void,
): Promise<RssItem[]> {
  const all: RssItem[] = []
  const seen = new Set<string>()

  const addItems = (items: RssItem[]) => {
    const batch: RssItem[] = []
    for (const item of items) {
      if (all.length >= limit) break
      const key = item.link || item.title
      if (seen.has(key)) continue
      if (!isRelevant(item)) continue
      seen.add(key)
      all.push(item)
      batch.push(item)
    }
    if (batch.length > 0 && onBatch) onBatch(batch)
  }

  for (let i = 0; i < urls.length && all.length < limit; i += CONCURRENCY) {
    const batch = urls.slice(i, i + CONCURRENCY)
    const results = await Promise.allSettled(batch.map(fetchFeed))
    for (const result of results) {
      if (result.status === 'fulfilled') addItems(result.value)
      if (all.length >= limit) break
    }
  }

  return all.slice(0, limit)
}
