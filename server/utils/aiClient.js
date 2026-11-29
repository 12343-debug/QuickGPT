import openai, { AI_MODEL } from '../configs/openai.js'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Only models known to respond on this key. Never include hanging aliases (e.g. gemini-flash-latest).
const FALLBACK_MODELS = [
    'gemini-flash-lite-latest',
    'gemini-2.5-flash',
]

const REQUEST_TIMEOUT_MS = 45000
const FIRST_TOKEN_TIMEOUT_MS = 30000

export const formatAiError = (error) => {
    const status = error?.status || error?.response?.status || error?.statusCode
    const raw =
        error?.error?.message ||
        error?.response?.data?.error?.message ||
        error?.message ||
        'AI request failed'

    if (status === 408 || /timed out|timeout|aborted/i.test(String(raw))) {
        return 'AI took too long. Please try again.'
    }
    if (status === 429 || /429|rate.?limit|quota|resource.?exhausted/i.test(String(raw))) {
        return 'Gemini quota exceeded. Wait a bit, or create a new API key at https://aistudio.google.com/apikey and update GEMINI_API_KEY in server/.env'
    }
    if (status === 401 || status === 403 || /api.?key|permission|unauth/i.test(String(raw))) {
        return 'AI API key is invalid or blocked. Check GEMINI_API_KEY in server/.env.'
    }
    if (status === 404 || /not found|is not found|does not exist/i.test(String(raw))) {
        return `AI model unavailable (${AI_MODEL}). Try AI_MODEL=gemini-flash-lite-latest in server/.env and restart.`
    }
    return String(raw).slice(0, 300)
}

const isRateLimit = (error) => {
    const status = error?.status || error?.response?.status || error?.statusCode
    return status === 429 || /429|rate.?limit|quota|resource.?exhausted/i.test(String(error?.message || ''))
}

const isModelMissing = (error) => {
    const status = error?.status || error?.response?.status || error?.statusCode
    return status === 404 || /not found|does not exist/i.test(String(error?.message || ''))
}

const isTimeout = (error) => {
    const status = error?.status || error?.response?.status || error?.statusCode
    return status === 408 || /timed out|timeout|aborted/i.test(String(error?.message || error?.name || ''))
}

const withTimeout = (promise, ms, label) => {
    let timer
    return Promise.race([
        Promise.resolve(promise).finally(() => clearTimeout(timer)),
        new Promise((_, reject) => {
            timer = setTimeout(() => {
                const err = new Error(`${label} timed out after ${ms}ms`)
                err.status = 408
                reject(err)
            }, ms)
        }),
    ])
}

const completionOptions = (model, messages, options = {}) => ({
    model,
    temperature: options.temperature ?? 0.2,
    max_tokens: options.max_tokens ?? 4096,
    messages,
})

export const createChatCompletion = async (messages, options = {}) => {
    const preferred = options.model || AI_MODEL
    const models = [preferred, ...FALLBACK_MODELS.filter((m) => m !== preferred)]
    let lastError
    const maxAttemptsPreferred = options.retries ?? 1

    for (const model of models) {
        const maxAttempts = model === preferred ? maxAttemptsPreferred : 1

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                return await withTimeout(
                    openai.chat.completions.create(completionOptions(model, messages, options)),
                    REQUEST_TIMEOUT_MS,
                    model
                )
            } catch (error) {
                lastError = error

                if (isModelMissing(error) || isTimeout(error)) {
                    console.warn(`AI skip ${model}:`, error.message)
                    break
                }

                if (isRateLimit(error)) {
                    if (attempt < maxAttempts) {
                        const waitMs = Math.min(1200, 350 * attempt)
                        console.warn(`AI 429 on ${model} — retry ${attempt}/${maxAttempts} in ${waitMs}ms`)
                        await sleep(waitMs)
                        continue
                    }
                    console.warn(`AI 429 on ${model} — trying next model`)
                    break
                }

                throw new Error(formatAiError(error))
            }
        }
    }

    throw new Error(formatAiError(lastError))
}

/** Streaming completion — yields text deltas; skips hung/missing/rate-limited models */
export const streamChatCompletion = async function* (messages, options = {}) {
    const preferred = options.model || AI_MODEL
    const models = [preferred, ...FALLBACK_MODELS.filter((m) => m !== preferred)]
    let lastError

    for (const model of models) {
        try {
            const stream = await withTimeout(
                openai.chat.completions.create({
                    ...completionOptions(model, messages, options),
                    stream: true,
                }),
                REQUEST_TIMEOUT_MS,
                `${model} stream-open`
            )

            let gotToken = false
            const iter = stream[Symbol.asyncIterator]()

            while (true) {
                const nextPromise = iter.next()
                const result = gotToken
                    ? await nextPromise
                    : await withTimeout(nextPromise, FIRST_TOKEN_TIMEOUT_MS, `${model} first-token`)

                if (result.done) break
                const delta = result.value?.choices?.[0]?.delta?.content
                if (delta) {
                    gotToken = true
                    yield delta
                }
            }

            if (!gotToken) {
                throw Object.assign(new Error(`${model} returned empty stream`), { status: 408 })
            }
            return
        } catch (error) {
            lastError = error
            if (isModelMissing(error) || isRateLimit(error) || isTimeout(error)) {
                console.warn(`Stream skip ${model}:`, error.message)
                continue
            }
            throw new Error(formatAiError(error))
        }
    }

    throw new Error(formatAiError(lastError))
}
