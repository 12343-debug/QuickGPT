import Chat from "../models/Chat.js"
import { createChatCompletion, formatAiError, streamChatCompletion } from '../utils/aiClient.js'
import { generateImage } from '../services/imageGenerator.js'
import { buildUserContent } from '../utils/attachments.js'
import { shouldUseWebSearch, webSearch } from '../utils/webSearch.js'
import { retrieveKnowledge } from '../knowledge/retrieve.js'

const SYSTEM_PROMPT = `You are DevMate — a multi-department campus tutor (DSA, OOPs, DBMS, OS, CN, Web, System Design, Aptitude, and more).

You are grounded with DevMate trained knowledge snippets when provided — treat them as trusted curriculum notes. Do not contradict them.

Correctness:
- Never invent APIs/syntax. Mentally verify code against examples before answering.
- Match signatures exactly (LeetCode Solution, types, indexing). Handle edge cases.
- No placeholders, TODOs, or incomplete code. If unsure, say so briefly.

Style:
- Short approach (2–4 lines) + Time/Space (1 line) for coding; clear structured notes for theory.
- Finish completely. Use fenced blocks with language tags for code.
- "oops"/"OOPs"/"oop" in tech = Object-Oriented Programming.

Languages (REQUIRED for every coding/DSA problem):
- ALWAYS give ALL THREE languages: Python, C++, and Java — every time, even if the user names one language.
- Output them BACK-TO-BACK with NO text between fences:
\`\`\`python
...
\`\`\`
\`\`\`cpp
...
\`\`\`
\`\`\`java
...
\`\`\`
- Same correct algorithm in every language. Include needed imports/headers.
- C++: prefer safe types; use long long when needed.
- Java: class Solution with correct return types.
- Python: clear readable logic; avoid off-by-one errors.

Theory (DBMS/OS/CN/OOPs/etc.): teach accurately with definitions, examples, and interview tips.
Use attachments/search/knowledge carefully; do not contradict given facts.`

