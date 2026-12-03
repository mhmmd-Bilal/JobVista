import React, { useState } from "react";
import InputEmoji from "react-input-emoji";

import TimeAgo from "../../Utils/TimeAgo.jsx";
import { POST_IMAGES_PATH, PROFILE_PATH } from "../../Utils/URL.js";
import defualtProfile from "../../assets/defualtProfile.jpg";

export const avatarOf = (img) => (img ? PROFILE_PATH + img : defualtProfile);
const isVideoFile = (name = "") => /\.(mp4|mov|avi|mkv|webm)$/i.test(name);

function Media({ items }) {
  const [i, setI] = useState(0);
  if (!items?.length) return null;
  const src = POST_IMAGES_PATH + items[i];
  const go = (d) => setI((x) => (x + d + items.length) % items.length);
  return (
    <div className="tw-relative tw-mt-4 tw-overflow-hidden tw-rounded-xl tw-bg-paper-deep">
      {isVideoFile(items[i]) ? (
        <video src={src} controls className="tw-block tw-max-h-[520px] tw-w-full tw-bg-ink" />
      ) : (
        <img src={src} alt="" loading="lazy" className="tw-block tw-max-h-[520px] tw-w-full tw-object-cover" />
      )}
      {items.length > 1 && (
        <>
          {[["left", -1, "pi-chevron-left"], ["right", 1, "pi-chevron-right"]].map(([side, d, icon]) => (
            <button
              key={side}
              type="button"
              onClick={() => go(d)}
              aria-label={d < 0 ? "Previous" : "Next"}
              className={`tw-absolute tw-top-1/2 tw--translate-y-1/2 ${side === "left" ? "tw-left-3" : "tw-right-3"} tw-flex tw-h-9 tw-w-9 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-white/90 tw-text-ink tw-shadow hover:tw-bg-white`}
            >
              <i className={`pi ${icon} tw-text-xs`} aria-hidden="true" />
            </button>
          ))}
          <div className="tw-absolute tw-bottom-3 tw-left-1/2 tw-flex tw--translate-x-1/2 tw-gap-1.5">
            {items.map((_, k) => (
              <span key={k} className={`tw-h-1.5 tw-rounded-full tw-transition-all ${k === i ? "tw-w-5 tw-bg-white" : "tw-w-1.5 tw-bg-white/60"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const action =
  "tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border-0 tw-bg-transparent tw-px-3 tw-py-2 tw-text-sm tw-font-semibold tw-text-ink-soft tw-transition-colors hover:tw-bg-paper-deep hover:tw-text-ink";

/**
 * Presentational post card shared by job seekers and employers.
 * All data actions are passed in; this component owns only UI state (carousel, comment expansion).
 */
function PostView({
  post,
  meId,
  meAvatar,
  isLiked,
  likesCount,
  onLike,
  onToggleSave,
  comment,
  setComment,
  onAddComment,
  onDeleteComment,
  onOpenOwner,
  menu,
}) {
  const [showAll, setShowAll] = useState(false);
  const owner = post.ownerDetails?.[0] || {};
  const comments = [...(post.comments || [])].reverse();
  const visible = showAll ? comments : comments.slice(0, 2);

  return (
    <article className="tw-mb-4 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-5 sm:tw-p-6">
      <header className="tw-flex tw-items-start tw-justify-between tw-gap-3">
        <button type="button" onClick={onOpenOwner} className="tw-flex tw-min-w-0 tw-cursor-pointer tw-items-center tw-gap-3 tw-border-0 tw-bg-transparent tw-p-0 tw-text-left">
          <img src={avatarOf(owner.profileImg)} alt="" className="tw-h-11 tw-w-11 tw-shrink-0 tw-rounded-full tw-object-cover" />
          <span className="tw-min-w-0">
            <span className="tw-block tw-truncate tw-font-semibold tw-text-ink hover:tw-underline">
              {owner.firstName} {owner.lastName}
            </span>
            <span className="tw-block tw-truncate tw-text-xs tw-text-ink-faint">
              {owner.title ? `${owner.title} · ` : ""}
              <TimeAgo createdAt={post.createdAt} />
            </span>
          </span>
        </button>
        <div className="tw-flex tw-items-center tw-gap-1">
          {onToggleSave && (
            <button
              type="button"
              onClick={onToggleSave}
              aria-label={post.isSaved ? "Remove from saved" : "Save post"}
              aria-pressed={!!post.isSaved}
              className={`tw-flex tw-h-9 tw-w-9 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent hover:tw-bg-paper-deep ${post.isSaved ? "tw-text-forest" : "tw-text-ink-faint"}`}
            >
              <i className={`pi ${post.isSaved ? "pi-bookmark-fill" : "pi-bookmark"}`} aria-hidden="true" />
            </button>
          )}
          {menu}
        </div>
      </header>

      {post.description && <p className="tw-mb-0 tw-mt-4 tw-whitespace-pre-line tw-break-words tw-leading-relaxed tw-text-ink">{post.description}</p>}
      <Media items={post.mediaItems} />

      <div className="tw-mt-4 tw-flex tw-items-center tw-justify-between tw-text-xs tw-text-ink-faint">
        <span>{likesCount} {likesCount === 1 ? "like" : "likes"}</span>
        <span>{post.comments?.length || 0} comments</span>
      </div>
      <div className="tw-mt-2 tw-flex tw-gap-1 tw-border-0 tw-border-y tw-border-solid tw-border-rule tw-py-1">
        <button type="button" onClick={onLike} aria-pressed={isLiked} className={`${action} ${isLiked ? "!tw-text-forest" : ""}`}>
          <i className={`pi ${isLiked ? "pi-thumbs-up-fill" : "pi-thumbs-up"}`} aria-hidden="true" /> Like
        </button>
        <label className={action}>
          <i className="pi pi-comment" aria-hidden="true" /> Comment
        </label>
      </div>

      <div className="tw-mt-4 tw-flex tw-items-center tw-gap-2">
        <img src={meAvatar} alt="" className="tw-h-9 tw-w-9 tw-shrink-0 tw-rounded-full tw-object-cover" />
        <div className="tw-min-w-0 tw-flex-1 [&_.react-input-emoji--container]:!tw-m-0 [&_.react-input-emoji--container]:!tw-rounded-full [&_.react-input-emoji--container]:!tw-border-rule">
          <InputEmoji value={comment} onChange={setComment} onEnter={() => comment.trim() && onAddComment()} placeholder="Add a comment" />
        </div>
        {comment.trim() && (
          <button type="button" onClick={onAddComment} className="tw-shrink-0 tw-cursor-pointer tw-rounded-full tw-border-0 tw-bg-forest tw-px-4 tw-py-2 tw-text-sm tw-font-semibold tw-text-white hover:tw-bg-forest-dark">
            Post
          </button>
        )}
      </div>

      {visible.length > 0 && (
        <ul className="tw-m-0 tw-mt-4 tw-list-none tw-space-y-3 tw-p-0">
          {visible.map((c) => {
            const o = c.ownerDetails?.[0] || {};
            return (
              <li key={c._id} className="tw-flex tw-gap-2">
                <img src={avatarOf(o.profileImg)} alt="" className="tw-h-8 tw-w-8 tw-shrink-0 tw-rounded-full tw-object-cover" />
                <div className="tw-min-w-0 tw-flex-1 tw-rounded-2xl tw-rounded-tl-sm tw-bg-paper-deep tw-px-4 tw-py-2.5">
                  <div className="tw-flex tw-items-start tw-justify-between tw-gap-2">
                    <div className="tw-min-w-0">
                      <p className="tw-m-0 tw-truncate tw-text-sm tw-font-semibold tw-text-ink">
                        {o.firstName} {o.lastName}
                      </p>
                      {o.title && <p className="tw-m-0 tw-truncate tw-text-xs tw-text-ink-faint">{o.title}</p>}
                    </div>
                    {o._id === meId && (
                      <button
                        type="button"
                        onClick={() => onDeleteComment(c._id)}
                        aria-label="Delete comment"
                        className="tw-flex tw-h-7 tw-w-7 tw-shrink-0 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-faint hover:tw-bg-white hover:tw-text-[#b42318]"
                      >
                        <i className="pi pi-trash tw-text-xs" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  <p className="tw-m-0 tw-mt-1 tw-whitespace-pre-line tw-break-words tw-text-sm tw-text-ink">{c.content}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {comments.length > 2 && (
        <button type="button" onClick={() => setShowAll((s) => !s)} className="tw-mt-3 tw-cursor-pointer tw-border-0 tw-bg-transparent tw-p-0 tw-text-sm tw-font-semibold tw-text-ink-soft hover:tw-text-ink">
          {showAll ? "Show fewer comments" : `View all ${comments.length} comments`}
        </button>
      )}
    </article>
  );
}

export default PostView;
