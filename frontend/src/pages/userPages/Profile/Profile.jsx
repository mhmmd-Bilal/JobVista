import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import NavbarUi from "../../../components/Navbars/Navbar";
import "./Profile.css";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import "primeicons/primeicons.css";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";

import {
  useGetProfileMutation,
  useEditProfileMutation,
} from "../../../redux/userSlices/userApiSlice";
import Loader from "../../../components/Loader.jsx";
import { useSelector } from "react-redux";
import {
  MDBInput,
  MDBValidation,
  MDBCard,
  MDBCardBody,
  MDBBtn,
} from "mdb-react-ui-kit";

import ProfileHeader, { ProfileTabs, headerBtn } from "../../../components/Profile/ProfileHeader";
import Modal from "../../../components/UI/Modal";
import { TextField, SelectField, PhotoField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import Posts from "./Posts.jsx";
import Personalinformation from "./Personalinformation.jsx";
import SavedPosts from "./SavedPosts.jsx";
import SavedJobs from "./Saved_Jobs.jsx";
import JobStatus from "./JobStatus.jsx";
import Settings from "./Settings.jsx";
import Experience from "./Experience.jsx";

import countrydata from "../../../Utils/Countries.js";

import { useDispatch } from "react-redux";
import { setCredentials } from "../../../redux/userSlices/userAuthSlice.js";
import { PROFILE_PATH } from "../../../Utils/URL.js";
import { toast } from "react-toastify";

function Profile() {
  const { userData } = useSelector((state) => state.auth);

  const [profileData, setProfileData] = useState([]);
  const [followers, setFollowers] = useState(0);
  const [isLoading, setIsloading] = useState(true);

  const [showContact, setShowContact] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [countries, setCountries] = useState([]);

  const [location, setLocation] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [title, setTitle] = useState("");
  const [profileImg, setProfileImg] = useState("");

  const [activeTab, setActiveTab] = useState("profile");

  const [getProfile] = useGetProfileMutation();
  const [editProfile] = useEditProfileMutation();

  const dispatch = useDispatch();

  useEffect(() => {
    fetchProfileData();
    setCountries(countrydata);
  }, []);

  const fetchProfileData = async () => {
    try {
      const responseData = await getProfile({ userId: userData._id }).unwrap();
      setProfileData(responseData.data);
      if (responseData.followers.length === 0) {
        setFollowers(0);
      } else {
        setFollowers(responseData.followers[0].followersList.length);
      }
      setLocation(responseData.data.location ? { name: responseData.data.location } : null);
      setFirstName(responseData.data.firstName);
      setLastName(responseData.data.lastName);
      setTitle(responseData.data.title);
      setProfileImg(responseData.data.profileImg);
      setIsloading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.data || error);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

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

  const editProfileHandler = async () => {
    try {
      if (firstName.trim().length === 0 || firstName.length < 3) {
        toast.error("add firstName");
      } else if (lastName.trim().length === 0) {
        toast.error("add proper lastName");
      } else {
        const formData = new FormData();
        formData.append("userId", profileData._id);
        formData.append("firstName", firstName);
        formData.append("lastName", lastName);

        if (title) {
          formData.append("title", title);
        }

        if (location?.name !== undefined) {
          formData.append("location", location?.name);
        }

        formData.append("profileImg", profileImg);

        const response = await editProfile(formData).unwrap();
        if (response) {
          dispatch(setCredentials(response)); // Ensure response is the expected user data
          setShowEdit(false);
          fetchProfileData();
        }
      }
    } catch (error) {
      console.error("Error editing profile:", error);
    }
  };

  const forChildComponents = () => {
    fetchProfileData();
  };

  const tabs = [
    { key: "profile", label: "Posts", icon: "pi-th-large" },
    { key: "personal-information", label: "Preferences & skills", icon: "pi-sliders-h" },
    { key: "experience", label: "Experience", icon: "pi-briefcase" },
    { key: "job-status", label: "Applications", icon: "pi-send" },
    { key: "saved-jobs", label: "Saved jobs", icon: "pi-bookmark" },
    { key: "saved-posts", label: "Saved posts", icon: "pi-images" },
    { key: "settings", label: "Settings", icon: "pi-cog" },
  ];
  const fullName = profileData.userName || [profileData.firstName, profileData.lastName].filter(Boolean).join(" ");
  const avatar = profileData.profileImg ? PROFILE_PATH + profileData.profileImg : defualtProfile;

  return (
    <>
      <NavbarUi />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-5xl tw-space-y-5 tw-px-4 sm:tw-px-5">
          <ProfileHeader
            avatar={avatar}
            name={fullName}
            title={profileData.title}
            location={profileData.location}
            connections={followers}
            connectionsTo="/connections"
            onContact={() => setShowContact(true)}
            actions={
              <button type="button" onClick={() => setShowEdit(true)} className={headerBtn}>
                <i className="pi pi-pencil tw-text-xs" aria-hidden="true" /> Edit profile
              </button>
            }
          />
          {(!profileData.title || !profileData.location) && (
            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className="tw-flex tw-w-full tw-cursor-pointer tw-items-center tw-gap-3 tw-rounded-xl tw-border-0 tw-bg-lime-soft tw-px-5 tw-py-4 tw-text-left"
            >
              <i className="pi pi-info-circle tw-text-ink" aria-hidden="true" />
              <span className="tw-text-sm tw-text-ink">
                <strong>Finish your profile.</strong> Add your title and location so recruiters can find you.
              </span>
              <span className="tw-ml-auto tw-text-sm tw-font-semibold tw-text-ink">Add details →</span>
            </button>
          )}

          <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-5 tw-pb-7 tw-pt-3 sm:tw-px-8">
            <ProfileTabs tabs={tabs} active={activeTab} onChange={handleTabChange} />
            <div className="tw-pt-7">
              {activeTab === "profile" && <Posts activeTab={activeTab} />}
              {activeTab === "personal-information" && (
                <Personalinformation activeTab={activeTab} profileData={profileData} forChildComponents={forChildComponents} />
              )}
              {activeTab === "experience" && <Experience activeTab={activeTab} />}
              {activeTab === "saved-posts" && <SavedPosts activeTab={activeTab} />}
              {activeTab === "saved-jobs" && <SavedJobs activeTab={activeTab} />}
              {activeTab === "job-status" && <JobStatus activeTab={activeTab} />}
              {activeTab === "settings" && (
                <Settings activeTab={activeTab} profileData={profileData} forChildComponents={forChildComponents} />
              )}
            </div>
          </section>
        </div>
      </main>

      <Modal open={showContact} onClose={() => setShowContact(false)} title="Contact info" size="sm">
        <dl className="tw-m-0 tw-space-y-4">
          <div>
            <dt className="tw-text-xs tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Email</dt>
            <dd className="tw-m-0 tw-mt-1 tw-break-all"><a href={`mailto:${profileData.email}`}>{profileData.email}</a></dd>
          </div>
          {profileData.mobile && (
            <div>
              <dt className="tw-text-xs tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">Mobile</dt>
              <dd className="tw-m-0 tw-mt-1"><a href={`tel:${profileData.mobile}`}>{profileData.mobile}</a></dd>
            </div>
          )}
        </dl>
      </Modal>

      <Modal
        open={showEdit}
        onClose={() => setShowEdit(false)}
        title="Edit profile"
        footer={
          <div className="tw-flex tw-justify-end tw-gap-2">
            <button type="button" onClick={() => setShowEdit(false)} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>Cancel</button>
            <button type="button" onClick={editProfileHandler} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>Save changes</button>
          </div>
        }
      >
        <div className="tw-space-y-4">
          <PhotoField
            label="Photo"
            file={profileImg instanceof File ? profileImg : null}
            onChange={(f) => f && setProfileImg(f)}
            hint={profileImg instanceof File ? undefined : "Leave as is to keep your current photo."}
          />
          <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
            <TextField label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <TextField label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
          <TextField label="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <SelectField label="Country" options={countries} value={location} onChange={setLocation} placeholder="Search countries" />
        </div>
      </Modal>
    </>
  );
}

export default Profile;
