import React from "react";
import { Link } from "react-router-dom";
import Wordmark from "../Brand/Wordmark";

const columns = [
  {
    head: "Job seekers",
    links: [
      { to: "/jobs", label: "Browse jobs" },
      { to: "/signup", label: "Create an account" },
      { to: "/login", label: "Sign in" },
    ],
  },
  {
    head: "Employers",
    links: [
      { to: "/createJob", label: "Post a job" },
      { to: "/recruiterRegister", label: "Register your company" },
      { to: "/login?as=employer", label: "Employer sign in" },
    ],
  },
];

function Footer() {
  return (
    <footer className="tw-bg-ink tw-text-paper">
      <div className="tw-mx-auto tw-max-w-6xl tw-px-5 tw-pt-16">
        <p className="tw-m-0 tw-max-w-3xl tw-border-0 tw-border-b tw-border-solid tw-border-white/15 tw-pb-12 tw-font-serif tw-text-3xl tw-font-normal tw-leading-snug tw-text-white sm:tw-text-[2.6rem]">
          The first job is the hardest one to find. <em className="tw-text-lime">We're here for that one.</em>
        </p>
      </div>
      <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-gap-10 tw-px-5 tw-py-12 sm:tw-grid-cols-2 md:tw-grid-cols-4">
        <div className="md:tw-col-span-2">
          <Wordmark light />
          <p className="tw-mb-0 tw-mt-4 tw-max-w-xs tw-text-sm tw-leading-relaxed tw-text-paper/60">
            A plain, honest place to find a first job and the people offering it.
          </p>
        </div>
        {columns.map((c) => (
          <div key={c.head}>
            <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">{c.head}</p>
            <ul className="tw-m-0 tw-mt-4 tw-list-none tw-space-y-2.5 tw-p-0">
              {c.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="tw-text-sm tw-text-paper/80 tw-no-underline hover:tw-text-paper hover:tw-underline">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="tw-border-0 tw-border-t tw-border-solid tw-border-white/10">
        <p className="tw-mx-auto tw-mb-0 tw-max-w-6xl tw-px-5 tw-py-5 tw-text-xs tw-text-paper/50">
          © {new Date().getFullYear()} JobVista. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
