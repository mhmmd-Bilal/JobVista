import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./JobListing.css";
import { useParams, useNavigate } from "react-router-dom";

import {
  useUserViewJobMutation,
  useSaveJobsMutation,
  useUnsaveJobsMutation,
} from "../../../redux/userSlices/userApiSlice";
import { useSelector, useDispatch } from "react-redux";
import NavbarUi from "../../../components/Navbars/Navbar";
import JobDetail from "./JobDetail.jsx";


import SkeletonUi from "../../../components/Skeleton";

import "primeicons/primeicons.css";
import handleBlockedUser from "../../../Utils/handleBlockedUsers.js";

function ViewJob() {
  const { userData } = useSelector((state) => state.auth);
  const [selectedJob, setSelectedJob] = useState({});
  const { jobId } = useParams();

  const [UserViewJob] = useUserViewJobMutation();
  const [saveJobs] = useSaveJobsMutation();
  const [unsaveJobs] = useUnsaveJobsMutation();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const fetchJob = async () => {
    try {
      const responseData = await UserViewJob({ userId: userData._id, jobId });
      setSelectedJob(responseData.data);
    } catch (error) {
      setError(error?.message || error?.data?.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJob = async () => {
    try {
      let responseData;

      if (!selectedJob.isSaved) {
        responseData = await saveJobs({
          userId: userData._id,
          jobId: selectedJob._id,
        }).unwrap();
      } else {
        responseData = await unsaveJobs({
          userId: userData._id,
          jobId: selectedJob._id,
        }).unwrap();
      }
      await handleBlockedUser(responseData, dispatch);

      // Refetch the job details after saving/unsaving
      fetchJob();
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  useEffect(() => {
    setLoading(true);
    setError(null);
    fetchJob();

    // Redirect to "/jobs" for larger devices
    const isMobileDevice = window.innerWidth <= 767;
    if (!isMobileDevice) {
      navigate("/jobs");
    }
  }, [jobId, userData._id]);

  if (loading) {
    return <SkeletonUi></SkeletonUi>;
  }

  return (
    <>
      <NavbarUi />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-3xl tw-px-4 sm:tw-px-5">
          <button
            type="button"
            onClick={() => navigate("/jobs")}
            className="tw-mb-4 tw-inline-flex tw-cursor-pointer tw-items-center tw-gap-2 tw-border-0 tw-bg-transparent tw-p-0 tw-text-sm tw-font-semibold tw-text-ink-soft hover:tw-text-ink"
          >
            <i className="pi pi-arrow-left tw-text-xs" aria-hidden="true" /> All jobs
          </button>
          <div className="tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6 sm:tw-p-8">
            {loading ? (
              <SkeletonUi />
            ) : error ? (
              <p className="tw-m-0 tw-text-ink-soft">{error}</p>
            ) : (
              <JobDetail job={selectedJob} onApply={() => navigate(`/applyJob/${selectedJob?._id}`)} onToggleSave={handleSaveJob} />
            )}
          </div>
        </div>
      </main>
    </>
  );
}

export default ViewJob;
