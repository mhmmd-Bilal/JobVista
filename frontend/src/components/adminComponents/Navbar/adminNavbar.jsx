import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-toastify";

import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import Wordmark from "../../Brand/Wordmark";
import { useAdminlogoutMutation } from "../../../redux/adminSlices/adminApiSlice";
import { logout } from "../../../redux/adminSlices/adminAuthSlice";

export const adminLinks = [
  { to: "/adminHome", label: "Dashboard", icon: "pi-chart-bar" },
  { to: "/admin-recruiter-Requests", label: "Recruiter requests", icon: "pi-inbox" },
  { to: "/job-requests", label: "Job requests", icon: "pi-briefcase" },
  { to: "/userList", label: "Users", icon: "pi-users" },
  { to: "/recruiterListData", label: "Recruiters", icon: "pi-id-card" },
  { to: "/adminindustryTypes", label: "Industries", icon: "pi-building" },
  { to: "/skills", label: "Skills", icon: "pi-star" },
];

function Nav({ onNavigate, onLogout }) {
  return (
    <div className="tw-flex tw-h-full tw-flex-col tw-bg-ink tw-text-white">
      <div className="tw-flex tw-items-center tw-gap-2 tw-px-6 tw-py-6">
        <Wordmark light />
        <span className="tw-rounded tw-bg-lime tw-px-1.5 tw-py-0.5 tw-text-[0.65rem] tw-font-bold tw-uppercase tw-tracking-wider tw-text-ink">Admin</span>
      </div>
      <nav className="tw-flex-1 tw-space-y-0.5 tw-overflow-y-auto tw-px-3" aria-label="Admin">
        {adminLinks.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `tw-flex tw-items-center tw-gap-3 tw-rounded-lg tw-px-3 tw-py-2.5 tw-text-sm tw-font-medium tw-no-underline tw-transition-colors ${
                isActive ? "tw-bg-white/10 tw-text-white" : "tw-text-white/60 hover:tw-bg-white/5 hover:tw-text-white"
              }`
            }
          >
            <i className={`pi ${l.icon} tw-w-4 tw-text-sm`} aria-hidden="true" />
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="tw-border-0 tw-border-t tw-border-solid tw-border-white/10 tw-p-3">
        <button
          type="button"
          onClick={onLogout}
          className="tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-3 tw-rounded-lg tw-border-0 tw-bg-transparent tw-px-3 tw-py-2.5 tw-text-sm tw-font-medium tw-text-white/60 hover:tw-bg-white/5 hover:tw-text-white"
        >
          <i className="pi pi-sign-out tw-w-4 tw-text-sm" aria-hidden="true" /> Sign out
        </button>
      </div>
    </div>
  );
}

/** Fixed sidebar on desktop, slide-in drawer on mobile. Pages put their content in <AdminPage>. */
export default function AdminNavbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const [adminLogout] = useAdminlogoutMutation();

  useEffect(() => setOpen(false), [pathname]);

  const signOut = async () => {
    try {
      await adminLogout().unwrap();
    } catch (err) {
      // Clear the local session even if the server call fails, so the admin is never stuck signed in.
      toast.error(err?.data?.message || "Signed out locally");
    }
    dispatch(logout());
    navigate("/adminLogin");
  };

  const current = adminLinks.find((l) => pathname.toLowerCase().startsWith(l.to.toLowerCase()));

  return (
    <>
      <aside className="tw-fixed tw-inset-y-0 tw-left-0 tw-z-[1000] tw-hidden tw-w-64 lg:tw-block">
        <Nav onLogout={signOut} />
      </aside>

      <header className="tw-fixed tw-inset-x-0 tw-top-0 tw-z-[999] tw-flex tw-h-16 tw-items-center tw-gap-3 tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-bg-white/95 tw-px-4 tw-backdrop-blur-sm lg:tw-left-64 lg:tw-px-8">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="tw-flex tw-h-10 tw-w-10 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-text-ink lg:tw-hidden"
        >
          <i className="pi pi-bars" aria-hidden="true" />
        </button>
        <p className="tw-m-0 tw-text-sm tw-font-semibold tw-text-ink-soft">{current?.label || "Admin"}</p>
      </header>

      {open && (
        <div className="tw-fixed tw-inset-0 tw-z-[1100] lg:tw-hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="tw-absolute tw-inset-0 tw-bg-ink/50" onClick={() => setOpen(false)} />
          <div className="jv-rise tw-absolute tw-inset-y-0 tw-left-0 tw-w-72 tw-max-w-[85vw]">
            <Nav onNavigate={() => setOpen(false)} onLogout={signOut} />
          </div>
        </div>
      )}
    </>
  );
}

/** Content area offset for the admin sidebar + top bar. */
export function AdminPage({ title, subtitle, actions, children }) {
  return (
    <main className="tw-min-h-screen tw-px-4 tw-pb-12 tw-pt-24 sm:tw-px-6 lg:tw-pl-[calc(16rem+2rem)] lg:tw-pr-8">
      <div className="tw-mx-auto tw-max-w-6xl">
        <div className="tw-mb-6 tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
          <div>
            <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium">{title}</h1>
            {subtitle && <p className="tw-m-0 tw-mt-1 tw-text-ink-soft">{subtitle}</p>}
          </div>
          {actions}
        </div>
        {children}
      </div>
    </main>
  );
}
