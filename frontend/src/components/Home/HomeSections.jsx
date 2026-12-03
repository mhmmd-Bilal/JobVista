import React from "react";
import { Link } from "react-router-dom";
import { useReveal, useMagnetic } from "../Motion/useMotion";

import construction from "../../assets/photos/work-construction.webp";
import garment from "../../assets/photos/work-garment.webp";
import cafeOffice from "../../assets/photos/work-cafe-office.webp";
import laptop from "../../assets/photos/work-laptop.webp";
import meeting from "../../assets/photos/employer-meeting.webp";

const kicker = "tw-m-0 tw-text-[0.72rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass";

/* ---------------- 0. Ticker: the roles people start in, as moving type ---------------- */

const roles = ["Developer", "Barista", "Nurse", "Designer", "Sales associate", "Accountant", "Site supervisor", "Writer", "Support agent", "Analyst"];

function RoleSet({ hidden }) {
  return (
    <ul aria-hidden={hidden || undefined} className="jv-marquee-set tw-m-0 tw-flex tw-list-none tw-items-baseline tw-gap-10 tw-p-0 tw-pr-10">
      {roles.map((r) => (
        <li key={r} className="tw-flex tw-items-baseline tw-gap-10">
          <Link
            to={`/jobs?q=${encodeURIComponent(r)}`}
            tabIndex={hidden ? -1 : undefined}
            className="tw-whitespace-nowrap tw-font-serif tw-text-[2rem] tw-italic tw-leading-none tw-text-ink tw-no-underline tw-transition-colors hover:tw-text-forest sm:tw-text-[2.6rem]"
          >
            {r}
          </Link>
          <span aria-hidden="true" className="tw-text-base tw-text-brass">✦</span>
        </li>
      ))}
    </ul>
  );
}

export function RoleTicker() {
  return (
    <section aria-label="Popular first roles" className="tw-overflow-hidden tw-border-0 tw-border-y tw-border-solid tw-border-ink tw-bg-white tw-py-6">
      <div className="jv-marquee">
        <RoleSet />
        <RoleSet hidden />
      </div>
    </section>
  );
}

/* ---------------- 1. Photo mosaic: an editorial statement about who JobVista is for ---------------- */

const tiles = [
  { src: construction, alt: "A construction crew in hard hats and safety vests", label: "On site", credit: "Shubham Verma", area: "lg:tw-col-span-5 lg:tw-row-span-2" },
  { src: garment, alt: "Women working at sewing machines in a workshop", label: "In workshops", credit: "Shirdi Sai Baba Society", area: "lg:tw-col-span-4" },
  { src: cafeOffice, alt: "A team working around a long table in a café-style office", label: "In cafés and studios", credit: "Redd Francisco", area: "lg:tw-col-span-3" },
  { src: laptop, alt: "A young man working on a laptop in a bright room", label: "At a desk", credit: "Hasibullah Sahil", area: "lg:tw-col-span-7" },
];

