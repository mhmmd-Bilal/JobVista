import React, { useState, useEffect } from "react";
import {
  useUserChangePasswordMutation,
  useGetIndustryTypesMutation,
  useAddDetailsMutation,
  useUserLogoutMutation,
} from "../../../redux/userSlices/userApiSlice";
import { toast } from "react-toastify";
import {
  logout,
  setCredentials,
} from "../../../redux/userSlices/userAuthSlice";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dropdown } from "primereact/dropdown";

import {
  MDBBtn,
  MDBCard,
  MDBCardBody,
  MDBCardFooter,
  MDBIcon,
  MDBInput,
  MDBValidation,
  MDBValidationItem,
} from "mdb-react-ui-kit";
import countrydata from "../../../Utils/Countries";
import highestEducation from "../../../Utils/Educations";

import { TextField, SelectField, PasswordField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import SectionTitle from "../../../components/Profile/SectionTitle";

function Settings({ activeTab, profileData , forChildComponents}) {
  const [CurrPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPass, setConfirmNewPass] = useState("");
  const [mobile, setMobile] = useState(
    profileData.mobile ? profileData.mobile : ""
  );
  const [title, setTitle] = useState(
    profileData.title ? profileData.title : ""
  );
  const { userData } = useSelector((state) => state.auth);
  // Server reads location.name, gender.name, education.name and industry._id, so keep these as objects.
  const [location, setLocation] = useState(profileData.location ? { name: profileData.location } : null);
  const [gender, Setgender] = useState(profileData.gender ? { name: profileData.gender } : null);
  const [industry, setIndustry] = useState(profileData.industryType ? { _id: profileData.industryType } : null);
  const [education, setEducation] = useState(profileData.education ? { name: profileData.education } : null);
  const [industries, setIndustries] = useState([]);

  const [countries, setCountries] = useState([]);
  const [highestEducations, setHighestEducations] = useState([]);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [userChangePassword] = useUserChangePasswordMutation();
  const [userLogout] = useUserLogoutMutation();
  const [getIndustryTypes] = useGetIndustryTypesMutation();
  const [addDetails] = useAddDetailsMutation();

  const fetchIndustries = async () => {
    try {
      const response = await getIndustryTypes();
      setIndustries(response.data.data);
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    setCountries(countrydata);
    setHighestEducations(highestEducation);
    fetchIndustries();
  }, []);

  const handleChangePassword = async () => {
    try {
      if (newPassword.trim() === "" || !newPassword) {
        toast.error("password must be valid");
      } else if (newPassword.length <= 7) {
        toast.error("password must be greater than 7 characters");
      } else if (confirmNewPass !== newPassword) {
        toast.error("new password is not matching with confirm password");
      } else {
        const response = await userChangePassword({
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

  const submitDetails = async (e) => {
    e.preventDefault();

    const mobileRegex = /^\d{10}$/;
    if (!mobileRegex.test(mobile)) {
      toast.error("Invalid mobile number. Please enter a 10-digit number");
    } else if (!location || !gender || !industry || !education) {
      toast.error("Please fill in country, gender, industry and education.");
    } else {
      const responseFromApiCall = await addDetails({
        id: profileData._id,
        mobile,
        gender,
        industry,
        location,
        education,
        title,
      }).unwrap();
      if (responseFromApiCall) {
        toast.success("profile updated");
        dispatch(setCredentials(responseFromApiCall));
        forChildComponents?.();
      }
    }
  };

  const genderOptions = [
    { name: "Male" },
    { name: "Female" },
    { name: "Other" },
  ];

  const selectedCountryTemplate = (option, props) => {
    if (option) {
      return (
        <div className="flex align-items-center">
          <div>{option.name}</div>
        </div>
      );
    }

    return <span>{props.placeholder}</span>;
  };

  const countryOptionTemplate = (option) => {
    return (
      <div className="flex align-items-center">
        <div>{option.name}</div>
      </div>
    );
  };

  const selectedIndustryTemplate = (option, props) => {
    if (option) {
      return (
        <div className="flex align-items-center">
          <div>{option.industryName}</div>
        </div>
      );
    }

    return <span>{props.placeholder}</span>;
  };

  const IndustryOptionTemplate = (option) => {
    return (
      <div className="flex align-items-center">
        <div>{option.industryName}</div>
      </div>
    );
  };

  const logoutUser = async () => {
    try {
      await userLogout().unwrap();
      dispatch(logout());
      navigate("/login");
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  const industryValue = industries.find((i) => i._id === industry?._id) || (industry?.industryName ? industry : null);

  return (
    <div className="tw-space-y-10">
      <form onSubmit={submitDetails} noValidate>
        <SectionTitle title="Profile details" hint="Shown to recruiters when you apply." />
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
          <TextField label="Mobile" type="tel" inputMode="numeric" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} />
          <TextField label="Current title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <SelectField label="Country" options={countrydata} value={location} onChange={setLocation} placeholder="Search countries" />
          <SelectField label="Industry" options={industries} getLabel={(o) => o.industryName} value={industryValue} onChange={setIndustry} placeholder="Search industries" />
          <SelectField label="Gender" options={genderOptions} value={gender} onChange={Setgender} placeholder="Select" />
          <SelectField label="Highest education" options={highestEducation} value={education} onChange={setEducation} placeholder="Select" />
        </div>
        <button type="submit" className={`${primaryBtn} tw-mt-5 !tw-w-auto !tw-px-6 !tw-py-2.5`}>
          Save details
        </button>
      </form>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleChangePassword();
        }}
        noValidate
        className="tw-border-0 tw-border-t tw-border-solid tw-border-rule tw-pt-8"
      >
        <SectionTitle title="Password" hint="Use at least 8 characters." />
        <div className="tw-grid tw-gap-4 sm:tw-grid-cols-3">
          <PasswordField label="Current password" autoComplete="current-password" value={CurrPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          <PasswordField label="New password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          <PasswordField label="Confirm new password" autoComplete="new-password" value={confirmNewPass} onChange={(e) => setConfirmNewPass(e.target.value)} />
        </div>
        <button type="submit" className={`${secondaryBtn} tw-mt-5 !tw-w-auto !tw-px-6 !tw-py-2.5`}>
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
