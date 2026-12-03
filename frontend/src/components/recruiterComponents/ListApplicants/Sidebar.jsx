import React, { useState } from "react";
import { avatarOf } from "../../Feed/PostView";
import StatusBadge from "../../UI/StatusBadge";

function Sidebar({ filteredApplications, fetchResume, applicationStatus, filterByDate, selectedApplicant }) {
  const [filter, setFilter] = useState("All");

  return (
    <aside className="tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white md:tw-sticky md:tw-top-[88px]">
      <div className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-p-3">
        <label htmlFor="status-filter" className="tw-sr-only">
          Filter by status
        </label>
        <select
          id="status-filter"
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            filterByDate(e.target.value);
          }}
          className="tw-w-full tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 tw-py-2.5 tw-text-sm tw-font-medium tw-capitalize tw-text-ink tw-outline-none focus:tw-border-forest"
        >
          {applicationStatus.map((s) => (
            <option key={s.name} value={s.name}>
              {s.name === "All" ? "All statuses" : s.name}
            </option>
          ))}
        </select>
      </div>
      {filteredApplications.length > 0 ? (
        <ul className="tw-m-0 tw-max-h-[60vh] tw-list-none tw-overflow-y-auto tw-p-2">
          {filteredApplications.map((application) => {
            const o = application.ownerDetails || {};
            const active = selectedApplicant?._id === application._id;
            return (
              <li key={application._id}>
                <button
                  type="button"
                  onClick={() => fetchResume(application)}
                  aria-current={active || undefined}
                  className={`tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-3 tw-rounded-xl tw-border-0 tw-px-3 tw-py-3 tw-text-left tw-transition-colors ${
                    active ? "tw-bg-forest-light" : "tw-bg-transparent hover:tw-bg-paper-deep"
                  }`}
                >
                  <img src={avatarOf(o.profileImg)} alt="" className="tw-h-10 tw-w-10 tw-shrink-0 tw-rounded-full tw-object-cover" />
                  <span className="tw-min-w-0 tw-flex-1">
                    <span className="tw-block tw-truncate tw-text-sm tw-font-semibold tw-text-ink">
                      {o.firstName} {o.lastName}
                    </span>
                    <span className="tw-block tw-truncate tw-text-xs tw-text-ink-faint">{o.title || o.email}</span>
                  </span>
                  <StatusBadge status={application.applicationStatus} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="tw-m-0 tw-px-5 tw-py-10 tw-text-center tw-text-sm tw-text-ink-faint">No applicants here yet.</p>
      )}
    </aside>
  );
}

export default Sidebar;
