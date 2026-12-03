import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";

import AuthShell from "../../../components/Auth/AuthShell";
import { SelectField, SubmitButton, Steps, secondaryBtn } from "../../../components/Auth/Fields";
import { useGetSkillsMutation, useAddSkillsMutation } from "../../../redux/userSlices/userApiSlice";

function SkillUi() {
  const [allSkills, setAllSkills] = useState([]);
  const [skills, setSkills] = useState([]); // [{ _id, skill }]
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const [getSkills] = useGetSkillsMutation();
  const [addSkills] = useAddSkillsMutation();

  useEffect(() => {
    getSkills()
      .then((response) => setAllSkills(response.data?.data || []))
      .catch((error) => console.log(error?.data?.message || error?.data));
  }, []);

  const available = allSkills.filter((s) => !skills.some((p) => p._id === s._id));

  const saveSkill = async (e) => {
    e.preventDefault();
    if (skills.length === 0) return toast.error("Add at least one skill, or skip for now.");
    setBusy(true);
    try {
      const res = await addSkills({ userId: id, skills }).unwrap();
      if (res) {
        toast.success("Profile ready. Sign in to start applying.");
        navigate("/login");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't save your skills.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role="seeker"
      top={<Steps current={2} labels={["Account", "Job preference", "Skills"]} />}
      title="What are you good at?"
      subtitle="Pick a few skills. Recruiters search by these."
    >
      <form onSubmit={saveSkill} noValidate className="tw-space-y-6">
        <SelectField
          label="Add skills"
          options={available}
          getLabel={(o) => o.skill}
          value={null}
          onChange={(o) => setSkills((prev) => [...prev, { _id: o._id, skill: o.skill }])}
          placeholder="Search skills, e.g. JavaScript"
        />

        <div className="tw-min-h-[7rem] tw-rounded-xl tw-border tw-border-dashed tw-border-rule tw-bg-paper-deep/60 tw-p-4">
          {skills.length === 0 ? (
            <p className="tw-m-0 tw-py-6 tw-text-center tw-text-sm tw-text-ink-faint">Your skills will appear here.</p>
          ) : (
            <ul className="tw-m-0 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0">
              {skills.map((s) => (
                <li key={s._id} className="jv-rise tw-inline-flex tw-items-center tw-gap-1 tw-rounded-full tw-bg-white tw-py-1.5 tw-pl-3.5 tw-pr-1.5 tw-text-sm tw-font-medium tw-text-ink tw-shadow-[0_1px_2px_rgba(14,15,12,.08)] tw-ring-1 tw-ring-rule">
                  {s.skill}
                  <button
                    type="button"
                    onClick={() => setSkills((prev) => prev.filter((p) => p._id !== s._id))}
                    aria-label={`Remove ${s.skill}`}
                    className="tw-flex tw-h-6 tw-w-6 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-ink-faint hover:tw-bg-paper-deep hover:tw-text-ink"
                  >
                    <i className="pi pi-times tw-text-[0.65rem]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="tw-grid tw-gap-3 tw-pt-2 sm:tw-grid-cols-[1fr_2fr]">
          <button type="button" onClick={() => navigate("/login")} className={secondaryBtn}>
            Skip for now
          </button>
          <SubmitButton busy={busy} busyText="Saving…">
            Finish{skills.length > 0 && ` · ${skills.length} skill${skills.length > 1 ? "s" : ""}`}
          </SubmitButton>
        </div>
      </form>
    </AuthShell>
  );
}

export default SkillUi;
