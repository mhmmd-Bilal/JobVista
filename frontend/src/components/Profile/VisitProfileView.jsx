import React, { useState } from "react";
import ProfileHeader, { headerBtn, headerBtnPrimary } from "./ProfileHeader";
import SectionTitle, { EmptyState } from "./SectionTitle";
import Modal from "../UI/Modal";
import SkeletonUi from "../Skeleton";
import { avatarOf } from "../Feed/PostView";

/**
 * Someone else's profile, shared by job seekers and employers.
 * PostCardComponent renders each post (it owns like/comment/save calls for the viewer's role).
 */
function VisitProfileView({ isLoading, profileData, followers, posts, skills, joined, isPending, onConnect, onMessage, PostCardComponent, loadPosts }) {
  const [showContact, setShowContact] = useState(false);
  const [showAll, setShowAll] = useState(false);

  if (isLoading) {
    return (
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-5xl tw-px-4 sm:tw-px-5">
          <SkeletonUi />
        </div>
      </main>
    );
  }

  const name = [profileData.firstName, profileData.lastName].filter(Boolean).join(" ");
  const requested = isPending || profileData.isRequested;
  const shown = showAll ? posts : posts.slice(0, 2);

  const actions = profileData.isConnected ? (
    <>
      <span className="tw-inline-flex tw-items-center tw-gap-1.5 tw-rounded-lg tw-bg-forest-light tw-px-3 tw-py-2.5 tw-text-sm tw-font-semibold tw-text-forest">
        <i className="pi pi-check tw-text-xs" aria-hidden="true" /> Connected
      </span>
      <button type="button" onClick={onMessage} className={headerBtnPrimary}>
        <i className="pi pi-comments tw-text-xs" aria-hidden="true" /> Message
      </button>
    </>
  ) : requested ? (
    <span className={`${headerBtn} !tw-cursor-default tw-text-ink-soft`}>
      <i className="pi pi-clock tw-text-xs" aria-hidden="true" /> Request sent
    </span>
  ) : (
    <button type="button" onClick={() => onConnect(profileData._id)} className={headerBtnPrimary}>
      <i className="pi pi-user-plus tw-text-xs" aria-hidden="true" /> Connect
    </button>
  );

  const about = [
    ["Joined", joined],
    ["Lives in", profileData.location],
    ["Industry", profileData.industry?.[0]?.industryName],
    ["Education", profileData.education],
    ["Company", profileData.companyName],
  ].filter(([, v]) => v);

  return (
    <main className="jv-page">
      <div className="tw-mx-auto tw-max-w-5xl tw-space-y-5 tw-px-4 sm:tw-px-5">
        <ProfileHeader
          avatar={avatarOf(profileData.profileImg)}
          name={name}
          title={profileData.title}
          location={profileData.location}
          connections={followers}
          onContact={profileData.isConnected ? () => setShowContact(true) : undefined}
          actions={actions}
        />

        <div className="tw-grid tw-items-start tw-gap-5 md:tw-grid-cols-[280px_minmax(0,1fr)]">
          <aside className="tw-space-y-5 md:tw-sticky md:tw-top-[88px]">
            <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6">
              <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">About</p>
              <dl className="tw-m-0 tw-mt-4 tw-space-y-3">
                {about.map(([k, v]) => (
                  <div key={k}>
                    <dt className="tw-text-xs tw-text-ink-faint">{k}</dt>
                    <dd className="tw-m-0 tw-mt-0.5 tw-text-sm tw-font-semibold tw-text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
            {skills?.length > 0 && (
              <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6">
                <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">Skills</p>
                <ul className="tw-m-0 tw-mt-4 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0">
                  {skills.map((s, i) => (
                    <li key={s._id || i} className="tw-rounded-full tw-bg-forest-light tw-px-3 tw-py-1 tw-text-sm tw-font-medium tw-text-forest">
                      {s.skill || s}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>

          <section className="tw-min-w-0">
            <SectionTitle title="Activity" hint={`Posts from ${profileData.firstName || "this member"}.`} />
            {posts.length > 0 ? (
              <>
                {shown.map((post) => (
                  <PostCardComponent key={post._id} post={post} user={profileData} loadPosts={loadPosts} />
                ))}
                {posts.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="tw-w-full tw-cursor-pointer tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-py-3 tw-text-sm tw-font-semibold tw-text-ink hover:tw-border-ink"
                  >
                    {showAll ? "Show less" : `Show all ${posts.length} posts`}
                  </button>
                )}
              </>
            ) : (
              <EmptyState icon="pi-pencil" title="No posts yet" />
            )}
          </section>
        </div>
      </div>

      <Modal open={showContact} onClose={() => setShowContact(false)} title="Contact info" size="sm">
        <dl className="tw-m-0 tw-space-y-4">
          <div>
            <dt className="tw-text-xs tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Email</dt>
            <dd className="tw-m-0 tw-mt-1 tw-break-all">
              <a href={`mailto:${profileData.email}`}>{profileData.email}</a>
            </dd>
          </div>
          {profileData.mobile && (
            <div>
              <dt className="tw-text-xs tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Mobile</dt>
              <dd className="tw-m-0 tw-mt-1">
                <a href={`tel:${profileData.mobile}`}>{profileData.mobile}</a>
              </dd>
            </div>
          )}
        </dl>
      </Modal>
    </main>
  );
}

export default VisitProfileView;
