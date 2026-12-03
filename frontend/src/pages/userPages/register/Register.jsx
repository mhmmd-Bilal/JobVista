import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";

import AuthShell, { authLink } from "../../../components/Auth/AuthShell";
import {
  FormSection,
  TextField,
  SelectField,
  PasswordField,
  PasswordRules,
  PASSWORD_REGEX,
  SubmitButton,
  OtpDialog,
  useCountdown,
  genderOptions,
} from "../../../components/Auth/Fields";
import {
  useRegisterMutation,
  useVerifyregisterationMutation,
  useGetIndustryTypesMutation,
  useGoogleRegisterMutation,
} from "../../../redux/userSlices/userApiSlice";
import { setCredentials } from "../../../redux/userSlices/userAuthSlice";
import countrydata from "../../../Utils/Countries";
import highestEducation from "../../../Utils/Educations";

const Register = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState(null);
  const [industry, setIndustry] = useState(null);
  const [gender, setGender] = useState(null);
  const [education, setEducation] = useState(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [industries, setIndustries] = useState([]);
  const [otpOpen, setOtpOpen] = useState(false);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, restartTimer] = useCountdown(60);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);

  const [register] = useRegisterMutation();
  const [verify] = useVerifyregisterationMutation();
  const [getIndustryTypes] = useGetIndustryTypesMutation();
  const [googleRegister] = useGoogleRegisterMutation();

  useEffect(() => {
    getIndustryTypes()
      .then((response) => setIndustries(response.data?.data || []))
      .catch((error) => toast.error(error?.data?.message || error?.message));
  }, []);

  useEffect(() => {
    if (userData) navigate("/");
  }, [navigate, userData]);

  const sendCode = async () => {
    const res = await register({ mobile, email }).unwrap();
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
      (!email.trim() && "your email") ||
      (!title.trim() && "your current title") ||
      (!location && "your country") ||
      (!industry && "an industry") ||
      (!gender && "your gender") ||
      (!education && "your highest education");
    if (missing) return toast.error(`Please add ${missing}.`);
    if (!/^\d{10}$/.test(mobile)) return toast.error("Enter a 10-digit mobile number.");
    if (!PASSWORD_REGEX.test(password)) return toast.error("Your password doesn't meet all the rules yet.");
    if (password !== confirmPassword) return toast.error("Passwords don't match.");

    setBusy(true);
    try {
      await sendCode();
    } catch (err) {
      toast.error(err?.data?.message || "An error occurred. Please try again.");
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
      const res = await verify({
        firstName,
        lastName,
        mobile,
        email,
        gender,
        industry,
        location,
        education,
        title,
        password,
        otp,
      }).unwrap();
      if (res) {
        toast.success("Account created");
        navigate(`/jobPreference/${res._id}`);
      }
    } catch (error) {
      toast.error(error.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const googelAuth = async (data) => {
    try {
      const { email, family_name: lastName, given_name: firstName, picture: profileImageURL } = data;
      const imageBlob = await (await fetch(profileImageURL)).blob();
      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("email", email);
      formData.append("profileImg", new File([imageBlob], "profile.jpg", { type: "image/jpeg" }));

      const res = await googleRegister(formData).unwrap();
      if (res?.status) {
        navigate(`/addDetails/${res._id}`);
      } else {
        dispatch(setCredentials({ ...res }));
        navigate("/");
      }
    } catch (err) {
      console.error("Error downloading image:", err);
    }
  };

  return (
    <AuthShell
      role="seeker"
      tabs={{ seeker: "/signup", employer: "/recruiterRegister" }}
      title="Create your account"
      subtitle="A few details now. Your profile can grow later."
      wide
    >
      <div className="tw-flex tw-justify-center">
        <GoogleOAuthProvider clientId="267836602539-diu2nc04smfqjj4q28ip8ts2v8n9bv88.apps.googleusercontent.com">
          <GoogleLogin
            onSuccess={(credentialResponse) => googelAuth(jwtDecode(credentialResponse.credential))}
            onError={() => toast.error("failed to verify")}
            text="signup_with"
            theme="outline"
            shape="rectangular"
            width="360"
          />
        </GoogleOAuthProvider>
      </div>
      <div className="tw-my-8 tw-flex tw-items-center tw-gap-4 tw-text-xs tw-text-ink-faint">
        <span className="tw-h-px tw-flex-1 tw-bg-rule" /> or sign up with email <span className="tw-h-px tw-flex-1 tw-bg-rule" />
      </div>

      <form onSubmit={submitHandler} noValidate className="tw-space-y-9">
        <FormSection n="i." title="About you">
          <TextField label="First name" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <TextField label="Last name" autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <TextField label="Email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="sm:tw-col-span-2" />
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
          Create account
        </SubmitButton>
      </form>

      <p className="tw-mb-0 tw-mt-10 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6 tw-text-[0.95rem] tw-text-ink-soft">
        Already have an account?{" "}
        <Link to="/login" className={authLink}>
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

export default Register;
