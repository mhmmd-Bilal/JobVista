import React, { useState } from "react";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";

import AuthShell, { authLink } from "../../../components/Auth/AuthShell";
import { TextField, SubmitButton } from "../../../components/Auth/Fields";
import { useResetRole, useResetApi, rememberReset, resetTabs, signInPath } from "./resetFlow";

function ForgotPassword() {
  const role = useResetRole();
  const { sendEmail } = useResetApi(role);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Enter the email you signed up with.");
    setLoading(true);
    try {
      rememberReset(email.trim(), role);
      const response = await sendEmail({ email: email.trim() }).unwrap();
      if (response.success) navigate("/otp");
    } catch (err) {
      toast.error(err?.data?.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      role={role}
      tabs={resetTabs}
      title="Reset your password"
      subtitle="Enter your account email and we'll send you a 6-digit code."
    >
      <form onSubmit={submitHandler} noValidate className="tw-space-y-5">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoFocus
        />
        <SubmitButton busy={loading} busyText="Sending code…">
          Send code
        </SubmitButton>
      </form>

      <p className="tw-mb-0 tw-mt-10 tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-6 tw-text-[0.95rem] tw-text-ink-soft">
        Remembered it?{" "}
        <Link to={signInPath(role)} className={authLink}>
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default ForgotPassword;
