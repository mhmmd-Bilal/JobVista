import React from "react";
import { Link } from "react-router-dom";
import { Paginator } from "primereact/paginator";
import { avatarOf } from "../Feed/PostView";
import { EmptyState } from "../Profile/SectionTitle";

/** Searchable, paged list of connections. Shared by both roles. */
function ConnectionsView({ connections, searchText, onSearch, first, rows, onPageChange, backTo, visitPath, messagesPath }) {
  return (
    <main className="jv-page">
      <div className="tw-mx-auto tw-max-w-3xl tw-px-4 sm:tw-px-5">
        <Link to={backTo} className="tw-inline-flex tw-items-center tw-gap-2 tw-text-sm tw-font-semibold tw-text-ink-soft tw-no-underline hover:tw-text-ink">
          <i className="pi pi-arrow-left tw-text-xs" aria-hidden="true" /> Back
        </Link>
        <div className="tw-mt-4 tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
          <div>
            <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium">
              {connections.length} {connections.length === 1 ? "connection" : "connections"}
            </h1>
          </div>
          <label className="tw-flex tw-w-full tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 sm:tw-w-64">
            <i className="pi pi-search tw-text-sm tw-text-ink-faint" aria-hidden="true" />
            <span className="tw-sr-only">Search by name</span>
            <input
              value={searchText}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Search by name"
              className="tw-w-full tw-border-0 tw-bg-transparent tw-py-2.5 tw-text-sm tw-outline-none"
            />
          </label>
        </div>

        <div className="tw-mt-6">
          {connections.length > 0 ? (
            <ul className="tw-m-0 tw-list-none tw-divide-y tw-divide-solid tw-divide-rule tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-0">
              {connections.slice(first, first + rows).map((c, index) => {
                const u = c.user?.[0] || {};
                return (
                  <li key={u._id || index} className="tw-flex tw-items-center tw-gap-4 tw-px-5 tw-py-4">
                    <Link to={`${visitPath}${u._id}`} className="tw-flex tw-min-w-0 tw-flex-1 tw-items-center tw-gap-3 tw-no-underline">
                      <img src={avatarOf(u.profileImg)} alt="" className="tw-h-12 tw-w-12 tw-shrink-0 tw-rounded-full tw-object-cover" />
                      <span className="tw-min-w-0">
                        <span className="tw-block tw-truncate tw-font-semibold tw-text-ink">
                          {u.firstName} {u.lastName}
                        </span>
                        <span className="tw-block tw-truncate tw-text-sm tw-text-ink-faint">{u.title}</span>
                      </span>
                    </Link>
                    <Link
                      to={messagesPath}
                      className="tw-inline-flex tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-px-4 tw-py-2 tw-text-sm tw-font-semibold tw-text-ink tw-no-underline hover:tw-border-ink"
                    >
                      <i className="pi pi-comments tw-text-xs" aria-hidden="true" /> Message
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon="pi-users" title={searchText ? "No one matches that name" : "No connections yet"} body={searchText ? undefined : "Connect with people from the Network page."} />
          )}
          {connections.length > rows && (
            <Paginator first={first} rows={rows} totalRecords={connections.length} onPageChange={onPageChange} className="tw-mt-4" />
          )}
        </div>
      </div>
    </main>
  );
}

export default ConnectionsView;
