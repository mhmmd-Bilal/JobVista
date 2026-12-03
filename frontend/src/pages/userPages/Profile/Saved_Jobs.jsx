import React, { useEffect, useState } from "react";
import "./Profile.css";
import "./Actions.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "primeicons/primeicons.css";
import { primaryBtn } from "../../../components/Auth/Fields";
import SectionTitle, { EmptyState } from "../../../components/Profile/SectionTitle";

import Loader from "../../../components/Loader.jsx";
import {
  useListSavedJobsMutation,
  useUnsaveJobsMutation,
} from "../../../redux/userSlices/userApiSlice";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

function SavedJobs({ activeTab }) {
  const { userData } = useSelector((state) => state.auth);

  const [savedItems, setSavedItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [listSavedJobs] = useListSavedJobsMutation();
  const [unsaveJobs] = useUnsaveJobsMutation();

  const navigate = useNavigate();

  const fetchSavedJobs = async () => {
    try {
      const response = await listSavedJobs().unwrap();
      setSavedItems(response);
      setIsLoading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const unsaveJob = async (jobId) => {
    try {
      const responseData = await unsaveJobs({
        userId: userData._id,
        jobId: jobId,
      }).unwrap();
      fetchSavedJobs();
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

  const reversedItems =
    savedItems && savedItems.length > 0 ? [...savedItems].reverse() : null;

  return (
    <div>
      <SectionTitle title="Saved jobs" hint="Roles you bookmarked to come back to." />
      {reversedItems && reversedItems.length > 0 ? (
        <ul className="tw-m-0 tw-grid tw-list-none tw-gap-3 tw-p-0 sm:tw-grid-cols-2">
          {reversedItems.map((item, index) => {
            const d = item.jobDetails?.[0] || {};
            return (
              <li key={d._id || index} className="tw-flex tw-flex-col tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-5">
                <div className="tw-flex tw-items-start tw-justify-between tw-gap-3">
                  <div className="tw-min-w-0">
                    <p className="tw-m-0 tw-truncate tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-ink-faint">{d.company}</p>
                    <p className="tw-m-0 tw-mt-1 tw-font-serif tw-text-lg tw-font-medium tw-leading-snug tw-text-ink">{d.jobRole}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => unsaveJob(d._id)}
                    aria-label="Remove from saved"
                    className="tw-flex tw-h-9 tw-w-9 tw-shrink-0 tw-cursor-pointer tw-items-center tw-justify-center tw-rounded-full tw-border-0 tw-bg-forest-light tw-text-forest hover:tw-bg-[#d3e8df]"
                  >
                    <i className="pi pi-bookmark-fill tw-text-sm" aria-hidden="true" />
                  </button>
                </div>
                <p className="tw-m-0 tw-mt-2 tw-text-sm tw-text-ink-soft">
                  {d.experience?.minimum}–{d.experience?.maximum} yrs · {d.applicationCount ?? 0} applicants
                </p>
                <div className="tw-mt-4 tw-pt-1">
                  {item.isApplied ? (
                    <span className="tw-inline-flex tw-items-center tw-gap-1.5 tw-text-sm tw-font-semibold tw-text-forest">
                      <i className="pi pi-check-circle" aria-hidden="true" /> Applied
                    </span>
                  ) : (
                    <button type="button" onClick={() => navigate(`/applyJob/${d._id}`)} className={`${primaryBtn} !tw-w-auto !tw-px-5 !tw-py-2 !tw-text-sm`}>
                      Apply
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="pi-bookmark" title="No saved jobs" body="Tap Save on any job to keep it here." action={
          <button type="button" onClick={() => navigate("/jobs")} className={`${primaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>Browse jobs</button>
        } />
      )}
    </div>
  );
}

export default SavedJobs;
