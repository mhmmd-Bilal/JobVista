import { useSearchParams } from "react-router-dom";
import {
  useVerifyEmailMutation,
  useVerifyOtpMutation,
  useAddNewPasswordMutation,
} from "../../../redux/userSlices/userApiSlice";
import {
  useRecruiterForgotEmailVerifyMutation,
  useRecruiterVerifyOtpMutation,
  useRecruiterAddNewPassMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";

// Password reset is one flow for both account types: email -> code -> new password.
// The role picked on step one is kept in sessionStorage next to the email, so steps two and three know which API to call.
export const EMAIL_KEY = "forgotPasswordEmail";
const ROLE_KEY = "forgotPasswordRole";

export function useResetRole() {
  const [params] = useSearchParams();
  const fromUrl = params.get("as");
  const role = fromUrl ? (fromUrl === "employer" ? "employer" : "seeker") : sessionStorage.getItem(ROLE_KEY) || "seeker";
  return role;
}

export const rememberReset = (email, role) => {
  sessionStorage.setItem(EMAIL_KEY, email);
  sessionStorage.setItem(ROLE_KEY, role);
};

export const clearReset = () => {
  sessionStorage.removeItem(EMAIL_KEY);
  sessionStorage.removeItem(ROLE_KEY);
};

export const resetTabs = { seeker: "/forgotPassword", employer: "/forgotPassword?as=employer" };
export const signInPath = (role) => (role === "employer" ? "/login?as=employer" : "/login");

export function useResetApi(role) {
  const [userEmail] = useVerifyEmailMutation();
  const [userOtp] = useVerifyOtpMutation();
  const [userPass] = useAddNewPasswordMutation();
  const [recEmail] = useRecruiterForgotEmailVerifyMutation();
  const [recOtp] = useRecruiterVerifyOtpMutation();
  const [recPass] = useRecruiterAddNewPassMutation();
  return role === "employer"
    ? { sendEmail: recEmail, verifyOtp: recOtp, setPassword: recPass }
    : { sendEmail: userEmail, verifyOtp: userOtp, setPassword: userPass };
}
