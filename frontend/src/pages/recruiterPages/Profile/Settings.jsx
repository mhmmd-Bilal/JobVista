import React, { useState, useEffect } from "react";
import {
  useRecruiterChangePasswordMutation,
  useRecruiterLogoutMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import { toast } from "react-toastify";
import {
  logout,
  setCredentials,
} from "../../../redux/recruiterSlices/recruiterAuthSlice";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { PasswordField, primaryBtn } from "../../../components/Auth/Fields";
import SectionTitle from "../../../components/Profile/SectionTitle";

function Settings({ activeTab, profileData, forChildComponents }) {
  const [CurrPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPass, setConfirmNewPass] = useState("");

  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [recruiterChangePassword] = useRecruiterChangePasswordMutation();
  const [recruiterLogout] = useRecruiterLogoutMutation();

  const handleChangePassword = async () => {
    try {
      if (newPassword.trim() === "" || !newPassword) {
        toast.error("password must be valid");
      } else if (newPassword.length <= 7) {
        toast.error("password must be greater than 7 characters");
      } else if (confirmNewPass !== newPassword) {
        toast.error("new password is not matching with confirm password");
      } else {
        const response = await recruiterChangePassword({
          newPass: newPassword,
          oldPass: CurrPassword,
        }).unwrap();
        if (response.success) {
          toast.success(response.message);
          setConfirmNewPass("");
          setNewPassword("");
          setCurrentPassword("");
        } else {
          toast.error(response.message);
        }
      }
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  const logoutUser = async () => {
    try {
      await recruiterLogout().unwrap();
      dispatch(logout());
      navigate("/login?as=employer");
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  return (
    <div className="tw-space-y-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleChangePassword();
        }}
        noValidate
      >
        <SectionTitle title="Password" hint="Use at least 8 characters." />
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-3">
          <PasswordField label="Current password" autoComplete="current-password" value={CurrPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          <PasswordField label="New password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <PasswordField label="Confirm new password" autoComplete="new-password" value={confirmNewPass} onChange={(e) => setConfirmNewPass(e.target.value)} />
        </div>
        <button type="submit" className={`${primaryBtn} tw-mt-5 !tw-w-auto !tw-px-6 !tw-py-2.5`}>
          Change password
        </button>
      </form>

      <div className="tw-flex tw-flex-wrap tw-items-center tw-justify-between tw-gap-4 tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-paper-deep/60 tw-p-5">
        <div>
          <p className="tw-m-0 tw-font-semibold tw-text-ink">Sign out</p>
          <p className="tw-m-0 tw-mt-0.5 tw-text-sm tw-text-ink-soft">End your session on this device.</p>
        </div>
        <button type="button" onClick={() => logoutUser()} className="tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-[#f1c7c2] tw-bg-white tw-px-5 tw-py-2.5 tw-text-sm tw-font-semibold tw-text-[#b42318] hover:tw-bg-[#fdecea]">
          Sign out
        </button>
      </div>
    </div>
  );
}

export default Settings;
