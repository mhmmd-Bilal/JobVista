import React, { useEffect, useRef, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./JobListing.css";
import NavbarUi from "../../../components/Navbars/Navbar";
import { useSelector, useDispatch } from "react-redux";

import "primeicons/primeicons.css";
import {
  useListJobsMutation,
  useSaveJobsMutation,
  useUnsaveJobsMutation,
  useUserLogoutMutation,
  useUserSearchJobMutation,
} from "../../../redux/userSlices/userApiSlice";
import { Paginator } from "primereact/paginator";
import { useNavigate, useSearchParams } from "react-router-dom";

import SkeletonUi from "../../../components/Skeleton";
import handleBlockedUser from "../../../Utils/handleBlockedUsers.js";


import SearchBar from "./SearchBar.jsx";
import JobCard from "./JobCard.jsx";
import JobDetail from "./JobDetail.jsx";

function JobListing() {
  const { userData } = useSelector((state) => state.auth);

  const [jobs, setJobs] = useState([]);
  const [searchTags, setSearchTags] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [isSkeleton, setIsSkeleton] = useState(true);

  const dispatch = useDispatch();

  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(10);
  const [currentPage, setCurrentPage] = useState(0);

  const indexOfLastJob = (currentPage + 1) * rows;
  const indexOfFirstJob = currentPage * rows;
  const currentJobs = jobs.slice(indexOfFirstJob, indexOfLastJob);

  const [listJobs] = useListJobsMutation();
  const [saveJobs] = useSaveJobsMutation();
  const [unsaveJobs] = useUnsaveJobsMutation();

  const navigate = useNavigate();

  const fetchJobs = async () => {
    try {
      const response = await listJobs();
      await handleBlockedUser(response, dispatch);
      setJobs(response.data);
      setTimeout(() => {
        setIsSkeleton(false);
      }, 1000);
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const saveJob = async (jobId) => {
    try {
      const responseData = await saveJobs({
        userId: userData._id,
        jobId: jobId,
      }).unwrap();

      await handleBlockedUser(responseData, dispatch);

      // Update the jobs state while preserving the order
      setJobs((prevJobs) => {
        const updatedJobs = prevJobs.map((job) => {
          return job._id === jobId ? { ...job, isSaved: true } : job;
        });
        return updatedJobs;
      });

      // Update selectedJob if the saved job is the currently selected job
      if (selectedJob && selectedJob._id === jobId) {
        setSelectedJob((prevSelectedJob) => ({
          ...prevSelectedJob,
          isSaved: true,
        }));
      }
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const unsaveJob = async (jobId) => {
    try {
      const responseData = await unsaveJobs({
        userId: userData._id,
        jobId: jobId,
      }).unwrap();

      await handleBlockedUser(responseData, dispatch);

      // Update the jobs state while preserving the order
      setJobs((prevJobs) => {
        const updatedJobs = prevJobs.map((job) => {
          return job._id === jobId ? { ...job, isSaved: false } : job;
        });
        return updatedJobs;
      });

      // Update selectedJob if the unsaved job is the currently selected job
      if (selectedJob && selectedJob._id === jobId) {
        setSelectedJob((prevSelectedJob) => ({
          ...prevSelectedJob,
          isSaved: false,
        }));
      }
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const handleSearch = (searchQuery, locationQuery) => {
    try {
      const searchTextLower =
        searchQuery.length > 0 ? searchQuery.toLowerCase() : null;
      const searchTextTwoLower =
        locationQuery.length > 0 ? locationQuery.toLowerCase() : null;

      if (searchTextLower === null && searchTextTwoLower === null) {
        setSearchTags([]);
        return fetchJobs();
      }
      setSearchTags([searchQuery, locationQuery]);

      const filteredJobs = currentJobs.filter((job) => {
        const jobRole = job.jobRole.toLowerCase();
        const location = job.location.toLowerCase();
        const company = job.company.toLowerCase();
        const createdDate = new Date(job.createdAt)
          .toLocaleDateString()
          .toLowerCase();

        return (
          jobRole.includes(searchTextLower) ||
          location.includes(searchTextTwoLower) ||
          company.includes(searchTextLower) ||
          createdDate.includes(searchTextLower)
        );
      });

      setJobs(filteredJobs);
      setSelectedJob(filteredJobs[0]);
    } catch (error) {
      console.error("Error updating jobs:", error);
    }
  };

  const handleJobClick = (job) => {
    // Set the selected job to the state
    setSelectedJob(job);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Apply a search handed over from the home page (?q=&loc=) once, when jobs first load.
  const [params] = useSearchParams();
  const urlSearchApplied = useRef(false);
  useEffect(() => {
    if (urlSearchApplied.current || jobs.length === 0) return;
    urlSearchApplied.current = true;
    const q = params.get("q") || "";
    const loc = params.get("loc") || "";
    if (q || loc) handleSearch(q, loc);
  }, [jobs]);

  useEffect(() => {
    // Set selectedJob to jobs[0] only if it is not already set
    if (!selectedJob && jobs.length > 0) {
      setSelectedJob(jobs[0]);
    }
  }, [selectedJob, jobs]);

  const toggleSave = (job) => (job.isSaved ? unsaveJob(job._id) : saveJob(job._id));

  return (
    <>
      <NavbarUi />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-6xl tw-px-4 sm:tw-px-5">
          <div className="tw-mb-6">
            <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium tw-text-ink">Find your next role</h1>
          </div>
          <SearchBar jobs={jobs} onSearch={handleSearch} />

          {isSkeleton ? (
            <div className="tw-mt-6 tw-grid tw-gap-5 md:tw-grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <SkeletonUi />
              <div className="tw-hidden md:tw-block"><SkeletonUi /></div>
            </div>
          ) : jobs.length > 0 && selectedJob !== undefined ? (
            <div className="tw-mt-6 tw-grid tw-items-start tw-gap-5 md:tw-grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <section aria-label="Job results">
                <p className="tw-mb-3 tw-mt-0 tw-text-sm tw-text-ink-soft">
                  <span className="tw-font-semibold tw-text-ink">{jobs.length}</span>{" "}
                  {jobs.length === 1 ? "job" : "jobs"}{" "}
                  {searchTags.length > 0 ? `for ${searchTags.filter(Boolean).join(", ")}` : "matched to your profile"}
                </p>
                {currentJobs.map((job) => (
                  <JobCard
                    job={job}
                    active={selectedJob?._id === job._id}
                    handleJobClick={handleJobClick}
                    key={job._id}
                  />
                ))}
                {jobs.length > rows && (
                  <Paginator
                    first={first}
                    rows={rows}
                    totalRecords={jobs.length}
                    onPageChange={(e) => {
                      setFirst(e.first);
                      setCurrentPage(e.first / rows);
                    }}
                  />
                )}
              </section>

              <aside className="tw-sticky tw-top-[88px] tw-hidden tw-max-h-[calc(100vh-110px)] tw-overflow-y-auto tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-7 md:tw-block">
                <JobDetail
                  job={selectedJob}
                  onApply={() => navigate(`/applyJob/${selectedJob?._id}`)}
                  onToggleSave={() => toggleSave(selectedJob)}
                />
              </aside>
            </div>
          ) : (
            <div className="tw-mt-6 tw-rounded-2xl tw-border tw-border-dashed tw-border-rule tw-bg-white tw-px-6 tw-py-16 tw-text-center">
              <span className="tw-mx-auto tw-flex tw-h-12 tw-w-12 tw-items-center tw-justify-center tw-rounded-xl tw-bg-lime">
                <i className="pi pi-search tw-text-ink" aria-hidden="true" />
              </span>
              <h2 className="tw-mb-0 tw-mt-4 tw-font-serif tw-text-2xl tw-font-medium">No jobs found</h2>
              <p className="tw-mx-auto tw-mb-0 tw-mt-2 tw-max-w-sm tw-text-ink-soft">
                Try a different role or location, or clear your search to see everything.
              </p>
              <button
                type="button"
                onClick={() => { setSearchTags([]); fetchJobs(); }}
                className="tw-mt-6 tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-5 tw-py-2.5 tw-font-semibold tw-text-ink hover:tw-border-ink"
              >
                Show all jobs
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
export default JobListing;
