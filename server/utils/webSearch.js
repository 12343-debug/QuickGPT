/**
 * Fast web search for QuickGPT.
 * Priority: Serper (if SERPER_API_KEY) → DuckDuckGo Instant Answer + HTML (raced with timeout).
 */

const decodeHtml = (html = '') =>
  String(html)
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const withTimeout = (promise, ms, fallback) =>
  Promise.race([
    promise,
    new Promise((resolve) => setTimeout(() => resolve(fallback), ms)),
  ])

/** Skip search for greetings / huge pastes so answers stay under ~5s */
export const shouldUseWebSearch = (query, enabled) => {
  if (!enabled) return false
  const t = String(query || '').trim()
  if (!t || t.length < 10) return false
  if (t.length > 1800) return false
  if (t.includes('```')) return false
  const lower = t.toLowerCase()
  if (
    /^(hi|hey|hello|hii+|hola|yo|sup|thanks|thank you|ok|okay|bye|good morning|good night|how are you|what's up|whats up)[\s!?.]*$/i.test(
      lower
    )
  ) {
    return false
  }
  return true
}

const searchSerper = async (query) => {
  const key = (process.env.SERPER_API_KEY || '').trim()
  if (!key) return null

  const res = await fetch('https://google.serper.dev/search', {
    method: 'POST',
    headers: {
      'X-API-KEY': key,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ q: query, num: 3 }),
  })

  if (!res.ok) return null
  const data = await res.json()
  const organic = Array.isArray(data.organic) ? data.organic : []
  return organic.slice(0, 3).map((item) => ({
    title: item.title || '',
    url: item.link || '',
    snippet: item.snippet || '',
  }))
}

const searchDuckDuckGoInstant = async (query) => {
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'QuickGPT/1.0' },
  })
  if (!res.ok) return []
  const data = await res.json()
  const results = []

  if (data.AbstractText) {
    results.push({
      title: data.Heading || 'Summary',
      url: data.AbstractURL || '',
      snippet: data.AbstractText,
    })
  }

  const related = Array.isArray(data.RelatedTopics) ? data.RelatedTopics : []
  for (const item of related) {
    if (item.Text && item.FirstURL) {
      results.push({
        title: item.Text.split(' - ')[0] || item.Text.slice(0, 80),
        url: item.FirstURL,
        snippet: item.Text,
      })
    }
    if (results.length >= 3) break
  }

  return results.slice(0, 3)
}

const searchDuckDuckGoHtml = async (query) => {
  const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  })
  if (!res.ok) return []
  const html = await res.text()
  const results = []

  const blockRe =
    /class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>[\s\S]*?class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|td|div)/gi
  let match
  while ((match = blockRe.exec(html)) && results.length < 3) {
    let link = decodeHtml(match[1])
    const uddg = link.match(/uddg=([^&]+)/)
    if (uddg) {
      try {
        link = decodeURIComponent(uddg[1])
      } catch {
        /* keep */
      }
    }
    results.push({
      title: decodeHtml(match[2]),
      url: link,
      snippet: decodeHtml(match[3]),
    })
  }

  return results
}

export const formatSearchContext = (query, results = []) => {
  if (!results.length) return ''

  const lines = results.map(
    (r, i) => `${i + 1}. ${r.title}\n   URL: ${r.url}\n   Snippet: ${r.snippet}`
  )

  return [
    `WEB SEARCH RESULTS for: "${query}"`,
    'Use these sources. Cite briefly when helpful. Do not invent links.',
    '',
    ...lines,
  ].join('\n')
}

export const webSearch = async (query, { timeoutMs = 1200 } = {}) => {
  const q = String(query || '').trim().slice(0, 220)
  if (!q) return { results: [], context: '' }

  try {
    const searchPromise = (async () => {
      let results = await searchSerper(q)
      if (!results?.length) {
        // Prefer instant API first (faster); HTML only if needed
        const instant = await searchDuckDuckGoInstant(q).catch(() => [])
        if (instant.length) {
          results = instant
        } else {
          results = await searchDuckDuckGoHtml(q).catch(() => [])
        }
      }
      const seen = new Set()
      results = (results || [])
        .filter((r) => {
          const key = r.url || r.snippet
          if (!key || seen.has(key)) return false
          seen.add(key)
          return true
        })
        .slice(0, 3)
      return results
    })()

    const results = await withTimeout(searchPromise, timeoutMs, [])
    return {
      results,
      context: formatSearchContext(q, results),
    }
  } catch (error) {
    console.warn('Web search failed:', error.message)
    return { results: [], context: '' }
  }
}
