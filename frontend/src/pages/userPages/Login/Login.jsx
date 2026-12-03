import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { toast } from "react-toastify";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";

// Kept so pages visited after sign-in still find these styles loaded.
import "mdb-react-ui-kit/dist/css/mdb.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";

import AuthShell, { authLink } from "../../../components/Auth/AuthShell";
import { TextField, PasswordField, SubmitButton } from "../../../components/Auth/Fields";
import { useLoginMutation, useGoogleRegisterMutation } from "../../../redux/userSlices/userApiSlice";
import { setCredentials } from "../../../redux/userSlices/userAuthSlice";
import { useRecruiterLoginMutation } from "../../../redux/recruiterSlices/recruiterApiSlices";
import { setCredentials as setRecruiterCredentials } from "../../../redux/recruiterSlices/recruiterAuthSlice";

// One sign-in page for both account types. Users and recruiters are separate accounts with separate APIs.
const roles = {
  seeker: { home: "/", forgot: "/forgotPassword", signup: "/signup" },
  employer: { home: "/recruiter", forgot: "/forgotPassword?as=employer", signup: "/recruiterRegister" },
};

function Login() {
  const [params] = useSearchParams();
  const role = params.get("as") === "employer" ? "employer" : "seeker";
  const r = roles[role];

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [login] = useLoginMutation();
  const [recruiterLogin] = useRecruiterLoginMutation();
  const [googleRegister] = useGoogleRegisterMutation();

  useEffect(() => {
    if (role === "seeker" && userData) navigate("/");
    if (role === "employer" && recruiterData) navigate("/recruiter");
  }, [role]);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Both email and password are required.");
      return;
    }
    setBusy(true);
    try {
      const res = await (role === "employer" ? recruiterLogin : login)({ email, password }).unwrap();
      if (res) {
        dispatch(role === "employer" ? setRecruiterCredentials({ ...res }) : setCredentials({ ...res }));
        toast.success("Signed in");
        navigate(r.home);
      } else {
        toast.error(role === "employer" ? "No account found" : "You are blocked by admin");
      }
    } catch (err) {
      toast.error(err.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const googelAuth = async (data) => {
    try {
      const { email, family_name: lastName, given_name: firstName, picture: profileImageURL } = data;

      const imageBlob = await (await fetch(profileImageURL)).blob();
      const profileImageFile = new File([imageBlob], "profile.jpg", { type: "image/jpeg" });

      const formData = new FormData();
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("email", email);
      formData.append("profileImg", profileImageFile);

      const res = await googleRegister(formData).unwrap();
      if (res.status) {
        dispatch(setCredentials({ ...res }));
        navigate("/");
      } else {
        toast.error("you are blocked by admin");
      }
    } catch (err) {
      console.error("Error downloading image:", err);
    }
  };

  return (
    <AuthShell
      role={role}
      tabs={{ seeker: "/login", employer: "/login?as=employer" }}
      title="Sign in"
      subtitle={role === "employer" ? "Manage your openings and applicants." : "Welcome back. Your next role is waiting."}
    >
      <form onSubmit={submitHandler} noValidate className="tw-space-y-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div>
          <PasswordField
            autoComplete="current-password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <div className="tw-mt-2 tw-text-right">
            <Link to={r.forgot} className="tw-text-sm tw-font-medium tw-text-ink-soft tw-underline tw-decoration-rule tw-underline-offset-4 hover:tw-text-ink">
              Forgot password?
            </Link>
          </div>
        </div>
        <SubmitButton busy={busy} busyText="Signing in…">
          Sign in
        </SubmitButton>
      </form>

      {role === "seeker" && (
        <>
          <div className="tw-my-7 tw-flex tw-items-center tw-gap-4 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">
            <span className="tw-h-px tw-flex-1 tw-bg-rule" /> or <span className="tw-h-px tw-flex-1 tw-bg-rule" />
          </div>
          <div className="tw-flex tw-justify-center">
            <GoogleOAuthProvider clientId="267836602539-diu2nc04smfqjj4q28ip8ts2v8n9bv88.apps.googleusercontent.com">
              <GoogleLogin
                onSuccess={(credentialResponse) => googelAuth(jwtDecode(credentialResponse.credential))}
                onError={() => toast.error("failed to verify")}
                theme="outline"
                shape="rectangular"
                width="320"
              />
            </GoogleOAuthProvider>
          </div>
        </>
      )}

      <p className="tw-mb-0 tw-mt-10 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6 tw-text-[0.95rem] tw-text-ink-soft">
        New to JobVista?{" "}
        <Link to={r.signup} className={authLink}>
          {role === "employer" ? "Register your company" : "Create an account"}
        </Link>
      </p>
    </AuthShell>
  );
}

export default Login;
