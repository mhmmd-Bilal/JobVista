import React, { useEffect, useMemo, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import Modal from "../UI/Modal";
import { primaryBtn } from "../Auth/Fields";

const SUPPORT_EMAIL = "muhammedbilal6211@gmail.com";

function Previews({ files, onRemove }) {
  const urls = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);
  if (!files.length) return null;
  return (
    <ul className="tw-m-0 tw-mt-4 tw-grid tw-list-none tw-grid-cols-3 tw-gap-2 tw-p-0">
      {files.map((f, i) => (
        <li key={i} className="tw-relative tw-aspect-square tw-overflow-hidden tw-rounded-lg tw-bg-paper-deep">
          {f.type.startsWith("video") ? (
            <video src={urls[i]} className="tw-h-full tw-w-full tw-object-cover" muted />
          ) : (
            <img src={urls[i]} alt="" className="tw-h-full tw-w-full tw-object-cover" />
          )}
          <button
            type="button"
            onClick={() => onRemove(i)}
            aria-label="Remove"
            className="tw-absolute tw-right-1.5 tw-top-1.5 tw-flex tw-h-7 tw-w-7 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-ink/70 tw-text-white hover:tw-bg-ink"
          >
            <i className="pi pi-times tw-text-[0.65rem]" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/** "Start a post" dialog: text, emoji and photos/videos. */
export function Composer({ open, onClose, author, avatar, description, setDescription, mediaItems, setMediaItems, onSubmit }) {
  const [emoji, setEmoji] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setBusy(true);
    try {
      await onSubmit();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={
        <span className="tw-flex tw-items-center tw-gap-3 tw-font-sans tw-text-base tw-font-semibold">
          <img src={avatar} alt="" className="tw-h-10 tw-w-10 tw-rounded-full tw-object-cover" />
          {author}
        </span>
      }
      footer={
        <div className="tw-flex tw-items-center tw-justify-between tw-gap-3">
          <div className="tw-flex tw-gap-1">
            <label className="tw-flex tw-h-10 tw-w-10 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink" title="Add photos or videos">
              <i className="pi pi-image" aria-hidden="true" />
              <span className="tw-sr-only">Add photos or videos</span>
              <input
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.avif,.mp4,.mov,.avi,.mkv"
                className="tw-sr-only"
                onChange={(e) => setMediaItems([...mediaItems, ...Array.from(e.target.files)])}
              />
            </label>
            <button
              type="button"
              onClick={() => setEmoji((v) => !v)}
              aria-expanded={emoji}
              title="Emoji"
              className="tw-flex tw-h-10 tw-w-10 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink"
            >
              <span aria-hidden="true" className="tw-text-xl tw-leading-none">☺</span>
              <span className="tw-sr-only">Emoji</span>
            </button>
          </div>
          <button type="button" onClick={submit} disabled={busy || !description.trim()} className={`${primaryBtn} !tw-w-auto !tw-px-7 !tw-py-2.5`}>
            {busy ? "Posting…" : "Post"}
          </button>
        </div>
      }
    >
      <textarea
        autoFocus
        rows={6}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="What do you want to talk about?"
        className="tw-block tw-w-full tw-resize-none tw-border-0 tw-bg-transparent tw-p-0 tw-text-lg tw-leading-relaxed tw-text-ink tw-outline-none placeholder:tw-text-ink-faint"
      />
      <Previews files={mediaItems} onRemove={(i) => setMediaItems(mediaItems.filter((_, k) => k !== i))} />
      {emoji && (
        <div className="tw-mt-4">
          <EmojiPicker
            width="100%"
            height={340}
            onEmojiClick={(e) => {
              setDescription(description + e.emoji);
              setEmoji(false);
            }}
          />
        </div>
      )}
    </Modal>
  );
}

const card = "tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white";

/**
 * Three-column home feed: profile card, posts, and a quiet right rail.
 * profile: { name, title, avatar, connections }
 */
function FeedLayout({ profile, onEditProfile, onLogout, onStartPost, posts, extraRail, flush = false }) {
  return (
    <main className={flush ? "tw-pb-12 tw-pt-8" : "jv-page"}>
      <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-items-start tw-gap-5 tw-px-4 sm:tw-px-5 lg:tw-grid-cols-[240px_minmax(0,1fr)_260px]">
        <aside className={`${card} tw-hidden tw-overflow-hidden lg:tw-sticky lg:tw-top-[88px] lg:tw-block`}>
          <div className="tw-h-14 tw-border-0 tw-border-b-4 tw-border-solid tw-border-lime tw-bg-forest" />
          <div className="tw-px-5 tw-pb-5">
            <img src={profile.avatar} alt="" className="tw--mt-9 tw-h-[72px] tw-w-[72px] tw-rounded-full tw-border-4 tw-border-solid tw-border-white tw-object-cover" />
            <p className="tw-m-0 tw-mt-2 tw-font-serif tw-text-xl tw-font-medium tw-leading-tight tw-text-ink">{profile.name}</p>
            {profile.title && <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">{profile.title}</p>}
            <div className="tw-mt-4 tw-flex tw-items-center tw-justify-between tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-4 tw-text-sm">
              <span className="tw-text-ink-soft">Connections</span>
              <span className="tw-font-semibold tw-text-ink">{profile.connections ?? 0}</span>
            </div>
            <button
              type="button"
              onClick={onEditProfile}
              className="tw-mt-4 tw-w-full tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-py-2.5 tw-text-sm tw-font-semibold tw-text-ink hover:tw-border-ink"
            >
              View profile
            </button>
          </div>
        </aside>

        <section aria-label="Feed" className="tw-min-w-0">
          <div className={`${card} tw-mb-4 tw-flex tw-items-center tw-gap-3 tw-p-4`}>
            <img src={profile.avatar} alt="" className="tw-h-11 tw-w-11 tw-shrink-0 tw-rounded-full tw-object-cover" />
            <button
              type="button"
              onClick={onStartPost}
              className="tw-flex-1 tw-cursor-pointer tw-rounded-full tw-border tw-border-solid tw-border-rule tw-bg-paper-deep/50 tw-px-5 tw-py-3 tw-text-left tw-text-[0.95rem] tw-text-ink-faint tw-transition hover:tw-border-ink/40 hover:tw-bg-paper-deep"
            >
              Share an update, {profile.name?.split(" ")[0] || "there"}…
            </button>
            <button
              type="button"
              onClick={onStartPost}
              aria-label="Add a photo"
              className="tw-hidden tw-h-11 tw-w-11 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-lime tw-text-ink sm:tw-flex"
            >
              <i className="pi pi-image" aria-hidden="true" />
            </button>
          </div>
          {posts}
        </section>

        <aside className="tw-hidden tw-space-y-4 lg:tw-sticky lg:tw-top-[88px] lg:tw-block">
          {extraRail}
          <div className={`${card} tw-p-5`}>
            <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">Support</p>
            <p className="tw-m-0 tw-mt-2 tw-font-serif tw-text-lg tw-font-medium tw-leading-snug">Need a hand?</p>
            <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">Write to us and a real person will reply.</p>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="tw-mt-4 tw-inline-flex tw-items-center tw-gap-2 tw-text-sm tw-font-semibold tw-text-forest">
              Contact support <span aria-hidden="true">→</span>
            </a>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-justify-center tw-gap-2 tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-py-3 tw-text-sm tw-font-semibold tw-text-ink-soft hover:tw-border-ink hover:tw-text-ink"
          >
            <i className="pi pi-sign-out tw-text-xs" aria-hidden="true" /> Sign out
          </button>
        </aside>
      </div>
    </main>
  );
}

export function EmptyFeed({ onStartPost }) {
  return (
    <div className="tw-rounded-2xl tw-border tw-border-dashed tw-border-rule tw-bg-white tw-px-6 tw-py-14 tw-text-center">
      <p className="tw-m-0 tw-font-serif tw-text-2xl tw-font-medium">It's quiet here</p>
      <p className="tw-m-0 tw-mt-2 tw-text-ink-soft">Be the first to share something with your network.</p>
      <button type="button" onClick={onStartPost} className="tw-mt-5 tw-cursor-pointer tw-rounded-lg tw-border-0 tw-bg-forest tw-px-5 tw-py-2.5 tw-font-semibold tw-text-white hover:tw-bg-forest-dark">
        Write a post
      </button>
    </div>
  );
}

export default FeedLayout;
