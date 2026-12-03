import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import heroPhoto from "../../assets/photos/hero-laptop.webp";

const popular = ["Frontend developer", "Sales", "Designer", "Accountant", "Support"];

/** Each word slides up out of its own mask; --i continues across lines so the stagger reads as one sentence. */
function Words({ text, from = 0 }) {
  return text.split(" ").map((w, i) => (
    <React.Fragment key={i}>
      {i > 0 && " "}
      <span className="jv-word">
        <span style={{ "--i": from + i }}>{w}</span>
      </span>
    </React.Fragment>
  ));
}

const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());

function SearchForm() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("");

  const search = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (q.trim()) params.set("q", q.trim());
    if (loc.trim()) params.set("loc", loc.trim());
    navigate(`/jobs${params.toString() ? `?${params}` : ""}`);
  };

  const field = "tw-w-full tw-border-0 tw-bg-transparent tw-py-3.5 tw-text-base tw-text-ink tw-outline-none placeholder:tw-text-ink-faint";

  return (
    <form
      onSubmit={search}
      role="search"
      className="tw-flex tw-flex-col tw-rounded-lg tw-border tw-border-solid tw-border-ink tw-bg-white sm:tw-flex-row sm:tw-items-stretch"
    >
      <label className="tw-flex tw-flex-1 tw-items-center tw-gap-3 tw-px-4">
        <span className="tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">What</span>
        <span className="tw-sr-only">Role or company</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Role or company" className={field} />
      </label>
      <span className="tw-h-px tw-bg-rule sm:tw-h-auto sm:tw-w-px" />
      <label className="tw-flex tw-flex-1 tw-items-center tw-gap-3 tw-px-4">
        <span className="tw-text-[0.68rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Where</span>
        <span className="tw-sr-only">Location</span>
        <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="City or country" className={field} />
      </label>
      <button
        type="submit"
        className="jv-press tw-m-1.5 tw-cursor-pointer tw-rounded-md tw-border-0 tw-bg-forest tw-px-7 tw-py-3 tw-text-[0.95rem] tw-font-semibold tw-text-white tw-transition-colors hover:tw-bg-forest-dark"
      >
        Search jobs
      </button>
    </form>
  );
}

function PopularLinks() {
  return (
    <p className="tw-m-0 tw-mt-4 tw-text-sm tw-leading-relaxed tw-text-ink-faint">
      Popular:{" "}
      {popular.map((p, i) => (
        <React.Fragment key={p}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <Link to={`/jobs?q=${encodeURIComponent(p)}`} className="tw-text-ink-soft tw-underline tw-decoration-rule tw-underline-offset-4 hover:tw-text-ink hover:tw-decoration-ink">
            {p}
          </Link>
        </React.Fragment>
      ))}
    </p>
  );
}

/** Signed-in members don't need the pitch: greet them and put search first. */
function MemberBand({ name }) {
  return (
    <section className="tw-border-0 tw-border-b tw-border-solid tw-border-rule tw-bg-white tw-pt-[68px]">
      <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-items-end tw-gap-6 tw-px-4 tw-py-10 sm:tw-px-5 lg:tw-grid-cols-[1fr_1.4fr]">
        <div>
          <p className="tw-m-0 tw-text-sm tw-text-ink-faint">{today}</p>
          <h1 className="tw-m-0 tw-mt-2 tw-font-serif tw-text-4xl tw-font-medium tw-leading-tight sm:tw-text-[2.75rem]">
            <Words text={`Welcome back${name ? `, ${name}` : ""}.`} />
          </h1>
        </div>
        <div>
          <SearchForm />
          <PopularLinks />
        </div>
      </div>
    </section>
  );
}

function Banner() {
  const { userData } = useSelector((state) => state.auth);
  if (userData) return <MemberBand name={userData.firstName} />;

  return (
    <section className="tw-bg-white tw-pt-[68px]">
      <div className="tw-mx-auto tw-max-w-6xl tw-px-4 sm:tw-px-5">
        <div className="tw-flex tw-items-center tw-justify-between tw-border-0 tw-border-b tw-border-solid tw-border-ink tw-py-3 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-soft">
          <span>{today}</span>
          <span className="tw-hidden sm:tw-inline">For first jobs, and the people who offer them</span>
        </div>

        <div className="tw-grid tw-gap-10 tw-pb-16 tw-pt-10 lg:tw-grid-cols-12 lg:tw-gap-12 lg:tw-pb-14 lg:tw-pt-14">
          <div className="lg:tw-col-span-7 lg:tw-pt-6">
            <h1 className="tw-m-0 tw-font-serif tw-text-[3.1rem] tw-font-medium tw-leading-[0.98] tw-tracking-[-0.02em] tw-text-ink sm:tw-text-7xl lg:tw-text-[5.4rem]">
              <Words text="No experience?" />
              <br />
              <span className="tw-relative tw-inline-block">
                <span aria-hidden="true" className="jv-mark tw-absolute tw-inset-x-[-0.08em] tw-bottom-[0.06em] tw-top-[0.45em] tw-bg-lime" />
                <em className="tw-relative tw-font-normal">
                  <Words text="No problem." from={2} />
                </em>
              </span>
            </h1>
            <p className="jv-rise tw-mb-0 tw-mt-7 tw-max-w-xl tw-text-lg tw-leading-relaxed tw-text-ink-soft sm:tw-text-xl" style={{ animationDelay: "0.45s" }}>
              JobVista is where first-time job seekers meet employers who are happy to train them. Search real openings, apply in a few minutes and talk to the person hiring.
            </p>
            <div className="jv-rise tw-mt-9" style={{ animationDelay: "0.55s" }}>
              <SearchForm />
              <PopularLinks />
            </div>
          </div>

          <figure className="tw-m-0 lg:tw-col-span-5">
            <div className="jv-unveil tw-relative tw-overflow-hidden tw-rounded-lg">
              <img
                src={heroPhoto}
                alt="A young woman working at a laptop at a wooden table by a window"
                width="700"
                height="875"
                className="jv-parallax tw-block tw-aspect-[4/3] tw-w-full tw-object-cover tw-object-[60%_50%] lg:tw-aspect-[4/5]"
              />
              <span className="tw-absolute tw-bottom-0 tw-left-0 tw-bg-lime tw-px-3 tw-py-1.5 tw-text-[0.72rem] tw-font-bold tw-uppercase tw-tracking-label tw-text-ink">
                Freshers welcome
              </span>
            </div>
            <figcaption className="jv-rise tw-mt-3 tw-flex tw-items-baseline tw-justify-between tw-gap-4" style={{ animationDelay: "1s" }}>
              <span className="tw-font-serif tw-text-[0.95rem] tw-italic tw-text-ink-soft">Most careers start with one ordinary first day.</span>
              <span className="jv-credit tw-shrink-0">Photo: Sweet Life / Unsplash</span>
            </figcaption>
          </figure>
        </div>

        <a
          href="#work"
          className="jv-rise tw-hidden tw-items-center tw-gap-3 tw-pb-10 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-soft tw-no-underline hover:tw-text-ink lg:tw-inline-flex"
          style={{ animationDelay: "1.1s" }}
        >
          <span aria-hidden="true" className="tw-relative tw-h-9 tw-w-px tw-overflow-hidden tw-bg-rule">
            <span className="jv-cue-line tw-absolute tw-inset-0 tw-bg-ink" />
          </span>
          See who's hiring
        </a>
      </div>
    </section>
  );
}

export default Banner;
