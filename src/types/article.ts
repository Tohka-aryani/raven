import type { Category, Severity } from '../utils/classify'

export interface ArticlePin {
  id: string
  title: string
  link: string
  pubDate: string
  source: string
  description: string
  position: [number, number]
  locationLabel?: string
  mentionsMalaysia?: boolean
  category: Category
  severity: Severity
}

export interface RssItem {
  title: string
  link: string
  pubDate: string
  description: string
  sourceUrl: string
  sourceName: string
}
