import React, { useState } from "react";
import { toast } from "react-toastify";
import { Navigate, useNavigate } from "react-router-dom";

import AuthShell from "../../../components/Auth/AuthShell";
import { PasswordField, PasswordRules, PASSWORD_REGEX, SubmitButton, Steps } from "../../../components/Auth/Fields";
import { useResetRole, useResetApi, EMAIL_KEY, clearReset, resetTabs, signInPath } from "./resetFlow";

const ChangePassword = () => {
  const role = useResetRole();
  const { setPassword: savePassword } = useResetApi(role);
  const email = sessionStorage.getItem(EMAIL_KEY);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (!email) return <Navigate to={resetTabs[role]} replace />;

  const submitHandler = async (e) => {
    e.preventDefault();
    if (!PASSWORD_REGEX.test(password)) return toast.error("Your password doesn't meet all the rules yet.");
    if (password !== confirmPassword) return toast.error("Passwords don't match.");
    setBusy(true);
    try {
      const res = await savePassword({ email, password }).unwrap();
      if (res) {
        clearReset();
        toast.success("Password updated. Sign in with your new password.");
        navigate(signInPath(role));
      }
    } catch (err) {
      toast.error(err?.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role={role}
      top={<Steps current={2} labels={["Email", "Code", "New password"]} />}
      title="Choose a new password"
      subtitle="Make it something you haven't used here before."
    >
      <form onSubmit={submitHandler} noValidate className="tw-space-y-5">
        <PasswordField label="New password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
        <PasswordRules password={password} />
        <PasswordField
          label="Confirm new password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          hint={confirmPassword && confirmPassword !== password ? "Passwords don't match yet." : undefined}
        />
        <SubmitButton busy={busy} busyText="Saving…">
          Update password
        </SubmitButton>
      </form>
    </AuthShell>
  );
};

export default ChangePassword;
