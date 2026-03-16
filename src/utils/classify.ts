export type Category = 'conflict' | 'political' | 'humanitarian' | 'economic' | 'disaster'
export type Severity = 's1' | 's2' | 's3' | 's4' | 's5'

export const CATEGORY_COLORS: Record<Category, string> = {
  conflict: '#e53935',
  political: '#8e24aa',
  humanitarian: '#00acc1',
  economic: '#43a047',
  disaster: '#fb8c00',
}

export const SEVERITY_COLORS: Record<Severity, string> = {
  s1: '#66bb6a',
  s2: '#9ccc65',
  s3: '#ffa726',
  s4: '#ef6c57',
  s5: '#e53935',
}

interface Rule {
  category: Category
  keywords: RegExp
  severityBoost?: number
}

const RULES: Rule[] = [
  {
    category: 'conflict',
    keywords: /\b(war|military|army|attack|bombing|terror|militant|insurgent|clash|troop|weapon|arms|navy|airforce|strike|combat|soldier|defence|defense|armed|conflict|battle|hostage|shoot|kidnap|ambush|gunfire|explosive|missile|drone strike|ceasefire)\b/i,
    severityBoost: 2,
  },
  {
    category: 'disaster',
    keywords: /\b(flood|earthquake|tsunami|typhoon|hurricane|landslide|wildfire|drought|volcano|cyclone|storm|disaster|catastrophe|evacuation|famine|haze|smog|fire|collapse|accident|crash|wreck|derail|sinking|oil spill)\b/i,
    severityBoost: 1,
  },
  {
    category: 'humanitarian',
    keywords: /\b(refugee|humanitarian|aid|relief|crisis|displaced|poverty|hunger|malnutrition|sanitation|human rights|abuse|trafficking|child labour|forced labor|rohingya|stateless|asylum|charity|donation|ngo|red cross|unicef|unhcr)\b/i,
    severityBoost: 1,
  },
  {
    category: 'political',
    keywords: /\b(election|parliament|minister|government|cabinet|policy|legislation|law|court|ruling|verdict|opposition|coalition|vote|ballot|campaign|political|president|prime minister|reform|corruption|scandal|protest|rally|demonstration|party|senate|congress|anwar|mahathir|najib|agong|sultan|umno|pakatan|perikatan|barisan|dap|pas|bersatu|pkr|amanah)\b/i,
  },
  {
    category: 'economic',
    keywords: /\b(economy|economic|gdp|inflation|trade|tariff|export|import|investment|stock|market|ringgit|currency|bank negara|budget|fiscal|subsidy|tax|revenue|oil price|commodity|palm oil|rubber|manufacturing|unemployment|interest rate|bond|ipo|merger|acquisition|startup|fintech|crypto|digital economy)\b/i,
  },
]

const SEVERITY_KEYWORDS: { pattern: RegExp; score: number }[] = [
  { pattern: /\b(breaking|urgent|critical|deadly|fatal|massacre|mass casualty|emergency|catastroph)\b/i, score: 5 },
  { pattern: /\b(kill|death|dead|victim|casualties|bomb|explosion|terror|severe|devastat)\b/i, score: 4 },
  { pattern: /\b(arrest|crisis|warning|threat|serious|danger|escalat|clash|riot|violent)\b/i, score: 3 },
  { pattern: /\b(concern|issue|dispute|tension|controversy|allegation|probe|investigat|charged|sued)\b/i, score: 2 },
  { pattern: /\b(announce|report|plan|proposal|discuss|review|update|consider|launch|sign)\b/i, score: 1 },
]

export function classifyArticle(title: string, description: string): { category: Category; severity: Severity } {
  const text = `${title} ${description}`
  let bestCategory: Category = 'political'
  let bestScore = 0
  let boost = 0

  for (const rule of RULES) {
    const matches = text.match(rule.keywords)
    if (matches && matches.length > bestScore) {
      bestScore = matches.length
      bestCategory = rule.category
      boost = rule.severityBoost ?? 0
    }
  }

  let sevScore = 1
  for (const { pattern, score } of SEVERITY_KEYWORDS) {
    if (pattern.test(text) && score > sevScore) sevScore = score
  }

  sevScore = Math.min(5, Math.max(1, sevScore + (bestScore > 2 ? 1 : 0) + (boost > 0 && sevScore >= 3 ? 1 : 0)))
  const severity = `s${sevScore}` as Severity

  return { category: bestCategory, severity }
}
