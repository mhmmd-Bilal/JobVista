import React, { useEffect, useState } from "react";
import "./ListApplicants.css";
import "bootstrap/dist/css/bootstrap.min.css";

import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";

import {
  useRecruiterViewJobDetailsMutation,
  useRecruiterChangeStatusMutation,
  useRecruitergetResumeMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import SkeletonUi from "../../../components/Skeleton";

import { useNavigate, useParams } from "react-router-dom";
import Sidebar from "../../../components/recruiterComponents/ListApplicants/Sidebar";
import ApplicantView from "../../../components/recruiterComponents/ListApplicants/ApplicantView";

function ListApplicants() {
  const { jobId } = useParams();

  const [jobDetails, setJobDetails] = useState({});
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [status, setStatus] = useState();
  const [searchText, setSearchText] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const isMobile = window.innerWidth <= 767;

  const [recruiterViewJobDetails] = useRecruiterViewJobDetailsMutation();
  const [recruiterChangeStatus] = useRecruiterChangeStatusMutation();
  const [recruitergetResume] = useRecruitergetResumeMutation();

  const navigate = useNavigate();

  const fetchDetails = async () => {
    try {
      const responseData = await recruiterViewJobDetails({ jobId }).unwrap();
      setJobDetails(responseData.jobDetails);
      setApplications(responseData.applications);
      setFilteredApplications(responseData.applications);
      setIsLoading(false);
      // A job with no applicants has nothing to open.
      if (responseData.applications?.length) await fetchResume(responseData.applications[0]);
      else setSelectedApplicant(null);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  const handleSearch = (e) => {
    setSearchText(e);
    if (e.length === 0) {
      fetchDetails();
    } else {
      const filteredApps = applications.filter((application) => {
        const fullName =
          `${application.ownerDetails.firstName} ${application.ownerDetails.lastName}`.toLowerCase();
        const email = String(application.ownerDetails.email ?? "").toLowerCase();
        const title = String(application.ownerDetails.title ?? "").toLowerCase();
        const createdDate = new Date(application.createdAt)
          .toLocaleDateString()
          .toLowerCase();

        const searchTextLower = e.toLowerCase();

        return (
          fullName.includes(searchTextLower) ||
          email.includes(searchTextLower) ||
          title.includes(searchTextLower) ||
          createdDate.includes(searchTextLower)
        );
      });

      setFilteredApplications(filteredApps);
    }
  };

  const filterByDate = async (e) => {
    if (e === "All") {
      fetchDetails();
    } else {
      const sortedApps = applications.filter((application) => {
        return application.applicationStatus.toLowerCase() == e.toLowerCase();
      });

      if (sortedApps.length === 0) {
        setSelectedApplicant(null);
      } else {
        setSelectedApplicant(sortedApps[0]);
      }
      setFilteredApplications(sortedApps);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, []);

  const applicationStatus = [
    { name: "All" },
    { name: "rejected" },
    { name: "Applied" },
    { name: "shortlisted" },
    { name: "Not shortlisted" },
    { name: "on interview process" },
    { name: "selected" },
  ];

  const changeStatus = [
    { name: "rejected" },
    { name: "shortlisted" },
    { name: "Not shortlisted" },
    { name: "on interview process" },
    { name: "selected" },
  ];

  const handleChange = async (e, applicationId) => {
    try {
      const response = await recruiterChangeStatus({
        status: e,
        applicationId,
      });
      // Refresh the list, then stay on the applicant whose status just changed.
      const responseData = await recruiterViewJobDetails({ jobId }).unwrap();
      setApplications(responseData.applications);
      setFilteredApplications(responseData.applications);
      await fetchResume({ _id: applicationId });
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  const fetchResume = async (application) => {
    try {
      const resumeData = await recruitergetResume({
        applicationId: application._id,
      }).unwrap();

      setSelectedApplicant(resumeData);
      setShowModal(true);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  return (
    <>
      <RecruiterNavbar />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-6xl tw-px-4 sm:tw-px-5">
          <button
            type="button"
            onClick={() => navigate("/myJobs")}
            className="tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-border-0 tw-bg-transparent tw-p-0 tw-text-sm tw-font-semibold tw-text-ink-soft hover:tw-text-ink"
          >
            <i className="pi pi-arrow-left tw-text-xs" aria-hidden="true" /> My jobs
          </button>
          <div className="tw-mt-4 tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
            <div className="tw-min-w-0">
              <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium">{jobDetails?.jobRole || "Applicants"}</h1>
              {jobDetails?.company && (
                <p className="tw-m-0 tw-mt-1 tw-text-ink-soft">
                  {jobDetails.company} · {jobDetails.location} · {applications.length} {applications.length === 1 ? "applicant" : "applicants"}
                </p>
              )}
            </div>
            <label className="tw-flex tw-w-full tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3 sm:tw-w-72">
              <i className="pi pi-search tw-text-sm tw-text-ink-faint" aria-hidden="true" />
              <span className="tw-sr-only">Search applicants</span>
              <input
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Name, email or title"
                className="tw-w-full tw-border-0 tw-bg-transparent tw-py-2.5 tw-text-sm tw-outline-none"
              />
            </label>
          </div>

          {isLoading ? (
            <div className="tw-mt-6">
              <SkeletonUi />
            </div>
          ) : (
            <div className="tw-mt-6 tw-grid tw-items-start tw-gap-5 md:tw-grid-cols-[320px_minmax(0,1fr)]">
              <Sidebar
                filteredApplications={filteredApplications}
                fetchResume={fetchResume}
                applicationStatus={applicationStatus}
                filterByDate={filterByDate}
                selectedApplicant={selectedApplicant}
              />
              <ApplicantView selectedApplicant={selectedApplicant} changeStatus={changeStatus} handleChange={handleChange} />
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default ListApplicants;
