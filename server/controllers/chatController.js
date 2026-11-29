import Chat from "../models/Chat.js"


// API Controller for creating a new chat
export const createChat = async (req, res) => {
    try {
        const userId = req.user._id

        const chatData = {
            userId,
            messages: [],
            name: "New Chat",
            userName: req.user.name,
            pinned: false,
        }

        const chat = await Chat.create(chatData)
        res.json({ success: true, message: "Chat created", chat })
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// API Controller for getting all chats (pinned first)
export const getChats = async (req, res) => {
    try {
        const userId = req.user._id
        const chats = await Chat.find({ userId }).sort({ pinned: -1, updatedAt: -1 })

        res.json({ success: true, chats })
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// Pin / rename chat
export const updateChat = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId, name, pinned } = req.body

        if (!chatId) {
            return res.json({ success: false, message: "chatId is required" })
        }

        const updates = {}
        if (typeof name === 'string' && name.trim()) {
            updates.name = name.trim().slice(0, 80)
        }
        if (typeof pinned === 'boolean') {
            updates.pinned = pinned
        }

        if (!Object.keys(updates).length) {
            return res.json({ success: false, message: "Nothing to update" })
        }

        const chat = await Chat.findOneAndUpdate(
            { _id: chatId, userId },
            { $set: updates },
            { new: true }
        )

        if (!chat) {
            return res.json({ success: false, message: "Chat not found" })
        }

        res.json({ success: true, message: "Chat updated", chat })
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

// API Controller for deleting a chat
export const deleteChat = async (req, res) => {
    try {
        const userId = req.user._id
        const { chatId } = req.body

        if (!chatId) {
            return res.json({ success: false, message: "chatId is required" })
        }

        const result = await Chat.deleteOne({ _id: chatId, userId })

        if (result.deletedCount === 0) {
            return res.json({ success: false, message: "Chat not found" })
        }

        res.json({ success: true, message: "Chat Deleted" })
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}