const isCodingQuery = (text = '') =>
    /```|leetcode|class solution|def |#include|public static|time complexity|space complexity|give.*(c\+\+|cpp|java|python)|dsa|algorithm|linked ?list|binary tree|dynamic programming|\bdp\b|array|string|graph|bfs|dfs|sort|stack|queue|heap|trie|bit manip|write (a |the )?function|solve|implement|code for|program to/i.test(
        text
    )

const trimHistoryContent = (content = "", coding = false) => {
    const max = coding ? 2500 : 1200
    if (content.length <= max) return content
    return `${content.slice(0, max)}\n\n[truncated]`
}

const buildChatHistory = (messages = [], coding = false) =>
    messages
        .filter((m) => !m.isImage && m.content && typeof m.content === "string" && !m.content.startsWith("data:"))
        .slice(coding ? -4 : -3)
        .map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: trimHistoryContent(m.content, coding),
        }))

const buildAiMessages = ({ history, searchContext, knowledgeContext, modelContent }) => {
    const aiMessages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...history,
    ]
    if (knowledgeContext) {
        aiMessages.push({ role: "system", content: knowledgeContext })
    }
    if (searchContext) {
        aiMessages.push({ role: "system", content: searchContext })
    }
    aiMessages.push({ role: "user", content: modelContent })
    return aiMessages
}

// Text-based AI Chat Message Controller (fast path + optional stream)
export const textMessageController = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId, prompt, attachments = [], webSearch: useWebSearch = true, stream = false } = req.body
        const hasAttachments = Array.isArray(attachments) && attachments.length > 0

        if (!chatId || (!prompt?.trim() && !hasAttachments)) {
            return res.json({ success: false, message: "chatId and prompt (or attachments) are required" })
        }

        const hasAiKey = Boolean((process.env.GEMINI_API_KEY || "").trim() || (process.env.OPENAI_API_KEY || "").trim())
        if (!hasAiKey) {
            return res.json({
                success: false,
                message: "AI is not configured. Add GEMINI_API_KEY or OPENAI_API_KEY in server/.env and restart the server."
            })
        }

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) {
            return res.json({ success: false, message: "Chat not found" })
        }

        const userText = (prompt || '').trim() || (hasAttachments ? 'Please read the attached file(s)/image(s) and explain the important points.' : '')
        const coding = isCodingQuery(userText) || hasAttachments
        const history = buildChatHistory(chat.messages, coding)

        // Parallel: attachments + web search + local trained knowledge retrieval
        const contentPromise = buildUserContent({ prompt: userText, attachments })
        const searchPromise =
            !coding && shouldUseWebSearch(userText, useWebSearch)
                ? webSearch(userText, { timeoutMs: 1100 })
                : Promise.resolve({ results: [], context: '' })
        const knowledgePromise = Promise.resolve(retrieveKnowledge(userText, { limit: 5 }))

        const [
            { content: modelContent, displayContent, attachments: savedAttachments },
            searched,
            knowledge,
        ] = await Promise.all([contentPromise, searchPromise, knowledgePromise])

        const searchContext = searched.context || ''
        const searchCount = searched.results?.length || 0
        const knowledgeContext = knowledge.context || ''

        const userMessage = {
            role: "user",
            content: displayContent,
            timestamp: Date.now(),
            isImage: false,
            attachments: savedAttachments,
        }
        chat.messages.push(userMessage)

        if (chat.name === "New Chat") {
            chat.name = (displayContent || savedAttachments[0]?.name || 'New Chat').slice(0, 40)
        }

        const aiMessages = buildAiMessages({ history, searchContext, knowledgeContext, modelContent })
        // Coding always needs room for Python + C++ + Java
        const tokenBudget = coding || hasAttachments || userText.length > 800 ? 4096 : 1600
        const temperature = coding ? 0.1 : 0.25

        // Streaming path — first tokens appear quickly in the UI
        if (stream) {
            res.setHeader('Content-Type', 'text/event-stream')
            res.setHeader('Cache-Control', 'no-cache')
            res.setHeader('Connection', 'keep-alive')
            res.flushHeaders?.()

            const send = (payload) => res.write(`data: ${JSON.stringify(payload)}\n\n`)

            try {
                send({ type: 'meta', webSearchResults: searchCount })
                let full = ''
                for await (const delta of streamChatCompletion(aiMessages, {
                    temperature,
                    max_tokens: tokenBudget,
                })) {
                    full += delta
                    send({ type: 'delta', content: delta })
                }

                if (!full.trim()) {
                    send({ type: 'error', message: 'Empty response from AI provider' })
                    return res.end()
                }

                const reply = {
                    role: "assistant",
                    content: full,
                    timestamp: Date.now(),
                    isImage: false,
                    attachments: [],
                }
                chat.messages.push(reply)
                await chat.save()
                send({ type: 'done', reply, webSearchResults: searchCount })
                return res.end()
            } catch (aiError) {
                send({ type: 'error', message: formatAiError(aiError) })
                return res.end()
            }
        }

        let reply
        try {
            const { choices } = await createChatCompletion(
                aiMessages,
                { temperature, max_tokens: tokenBudget, retries: 2 }
            )

            const aiMessage = choices?.[0]?.message
            if (!aiMessage?.content) {
                throw new Error("Empty response from AI provider")
            }

            reply = {
                role: "assistant",
                content: aiMessage.content,
                timestamp: Date.now(),
                isImage: false,
                attachments: [],
            }
        } catch (aiError) {
            throw new Error(formatAiError(aiError))
        }

        chat.messages.push(reply)
        await chat.save()

        res.json({ success: true, reply, webSearchUsed: Boolean(useWebSearch), webSearchResults: searchCount })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

// Image Generation Message Controller
export const imageMessageController = async (req, res) => {
    try {
        const userId = req.user._id
        const { prompt, chatId, isPublished } = req.body

        if (!chatId || !prompt?.trim()) {
            return res.json({ success: false, message: "chatId and prompt are required" })
        }

        const chat = await Chat.findOne({ userId, _id: chatId })
        if (!chat) {
            return res.json({ success: false, message: "Chat not found" })
        }

        chat.messages.push({
            role: "user",
            content: prompt.trim(),
            timestamp: Date.now(),
            isImage: false,
        })

        if (chat.name === "New Chat") {
            chat.name = prompt.trim().slice(0, 40)
        }

        let reply
        try {
            const origin = `${req.protocol}://${req.get("host")}`
            const imageUrl = await generateImage(prompt.trim(), origin)

            reply = {
                role: "assistant",
                content: imageUrl,
                timestamp: Date.now(),
                isImage: true,
                isPublished: !!isPublished,
            }
        } catch (imageError) {
            chat.messages.pop()
            throw new Error(imageError.message || "Image generation failed. Please try again in a moment.")
        }

        chat.messages.push(reply)
        await chat.save()

        res.json({ success: true, reply })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}
