import express from "express";
import { createChat, deleteChat, getChats, updateChat } from "../controllers/chatController.js";
import { protect } from "../middlewares/auth.js";

const chatRouter = express.Router();

chatRouter.post('/create', protect, createChat)
chatRouter.get('/get', protect, getChats)
chatRouter.post('/update', protect, updateChat)
chatRouter.post('/delete', protect, deleteChat)

export default chatRouter
