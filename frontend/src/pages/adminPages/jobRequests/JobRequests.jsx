import React, { useState, useEffect } from 'react'
import { Card } from 'primereact/card'
import { Button } from 'primereact/button'
import { Dialog } from 'primereact/dialog'
import AdminNavbar from '../../../components/adminComponents/Navbar/adminNavbar'
import { toast } from 'react-toastify'
import { useAdminAcceptJobMutation, useAdminGetJobRequestsMutation } from '../../../redux/adminSlices/adminApiSlice'

import { AdminPage } from "../../../components/adminComponents/Navbar/adminNavbar";
import Modal from "../../../components/UI/Modal";
import { primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import { EmptyState } from "../../../components/Profile/SectionTitle";
import TimeAgo from "../../../Utils/TimeAgo";
import { inr } from "../../userPages/Jobs/JobDetail";

function JobRequests() {
    const [visible, setVisible] = useState(false);
    const [jobs, setJobs] = useState([]);
    const [selectedJob, setSelectedJob] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const [adminJobRequests] = useAdminGetJobRequestsMutation();
    const [adminAcceptJob] = useAdminAcceptJobMutation()

    const fetchData = async () => {
        try {
            const responseFromApiCall = await adminJobRequests();

            const jobsArray = responseFromApiCall.data.data;
            setJobs(jobsArray);
        } catch (error) {
            console.error("Error fetching job requests:", error);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleAgree = async () => {
        try {
            const response = await adminAcceptJob({ id: selectedJob._id }).unwrap()
            if (response.message) {
                toast.success(response.message)
                setShowModal(false)
            }
            fetchData()
        } catch (error) {
            toast.error(error?.data?.message || error?.data)
        }
    };

    const calculateTimePassed = (createdAt) => {
        const currentDate = new Date();
        const createdDate = new Date(createdAt);
        const timeDifference = currentDate - createdDate;

        const days = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));

        if (days === 0) {
            return { hours, minutes };
        }
        else {
            return { days, hours, minutes };
        }
    };


  const types = (j) => (Array.isArray(j.jobType) ? j.jobType.join(", ") : j.jobType);

  return (
    <>
      <AdminNavbar />
      <AdminPage title="Job requests" subtitle="New job posts waiting for approval before they go live.">
        {jobs.length > 0 ? (
          <ul className="tw-m-0 tw-list-none tw-divide-y tw-divide-solid tw-divide-rule tw-overflow-hidden tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-0">
            {jobs.map((job) => (
              <li key={job._id} className="tw-flex tw-flex-col tw-gap-4 tw-px-5 tw-py-4 sm:tw-flex-row sm:tw-items-center">
                <span className="tw-flex tw-h-11 tw-w-11 tw-shrink-0 tw-items-center tw-justify-center tw-rounded-lg tw-bg-lime tw-font-serif tw-text-lg tw-font-semibold">
                  {job.company?.[0]?.toUpperCase()}
                </span>
                <div className="tw-min-w-0 tw-flex-1">
                  <p className="tw-m-0 tw-truncate tw-font-semibold tw-text-ink">{job.jobRole}</p>
                  <p className="tw-m-0 tw-truncate tw-text-sm tw-text-ink-faint">
                    {job.company} · {job.industryType?.[0]} · submitted <TimeAgo createdAt={job.createdAt} />
                  </p>
                </div>
                <div className="tw-flex tw-gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJob(job);
                      setVisible(true);
                    }}
                    className={`${secondaryBtn} !tw-w-auto !tw-px-4 !tw-py-2 !tw-text-sm`}
                  >
                    Review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJob(job);
                      setShowModal(true);
                    }}
                    className={`${primaryBtn} !tw-w-auto !tw-px-4 !tw-py-2 !tw-text-sm`}
                  >
                    Approve
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="pi-check-circle" title="All caught up" body="There are no job posts waiting for approval." />
        )}
      </AdminPage>

      <Modal open={visible} onClose={() => setVisible(false)} title={selectedJob?.jobRole || "Job"} size="lg">
        {selectedJob && (
          <div className="tw-space-y-5">
            <dl className="tw-m-0 tw-grid tw-gap-3 sm:tw-grid-cols-2">
              {[
                ["Company", selectedJob.company],
                ["Location", selectedJob.location],
                ["Industry", selectedJob.industryType?.[0]],
                ["Job type", types(selectedJob)],
                ["Experience", selectedJob.experience && `${selectedJob.experience.minimum}–${selectedJob.experience.maximum} years`],
                ["Pay", selectedJob.salaryRange && `${inr(selectedJob.salaryRange.minimum)} – ${inr(selectedJob.salaryRange.maximum)} ${selectedJob.rate || ""}`],
                ["Openings", selectedJob.openings],
                ["Contact", [selectedJob.email, selectedJob.mobile].filter(Boolean).join(" · ")],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <div key={k} className="tw-rounded-lg tw-bg-paper-deep tw-px-4 tw-py-3">
                    <dt className="tw-text-xs tw-text-ink-faint">{k}</dt>
                    <dd className="tw-m-0 tw-mt-0.5 tw-break-words tw-text-sm tw-font-semibold tw-text-ink">{v}</dd>
                  </div>
                ))}
            </dl>
            {selectedJob.description && (
              <div>
                <p className="tw-m-0 tw-text-sm tw-font-semibold tw-text-ink">Description</p>
                <p className="tw-m-0 tw-mt-2 tw-whitespace-pre-line tw-break-words tw-text-sm tw-leading-relaxed tw-text-ink-soft">{selectedJob.description}</p>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Approve this job?"
        size="sm"
        footer={
          <div className="tw-flex tw-justify-end tw-gap-2">
            <button type="button" onClick={() => setShowModal(false)} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              Cancel
            </button>
            <button type="button" onClick={handleAgree} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
              Approve
            </button>
          </div>
        }
      >
        <p className="tw-m-0 tw-text-ink-soft">
          <strong className="tw-text-ink">{selectedJob?.jobRole}</strong> at {selectedJob?.company} will be visible to job seekers immediately.
        </p>
      </Modal>
    </>
  );
}

export default JobRequests;
