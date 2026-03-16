import { useState, useEffect, useCallback, useRef } from 'react'
import type { ArticlePin, RssItem } from '../types/article'
import { RSS_FEED_URLS } from '../data/feedUrls'
import { fetchAllFeeds } from '../utils/rss'
import { extractLocationFromText, getDefaultCoords, getSeaCoords, ARTICLE_LIMIT, resetLocationCounters, isSeaRelated } from '../utils/locationExtract'
import { classifyArticle } from '../utils/classify'

function formatDate(raw: string): string {
  if (!raw) return ''
  try {
    const d = new Date(raw)
    return isNaN(d.getTime()) ? raw : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch {
    return raw
  }
}

function rssItemToPin(item: RssItem, index: number): ArticlePin {
  const text = `${item.title} ${item.description}`
  const mentionsMalaysia = /\bmalaysia\b/i.test(text)
  const extracted = extractLocationFromText(item.title, item.description)
  let position: [number, number]
  if (extracted) {
    position = extracted.coords
  } else if (isSeaRelated(item.title, item.description)) {
    // Sea-related with no city match — place in maritime zones
    position = getSeaCoords(item.title)
  } else {
    position = getDefaultCoords(item.title)
  }
  const { category, severity } = classifyArticle(item.title, item.description)
  return {
    id: `pin-${index}-${(item.link || item.title).replace(/[^a-zA-Z0-9]/g, '_').slice(0, 80)}`,
    title: item.title,
    link: item.link,
    pubDate: formatDate(item.pubDate),
    source: item.sourceName,
    description: item.description,
    position,
    locationLabel: extracted?.label,
    mentionsMalaysia,
    category,
    severity,
  }
}

export function useRssArticles() {
  const [pins, setPins] = useState<ArticlePin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const indexRef = useRef(0)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    setPins([])
    indexRef.current = 0
    resetLocationCounters()
    try {
      await fetchAllFeeds(RSS_FEED_URLS, ARTICLE_LIMIT, (batch) => {
        const newPins = batch.map((item) => {
          const pin = rssItemToPin(item, indexRef.current)
          indexRef.current++
          return pin
        })
        setPins((prev) => [...prev, ...newPins])
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load feeds')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  return { pins, loading, error, reload: load }
}
