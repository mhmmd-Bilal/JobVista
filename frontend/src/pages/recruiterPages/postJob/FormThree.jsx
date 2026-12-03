import React, { useEffect, useState } from "react";
import { useRecruiterGetSkillsMutation } from "../../../redux/recruiterSlices/recruiterApiSlices";
import HighestEducations from "../../../Utils/Educations";
import { TextField, SelectField } from "../../../components/Auth/Fields";
import { ErrorBox, StepNav, groupTitle } from "./WizardBits";

// Option objects keep the { label, value } shape PostJob sends to the server.
const rateOptions = ["Per Year", "Per Month", "Per Week", "Per Day", "Per Hour"].map((r) => ({ label: r, value: r }));
const educationOptions = HighestEducations.map((e) => ({ label: e.name, value: e.name }));
const byLabel = (o) => o.label;

function FormThree({ setActiveForm, handleRateChange, rate, salaryRange, setSalaryRange, experience, setExperience, skills, setSkills, qualification, handleQualificationChange }) {
  const [errors, setErrors] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [recruiterGetSkills] = useRecruiterGetSkillsMutation();

  useEffect(() => {
    recruiterGetSkills()
      .unwrap()
      .then((response) => setAllSkills(response.data || []))
      .catch((error) => console.log(error?.data?.message || error?.message));
  }, []);

  const skillOptions = allSkills
    .filter((s) => !skills?.some((p) => p._id === s._id))
    .map((s) => ({ label: s.skill, value: s.skill, _id: s._id }));

  const num = (v) => parseInt(v, 10);

  const next = () => {
    const e = [];
    if (!String(salaryRange.minimum).trim()) e.push("Add the minimum pay");
    if (!String(salaryRange.maximum).trim()) e.push("Add the maximum pay");
    if (num(salaryRange.minimum) <= 0 || num(salaryRange.maximum) <= 0) e.push("Pay must be greater than 0");
    if (num(salaryRange.minimum) > num(salaryRange.maximum)) e.push("Minimum pay must be lower than maximum pay");
    if (rate === null) e.push("Choose how pay is counted (per year, month…)");
    if (!String(experience.minimum).trim() || !String(experience.maximum).trim()) e.push("Add the experience range");
    if (num(experience.minimum) < 0 || num(experience.maximum) <= 0 || num(experience.minimum) > 25 || num(experience.maximum) > 25)
      e.push("Experience must be between 0 and 25 years");
    if (num(experience.minimum) >= num(experience.maximum)) e.push("Minimum experience must be lower than maximum");
    if (qualification === null) e.push("Choose the required qualification");
    if (skills.length === 0) e.push("Add at least one skill. It helps the right people find this job");
    setErrors(e);
    if (e.length === 0) setActiveForm("last");
  };

  return (
    <div className="tw-space-y-8">
      <section>
        <h3 className={groupTitle}>Pay</h3>
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-3">
          <TextField label="Minimum" type="number" min="0" prefix="₹" value={salaryRange.minimum} onChange={(e) => setSalaryRange({ ...salaryRange, minimum: e.target.value })} />
          <TextField label="Maximum" type="number" min="0" prefix="₹" value={salaryRange.maximum} onChange={(e) => setSalaryRange({ ...salaryRange, maximum: e.target.value })} />
          <SelectField label="Paid" options={rateOptions} getLabel={byLabel} value={rate} onChange={handleRateChange} placeholder="Per…" />
        </div>
      </section>

      <section>
        <h3 className={groupTitle}>Experience and education</h3>
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-3">
          <TextField label="Min. years" type="number" min="0" max="25" value={experience.minimum} onChange={(e) => setExperience({ ...experience, minimum: e.target.value })} />
          <TextField label="Max. years" type="number" min="0" max="25" value={experience.maximum} onChange={(e) => setExperience({ ...experience, maximum: e.target.value })} />
          <SelectField label="Qualification" options={educationOptions} getLabel={byLabel} value={qualification} onChange={handleQualificationChange} placeholder="Select" />
        </div>
      </section>

      <section>
        <h3 className={groupTitle}>Skills</h3>
        <SelectField
          label="Add skills applicants should have"
          options={skillOptions}
          getLabel={byLabel}
          value={null}
          onChange={(o) => setSkills([...skills, { _id: o._id, skill: o.value }])}
          placeholder="Search skills"
        />
        {skills.length > 0 && (
          <ul className="tw-m-0 tw-mt-3 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0">
            {skills.map((s) => (
              <li key={s._id} className="tw-inline-flex tw-items-center tw-gap-1 tw-rounded-full tw-bg-forest-light tw-py-1.5 tw-pl-3.5 tw-pr-1.5 tw-text-sm tw-font-medium tw-text-forest">
                {s.skill}
                <button
                  type="button"
                  onClick={() => setSkills(skills.filter((x) => x._id !== s._id))}
                  aria-label={`Remove ${s.skill}`}
                  className="tw-flex tw-h-6 tw-w-6 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-forest hover:tw-bg-white"
                >
                  <i className="pi pi-times tw-text-[0.6rem]" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <ErrorBox errors={errors} />
      <StepNav onBack={() => setActiveForm("second")} onNext={next} />
    </div>
  );
}

export default FormThree;
