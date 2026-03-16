import { useMemo } from 'react'
import { Marker, Popup, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { ArticlePin } from '../types/article'
import { CATEGORY_COLORS } from '../utils/classify'
import { ArticlePopup } from './ArticlePopup'

const iconCache = new Map<string, L.DivIcon>()

function getIcon(color: string): L.DivIcon {
  if (iconCache.has(color)) return iconCache.get(color)!
  const icon = L.divIcon({
    className: 'article-marker-pin',
    html: `<span class="article-marker-dot" style="background:${color};box-shadow:0 0 8px ${color}80"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
  iconCache.set(color, icon)
  return icon
}

interface ArticleMarkerProps {
  article: ArticlePin
}

function MarkerWithPopup({ article }: ArticleMarkerProps) {
  const map = useMap()
  const icon = useMemo(() => getIcon(CATEGORY_COLORS[article.category]), [article.category])

  return (
    <Marker position={article.position} icon={icon}>
      <Popup className="article-popup-leaflet" minWidth={340} maxWidth={340}>
        <ArticlePopup article={article} onClose={() => map.closePopup()} />
      </Popup>
    </Marker>
  )
}

export function ArticleMarker(props: ArticleMarkerProps) {
  return <MarkerWithPopup {...props} />
}
