import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";

import AuthShell, { authLink } from "../../../components/Auth/AuthShell";
import {
  FormSection,
  TextField,
  SelectField,
  PasswordField,
  PasswordRules,
  PASSWORD_REGEX,
  PhotoField,
  SubmitButton,
  OtpDialog,
  useCountdown,
  genderOptions,
} from "../../../components/Auth/Fields";
import {
  useRecruiterRegisterMutation,
  useRecruiterVerifyregisterationMutation,
  useRecruiterGetIndustryTypesMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import countrydata from "../../../Utils/Countries.js";
import HighestEducations from "../../../Utils/Educations.js";

const RecruiterRegister = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [location, setLocation] = useState(null);
  const [gender, setGender] = useState(null);
  const [industryType, setIndustry] = useState(null);
  const [education, setEducation] = useState(null);
  const [profileImg, setProfileImg] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [industries, setIndustries] = useState([]);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, restartTimer] = useCountdown(60);

  const navigate = useNavigate();
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [recruiterGetIndustryTypes] = useRecruiterGetIndustryTypesMutation();
  const [recruiterRegister] = useRecruiterRegisterMutation();
  const [recruiterVerifyregisteration] = useRecruiterVerifyregisterationMutation();

  useEffect(() => {
    recruiterGetIndustryTypes()
      .then((response) => setIndustries(response.data?.data || []))
      .catch((error) => toast.error(error?.data?.message || error?.message));
  }, []);

  useEffect(() => {
    if (recruiterData) navigate("/recruiter");
  }, [navigate, recruiterData]);

  const sendCode = async () => {
    const res = await recruiterRegister({ email, mobile }).unwrap();
    if (res) {
      setOtp("");
      setOtpOpen(true);
      restartTimer();
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    const missing =
      (!firstName.trim() && "your first name") ||
      (!lastName.trim() && "your last name") ||
      (!email.trim() && "your work email") ||
      (!title.trim() && "your job title") ||
      (!companyName.trim() && "your company name") ||
      (!location && "a country") ||
      (!industryType && "an industry") ||
      (!gender && "your gender") ||
      (!education && "your highest education") ||
      (!profileImg && "a profile photo");
    if (missing) return toast.error(`Please add ${missing}.`);
    if (!/^\d{10}$/.test(mobile)) return toast.error("Enter a 10-digit mobile number.");
    if (!PASSWORD_REGEX.test(password)) return toast.error("Your password doesn't meet all the rules yet.");
    if (password !== confirmPassword) return toast.error("Passwords don't match.");

    setBusy(true);
    try {
      await sendCode();
    } catch (error) {
      toast.error(error?.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const resendOtp = async () => {
    try {
      await sendCode();
      toast.success("A new code is on its way.");
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't resend the code.");
    }
  };

  const otpHandler = async () => {
    if (otp.length < 6) return toast.error("Enter the 6-digit code.");
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("email", email);
      formData.append("mobile", mobile);
      formData.append("title", title);
      formData.append("companyName", companyName);
      formData.append("location", location.name);
      formData.append("gender", gender.name);
      formData.append("industryType", industryType._id);
      formData.append("education", education.name);
      formData.append("password", password);
      formData.append("otp", otp);
      formData.append("profileImg", profileImg);

      const res = await recruiterVerifyregisteration(formData).unwrap();
      if (res) {
        toast.success("Registration successful. Please sign in.");
        navigate("/login?as=employer");
      }
    } catch (error) {
      toast.error(error.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role="employer"
      tabs={{ seeker: "/signup", employer: "/recruiterRegister" }}
      title="Register your company"
      subtitle="Set up an employer account to start hiring."
      wide
    >
      <form onSubmit={submitHandler} noValidate className="tw-space-y-9">
        <FormSection n="i." title="About you">
          <TextField label="First name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <TextField label="Last name" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <TextField label="Work email" type="email" autoComplete="email" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className="sm:tw-col-span-2" />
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
          <SelectField label="Highest education" options={HighestEducations} value={education} onChange={setEducation} placeholder="Select" className="sm:tw-col-span-2" />
          <div className="sm:tw-col-span-2">
            <PhotoField file={profileImg} onChange={setProfileImg} hint="Candidates see this next to your messages." />
          </div>
        </FormSection>

        <FormSection n="ii." title="Your company">
          <TextField label="Company name" autoComplete="organization" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
          <TextField label="Your job title" autoComplete="organization-title" placeholder="e.g. HR Manager" value={title} onChange={(e) => setTitle(e.target.value)} />
          <SelectField label="Country" options={countrydata} value={location} onChange={setLocation} placeholder="Search countries" />
          <SelectField
            label="Industry"
            options={industries}
            getLabel={(o) => o.industryName}
            value={industryType}
            onChange={setIndustry}
            placeholder="Search industries"
          />
        </FormSection>

        <FormSection n="iii." title="Security">
          <PasswordField label="Password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <PasswordField
            label="Confirm password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            hint={confirmPassword && confirmPassword !== password ? "Passwords don't match yet." : undefined}
          />
          <div className="sm:tw-col-span-2">
            <PasswordRules password={password} />
          </div>
        </FormSection>

        <SubmitButton busy={busy && !otpOpen} busyText="Sending code…">
          Create employer account
        </SubmitButton>
      </form>

      <p className="tw-mb-0 tw-mt-10 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6 tw-text-[0.95rem] tw-text-ink-soft">
        Already have an account?{" "}
        <Link to="/login?as=employer" className={authLink}>
          Sign in
        </Link>
      </p>

      <OtpDialog
        open={otpOpen}
        onClose={() => setOtpOpen(false)}
        email={email}
        otp={otp}
        setOtp={setOtp}
        onVerify={otpHandler}
        busy={busy}
        left={left}
        onResend={resendOtp}
      />
    </AuthShell>
  );
};

export default RecruiterRegister;
