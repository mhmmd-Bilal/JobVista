import asyncHandler from "express-async-handler";
import ChatRoom from '../Models/chatRoomModel.js';
import Message from '../Models/messagesModel.js';
import Users from "../Models/userModel.js";

// These routes sit behind either the user or the recruiter `protect`; identity comes from the token, not the body.
const me = (req) => String((req.user || req.recruiter)._id);
const isMember = (room, userId) => room?.users.some((u) => String(u._id || u) === userId);

const createRoom = asyncHandler(async (req, res) => {
    const userId = me(req);
    const { receiverId } = req.body;

    if (!receiverId || receiverId === userId) {
        return res.sendStatus(400);
    }

    var isChat = await ChatRoom.find({
        $and: [
            { users: { $elemMatch: { $eq: userId } } },
            { users: { $elemMatch: { $eq: receiverId } } },
        ],
    })
        .populate("users", "-password")
        .populate("latestMessage");

    isChat = await Users.populate(isChat, {
        path: "latestMessage.sender",
        select: "firstName lastName email profileImg",
    });

    if (isChat.length > 0) {
        res.send(isChat[0]);
    } else {
        var chatData = {
            chatName: "sender",
            users: [userId, receiverId],
        };

        try {
            const createdChat = await ChatRoom.create(chatData);
            const FullChat = await ChatRoom.findOne({ _id: createdChat._id }).populate(
                "users",
                "-password"
            );
            res.status(200).json(FullChat);
        } catch (error) {
            res.status(400);
            throw new Error(error.message);
        }
    }
});

const chatSend = asyncHandler(async (req, res) => {
    const sender = me(req);
    const { chatId } = req.body;
    const content = typeof req.body.content === "string" ? req.body.content.trim() : "";

    if (!content || !chatId || content.length > 5000) {
        return res.sendStatus(400);
    }
    const chatRoom = await ChatRoom.findById(chatId);
    if (!isMember(chatRoom, sender)) {
        return res.sendStatus(403);
    }

    var newMessage = {
        sender: sender,
        content: content,
        chat: chatId,
    };

    try {
        var message = await Message.create(newMessage);

        message = await Message.findById(message._id).populate("sender", "firstName lastName profileImg").populate("chat").exec();

        // Assuming Users is the model for your users
        message = await Users.populate(message, {
            path: "chat.users",
            select: "firstName lastName profileImg email",
        });

        chatRoom.latestMessage = message;
        await chatRoom.save();

        // Deliver live to everyone in the chat, sender included, so their other tabs update too (clients dedupe by _id).
        req.app.get("io")?.to(chatRoom.users.map(String)).emit("message recieved", message);

        res.json(message);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }

});


const getRooms = asyncHandler(async (req, res) => {
    const userId = me(req)
    try {
        // awaited so a DB error reaches the catch instead of becoming an unhandled rejection
        let results = await ChatRoom.find({ users: { $elemMatch: { $eq: userId } } })
            .populate("users", "-password")
            .populate("latestMessage")
            .sort({ updatedAt: -1 });
        results = await Users.populate(results, {
            path: "latestMessage.sender",
            select: "firstName lastName profileImg email",
        });
        res.status(200).send(results);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});


const getMessages = asyncHandler(async (req, res) => {
    const { chatId } = req.body

    try {
        if (!isMember(await ChatRoom.findById(chatId), me(req))) {
            return res.sendStatus(403);
        }
        const messages = await Message.find({ chat: chatId })
            .populate("sender", "firstName lastName profileImg")
            .populate("chat");
        res.json(messages);
    } catch (error) {
        res.status(400);
        throw new Error(error.message);
    }
});

export { createRoom, chatSend, getRooms, getMessages };