import React from "react";
import { Link } from "react-router-dom";
import NavbarUi from "../../../components/Navbars/Navbar";

function SuccessPage() {
  return (
    <>
      <NavbarUi />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-xl tw-px-5 tw-pt-10 tw-text-center">
          <span className="jv-rise tw-mx-auto tw-flex tw-h-16 tw-w-16 tw-items-center tw-justify-center tw-rounded-2xl tw-bg-lime">
            <i className="pi pi-check tw-text-2xl tw-text-ink" aria-hidden="true" />
          </span>
          <h1 className="jv-rise tw-mb-0 tw-mt-6 tw-font-serif tw-text-4xl tw-font-medium" style={{ animationDelay: "0.08s" }}>
            Application sent
          </h1>
          <p className="jv-rise tw-mx-auto tw-mb-0 tw-mt-3 tw-max-w-md tw-text-lg tw-text-ink-soft" style={{ animationDelay: "0.14s" }}>
            The employer now has your resume. You can follow its status from your profile.
          </p>
          <div className="jv-rise tw-mt-8 tw-flex tw-flex-wrap tw-justify-center tw-gap-3" style={{ animationDelay: "0.2s" }}>
            <Link to="/jobs" className="tw-rounded-lg tw-bg-forest tw-px-6 tw-py-3 tw-font-semibold tw-text-white tw-no-underline hover:tw-bg-forest-dark">
              Keep browsing jobs
            </Link>
            <Link to="/profile" className="tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-6 tw-py-3 tw-font-semibold tw-text-ink tw-no-underline hover:tw-border-ink">
              View my applications
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}

export default SuccessPage;
