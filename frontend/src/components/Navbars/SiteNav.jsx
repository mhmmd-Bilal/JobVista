import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";

// Other pages rely on the navbar loading the PrimeReact theme and icons.
import "primereact/resources/themes/lara-light-cyan/theme.css";
import "primeicons/primeicons.css";

import Wordmark from "../Brand/Wordmark";

const linkClass = ({ isActive }) =>
  `tw-group tw-relative tw-flex tw-items-center tw-gap-2 tw-py-2 tw-text-[0.9rem] tw-font-medium tw-no-underline tw-transition-colors ${
    isActive ? "tw-text-ink" : "tw-text-ink-soft hover:tw-text-ink"
  }`;

/**
 * Shared top bar for job seekers and employers.
 * links: [{ to, label, end?, badge? }]; signedIn: bool; avatar/profileTo for the signed-in state.
 */
function SiteNav({ homeTo = "/", links, signedIn, avatar, profileTo, roleLabel }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  const items = links.map((l) => (
    <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={close}>
      {({ isActive }) => (
        <>
          {l.label}
          {l.badge > 0 && (
            <span className="tw-min-w-[1.25rem] tw-rounded-sm tw-bg-brass tw-px-1 tw-text-center tw-text-[0.7rem] tw-font-semibold tw-leading-5 tw-text-white">
              {l.badge}
            </span>
          )}
          <span
            aria-hidden="true"
            className={`jv-nav-rule tw-absolute tw-inset-x-0 tw--bottom-[17px] tw-hidden tw-h-[2px] md:tw-block ${isActive ? "is-active tw-bg-ink" : "tw-bg-rule"}`}
          />
        </>
      )}
    </NavLink>
  ));

  const guestActions = (
    <div className="tw-flex tw-items-center tw-gap-5">
      <Link to="/login" onClick={close} className="tw-text-[0.9rem] tw-font-medium tw-text-ink tw-no-underline hover:tw-underline">
        Sign in
      </Link>
      <Link
        to="/signup"
        onClick={close}
        className="jv-press tw-rounded tw-bg-ink tw-px-4 tw-py-2 tw-text-[0.9rem] tw-font-semibold tw-text-paper tw-no-underline hover:tw-bg-forest"
      >
        Create account
      </Link>
    </div>
  );

  const profile = (
    <Link to={profileTo} onClick={close} className="tw-flex tw-items-center tw-gap-3 tw-no-underline" aria-label="Your profile">
      {roleLabel && (
        <span className="tw-hidden tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint lg:tw-inline">
          {roleLabel}
        </span>
      )}
      <img src={avatar} alt="" className="tw-h-9 tw-w-9 tw-rounded-full tw-border tw-border-solid tw-border-rule tw-object-cover" />
    </Link>
  );

  return (
    <header className="tw-fixed tw-inset-x-0 tw-top-0 tw-z-[1000] tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-bg-paper/95 tw-backdrop-blur-sm">
      <div className="jv-load tw-h-[3px] tw-bg-forest" />
      <nav className="tw-mx-auto tw-flex tw-h-16 tw-max-w-6xl tw-items-center tw-justify-between tw-gap-6 tw-px-5">
        <Link to={homeTo} onClick={close} className="tw-no-underline" aria-label="JobVista home">
          <Wordmark />
        </Link>

        {signedIn && <div className="tw-hidden tw-items-center tw-gap-8 md:tw-flex">{items}</div>}

        <div className="tw-flex tw-items-center tw-gap-3">
          <div className={signedIn ? "tw-hidden md:tw-block" : "tw-hidden sm:tw-block"}>
            {signedIn ? profile : guestActions}
          </div>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Menu"
            className={`tw-h-10 tw-w-10 tw-items-center tw-justify-center tw-rounded tw-border tw-border-solid tw-border-rule tw-bg-transparent tw-text-ink ${
              signedIn ? "tw-inline-flex md:tw-hidden" : "tw-inline-flex sm:tw-hidden"
            }`}
          >
            <i className={`pi ${open ? "pi-times" : "pi-bars"}`} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {open && (
        <div className="jv-drop tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-bg-paper tw-px-5 tw-py-3 md:tw-hidden">
          {signedIn ? (
            <div className="tw-flex tw-flex-col">
              {items}
              <Link to={profileTo} onClick={close} className="tw-py-2 tw-text-[0.9rem] tw-font-medium tw-text-ink-soft tw-no-underline">
                Profile
              </Link>
            </div>
          ) : (
            guestActions
          )}
        </div>
      )}
    </header>
  );
}

export default SiteNav;