export function WorkMosaic() {
  const grid = useReveal();
  return (
    <section id="work" className="jv-reveal tw-scroll-mt-20 tw-bg-white tw-py-20 lg:tw-py-28">
      <div className="tw-mx-auto tw-max-w-6xl tw-px-4 sm:tw-px-5">
        <div className="tw-grid tw-gap-6 lg:tw-grid-cols-12 lg:tw-items-end">
          <h2 className="tw-m-0 tw-font-serif tw-text-[2.4rem] tw-font-medium tw-leading-[1.05] tw-tracking-[-0.015em] sm:tw-text-5xl lg:tw-col-span-7">
            First jobs come in every shape.
          </h2>
          <p className="tw-m-0 tw-text-lg tw-leading-relaxed tw-text-ink-soft lg:tw-col-span-5">
            Not every first job is at a desk. Employers on JobVista hire for sites, shop floors, kitchens and offices, and they expect to teach you the rest.
          </p>
        </div>

        <div ref={grid} data-reveal className="tw-mt-12 tw-grid tw-grid-cols-2 tw-gap-3 lg:tw-h-[560px] lg:tw-grid-cols-12 lg:tw-grid-rows-2">
          {tiles.map((t, i) => (
            <figure key={t.label} style={{ "--i": i }} className={`jv-tile tw-group tw-relative tw-m-0 tw-overflow-hidden tw-rounded-lg ${t.area} ${i === 0 ? "tw-col-span-2 lg:tw-col-span-5" : ""}`}>
              <img
                src={t.src}
                alt={t.alt}
                loading="lazy"
                className="tw-block tw-aspect-[4/3] tw-h-full tw-w-full tw-object-cover tw-transition-transform tw-duration-700 group-hover:tw-scale-[1.03] lg:tw-aspect-auto"
              />
              <figcaption className="tw-absolute tw-bottom-0 tw-left-0 tw-flex tw-flex-col tw-items-start">
                <span className="tw-bg-white tw-px-3 tw-py-1.5 tw-font-serif tw-text-[1.05rem] tw-italic tw-text-ink">{t.label}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="jv-credit tw-m-0 tw-mt-3">Photos: {tiles.map((t) => t.credit).join(", ")} / Unsplash</p>
      </div>
    </section>
  );
}

/* ---------------- 2. Typographic index of fields ---------------- */

const fields = [
  ["Software & IT", "Developer"],
  ["Design", "Design"],
  ["Marketing", "Marketing"],
  ["Sales", "Sales"],
  ["Accounts & finance", "Accountant"],
  ["Healthcare", "Nurse"],
  ["Customer support", "Support"],
  ["Operations & logistics", "Supervisor"],
  ["Writing & content", "Writer"],
  ["Data & analytics", "Analyst"],
];

export function FieldIndex() {
  const list = useReveal();
  return (
    <section className="jv-reveal tw-border-0 tw-border-y tw-border-solid tw-border-rule tw-bg-paper-deep tw-py-20 lg:tw-py-24">
      <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-gap-10 tw-px-4 sm:tw-px-5 lg:tw-grid-cols-12">
        <div className="lg:tw-col-span-4">
          <p className={kicker}>The index</p>
          <h2 className="tw-mb-0 tw-mt-3 tw-font-serif tw-text-4xl tw-font-medium tw-leading-tight">Browse by field</h2>
          <p className="tw-mb-0 tw-mt-3 tw-max-w-xs tw-leading-relaxed tw-text-ink-soft">Not sure what to search for? Start with the kind of work you're curious about.</p>
          <Link to="/jobs" className="tw-mt-6 tw-inline-block tw-font-semibold tw-text-ink tw-underline tw-decoration-lime tw-decoration-[3px] tw-underline-offset-[6px]">
            See every open job
          </Link>
        </div>
        <ol ref={list} data-reveal className="tw-m-0 tw-grid tw-list-none tw-p-0 sm:tw-grid-cols-2 sm:tw-gap-x-10 lg:tw-col-span-8">
          {fields.map(([label, q], i) => (
            <li key={label} className="jv-row" style={{ "--i": i }}>
              <Link
                to={`/jobs?q=${encodeURIComponent(q)}`}
                className="tw-group tw-flex tw-items-baseline tw-gap-4 tw-py-4 tw-no-underline"
              >
                <span className="tw-w-6 tw-font-serif tw-text-sm tw-italic tw-text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                <span className="tw-flex-1 tw-font-serif tw-text-[1.45rem] tw-leading-tight tw-text-ink tw-transition-[color,transform] tw-duration-300 group-hover:tw-translate-x-1.5 group-hover:tw-text-forest">{label}</span>
                <span aria-hidden="true" className="tw-text-ink-faint tw-transition-[color,transform] tw-duration-300 group-hover:tw-translate-x-1 group-hover:tw-text-forest">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 3. How it works: sticky statement + ruled list ---------------- */

const steps = [
  ["Make a profile in ten minutes", "Your education, the skills you have and the kind of work you want. No work history needed, and no CV template to fight with."],
  ["Apply to roles that train", "Every job lists the experience it really needs. Upload a PDF resume, answer the employer's short questions, and you're done."],
  ["Talk to the person hiring", "Message recruiters directly and follow each application, from applied to shortlisted to hired, on your profile."],
];

/** Each step reveals on its own as it passes the sticky heading. */
function Step({ n, title, body }) {
  const ref = useReveal();
  return (
    <li ref={ref} data-reveal style={{ "--line": "var(--ink)" }} className="jv-row tw-grid tw-grid-cols-[3.5rem_1fr] tw-gap-4 tw-py-8 sm:tw-grid-cols-[5rem_1fr]">
      <span className="tw-font-serif tw-text-5xl tw-font-normal tw-italic tw-leading-none tw-text-forest sm:tw-text-6xl">{n}</span>
      <div>
        <h3 className="tw-m-0 tw-font-sans tw-text-xl tw-font-semibold tw-text-ink">{title}</h3>
        <p className="tw-m-0 tw-mt-2 tw-max-w-lg tw-text-[1.02rem] tw-leading-relaxed tw-text-ink-soft">{body}</p>
      </div>
    </li>
  );
}

export function HowItWorks() {
  const cta = useMagnetic();
  return (
    <section className="jv-reveal tw-bg-white tw-py-20 lg:tw-py-28">
      <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-gap-12 tw-px-4 sm:tw-px-5 lg:tw-grid-cols-12">
        <div className="lg:tw-col-span-5">
          <div className="lg:tw-sticky lg:tw-top-28">
            <p className={kicker}>How it works</p>
            <h2 className="tw-mb-0 tw-mt-3 tw-font-serif tw-text-[2.4rem] tw-font-medium tw-leading-[1.05] tw-tracking-[-0.015em] sm:tw-text-5xl">
              Three steps.
              <br />
              <span className="tw-text-ink-faint">No CV workshop required.</span>
            </h2>
            <Link ref={cta} to="/signup" className="jv-magnetic tw-mt-8 tw-inline-flex tw-items-center tw-gap-2 tw-rounded-md tw-bg-ink tw-px-6 tw-py-3.5 tw-font-semibold tw-text-white tw-no-underline hover:tw-bg-forest">
              Create your profile <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <ol className="tw-m-0 tw-list-none tw-p-0 lg:tw-col-span-7">
          {steps.map(([title, body], i) => (
            <Step key={title} n={i + 1} title={title} body={body} />
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------------- 4. Employers: full-bleed split ---------------- */

const promises = ["Post a role in a few minutes", "Review every applicant, answers and resume on one screen", "Message candidates directly"];

export function EmployerBand() {
  const copy = useReveal();
  const cta = useMagnetic();
  return (
    <section className="jv-reveal tw-grid tw-bg-forest lg:tw-grid-cols-2">
      <figure className="tw-relative tw-m-0 tw-min-h-[320px] tw-overflow-hidden lg:tw-min-h-[600px]">
        <img
          src={meeting}
          alt="A team meeting around a table in a bright coworking office"
          loading="lazy"
          className="jv-parallax tw-absolute tw-inset-0 tw-h-full tw-w-full tw-object-cover tw-object-[40%_50%]"
        />
        <figcaption className="jv-credit tw-absolute tw-bottom-3 tw-left-4 !tw-text-white/80">Photo: Smartworks Coworking / Unsplash</figcaption>
      </figure>
      <div className="tw-flex tw-items-center tw-px-6 tw-py-16 sm:tw-px-12 lg:tw-px-16">
        <div ref={copy} data-reveal className="tw-max-w-lg">
          <p style={{ "--i": 0 }} className="jv-up tw-m-0 tw-text-[0.72rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-lime">For employers</p>
          <h2 style={{ "--i": 1 }} className="jv-up tw-mb-0 tw-mt-4 tw-font-serif tw-text-[2.4rem] tw-font-medium tw-leading-[1.05] tw-tracking-[-0.015em] tw-text-white sm:tw-text-5xl">
            Hire for potential.
            <br />
            Train for the rest.
          </h2>
          <ul style={{ "--i": 2 }} className="jv-up tw-m-0 tw-mt-8 tw-list-none tw-p-0">
            {promises.map((p) => (
              <li key={p} className="tw-flex tw-gap-3 tw-border-0 tw-border-t tw-border-solid tw-border-white/15 tw-py-3.5 tw-text-[1.02rem] tw-text-white/85">
                <i className="pi pi-check tw-mt-1 tw-text-xs tw-text-lime" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
          <div style={{ "--i": 3 }} className="jv-up tw-mt-9 tw-flex tw-flex-wrap tw-items-center tw-gap-6">
            <Link ref={cta} to="/recruiterRegister" className="jv-magnetic tw-inline-block tw-rounded-md tw-bg-lime tw-px-6 tw-py-3.5 tw-font-semibold tw-text-ink tw-no-underline hover:tw-bg-white">
              Register your company
            </Link>
            <Link to="/login?as=employer" className="tw-font-semibold tw-text-white tw-underline tw-decoration-white/40 tw-underline-offset-[6px] hover:tw-decoration-white">
              Employer sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
