import React, { useEffect, useState } from "react";
import { useUserlistJobStatusMutation } from "../../../redux/userSlices/userApiSlice";
import Loader from "../../../components/Loader";
import TimeAgo from "../../../Utils/TimeAgo";
import StatusBadge from "../../../components/UI/StatusBadge";
import SectionTitle, { EmptyState } from "../../../components/Profile/SectionTitle";

import "primeicons/primeicons.css";

function JobStatus({ activeTab }) {
  const [jobs, setJobs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [userlistJobStatus] = useUserlistJobStatusMutation();

  const fetchJobStatus = async () => {
    try {
      const response = await userlistJobStatus().unwrap();
      setJobs(response);
      setTimeout(() => {
        setIsLoading(false);
      }, 2000);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    fetchJobStatus();
  }, []);

  if (isLoading) {
    return <Loader></Loader>;
  }


  return (
    <div>
      <SectionTitle title="Applications" hint="Every job you've applied to, newest first." />
      {jobs.length > 0 ? (
        <ul className="tw-m-0 tw-list-none tw-divide-y tw-divide-solid tw-divide-rule tw-overflow-hidden tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-p-0">
          {[...jobs].reverse().map((job, index) => {
            const d = job.jobDetails?.[0] || {};
            return (
              <li key={job._id || index} className="tw-flex tw-items-center tw-gap-4 tw-bg-white tw-px-5 tw-py-4">
                <span className="tw-flex tw-h-10 tw-w-10 tw-shrink-0 tw-items-center tw-justify-center tw-rounded-lg tw-bg-lime tw-font-serif tw-text-lg tw-font-semibold">
                  {d.company?.[0]?.toUpperCase()}
                </span>
                <div className="tw-min-w-0 tw-flex-1">
                  <p className="tw-m-0 tw-truncate tw-font-semibold tw-text-ink">{d.jobRole}</p>
                  <p className="tw-m-0 tw-truncate tw-text-sm tw-text-ink-faint">
                    {d.company} · {d.applicationCount ?? 0} applicants · updated <TimeAgo createdAt={job.updatedAt} />
                  </p>
                </div>
                <StatusBadge status={job.applicationStatus} />
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="pi-send" title="No applications yet" body="When you apply for a job, you can follow its progress here." />
      )}
    </div>
  );
}

export default JobStatus;
