import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";

import NavbarUi from "../../../components/Navbars/Navbar";
import { Steps } from "../../../components/Auth/Fields";
import { useUserViewJobMutation, useGetProfileMutation, useApplyJobMutation } from "../../../redux/userSlices/userApiSlice";
import { inr } from "../Jobs/JobDetail";
import FormFirst from "./FormFirst";
import FormTwo from "./FormTwo";
import FormThree from "./FormThree";

function JobApply() {
  const { userData } = useSelector((state) => state.auth);
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [userProfile, setUserProfile] = useState({});
  const [job, setJob] = useState({});
  const [questions, setQuestions] = useState([]);
  const [activeForm, setActiveForm] = useState("resume");
  const [resume, setResume] = useState(null);
  const [userAnswers, setUserAnswers] = useState([]);
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);

  const [UserViewJob] = useUserViewJobMutation();
  const [getProfile] = useGetProfileMutation();
  const [applyJob] = useApplyJobMutation();

  useEffect(() => {
    UserViewJob({ userId: userData._id, jobId })
      .unwrap()
      .then((j) => {
        setJob(j);
        setQuestions(j.questions?.[0]?.questions || []);
      })
      .catch((error) => console.log(error?.data?.message || error?.message));
    getProfile({ userId: userData._id })
      .unwrap()
      .then((response) => setUserProfile(response.data))
      .catch((error) => console.log(error?.data?.message || error?.message));
  }, [jobId]);

  const handleSubmit = async () => {
    if (!resume) return toast.error("Add your resume first.");
    const formData = new FormData();
    formData.append("userId", userProfile._id);
    formData.append("jobId", jobId);
    title.length > 0 && formData.append("title", title);
    company.length > 0 && formData.append("company", company);
    userAnswers.forEach((answer, index) => {
      Object.entries(answer).forEach(([key, value]) => {
        formData.append(`questionReply[${index}][${key}]`, value);
      });
    });
    formData.append("resume", resume);

    setBusy(true);
    try {
      await applyJob(formData).unwrap();
      navigate(`/applied/${jobId}`);
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't send your application. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const steps = questions.length > 0 ? ["Resume", "Questions", "Experience"] : ["Resume", "Experience"];
  const stepIndex = { resume: 0, second: 1, experience: steps.length - 1 }[activeForm];
  const heading = {
    resume: ["Add your resume", "Employers see this first. PDF only."],
    second: ["A few questions from the employer", "Answer each one to continue."],
    experience: ["Relevant experience", "Optional: a past role that shows you can do this job."],
  }[activeForm];

  return (
    <>
      <NavbarUi />
      <main className="jv-page">
        <div className="tw-mx-auto tw-grid tw-max-w-6xl tw-items-start tw-gap-6 tw-px-4 sm:tw-px-5 md:tw-grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6 sm:tw-p-9">
            <div className="tw-flex tw-items-center tw-justify-between tw-gap-4">
              <p className="tw-m-0 tw-text-[0.72rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">Apply</p>
              <Link to="/jobs" className="tw-text-sm tw-font-semibold tw-text-ink-soft tw-no-underline hover:tw-text-ink">
                Exit
              </Link>
            </div>
            <div className="tw-mt-5">
              <Steps current={stepIndex} labels={steps} />
            </div>
            <h1 className="tw-mb-0 tw-mt-8 tw-font-serif tw-text-3xl tw-font-medium">{heading[0]}</h1>
            <p className="tw-mb-0 tw-mt-2 tw-text-ink-soft">{heading[1]}</p>

            <div className="tw-mt-8">
              {activeForm === "resume" && (
                <FormFirst resume={resume} setResume={setResume} setActiveForm={setActiveForm} questions={questions} />
              )}
              {activeForm === "second" && (
                <FormTwo setActiveForm={setActiveForm} questions={questions} userAnswers={userAnswers} setUserAnswers={setUserAnswers} />
              )}
              {activeForm === "experience" && (
                <FormThree
                  title={title}
                  setTitle={setTitle}
                  company={company}
                  setCompany={setCompany}
                  onBack={() => setActiveForm(questions.length > 0 ? "second" : "resume")}
                  handleSubmit={handleSubmit}
                  busy={busy}
                />
              )}
            </div>
          </section>

          <aside className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6 md:tw-sticky md:tw-top-[88px]">
            <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">You're applying to</p>
            <div className="tw-mt-4 tw-flex tw-items-start tw-gap-3">
              <span className="tw-flex tw-h-11 tw-w-11 tw-shrink-0 tw-items-center tw-justify-center tw-rounded-lg tw-bg-lime tw-font-serif tw-text-xl tw-font-semibold">
                {job.company?.[0]?.toUpperCase() || "·"}
              </span>
              <div className="tw-min-w-0">
                <h2 className="tw-m-0 tw-font-serif tw-text-xl tw-font-medium tw-leading-snug">{job.jobRole}</h2>
                <p className="tw-m-0 tw-mt-0.5 tw-text-sm tw-text-ink-soft">
                  {job.company} · {job.location}
                </p>
              </div>
            </div>
            <dl className="tw-m-0 tw-mt-5 tw-grid tw-grid-cols-2 tw-gap-3 tw-text-sm">
              <div className="tw-rounded-lg tw-bg-paper-deep tw-p-3">
                <dt className="tw-text-xs tw-text-ink-faint">Experience</dt>
                <dd className="tw-m-0 tw-mt-0.5 tw-font-semibold">
                  {job.experience?.minimum}–{job.experience?.maximum} yrs
                </dd>
              </div>
              <div className="tw-rounded-lg tw-bg-paper-deep tw-p-3">
                <dt className="tw-text-xs tw-text-ink-faint">Education</dt>
                <dd className="tw-m-0 tw-mt-0.5 tw-truncate tw-font-semibold">{job.qualification || "—"}</dd>
              </div>
              {job.salaryRange && (
                <div className="tw-col-span-2 tw-rounded-lg tw-bg-paper-deep tw-p-3">
                  <dt className="tw-text-xs tw-text-ink-faint">Pay</dt>
                  <dd className="tw-m-0 tw-mt-0.5 tw-font-semibold">
                    {inr(job.salaryRange.minimum)} – {inr(job.salaryRange.maximum)} / year
                  </dd>
                </div>
              )}
            </dl>
            {job.description && (
              <details className="tw-group tw-mt-5 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-4">
                <summary className="tw-cursor-pointer tw-list-none tw-text-sm tw-font-semibold tw-text-forest">
                  <span className="group-open:tw-hidden">Read the job description</span>
                  <span className="tw-hidden group-open:tw-inline">Hide description</span>
                </summary>
                <p className="tw-mb-0 tw-mt-3 tw-max-h-72 tw-overflow-auto tw-whitespace-pre-line tw-text-sm tw-leading-relaxed tw-text-ink-soft">{job.description}</p>
              </details>
            )}
          </aside>
        </div>
      </main>
    </>
  );
}

export default JobApply;
