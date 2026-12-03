import React from "react";
import { Link } from "react-router-dom";
import { avatarOf } from "../Feed/PostView";
import { EmptyState } from "../Profile/SectionTitle";

/** Requests + "people you may know", shared by job seekers and employers. visitPath: e.g. "/visitProfile/" */
function NetworkView({ requests, users, pendingUsers, onConnect, onAccept, visitPath, connectionsPath }) {
  return (
    <main className="jv-page">
      <div className="tw-mx-auto tw-max-w-6xl tw-space-y-8 tw-px-4 sm:tw-px-5">
        <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
          <div>
            <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium">Grow your circle</h1>
          </div>
          <Link to={connectionsPath} className="tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-4 tw-py-2.5 tw-text-sm tw-font-semibold tw-text-ink tw-no-underline hover:tw-border-ink">
            My connections
          </Link>
        </div>

        {requests.length > 0 && (
          <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white">
            <h2 className="tw-m-0 tw-flex tw-items-center tw-gap-2 tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-px-6 tw-py-4 tw-font-sans tw-text-base tw-font-semibold">
              Invitations
              <span className="tw-rounded-full tw-bg-brass tw-px-2 tw-text-xs tw-leading-5 tw-text-white">{requests.length}</span>
            </h2>
            <ul className="tw-m-0 tw-list-none tw-divide-y tw-divide-solid tw-divide-rule tw-p-0">
              {requests.map((request, index) => {
                const u = request.user?.[0] || {};
                return (
                  <li key={u._id || index} className="tw-flex tw-items-center tw-gap-4 tw-px-6 tw-py-4">
                    <Link to={`${visitPath}${u._id}`} className="tw-flex tw-min-w-0 tw-flex-1 tw-items-center tw-gap-3 tw-no-underline">
                      <img src={avatarOf(u.profileImg)} alt="" className="tw-h-12 tw-w-12 tw-shrink-0 tw-rounded-full tw-object-cover" />
                      <span className="tw-min-w-0">
                        <span className="tw-block tw-truncate tw-font-semibold tw-text-ink">
                          {u.firstName} {u.lastName}
                        </span>
                        <span className="tw-block tw-truncate tw-text-sm tw-text-ink-faint">{u.title}</span>
                      </span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => onAccept(u._id)}
                      className="tw-cursor-pointer tw-rounded-lg tw-border-0 tw-bg-forest tw-px-5 tw-py-2 tw-text-sm tw-font-semibold tw-text-white hover:tw-bg-forest-dark"
                    >
                      Accept
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section>
          <h2 className="tw-m-0 tw-font-sans tw-text-base tw-font-semibold">People you may know</h2>
          <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">Based on your profile and recent activity.</p>
          {users.length > 0 ? (
            <ul className="tw-m-0 tw-mt-5 tw-grid tw-list-none tw-grid-cols-2 tw-gap-4 tw-p-0 md:tw-grid-cols-3 lg:tw-grid-cols-4">
              {users.map((user, index) => {
                const pending = pendingUsers.includes(user._id);
                return (
                  <li key={user._id} className="tw-flex tw-flex-col tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-text-center">
                    <div className="tw-h-14 tw-bg-forest-light" />
                    <Link to={`${visitPath}${user._id}`} className="tw-flex tw-flex-1 tw-flex-col tw-items-center tw-px-4 tw-no-underline">
                      <img src={avatarOf(user.profileImg)} alt="" className="tw--mt-9 tw-h-[72px] tw-w-[72px] tw-rounded-full tw-border-4 tw-border-solid tw-border-white tw-object-cover" />
                      <span className="tw-mt-2 tw-line-clamp-1 tw-font-semibold tw-text-ink">
                        {user.firstName} {user.lastName}
                      </span>
                      <span className="tw-mt-0.5 tw-line-clamp-2 tw-min-h-[2.5rem] tw-text-sm tw-text-ink-faint">{user.title}</span>
                    </Link>
                    <div className="tw-p-4 tw-pt-3">
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => onConnect(user._id, index)}
                        className={`tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-justify-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-py-2 tw-text-sm tw-font-semibold tw-transition disabled:tw-cursor-default ${
                          pending ? "tw-border-rule tw-bg-paper-deep tw-text-ink-faint" : "tw-border-forest tw-bg-white tw-text-forest hover:tw-bg-forest-light"
                        }`}
                      >
                        <i className={`pi ${pending ? "pi-clock" : "pi-user-plus"} tw-text-xs`} aria-hidden="true" />
                        {pending ? "Pending" : "Connect"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="tw-mt-5">
              <EmptyState icon="pi-users" title="No suggestions right now" body="Check back later as more people join." />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default NetworkView;
