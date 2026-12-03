import React, { useEffect, useState } from "react";
import {
  useUserlistExperienceMutation,
  useUserAddExperienceMutation,
} from "../../../redux/userSlices/userApiSlice";
import { useSelector } from "react-redux";
import "./Profile.css";
import "./Actions.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { MDBInput } from "mdb-react-ui-kit";
import Loader from "../../../components/Loader";

import { TextField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import SectionTitle, { EmptyState } from "../../../components/Profile/SectionTitle";

function Experience({ activeTab }) {
  const { userData } = useSelector((state) => state.auth);

  const [experiences, setExperiences] = useState(null);
  const [experience, setExperience] = useState({
    company: "",
    role: "",
    period: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  const [userlistExperience] = useUserlistExperienceMutation();
  const [userAddExperience] = useUserAddExperienceMutation();

  const fetchExperiences = async () => {
    try {
      const fetchExperience = await userlistExperience({
        userId: userData._id,
      }).unwrap();
      setExperiences(fetchExperience);
      setIsLoading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const addExperience = async () => {
    if (
      experience.company === "" ||
      experience.role === "" ||
      experience.period === ""
    ) {
      return;
    }
    try {
      const response = userAddExperience({
        userId: userData._id,
        experience: experience,
      });
      setExperience({
        company: "",
        role: "",
        period: "",
      });
      setIsLoading(true);
      fetchExperiences();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  useEffect(() => {
    fetchExperiences();
  }, []);

  const set = (e) => setExperience({ ...experience, [e.target.name]: e.target.value });
  const list = experiences?.experiences || [];

  if (isLoading) return <Loader></Loader>;

  return (
    <div className="tw-space-y-8">
      <section>
        <SectionTitle title="Experience" hint="Past roles, internships and part-time work all count." />
        {list.length > 0 ? (
          <ol className="tw-relative tw-m-0 tw-list-none tw-space-y-5 tw-border-0 tw-border-l-2 tw-border-solid tw-border-rule tw-p-0 tw-pl-6">
            {list.map((exp, index) => (
              <li key={index} className="tw-relative">
                <span className="tw-absolute tw--left-[31px] tw-top-1.5 tw-h-3 tw-w-3 tw-rounded-full tw-border-2 tw-border-solid tw-border-white tw-bg-forest tw-ring-2 tw-ring-forest/20" />
                <p className="tw-m-0 tw-font-semibold tw-text-ink">{exp.role}</p>
                <p className="tw-m-0 tw-mt-0.5 tw-text-sm tw-text-ink-soft">
                  {exp.company} · {exp.period} {Number(exp.period) === 1 ? "year" : "years"}
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyState icon="pi-briefcase" title="No experience added yet" body="Add an internship, part-time job or volunteer role below." />
        )}
      </section>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addExperience();
        }}
        className="tw-rounded-xl tw-bg-paper-deep tw-p-5"
      >
        <p className="tw-m-0 tw-mb-4 tw-font-semibold tw-text-ink">Add a role</p>
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-[2fr_2fr_1fr]">
          <TextField label="Company" name="company" placeholder="e.g. Acme Retail" value={experience.company} onChange={set} />
          <TextField label="Role" name="role" placeholder="e.g. Sales intern" value={experience.role} onChange={set} />
          <TextField label="Years" name="period" type="number" min="0" placeholder="1" value={experience.period} onChange={set} />
        </div>
        <div className="tw-mt-4 tw-flex tw-gap-2">
          <button type="submit" className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
            Add experience
          </button>
          <button type="button" onClick={() => setExperience({ company: "", role: "", period: "" })} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}

export default Experience;
