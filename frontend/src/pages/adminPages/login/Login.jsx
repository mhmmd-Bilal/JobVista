import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import Wordmark from "../../../components/Brand/Wordmark";
import { TextField, PasswordField, SubmitButton } from "../../../components/Auth/Fields";
import { useAdminloginMutation } from "../../../redux/adminSlices/adminApiSlice";
import { setCredentials } from "../../../redux/adminSlices/adminAuthSlice";

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { adminData } = useSelector((state) => state.adminAuth);
  const [Adminlogin] = useAdminloginMutation();

  useEffect(() => {
    if (adminData) navigate("/adminHome");
  }, []);

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error("Enter your email and password.");
    setBusy(true);
    try {
      const res = await Adminlogin({ email, password }).unwrap();
      dispatch(setCredentials({ ...res }));
      navigate("/adminHome");
    } catch (err) {
      toast.error(err?.data?.message || err?.message || "Sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="tw-relative tw-flex tw-min-h-screen tw-items-center tw-justify-center tw-overflow-hidden tw-bg-ink tw-px-5 tw-py-12">
      <div className="tw-relative tw-w-full tw-max-w-sm">
        <div className="tw-flex tw-items-center tw-gap-2">
          <Wordmark light />
          <span className="tw-rounded tw-bg-lime tw-px-1.5 tw-py-0.5 tw-text-[0.65rem] tw-font-bold tw-uppercase tw-tracking-wider tw-text-ink">Admin</span>
        </div>
        <div className="tw-mt-8 tw-rounded-2xl tw-bg-white tw-p-7 tw-shadow-2xl">
          <h1 className="tw-m-0 tw-font-serif tw-text-3xl tw-font-medium">Admin sign in</h1>
          <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-ink-soft">Restricted to JobVista staff.</p>
          <form onSubmit={submitHandler} noValidate className="tw-mt-6 tw-space-y-4">
            <TextField label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus />
            <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <SubmitButton busy={busy} busyText="Signing in…">
              Sign in
            </SubmitButton>
          </form>
        </div>
      </div>
    </main>
  );
};

export default LoginScreen;
