import express from "express";
import { isAuth } from "../midddleware/isAuth.js";
import { createNewChat, getAllChat, getMessageByChat, sendMessage } from "../controllers/chat.js";
import { singleImageUpload } from "../midddleware/multer.js";

const router = express.Router();

router.post("/chat/new", isAuth, createNewChat);
router.get("/get/all", isAuth, getAllChat)
router.post("/message", isAuth, singleImageUpload, sendMessage)
router.get("/message/:chatId", isAuth, getMessageByChat)



export default router;