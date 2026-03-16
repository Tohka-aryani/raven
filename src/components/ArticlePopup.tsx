import type { ArticlePin } from '../types/article'
import { CATEGORY_COLORS, SEVERITY_COLORS } from '../utils/classify'
import './ArticlePopup.css'

interface ArticlePopupProps {
  article: ArticlePin
  onClose: () => void
}

function stripHtml(html: string): string {
  const div = document.createElement('div')
  div.innerHTML = html
  return div.textContent || div.innerText || ''
}

function truncate(text: string, max: number): string {
  const clean = stripHtml(text).trim()
  if (clean.length <= max) return clean
  return clean.slice(0, max).trimEnd() + '…'
}

export function ArticlePopup({ article, onClose }: ArticlePopupProps) {
  const contextLine = article.mentionsMalaysia
    ? 'Malaysia mentioned in article:'
    : article.locationLabel
      ? `${article.locationLabel} mentioned in article:`
      : 'Article:'

  const categoryLabel = article.category.charAt(0).toUpperCase() + article.category.slice(1)
  const severityLabel = article.severity.toUpperCase()
  const desc = truncate(article.description, 200)

  return (
    <div className="article-popup" style={{ borderTopColor: CATEGORY_COLORS[article.category] }}>
      <button
        type="button"
        className="article-popup-close"
        onClick={onClose}
        aria-label="Close"
      >
        ×
      </button>

      <div className="article-popup-badges">
        <span
          className="article-popup-badge"
          style={{ background: CATEGORY_COLORS[article.category] }}
        >
          {categoryLabel}
        </span>
        <span
          className="article-popup-badge"
          style={{ background: SEVERITY_COLORS[article.severity] }}
        >
          {severityLabel}
        </span>
      </div>

      <p className="article-popup-context">{contextLine}</p>

      <h3 className="article-popup-headline">
        <a
          href={article.link}
          target="_blank"
          rel="noopener noreferrer"
        >
          {article.title}
        </a>
      </h3>

      {desc && <p className="article-popup-desc">{desc}</p>}

      <div className="article-popup-meta">
        <span>{article.pubDate}</span>
        <span className="article-popup-sep">|</span>
        <span>{article.source}</span>
      </div>
    </div>
  )
}
