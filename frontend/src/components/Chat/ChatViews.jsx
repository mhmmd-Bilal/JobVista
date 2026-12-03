import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { avatarOf } from "../Feed/PostView";
import ListSkeleton from "../ListSkeleton";
import { getSender, getSenderFull, truncateText } from "../ChatLogic";

const fullName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ");
const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
const time = (d) => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

/** "Today" / "Yesterday" / "Mon 1 Dec" headings between days of messages. */
function dayLabel(d) {
  const date = new Date(d);
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (sameDay(date, today)) return "Today";
  if (sameDay(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString([], { weekday: "short", day: "numeric", month: "short", ...(date.getFullYear() !== today.getFullYear() && { year: "numeric" }) });
}

/** Short stamp for the conversation list: time today, weekday this week, date otherwise. */
function listStamp(d) {
  if (!d) return "";
  const date = new Date(d);
  const days = (Date.now() - date.getTime()) / 864e5;
  if (sameDay(date, new Date())) return time(date);
  if (days < 6) return date.toLocaleDateString([], { weekday: "short" });
  return date.toLocaleDateString([], { day: "numeric", month: "short" });
}

function TypingDots({ className = "" }) {
  return (
    <span className={`jv-typing ${className}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

function Avatar({ user, size = "tw-h-11 tw-w-11" }) {
  return <img src={avatarOf(user?.profileImg)} alt="" className={`${size} tw-shrink-0 tw-rounded-full tw-object-cover`} />;
}

/* ---------------- Left column ---------------- */

function ChatList({ me, chat }) {
  const { rooms, connections, roomsLoading, selected, select, startChat, unread, typingIn, query, setQuery, live } = chat;
  const roomIds = new Set(rooms.flatMap((r) => r.users.map((u) => String(u._id))));
  const fresh = connections.filter((c) => c.user?.[0] && !roomIds.has(String(c.user[0]._id)));

  return (
    <div className="tw-flex tw-h-full tw-flex-col">
      <div className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-px-5 tw-pb-4 tw-pt-5">
        <div className="tw-flex tw-items-baseline tw-justify-between">
          <h1 className="tw-m-0 tw-font-serif tw-text-[1.9rem] tw-font-medium tw-leading-none">Messages</h1>
          <span className="tw-flex tw-items-center tw-gap-1.5 tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint" role="status">
            <span className={`tw-h-1.5 tw-w-1.5 tw-rounded-full ${live ? "jv-live tw-bg-forest" : "tw-bg-brass"}`} />
            {live ? "Live" : "Connecting"}
          </span>
        </div>
        <label className="tw-mt-4 tw-flex tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-paper-deep tw-px-3 focus-within:tw-border-forest">
          <i className="pi pi-search tw-text-sm tw-text-ink-faint" aria-hidden="true" />
          <span className="tw-sr-only">Search people</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people"
            className="tw-w-full tw-border-0 tw-bg-transparent tw-py-2.5 tw-text-sm tw-outline-none"
          />
        </label>
      </div>

      <div className="tw-flex-1 tw-overflow-y-auto">
        {roomsLoading ? (
          <div className="tw-p-4">
            <ListSkeleton />
          </div>
        ) : rooms.length === 0 && fresh.length === 0 ? (
          <p className="tw-m-0 tw-px-6 tw-py-12 tw-text-center tw-text-sm tw-text-ink-faint">
            {query ? "Nobody matches that name." : "Connect with people to start messaging."}
          </p>
        ) : (
          <>
            {rooms.length > 0 && (
              <ul className="tw-m-0 tw-list-none tw-p-0">
                {rooms.map((room, i) => {
                  const other = getSenderFull(me, room.users);
                  const last = room.latestMessage;
                  const active = selected?._id === room._id;
                  const count = unread[room._id] || 0;
                  const typing = typingIn[room._id];
                  return (
                    <li key={room._id} className="jv-list-in" style={{ "--i": Math.min(i, 8) }}>
                      <button
                        type="button"
                        onClick={() => select(room)}
                        aria-current={active || undefined}
                        className={`tw-relative tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-3 tw-border-0 tw-px-5 tw-py-3.5 tw-text-left tw-transition-colors ${
                          active ? "tw-bg-forest-light" : "tw-bg-transparent hover:tw-bg-paper-deep"
                        }`}
                      >
                        <span aria-hidden="true" className={`tw-absolute tw-inset-y-0 tw-left-0 tw-w-[3px] tw-origin-top tw-bg-forest tw-transition-transform tw-duration-300 ${active ? "tw-scale-y-100" : "tw-scale-y-0"}`} />
                        <Avatar user={other} />
                        <span className="tw-min-w-0 tw-flex-1">
                          <span className="tw-flex tw-items-baseline tw-justify-between tw-gap-2">
                            <span className={`tw-truncate tw-text-ink ${count ? "tw-font-bold" : "tw-font-semibold"}`}>
                              {room.isGroupChat ? room.chatName : getSender(me, room.users)}
                            </span>
                            <span className={`tw-shrink-0 tw-text-[0.72rem] ${count ? "tw-font-semibold tw-text-forest" : "tw-text-ink-faint"}`}>{listStamp(last?.createdAt)}</span>
                          </span>
                          <span className="tw-mt-0.5 tw-flex tw-items-center tw-justify-between tw-gap-2">
                            {typing ? (
                              <span className="tw-flex tw-items-center tw-gap-1.5 tw-text-sm tw-italic tw-text-forest">
                                typing <TypingDots className="jv-typing--sm" />
                              </span>
                            ) : (
                              <span className={`tw-truncate tw-text-sm ${count ? "tw-text-ink" : "tw-text-ink-faint"}`}>
                                {last ? `${String(last.sender?._id ?? last.sender) === String(me._id) ? "You: " : ""}${truncateText(last.content || "")}` : "No messages yet"}
                              </span>
                            )}
                            {count > 0 && (
                              <span className="jv-pop tw-min-w-[1.25rem] tw-shrink-0 tw-rounded-full tw-bg-forest tw-px-1.5 tw-text-center tw-text-[0.7rem] tw-font-bold tw-leading-5 tw-text-white">
                                <span className="tw-sr-only">Unread: </span>
                                {count}
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {fresh.length > 0 && (
              <>
                <p className="tw-m-0 tw-px-5 tw-pb-2 tw-pt-5 tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Start a conversation</p>
                <ul className="tw-m-0 tw-list-none tw-p-0 tw-pb-3">
                  {fresh.map((c) => {
                    const u = c.user[0];
                    return (
                      <li key={u._id}>
                        <button
                          type="button"
                          onClick={() => startChat(u._id)}
                          className="tw-group tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-3 tw-border-0 tw-bg-transparent tw-px-5 tw-py-2.5 tw-text-left hover:tw-bg-paper-deep"
                        >
                          <Avatar user={u} size="tw-h-9 tw-w-9" />
                          <span className="tw-min-w-0 tw-flex-1 tw-truncate tw-font-medium tw-text-ink">{fullName(u)}</span>
                          <span className="tw-text-sm tw-font-semibold tw-text-forest tw-opacity-0 tw-transition-opacity group-hover:tw-opacity-100 group-focus-visible:tw-opacity-100">
                            Message →
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- Right column ---------------- */

function Thread({ me, messages, loading, typing, other }) {
  const ref = useRef(null);
  const stick = useRef(true); // follow new messages only while the reader is at the bottom

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const last = messages[messages.length - 1];
    const mine = last && String(last.sender?._id) === String(me._id);
    if (stick.current || mine) el.scrollTop = el.scrollHeight;
  }, [messages, typing, me._id]);

  const onScroll = () => {
    const el = ref.current;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  return (
    <div ref={ref} onScroll={onScroll} className="jv-thread tw-min-h-0 tw-flex-1 tw-overflow-y-auto tw-px-4 tw-py-6 sm:tw-px-8" aria-live="polite" aria-relevant="additions">
      {loading ? (
        <div className="tw-space-y-3" aria-label="Loading messages">
          {[60, 40, 72, 35].map((w, i) => (
            <div key={i} className={`tw-flex ${i % 2 ? "tw-justify-end" : ""}`}>
              <div className="jv-shimmer tw-h-10 tw-rounded-2xl" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="tw-flex tw-h-full tw-flex-col tw-items-center tw-justify-center tw-text-center">
          <Avatar user={other} size="tw-h-16 tw-w-16" />
          <p className="tw-m-0 tw-mt-4 tw-font-serif tw-text-xl">This is the start of your conversation with {other?.firstName || "them"}.</p>
          <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-faint">Say hello and introduce yourself.</p>
        </div>
      ) : (
        <ol className="tw-m-0 tw-list-none tw-p-0">
          {messages.map((m, i) => {
            const prev = messages[i - 1];
            const next = messages[i + 1];
            const mine = String(m.sender?._id) === String(me._id);
            const newDay = !prev || !sameDay(prev.createdAt, m.createdAt);
            const sameAsPrev = !newDay && prev && String(prev.sender?._id) === String(m.sender?._id);
            const lastOfGroup = !next || String(next.sender?._id) !== String(m.sender?._id) || !sameDay(next.createdAt, m.createdAt);
            return (
              <React.Fragment key={m._id}>
                {newDay && (
                  <li className="tw-my-5 tw-flex tw-items-center tw-gap-3 tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint first:tw-mt-0">
                    <span className="tw-h-px tw-flex-1 tw-bg-rule" />
                    {dayLabel(m.createdAt)}
                    <span className="tw-h-px tw-flex-1 tw-bg-rule" />
                  </li>
                )}
                <li className={`tw-flex tw-items-end tw-gap-2 ${mine ? "tw-justify-end" : ""} ${sameAsPrev ? "tw-mt-1" : "tw-mt-4"}`}>
                  {!mine && (lastOfGroup ? <Avatar user={other} size="tw-h-7 tw-w-7" /> : <span className="tw-w-7 tw-shrink-0" />)}
                  <div className={`tw-flex tw-max-w-[78%] tw-flex-col sm:tw-max-w-[65%] ${mine ? "tw-items-end" : "tw-items-start"}`}>
                    {/* Plain text only: message content comes from other users and must never be rendered as HTML. */}
                    <p
                      className={`tw-m-0 tw-whitespace-pre-wrap tw-break-words tw-px-4 tw-py-2.5 tw-text-[0.95rem] tw-leading-snug ${m.fresh ? (mine ? "jv-bubble-out" : "jv-bubble-in") : ""} ${
                        mine
                          ? `tw-rounded-2xl tw-bg-forest tw-text-white ${lastOfGroup ? "tw-rounded-br-md" : ""} ${m.pending ? "tw-opacity-60" : ""}`
                          : `tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-text-ink ${lastOfGroup ? "tw-rounded-bl-md" : ""}`
                      }`}
                    >
                      {m.content}
                    </p>
                    {lastOfGroup && (
                      <span className="tw-mt-1 tw-px-1 tw-text-[0.7rem] tw-text-ink-faint">
                        {m.pending ? "Sending…" : time(m.createdAt)}
                      </span>
                    )}
                  </div>
                </li>
              </React.Fragment>
            );
          })}
        </ol>
      )}

      {typing && (
        <div className="jv-bubble-in tw-mt-4 tw-flex tw-items-end tw-gap-2">
          <Avatar user={other} size="tw-h-7 tw-w-7" />
          <span className="tw-rounded-2xl tw-rounded-bl-md tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-4 tw-py-3.5">
            <TypingDots />
            <span className="tw-sr-only">{other?.firstName} is typing</span>
          </span>
        </div>
      )}
    </div>
  );
}

function Composer({ chat, roomId }) {
  const [text, setText] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const inputRef = useRef(null);
  const emojiRef = useRef(null);

  // Each conversation starts with an empty box and the cursor in it
  useEffect(() => {
    setText("");
    setEmojiOpen(false);
    if (window.matchMedia("(hover: hover)").matches) inputRef.current?.focus();
  }, [roomId]);

  useEffect(() => {
    if (!emojiOpen) return;
    const close = (e) => {
      if (e.key === "Escape" || (e.type === "pointerdown" && !emojiRef.current?.contains(e.target))) setEmojiOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [emojiOpen]);

  const submit = async () => {
    const value = text;
    if (!value.trim()) return;
    setText("");
    setEmojiOpen(false);
    inputRef.current?.focus();
    if (!(await chat.send(value))) setText(value); // put it back so nothing typed is lost
  };

  return (
    <div className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-bg-white tw-px-3 tw-py-3 sm:tw-px-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="tw-flex tw-items-end tw-gap-2 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-paper-deep tw-p-1.5 tw-transition-colors focus-within:tw-border-forest focus-within:tw-bg-white"
      >
        <div ref={emojiRef} className="tw-relative">
          {emojiOpen && (
            <div className="jv-drop tw-absolute tw-bottom-full tw-left-0 tw-z-10 tw-mb-3">
              <EmojiPicker onEmojiClick={(e) => setText((t) => t + e.emoji)} height={360} width={320} lazyLoadEmojis />
            </div>
          )}
          <button
            type="button"
            onClick={() => setEmojiOpen((o) => !o)}
            aria-label="Emoji"
            aria-expanded={emojiOpen}
            className="jv-press tw-flex tw-h-10 tw-w-10 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-xl tw-border-0 tw-bg-transparent tw-text-xl tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink"
          >
            <span aria-hidden="true">☺</span>
          </button>
        </div>
        <label className="tw-sr-only" htmlFor="chat-input">Message</label>
        <textarea
          id="chat-input"
          ref={inputRef}
          rows={1}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            chat.noteTyping();
          }}
          onKeyDown={(e) => {
            // Enter sends, Shift+Enter adds a line; leave Enter alone while an IME is composing
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Write a message"
          autoComplete="off"
          className="jv-autogrow tw-m-0 tw-block tw-min-w-0 tw-flex-1 tw-resize-none tw-border-0 tw-bg-transparent tw-px-1 tw-py-2.5 tw-text-[0.95rem] tw-leading-snug tw-outline-none"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send"
          className="jv-press tw-flex tw-h-10 tw-w-10 tw-shrink-0 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-xl tw-border-0 tw-bg-forest tw-text-white hover:tw-bg-forest-dark disabled:tw-cursor-default disabled:tw-bg-ink-faint/40"
        >
          <i className="pi pi-send tw-text-sm" aria-hidden="true" />
        </button>
      </form>
      <p className="tw-m-0 tw-mt-1.5 tw-hidden tw-px-2 tw-text-[0.7rem] tw-text-ink-faint sm:tw-block">
        Enter to send · Shift + Enter for a new line
      </p>
    </div>
  );
}

function ChatPanel({ me, chat }) {
  const { selected: room, select, messages, messagesLoading, typingIn } = chat;

  if (!room) {
    return (
      <div className="tw-flex tw-h-full tw-flex-col tw-items-center tw-justify-center tw-p-10 tw-text-center">
        <span className="tw-flex tw-h-14 tw-w-14 tw-items-center tw-justify-center tw-rounded-2xl tw-bg-lime">
          <i className="pi pi-comments tw-text-xl tw-text-ink" aria-hidden="true" />
        </span>
        <p className="tw-m-0 tw-mt-5 tw-font-serif tw-text-2xl tw-font-medium">Your conversations</p>
        <p className="tw-m-0 tw-mt-1 tw-max-w-xs tw-text-ink-soft">Pick a chat on the left, or start one with a connection. Messages arrive here as they're sent.</p>
      </div>
    );
  }

  const other = getSenderFull(me, room.users);
  const typing = !!typingIn[room._id];

  return (
    <div key={room._id} className="jv-panel-in tw-flex tw-h-full tw-min-h-0 tw-flex-col">
      <header className="tw-flex tw-items-center tw-gap-3 tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-px-4 tw-py-3 sm:tw-px-6">
        <button
          type="button"
          onClick={() => select(null)}
          aria-label="Back to conversations"
          className="tw-flex tw-h-9 tw-w-9 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink hover:tw-bg-paper-deep lg:tw-hidden"
        >
          <i className="pi pi-arrow-left" aria-hidden="true" />
        </button>
        <Avatar user={other} size="tw-h-10 tw-w-10" />
        <div className="tw-min-w-0">
          <p className="tw-m-0 tw-truncate tw-font-semibold tw-leading-tight tw-text-ink">{fullName(other)}</p>
          <p className={`tw-m-0 tw-truncate tw-text-xs ${typing ? "tw-italic tw-text-forest" : "tw-text-ink-faint"}`}>{typing ? "typing…" : other?.title || other?.email || " "}</p>
        </div>
      </header>
      <Thread me={me} messages={messages} loading={messagesLoading} typing={typing} other={other} />
      <Composer chat={chat} roomId={room._id} />
    </div>
  );
}

/** Two-pane messaging screen; on phones only one pane shows at a time. */
export function ChatScreen({ me, chat }) {
  const hasRoom = !!chat.selected;
  return (
    <main className="tw-px-0 tw-pb-0 tw-pt-[68px] sm:tw-px-5 sm:tw-pb-6 sm:tw-pt-[88px]">
      <div className="tw-mx-auto tw-grid tw-h-[calc(100dvh-68px)] tw-max-w-6xl tw-overflow-hidden tw-border-rule tw-bg-white sm:tw-h-[calc(100dvh-112px)] sm:tw-rounded-2xl sm:tw-border sm:tw-border-solid lg:tw-grid-cols-[360px_minmax(0,1fr)]">
        <aside className={`tw-min-h-0 tw-border-0 tw-border-solid tw-border-rule lg:tw-block lg:tw-border-r ${hasRoom ? "tw-hidden" : "tw-block"}`}>
          <ChatList me={me} chat={chat} />
        </aside>
        <section className={`tw-min-h-0 lg:tw-block ${hasRoom ? "tw-block" : "tw-hidden"}`}>
          <ChatPanel me={me} chat={chat} />
        </section>
      </div>
    </main>
  );
}
