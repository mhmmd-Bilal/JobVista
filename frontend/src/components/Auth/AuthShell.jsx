import React from "react";
import { Link } from "react-router-dom";
import Wordmark from "../Brand/Wordmark";
import seekersPhoto from "../../assets/photos/auth-seekers.webp";
import employerPhoto from "../../assets/photos/auth-employer.webp";

const copy = {
  seeker: {
    kicker: "For job seekers",
    head: "Good work starts with a single, well-made introduction.",
    points: ["A profile employers actually read", "Apply in a few steps", "Talk to recruiters directly"],
    photo: seekersPhoto,
    alt: "Three young friends laughing together outdoors under a blue sky",
    position: "55% 35%",
    credit: "Photo: Sithamshu Manoj / Unsplash",
  },
  employer: {
    kicker: "For employers",
    head: "Hire with the care your company deserves.",
    points: ["Publish openings in minutes", "Every applicant on one screen", "Message candidates directly"],
    photo: employerPhoto,
    alt: "Two men talking on a sunlit patio",
    position: "50% 50%",
    credit: "Photo: DP Singh Bhullar / Unsplash",
  },
};

const numerals = ["I", "II", "III"];

/**
 * Two-column sign-in / sign-up frame with the Job seeker / Employer switch.
 * tabs: { seeker: path, employer: path }, the route each role's form lives on.
 */
function AuthShell({ role, tabs, top, title, subtitle, children, wide = false }) {
  const c = copy[role];

  return (
    <div className="tw-grid tw-min-h-screen tw-bg-paper lg:tw-grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <aside className="tw-hidden tw-flex-col tw-bg-forest tw-text-paper lg:tw-sticky lg:tw-top-0 lg:tw-flex lg:tw-h-screen">
        <Link to="/" className="tw-px-10 tw-py-7 tw-no-underline">
          <Wordmark light />
        </Link>

        <figure className="tw-relative tw-m-0 tw-min-h-0 tw-flex-1">
          <img src={c.photo} alt={c.alt} className="tw-absolute tw-inset-0 tw-h-full tw-w-full tw-object-cover" style={{ objectPosition: c.position }} />
          <figcaption className="jv-credit tw-absolute tw-bottom-2 tw-right-3 !tw-text-white/80">{c.credit}</figcaption>
        </figure>

        <div className="tw-px-10 tw-pb-9 tw-pt-8">
          <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-lime">{c.kicker}</p>
          <h2 className="tw-mb-0 tw-mt-3 tw-max-w-md tw-font-serif tw-text-[2.1rem] tw-font-medium tw-leading-[1.1] tw-text-paper">{c.head}</h2>
          <ol className="tw-m-0 tw-mt-6 tw-grid tw-list-none tw-grid-cols-3 tw-gap-4 tw-p-0">
            {c.points.map((p, i) => (
              <li key={p} className="tw-border-0 tw-border-t tw-border-solid tw-border-white/25 tw-pt-3">
                <span className="tw-block tw-font-serif tw-text-sm tw-italic tw-text-lime">{numerals[i]}</span>
                <span className="tw-mt-1 tw-block tw-text-[0.85rem] tw-leading-snug tw-text-paper/85">{p}</span>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <main className="tw-flex tw-items-start tw-justify-center tw-px-5 tw-py-10 sm:tw-py-16 lg:tw-items-center">
        <div className={`tw-w-full ${wide ? "tw-max-w-2xl" : "tw-max-w-md"}`}>
          <Link to="/" className="tw-no-underline lg:tw-hidden">
            <Wordmark />
          </Link>

          {tabs ? (
            <div role="tablist" aria-label="Account type" className="tw-mt-8 tw-grid tw-grid-cols-2 tw-border-0 tw-border-b tw-border-solid tw-border-rule lg:tw-mt-0">
            {[
              ["seeker", "Job seeker"],
              ["employer", "Employer"],
            ].map(([key, label]) => (
              <Link
                key={key}
                to={tabs[key]}
                replace
                role="tab"
                aria-selected={role === key}
                className={`tw--mb-px tw-border-0 tw-border-b-2 tw-border-solid tw-pb-3 tw-text-center tw-text-[0.9rem] tw-font-semibold tw-no-underline tw-transition-colors ${
                  role === key ? "tw-border-ink tw-text-ink" : "tw-border-transparent tw-text-ink-faint hover:tw-text-ink"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
          ) : (
            top && <div className="tw-mt-8 lg:tw-mt-0">{top}</div>
          )}

          <h1 className="tw-mb-0 tw-mt-10 tw-font-serif tw-text-4xl tw-font-medium tw-text-ink">{title}</h1>
          {subtitle && <p className="tw-mb-0 tw-mt-2 tw-text-ink-soft">{subtitle}</p>}

          <div className="tw-mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export const authLink = "tw-font-semibold tw-text-forest tw-underline tw-decoration-rule tw-underline-offset-4 hover:tw-decoration-forest";

export default AuthShell;
