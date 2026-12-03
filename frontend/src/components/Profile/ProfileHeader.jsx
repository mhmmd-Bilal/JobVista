import React from "react";
import { Link } from "react-router-dom";

/**
 * Cover + avatar + name block used on own profiles and when visiting someone else's.
 * actions: buttons rendered at the right (Edit, Connect, Message…).
 */
function ProfileHeader({ avatar, name, title, location, company, connections, connectionsTo, onContact, actions, badge }) {
  return (
    <section className="tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white">
      <div className="tw-h-24 tw-border-0 tw-border-b-4 tw-border-solid tw-border-lime tw-bg-forest sm:tw-h-32" />
      <div className="tw-px-6 tw-pb-6 sm:tw-px-8">
        <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
          <img
            src={avatar}
            alt=""
            className="tw--mt-12 tw-h-24 tw-w-24 tw-rounded-full tw-border-4 tw-border-solid tw-border-white tw-bg-white tw-object-cover sm:tw--mt-16 sm:tw-h-32 sm:tw-w-32"
          />
          {actions && <div className="tw-flex tw-flex-wrap tw-gap-2">{actions}</div>}
        </div>
        <div className="tw-mt-4">
          <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2">
            <h1 className="tw-m-0 tw-font-serif tw-text-3xl tw-font-medium tw-text-ink">{name}</h1>
            {badge}
          </div>
          {(title || company) && (
            <p className="tw-m-0 tw-mt-1 tw-text-[1.05rem] tw-text-ink-soft">
              {title}
              {company && <span> · {company}</span>}
            </p>
          )}
          <p className="tw-m-0 tw-mt-3 tw-flex tw-flex-wrap tw-items-center tw-gap-x-4 tw-gap-y-1 tw-text-sm tw-text-ink-faint">
            {location && (
              <span>
                <i className="pi pi-map-marker tw-mr-1 tw-text-xs" aria-hidden="true" />
                {location}
              </span>
            )}
            {connectionsTo ? (
              <Link to={connectionsTo} className="tw-font-semibold tw-text-forest tw-no-underline hover:tw-underline">
                {connections ?? 0} connections
              </Link>
            ) : (
              <span className="tw-font-semibold tw-text-ink-soft">{connections ?? 0} connections</span>
            )}
            {onContact && (
              <button type="button" onClick={onContact} className="tw-cursor-pointer tw-border-0 tw-bg-transparent tw-p-0 tw-font-semibold tw-text-forest hover:tw-underline">
                Contact info
              </button>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}

export const headerBtn =
  "tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-4 tw-py-2.5 tw-text-sm tw-font-semibold tw-text-ink tw-transition hover:tw-border-ink";
export const headerBtnPrimary =
  "tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-rounded-lg tw-border-0 tw-bg-forest tw-px-4 tw-py-2.5 tw-text-sm tw-font-semibold tw-text-white tw-transition hover:tw-bg-forest-dark";

export function ProfileTabs({ tabs, active, onChange }) {
  return (
    <nav aria-label="Profile sections" className="tw--mx-1 tw-overflow-x-auto tw-px-1">
      <div role="tablist" className="tw-flex tw-min-w-max tw-gap-1 tw-border-0 tw-border-b tw-border-solid tw-border-rule">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={active === t.key}
            onClick={() => onChange(t.key)}
            className={`tw--mb-px tw-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-whitespace-nowrap tw-border-0 tw-border-b-2 tw-border-solid tw-bg-transparent tw-px-3 tw-pb-3 tw-pt-2 tw-text-sm tw-font-semibold tw-transition-colors ${
              active === t.key ? "tw-border-ink tw-text-ink" : "tw-border-transparent tw-text-ink-faint hover:tw-text-ink"
            }`}
          >
            <i className={`pi ${t.icon} tw-text-xs`} aria-hidden="true" />
            {t.label}
          </button>
        ))}
      </div>
    </nav>
  );
}

export default ProfileHeader;
