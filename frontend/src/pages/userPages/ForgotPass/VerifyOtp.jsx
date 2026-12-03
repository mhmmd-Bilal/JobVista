import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Link, Navigate, useNavigate } from "react-router-dom";

import AuthShell, { authLink } from "../../../components/Auth/AuthShell";
import { OtpInput, SubmitButton, ResendLink, Steps, useCountdown } from "../../../components/Auth/Fields";
import { useResetRole, useResetApi, EMAIL_KEY, resetTabs } from "./resetFlow";

const VerifyOtp = () => {
  const role = useResetRole();
  const { sendEmail, verifyOtp } = useResetApi(role);
  const email = sessionStorage.getItem(EMAIL_KEY);
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, restart] = useCountdown(60);
  const navigate = useNavigate();

  useEffect(() => { restart(); }, []);

  if (!email) return <Navigate to={resetTabs[role]} replace />;

  const submitHandler = async (e) => {
    e.preventDefault();
    if (otp.length < 6) return toast.error("Enter the 6-digit code.");
    setBusy(true);
    try {
      const res = await verifyOtp({ otp, email }).unwrap();
      if (res.status) navigate("/changePassword");
      else toast.error("That code isn't right.");
    } catch (err) {
      toast.error(err?.data?.message || "An error occurred. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      await sendEmail({ email }).unwrap();
      setOtp("");
      restart();
      toast.success("A new code is on its way.");
    } catch (err) {
      toast.error(err?.data?.message || "Couldn't resend the code.");
    }
  };

  return (
    <AuthShell
      role={role}
      top={<Steps current={1} labels={["Email", "Code", "New password"]} />}
      title="Enter your code"
      subtitle={
        <>
          We sent it to <span className="tw-font-semibold tw-text-ink">{email}</span>.
        </>
      }
    >
      <form onSubmit={submitHandler} noValidate className="tw-space-y-6">
        <OtpInput value={otp} onChange={setOtp} />
        <SubmitButton busy={busy} busyText="Checking…">
          Verify code
        </SubmitButton>
      </form>
      <div className="tw-mt-5 tw-flex tw-items-center tw-justify-between">
        <ResendLink left={left} onResend={resend} />
        <Link to={resetTabs[role]} className={`tw-text-sm ${authLink}`}>
          Use another email
        </Link>
      </div>
    </AuthShell>
  );
};

export default VerifyOtp;
