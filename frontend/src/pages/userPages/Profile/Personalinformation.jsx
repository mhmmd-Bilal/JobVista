import { MDBInput, MDBValidation } from "mdb-react-ui-kit";
import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "primeicons/primeicons.css";
import "./Actions.css";
import {
  useGetSkillsMutation,
  useAddSkillsMutation,
  useJobPreferenceAndSkillsMutation,
  useDeleteSkillMutation,
  useAddJobPreferenceMutation,
} from "../../../redux/userSlices/userApiSlice";
import { toast } from "react-toastify";
import Loader from "../../../components/Loader";

import { TextField, SelectField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import SectionTitle from "../../../components/Profile/SectionTitle";

function Personalinformation({ activeTab, profileData, forChildComponents }) {
  const [jobPreference, setJobPreference] = useState({});
  const [jobTitle, setJobTitle] = useState("");
  const [jobType, setJobType] = useState("");
  const [minPay, setMinPay] = useState("");

  const [isLoading, setIsloading] = useState(true);

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillsData, setSkillsData] = useState([]);
  const [selectedSkill, setSelectedSkill] = useState();

  const [getSkills] = useGetSkillsMutation();
  const [addSkills] = useAddSkillsMutation();
  const [jobPreferenceAndSkills] = useJobPreferenceAndSkillsMutation();
  const [deleteSkill] = useDeleteSkillMutation();
  const [addJobPreference] = useAddJobPreferenceMutation();

  const fetchjobPreference = async () => {
    try {
      const result = await jobPreferenceAndSkills({
        userId: profileData._id,
      }).unwrap();
      setJobPreference(result.JobPreference ?? null);
      setSelectedSkills(result.skills?.skills || []);
      setIsloading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  useEffect(() => {
    // null when the user skipped the preference step during sign-up
    if (jobPreference) {
      setJobTitle(jobPreference.jobTitle);
      setJobType(jobPreference.jobType);
      setMinPay(jobPreference.minPay);
    }
  }, [jobPreference]);

  const fetchSkills = async () => {
    try {
      const skills = await getSkills({ userId: profileData._id }).unwrap();
      setSkillsData(skills.data);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const jobTypeOptions = [
    { val: "Full-Time" },
    { val: "Part-Time" },
    { val: "Contract" },
    { val: "Temporary" },
    { val: "Freelance" },
  ];

  useEffect(() => {
    fetchjobPreference();
    fetchSkills();
  }, []);

  const jobTypes = jobTypeOptions.map((option) => ({
    value: option.val,
    label: option.val,
  }));

  const handleSkillChange = async (selectedOption) => {
    if (selectedOption) {
      const newSkill = { _id: selectedOption._id, skill: selectedOption.value };
      setSelectedSkill("");

      try {
        // Add the new skill to the backend
        const response = await addSkills({
          userId: profileData._id,
          skills: [newSkill],
        }).unwrap();

        if (selectedSkills.length > 1) {
          // Update the state with the new skill received from the backend
          setSelectedSkills((prevSkills) => [
            ...prevSkills,
            {
              _id: response?.data?.skill._id,
              skill: response?.data?.skill.skill,
            },
          ]);
        } else {
          setSelectedSkills([{
            _id: response?.data?.skill._id,
            skill: response?.data?.skill.skill,
          }]);
        }

        toast.success(response?.message);

        fetchjobPreference();

        forChildComponents?.();
      } catch (error) {
        toast.error(error?.data?.message || error?.data);
      }
    }
  };

  const skillOption = skillsData.map((skills) => ({
    value: skills.skill,
    label: skills.skill,
    _id: skills._id,
  }));

  const removeSkill = async (skillId) => {
    try {
      const deleteResponse = await deleteSkill({
        userId: profileData._id,
        skillId,
      }).unwrap();
      toast.success("removed succeffully");
      fetchjobPreference();
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  const filteredSkillOptions = skillOption.filter((skill) => {
    const isNotSelected = !(
      selectedSkills?.some(
        (selectedSkill) => selectedSkill._id === skill._id
      ) ?? false
    );
    return isNotSelected;
  });

  const addPreference = async () => {
    try {
      const jobResult = await addJobPreference({
        userId: profileData._id,
        jobTitle,
        jobType,
        minPay,
      }).unwrap();
      toast.success(jobResult?.message);
      fetchjobPreference();
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

  console.log(selectedSkills)

  return (
    <div className="tw-space-y-6">
      <section>
        <SectionTitle title="Job preference" hint="Used to rank the jobs you see first." />
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
          <TextField label="Role you want" placeholder="e.g. Frontend developer" value={jobTitle || ""} onChange={(e) => setJobTitle(e.target.value)} />
          <TextField label="Minimum pay per year" prefix="₹" inputMode="numeric" placeholder="e.g. 300000" value={minPay || ""} onChange={(e) => setMinPay(e.target.value)} />
        </div>
        <fieldset className="tw-m-0 tw-mt-4 tw-border-0 tw-p-0">
          <legend className="tw-mb-2 tw-p-0 tw-text-[0.8rem] tw-font-semibold tw-text-ink">Job type</legend>
          <div className="tw-flex tw-flex-wrap tw-gap-2">
            {jobTypes.map((t) => (
              <label
                key={t.value}
                className={`tw-cursor-pointer tw-rounded-full tw-border tw-border-solid tw-px-4 tw-py-2 tw-text-sm tw-font-medium tw-transition has-[:focus-visible]:tw-ring-4 has-[:focus-visible]:tw-ring-forest/15 ${
                  jobType === t.value ? "tw-border-forest tw-bg-forest tw-text-white" : "tw-border-rule tw-bg-white tw-text-ink-soft hover:tw-border-ink"
                }`}
              >
                <input type="radio" name="pref-jobtype" className="tw-sr-only" checked={jobType === t.value} onChange={() => setJobType(t.value)} />
                {t.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="tw-mt-5 tw-flex tw-gap-2">
          <button type="button" disabled={!jobType && !jobTitle && !minPay} onClick={() => addPreference()} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
            Save preference
          </button>
          <button type="button" onClick={() => fetchjobPreference()} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
            Reset
          </button>
        </div>
      </section>

      <section className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6">
        <SectionTitle title="Skills" hint="Recruiters search by these. Changes save instantly." />
        <SelectField
          label="Add a skill"
          options={filteredSkillOptions}
          getLabel={(o) => o.label}
          value={null}
          onChange={handleSkillChange}
          placeholder="Search skills"
        />
        {selectedSkills?.length > 0 ? (
          <ul className="tw-m-0 tw-mt-4 tw-flex tw-list-none tw-flex-wrap tw-gap-2 tw-p-0">
            {selectedSkills.map((skill) => (
              <li key={skill._id} className="tw-inline-flex tw-items-center tw-gap-1 tw-rounded-full tw-bg-forest-light tw-py-1.5 tw-pl-3.5 tw-pr-1.5 tw-text-sm tw-font-medium tw-text-forest">
                {skill.skill}
                <button
                  type="button"
                  onClick={() => removeSkill(skill._id)}
                  aria-label={`Remove ${skill.skill}`}
                  className="tw-flex tw-h-6 tw-w-6 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-transparent tw-text-forest hover:tw-bg-white"
                >
                  <i className="pi pi-times tw-text-[0.6rem]" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="tw-m-0 tw-mt-4 tw-text-sm tw-text-ink-faint">No skills yet.</p>
        )}
      </section>
    </div>
  );
}

export default Personalinformation;
