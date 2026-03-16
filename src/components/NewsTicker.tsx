import { useMemo } from 'react'
import type { ArticlePin } from '../types/article'
import { CATEGORY_COLORS } from '../utils/classify'
import './NewsTicker.css'

interface NewsTickerProps {
  pins: ArticlePin[]
}

export function NewsTicker({ pins }: NewsTickerProps) {
  const items = useMemo(() => {
    const sorted = [...pins].sort((a, b) => {
      const da = new Date(a.pubDate).getTime()
      const db = new Date(b.pubDate).getTime()
      if (isNaN(da) && isNaN(db)) return 0
      if (isNaN(da)) return 1
      if (isNaN(db)) return -1
      return db - da
    })
    return sorted.slice(0, 80)
  }, [pins])

  if (items.length === 0) return null

  return (
    <div className="news-ticker">
      <div className="news-ticker-label">
        <span className="news-ticker-dot" />
        LIVE
      </div>
      <div className="news-ticker-track">
        <div className="news-ticker-scroll" style={{ animationDuration: `${Math.max(40, items.length * 8)}s` }}>
          {items.map((pin) => (
            <a
              key={pin.id}
              href={pin.link}
              target="_blank"
              rel="noopener noreferrer"
              className="news-ticker-item"
            >
              <span className="news-ticker-cat" style={{ color: CATEGORY_COLORS[pin.category] }}>●</span>
              <span className="news-ticker-title">{pin.title}</span>
              {pin.pubDate && <span className="news-ticker-time">{pin.pubDate}</span>}
            </a>
          ))}
          {items.map((pin) => (
            <a
              key={`dup-${pin.id}`}
              href={pin.link}
              target="_blank"
              rel="noopener noreferrer"
              className="news-ticker-item"
              aria-hidden="true"
            >
              <span className="news-ticker-cat" style={{ color: CATEGORY_COLORS[pin.category] }}>●</span>
              <span className="news-ticker-title">{pin.title}</span>
              {pin.pubDate && <span className="news-ticker-time">{pin.pubDate}</span>}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
