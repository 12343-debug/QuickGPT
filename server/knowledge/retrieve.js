import { KNOWLEDGE_BASE } from './catalog.js'

const tokenize = (text = '') =>
    String(text)
        .toLowerCase()
        .replace(/[^a-z0-9+#.]+/g, ' ')
        .split(/\s+/)
        .filter((t) => t.length > 1)

/**
 * Score a knowledge entry against a user query (keyword + title + department hit).
 */
const scoreEntry = (entry, tokens, raw) => {
    let score = 0
    const hay = `${entry.department} ${entry.title} ${(entry.keywords || []).join(' ')}`.toLowerCase()

    for (const t of tokens) {
        if (entry.keywords?.includes(t)) score += 4
        else if (hay.includes(t)) score += 2
        if (entry.content?.toLowerCase().includes(t)) score += 0.5
    }

    // Phrase boosts from keywords that are multi-word
    for (const kw of entry.keywords || []) {
        if (kw.includes(' ') && raw.includes(kw)) score += 8
    }

    if (raw.includes(entry.department.toLowerCase())) score += 3
    return score
}

/**
 * Retrieve top knowledge snippets for the prompt (RAG-style grounding).
 * @returns {{ context: string, matches: Array<{id, department, title, score}> }}
 */
export const retrieveKnowledge = (query = '', { limit = 5, maxChars = 7000 } = {}) => {
    const raw = String(query || '').toLowerCase()
    const tokens = tokenize(raw)
    if (!tokens.length) {
        return { context: '', matches: [] }
    }

    const ranked = KNOWLEDGE_BASE.map((entry) => ({
        entry,
        score: scoreEntry(entry, tokens, raw),
    }))
        .filter((r) => r.score >= 3)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)

    if (!ranked.length) {
        // Soft fallback: department-overview cards when user names a department vaguely
        const deptHits = KNOWLEDGE_BASE.filter((e) => e.kind === 'overview' && raw.includes(e.department.toLowerCase()))
            .slice(0, 2)
            .map((entry) => ({ entry, score: 2 }))
        ranked.push(...deptHits)
    }

    const matches = ranked.map(({ entry, score }) => ({
        id: entry.id,
        department: entry.department,
        title: entry.title,
        score,
    }))

    let used = 0
    const blocks = []
    for (const { entry } of ranked) {
        const block = `[${entry.department} · ${entry.title}]\n${entry.content.trim()}`
        if (used + block.length > maxChars) break
        blocks.push(block)
        used += block.length + 2
    }

    if (!blocks.length) return { context: '', matches: [] }

    const context = [
        'DevMate trained knowledge (use as ground truth; do not contradict):',
        ...blocks,
        'If the question is coding/DSA, still output Python + C++ + Java solutions as required.',
    ].join('\n\n')

    return { context, matches }
}

export const knowledgeStats = () => {
    const byDept = {}
    for (const e of KNOWLEDGE_BASE) {
        byDept[e.department] = (byDept[e.department] || 0) + 1
    }
    return { total: KNOWLEDGE_BASE.length, byDepartment: byDept }
}
