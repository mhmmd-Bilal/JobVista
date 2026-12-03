import React, { useState } from "react";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

import AuthShell from "../../../../components/Auth/AuthShell";
import { TextField, SubmitButton, Steps, secondaryBtn } from "../../../../components/Auth/Fields";
import { useAddJobPreferenceMutation } from "../../../../redux/userSlices/userApiSlice";

// Server compares jobType as a plain string against each job's type.
const jobTypes = ["Full-Time", "Part-Time", "Contract", "Temporary", "Freelance"];

function JobPreference() {
  const [jobTitle, setJobtitle] = useState("");
  const [jobType, setJobtype] = useState(jobTypes[0]);
  const [minPay, setMinpay] = useState("");
  const [busy, setBusy] = useState(false);

  const { id } = useParams();
  const navigate = useNavigate();
  const [addJobPreference] = useAddJobPreferenceMutation();

  const addJobPreferences = async (e) => {
    e.preventDefault();
    if (!jobTitle.trim()) return toast.error("Add the role you're looking for.");
    setBusy(true);
    try {
      const res = await addJobPreference({ userId: id, jobTitle, jobType, minPay: Number(minPay) || 0 }).unwrap();
      if (res) {
        res?.data?.message && toast.success(res.data.message);
        navigate(`/addSkills/${id}`);
      }
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't save your preference.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role="seeker"
      top={<Steps current={1} labels={["Account", "Job preference", "Skills"]} />}
      title="What are you looking for?"
      subtitle="We use this to show you the most relevant openings first."
    >
      <form onSubmit={addJobPreferences} noValidate className="tw-space-y-6">
        <TextField label="Role you want" placeholder="e.g. Frontend developer" value={jobTitle} onChange={(e) => setJobtitle(e.target.value)} />

        <fieldset className="tw-m-0 tw-border-0 tw-p-0">
          <legend className="tw-mb-2 tw-p-0 tw-text-[0.8rem] tw-font-semibold tw-text-ink">Job type</legend>
          <div className="tw-flex tw-flex-wrap tw-gap-2">
            {jobTypes.map((t) => (
              <label
                key={t}
                className={`tw-cursor-pointer tw-rounded-full tw-border tw-border-solid tw-px-4 tw-py-2 tw-text-sm tw-font-medium tw-transition has-[:focus-visible]:tw-ring-4 has-[:focus-visible]:tw-ring-forest/15 ${
                  jobType === t ? "tw-border-forest tw-bg-forest tw-text-white" : "tw-border-rule tw-bg-white tw-text-ink-soft hover:tw-border-ink hover:tw-text-ink"
                }`}
              >
                <input type="radio" name="jobType" value={t} checked={jobType === t} onChange={() => setJobtype(t)} className="tw-sr-only" />
                {t}
              </label>
            ))}
          </div>
        </fieldset>

        <TextField
          label="Expected salary per year"
          type="number"
          inputMode="numeric"
          min="0"
          prefix="₹"
          placeholder="e.g. 300000"
          hint="Optional. Leave blank if you're flexible."
          value={minPay}
          onChange={(e) => setMinpay(e.target.value)}
        />

        <div className="tw-grid tw-gap-3 tw-pt-2 sm:tw-grid-cols-[1fr_2fr]">
          <button type="button" onClick={() => navigate(`/addSkills/${id}`)} className={secondaryBtn}>
            Skip for now
          </button>
          <SubmitButton busy={busy} busyText="Saving…">
            Continue
          </SubmitButton>
        </div>
      </form>
    </AuthShell>
  );
}

export default JobPreference;
