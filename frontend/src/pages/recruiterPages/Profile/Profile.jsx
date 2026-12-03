import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar.jsx";
import "./Profile.css";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import "primeicons/primeicons.css";
import { Dialog } from "primereact/dialog";
import { Dropdown } from "primereact/dropdown";

import {
  useRecruiterMyProfileMutation,
  useRecruitereditProfileMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices.js";
import Loader from "../../../components/Loader.jsx";
import { useSelector } from "react-redux";
import {
  MDBInput,
  MDBValidation,
  MDBCard,
  MDBCardBody,
  MDBBtn,
} from "mdb-react-ui-kit";
import {toast} from 'react-toastify'

import ProfileHeader, { ProfileTabs, headerBtn, headerBtnPrimary } from "../../../components/Profile/ProfileHeader";
import Modal from "../../../components/UI/Modal";
import { TextField, SelectField, PhotoField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import Posts from "./Posts.jsx";

import countrydata from "../../../Utils/Countries.js";

import { useDispatch } from "react-redux";
import { setCredentials } from "../../../redux/recruiterSlices/recruiterAuthSlice.js";
import { PROFILE_PATH } from "../../../Utils/URL.js";
import SavedPosts from "./SavedPosts.jsx";
import Settings from "./Settings.jsx";

function RecruiterProfile() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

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
  const [company, setCompany] = useState("");

  const [activeTab, setActiveTab] = useState("profile");
  const navigate = useNavigate();

  const [recruiterMyProfile] = useRecruiterMyProfileMutation();
  const [recruitereditProfile] = useRecruitereditProfileMutation();

  const dispatch = useDispatch();

  useEffect(() => {
    fetchProfileData();
    setCountries(countrydata);
  }, []);

  const fetchProfileData = async () => {
    try {
      const responseData = await recruiterMyProfile({
        recruiterId: recruiterData._id,
      }).unwrap();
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
      setCompany(responseData.data.companyName);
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
      } else if (company.trim().length === 0) {
        toast.error("add proper company Name");
      } else {
      const formData = new FormData();
      formData.append("recruiterId", profileData._id);
      formData.append("firstName", firstName);
      formData.append("lastName", lastName);
      formData.append("companyName", company);
      if (title) {
        formData.append("title", title);
      }

      if (location?.name !== undefined) {
        formData.append("location", location?.name);
      }
      formData.append("profileImg", profileImg);

      const response = await recruitereditProfile(formData).unwrap();
      if (response.status) {
        dispatch(setCredentials(response.data));
        setShowEdit(false);
        fetchProfileData();
      }
    }
    } catch (error) {
      console.error("Error editing profile:", error);
    }
  };


  const tabs = [
    { key: "profile", label: "Posts", icon: "pi-th-large" },
    { key: "saved-posts", label: "Saved posts", icon: "pi-bookmark" },
    { key: "settings", label: "Settings", icon: "pi-cog" },
  ];
  const fullName = [profileData.firstName, profileData.lastName].filter(Boolean).join(" ");
  const avatar = profileData.profileImg ? PROFILE_PATH + profileData.profileImg : defualtProfile;

  return (
    <>
      <RecruiterNavbar />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-5xl tw-space-y-5 tw-px-4 sm:tw-px-5">
          <ProfileHeader
            avatar={avatar}
            name={fullName}
            title={profileData.title}
            company={profileData.companyName}
            location={profileData.location}
            connections={followers}
            connectionsTo="/recruiter-connections"
            onContact={() => setShowContact(true)}
            badge={<span className="tw-rounded-full tw-bg-lime tw-px-2.5 tw-py-0.5 tw-text-xs tw-font-semibold tw-text-ink">Employer</span>}
            actions={
              <>
                <button type="button" onClick={() => navigate("/myJobs")} className={headerBtn}>
                  <i className="pi pi-briefcase tw-text-xs" aria-hidden="true" /> My jobs
                </button>
                <button type="button" onClick={() => setShowEdit(true)} className={headerBtnPrimary}>
                  <i className="pi pi-pencil tw-text-xs" aria-hidden="true" /> Edit profile
                </button>
              </>
            }
          />

          <section className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-5 tw-pb-7 tw-pt-3 sm:tw-px-8">
            <ProfileTabs tabs={tabs} active={activeTab} onChange={handleTabChange} />
            <div className="tw-pt-7">
              {activeTab === "profile" && <Posts activeTab={activeTab} />}
              {activeTab === "saved-posts" && <SavedPosts activeTab={activeTab} />}
              {activeTab === "settings" && <Settings activeTab={activeTab} />}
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
            <TextField label="Company" value={company} onChange={(e) => setCompany(e.target.value)} />
            <TextField label="Your title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <SelectField label="Country" options={countries} value={location} onChange={setLocation} placeholder="Search countries" />
        </div>
      </Modal>
    </>
  );
}

export default RecruiterProfile;
