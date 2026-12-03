import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "react-toastify";
import { getSender, getSenderFull } from "../ChatLogic";

const TYPING_IDLE_MS = 2500;
const idOf = (x) => String(x?._id ?? x ?? "");

/**
 * All chat state and the live socket for one signed-in person (job seeker or recruiter).
 * api: the RTK mutation triggers { getChats, listConnections, createChat, sendMessage, getMessages }.
 */
export function useChat(me, api) {
  const myId = idOf(me);
  const [rooms, setRooms] = useState([]);
  const [connections, setConnections] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [unread, setUnread] = useState({}); // chatId -> count
  const [typingIn, setTypingIn] = useState({}); // chatId -> true while the other person types
  const [live, setLive] = useState(false);
  const [query, setQuery] = useState("");

  const socketRef = useRef(null);
  const selectedRef = useRef(null);
  const apiRef = useRef(api);
  apiRef.current = api;
  selectedRef.current = selected;

  const loadRooms = useCallback(async () => {
    try {
      const [roomList, conns] = await Promise.all([
        apiRef.current.getChats({ userId: myId }).unwrap(),
        apiRef.current.listConnections({ userId: myId }).unwrap(),
      ]);
      setRooms(Array.isArray(roomList) ? roomList : []);
      setConnections(Array.isArray(conns) ? conns : []);
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't load your conversations");
    } finally {
      setRoomsLoading(false);
    }
  }, [myId]);

  const loadMessages = useCallback(async (chatId) => {
    try {
      const list = await apiRef.current.getMessages({ chatId }).unwrap();
      // ignore the answer if the person switched conversations while it was loading
      if (selectedRef.current?._id === chatId) setMessages(Array.isArray(list) ? list : []);
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't load messages");
    } finally {
      if (selectedRef.current?._id === chatId) setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (myId) loadRooms();
  }, [myId, loadRooms]);

  // One socket per mounted chat page; the server identifies us from the auth cookie.
  useEffect(() => {
    if (!myId) return;
    const socket = io({ withCredentials: true });
    socketRef.current = socket;
    const typingTimers = {};

    socket.on("connect", () => {
      setLive(true);
      // catch up on anything sent while we were disconnected
      if (selectedRef.current) loadMessages(selectedRef.current._id);
    });
    socket.on("disconnect", () => setLive(false));
    socket.on("connect_error", () => setLive(false));

    socket.on("message recieved", (msg) => {
      const chatId = idOf(msg.chat);
      const fromMe = idOf(msg.sender) === myId;

      if (selectedRef.current?._id === chatId) {
        setMessages((prev) => (prev.some((m) => m._id === msg._id) ? prev : [...prev, { ...msg, fresh: true }]));
      } else if (!fromMe) {
        setUnread((u) => ({ ...u, [chatId]: (u[chatId] || 0) + 1 }));
      }
      if (!fromMe) setTypingIn((t) => ({ ...t, [chatId]: false }));

      setRooms((prev) => {
        const room = prev.find((r) => r._id === chatId);
        if (!room) {
          loadRooms(); // a conversation someone else just started
          return prev;
        }
        return [{ ...room, latestMessage: msg }, ...prev.filter((r) => r._id !== chatId)];
      });
    });

    const setTyping = (on) => ({ chatId }) => {
      clearTimeout(typingTimers[chatId]);
      setTypingIn((t) => ({ ...t, [chatId]: on }));
      // a lost "stop typing" must not leave the indicator stuck on
      if (on) typingTimers[chatId] = setTimeout(() => setTypingIn((t) => ({ ...t, [chatId]: false })), TYPING_IDLE_MS * 2);
    };
    socket.on("typing", setTyping(true));
    socket.on("stop typing", setTyping(false));

    return () => {
      Object.values(typingTimers).forEach(clearTimeout);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [myId, loadRooms, loadMessages]);

  const select = useCallback(
    (room) => {
      setSelected(room);
      setMessages([]);
      if (!room) return;
      setMessagesLoading(true);
      setUnread((u) => ({ ...u, [room._id]: 0 }));
      loadMessages(room._id);
    },
    [loadMessages]
  );

  const startChat = async (receiverId) => {
    try {
      const room = await api.createChat({ receiverId, userId: myId }).unwrap();
      setRooms((prev) => (prev.some((r) => r._id === room._id) ? prev : [room, ...prev]));
      select(room);
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't start the conversation");
    }
  };

  // Typing signal: one "typing" when we start, one "stop typing" after a pause or on send.
  const typingRef = useRef({ on: false, timer: null });
  const otherId = selected ? idOf(getSenderFull(me, selected.users)) : "";
  const stopTyping = useCallback(() => {
    const t = typingRef.current;
    clearTimeout(t.timer);
    if (t.on && selectedRef.current) socketRef.current?.emit("stop typing", { chatId: selectedRef.current._id, to: t.to });
    t.on = false;
  }, []);
  const noteTyping = () => {
    const t = typingRef.current;
    if (!selected || !socketRef.current?.connected) return;
    if (!t.on) {
      t.on = true;
      t.to = otherId;
      socketRef.current.emit("typing", { chatId: selected._id, to: otherId });
    }
    clearTimeout(t.timer);
    t.timer = setTimeout(stopTyping, TYPING_IDLE_MS);
  };
  useEffect(() => stopTyping, [selected?._id, stopTyping]); // switching chats ends the previous typing signal

  /** Shows the message straight away, then swaps in the saved copy. Returns false if it failed. */
  const send = async (text) => {
    const content = text.trim();
    if (!content || !selected) return true;
    stopTyping();
    const tempId = `tmp-${Date.now()}`;
    const chatId = selected._id;
    setMessages((prev) => [...prev, { _id: tempId, content, sender: me, createdAt: new Date().toISOString(), pending: true, fresh: true }]);
    try {
      const saved = await api.sendMessage({ sender: myId, chatId, content }).unwrap();
      setMessages((prev) =>
        // the socket echo may have landed first; keep a single copy
        prev.some((m) => m._id === saved._id) ? prev.filter((m) => m._id !== tempId) : prev.map((m) => (m._id === tempId ? { ...saved, fresh: true } : m))
      );
      setRooms((prev) => {
        const room = prev.find((r) => r._id === chatId);
        return room ? [{ ...room, latestMessage: saved }, ...prev.filter((r) => r._id !== chatId)] : prev;
      });
      return true;
    } catch (error) {
      setMessages((prev) => prev.filter((m) => m._id !== tempId));
      toast.error(error?.data?.message || "Message not sent. Try again.");
      return false;
    }
  };

  const q = query.trim().toLowerCase();
  const visibleRooms = useMemo(() => (q ? rooms.filter((r) => getSender(me, r.users).toLowerCase().includes(q)) : rooms), [rooms, q, me]);
  const visibleConnections = useMemo(
    () => (q ? connections.filter((c) => `${c.user?.[0]?.firstName} ${c.user?.[0]?.lastName}`.toLowerCase().includes(q)) : connections),
    [connections, q]
  );

  return {
    rooms: visibleRooms,
    connections: visibleConnections,
    roomsLoading,
    selected,
    select,
    startChat,
    messages,
    messagesLoading,
    send,
    noteTyping,
    unread,
    typingIn,
    live,
    query,
    setQuery,
  };
}
