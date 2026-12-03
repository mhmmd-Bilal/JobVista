import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";

import AuthShell from "../../../components/Auth/AuthShell";
import { FormSection, TextField, SelectField, SubmitButton, Steps, genderOptions } from "../../../components/Auth/Fields";
import { useGetIndustryTypesMutation, useAddDetailsMutation } from "../../../redux/userSlices/userApiSlice";
import { setCredentials } from "../../../redux/userSlices/userAuthSlice";
import countrydata from "../../../Utils/Countries";
import highestEducation from "../../../Utils/Educations";

// Second step after signing up with Google: Google gives us name and email, we still need the rest.
const AddDetails = () => {
  const [mobile, setMobile] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState(null);
  const [gender, setGender] = useState(null);
  const [industry, setIndustry] = useState(null);
  const [education, setEducation] = useState(null);
  const [industries, setIndustries] = useState([]);
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const { id } = useParams();

  const [getIndustryTypes] = useGetIndustryTypesMutation();
  const [addDetails] = useAddDetailsMutation();

  useEffect(() => {
    getIndustryTypes()
      .then((response) => setIndustries(response.data?.data || []))
      .catch((error) => toast.error(error?.data?.message || error?.message));
  }, []);

  useEffect(() => {
    if (userData) navigate("/");
  }, [navigate, userData]);

  const submitDetails = async (e) => {
    e.preventDefault();
    const missing =
      (!title.trim() && "your current title") ||
      (!location && "your country") ||
      (!industry && "an industry") ||
      (!gender && "your gender") ||
      (!education && "your highest education");
    if (missing) return toast.error(`Please add ${missing}.`);
    if (!/^\d{10}$/.test(mobile)) return toast.error("Enter a 10-digit mobile number.");

    setBusy(true);
    try {
      const res = await addDetails({ id, mobile, gender, industry, location, education, title }).unwrap();
      if (res) {
        toast.success("You're all set");
        dispatch(setCredentials({ ...res }));
        navigate("/");
      }
    } catch (error) {
      toast.error(error?.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role="seeker"
      top={<Steps current={1} labels={["Google account", "Your details"]} />}
      title="Almost there"
      subtitle="A few details so employers can find you."
      wide
    >
      <form onSubmit={submitDetails} noValidate className="tw-space-y-9">
        <FormSection n="i." title="Contact">
          <TextField
            label="Mobile"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="10-digit number"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))}
          />
          <SelectField label="Gender" options={genderOptions} value={gender} onChange={setGender} placeholder="Select" />
        </FormSection>

        <FormSection n="ii." title="Your background">
          <TextField label="Current title" placeholder="e.g. Computer science student" value={title} onChange={(e) => setTitle(e.target.value)} className="sm:tw-col-span-2" />
          <SelectField label="Country" options={countrydata} value={location} onChange={setLocation} placeholder="Search countries" />
          <SelectField
            label="Industry"
            options={industries}
            getLabel={(o) => o.industryName}
            value={industry}
            onChange={setIndustry}
            placeholder="Search industries"
          />
          <SelectField label="Highest education" options={highestEducation} value={education} onChange={setEducation} placeholder="Select" className="sm:tw-col-span-2" />
        </FormSection>

        <SubmitButton busy={busy} busyText="Saving…">
          Finish setting up
        </SubmitButton>
      </form>
    </AuthShell>
  );
};

export default AddDetails;
