import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema({
    name: { type: String },
    kind: { type: String },
    mime: { type: String },
    previewUrl: { type: String },
}, { _id: false })

const ChatSchema = new mongoose.Schema({
    userId : {type: String, ref: 'User', required: true},
    userName : {type: String, required: true},
    name : {type: String, required: true},
    pinned: { type: Boolean, default: false },
    messages: [
        {
            isImage: { type: Boolean, required: true },
            isPublished: { type: Boolean, default: false },
            role: { type: String, required: true },
            content: { type: String, required: true },
            timestamp: { type: Number, required: true },
            attachments: { type: [attachmentSchema], default: [] },
        }
    ]
}, {timestamps: true})

const Chat = mongoose.model('Chat', ChatSchema)

export default Chat;
