import React, { useState, useEffect } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import AdminNavbar from "../../../components/adminComponents/Navbar/adminNavbar";
import { toast } from "react-toastify";
import { PROFILE_PATH } from "../../../Utils/URL";

import {
  useAdminGetRecruiterRequestsMutation,
  useAdminAcceptRecruiterMutation,
} from "../../../redux/adminSlices/adminApiSlice";

import { AdminPage } from "../../../components/adminComponents/Navbar/adminNavbar";
import Modal from "../../../components/UI/Modal";
import { primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import { EmptyState } from "../../../components/Profile/SectionTitle";
import { avatarOf } from "../../../components/Feed/PostView";
const RecruiterRequests = () => {
  const [visible, setVisible] = useState(false);
  const [recruiters, setRecruiterData] = useState([]);
  const [selectedRecruiter, setSelectedRecruiter] = useState(null);
  const [recruiterId, setRecruiterId] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const [AdminGetRecruiterRequests] = useAdminGetRecruiterRequestsMutation();
  const [AdminAcceptRecruiter] = useAdminAcceptRecruiterMutation();

  const fetchData = async () => {
    try {
      const responseFromApiCall = await AdminGetRecruiterRequests();
      const recruitersArray = responseFromApiCall.data.data;
      setRecruiterData(recruitersArray);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAgree = async () => {
    try {
      const responseFromApiCall = await AdminAcceptRecruiter({
        recruiterId: recruiterId,
      });
      if (responseFromApiCall) {
        toast.success("Accepted Successfully.");
        fetchData();
        setSelectedRecruiter(null);
        setShowModal(false);
      }
    } catch (err) {
      toast.error(err?.data?.message || "Could not approve this recruiter.");
    }
  };

  const nameOf = (r) => r.recruiterName || [r.firstName, r.lastName].filter(Boolean).join(" ");
  const facts = (r) =>
    [
      ["Title", r.title],
      ["Company", r.companyName],
      ["Industry", r.industryType?.[0]],
      ["Email", r.email],
      ["Mobile", r.mobile],
      ["Gender", r.gender],
      ["Education", r.education],
    ].filter(([, v]) => v);

  return (
    <>
      <AdminNavbar />
      <AdminPage title="Recruiter requests" subtitle="New employer accounts waiting for approval.">
        {recruiters.length > 0 ? (
          <ul className="tw-m-0 tw-grid tw-list-none tw-gap-4 tw-p-0 md:tw-grid-cols-2 xl:tw-grid-cols-3">
            {recruiters.map((r) => (
              <li key={r._id} className="tw-flex tw-flex-col tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-5">
                <div className="tw-flex tw-items-center tw-gap-3">
                  <img src={avatarOf(r.profileImg)} alt="" className="tw-h-12 tw-w-12 tw-rounded-full tw-object-cover" />
                  <div className="tw-min-w-0">
                    <p className="tw-m-0 tw-truncate tw-font-semibold tw-text-ink">{nameOf(r)}</p>
                    <p className="tw-m-0 tw-truncate tw-text-sm tw-text-ink-faint">
                      {r.companyName}
                      {r.location ? ` · ${r.location}` : ""}
                    </p>
                  </div>
                </div>
                <dl className="tw-m-0 tw-mt-4 tw-grid tw-grid-cols-[auto_1fr] tw-gap-x-4 tw-gap-y-1.5 tw-text-sm">
                  {facts(r).slice(0, 4).map(([k, v]) => (
                    <React.Fragment key={k}>
                      <dt className="tw-text-ink-faint">{k}</dt>
                      <dd className="tw-m-0 tw-truncate tw-text-ink">{v}</dd>
                    </React.Fragment>
                  ))}
                </dl>
                <div className="tw-mt-5 tw-flex tw-gap-2 tw-pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRecruiter(r);
                      setVisible(true);
                    }}
                    className={`${secondaryBtn} !tw-py-2.5 !tw-text-sm`}
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRecruiterId(r._id);
                      setShowModal(true);
                    }}
                    className={`${primaryBtn} !tw-py-2.5 !tw-text-sm`}
                  >
                    Approve
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="pi-check-circle" title="All caught up" body="There are no recruiter accounts waiting for approval." />
        )}
      </AdminPage>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Approve this recruiter?"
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
        <p className="tw-m-0 tw-text-ink-soft">They'll be able to sign in and post jobs straight away.</p>
      </Modal>

      <Modal open={visible} onClose={() => setVisible(false)} title={selectedRecruiter ? nameOf(selectedRecruiter) : "Recruiter"}>
        {selectedRecruiter && (
          <div className="tw-flex tw-flex-col tw-gap-5 sm:tw-flex-row">
            <img src={avatarOf(selectedRecruiter.profileImg)} alt="" className="tw-h-32 tw-w-32 tw-shrink-0 tw-rounded-2xl tw-object-cover" />
            <dl className="tw-m-0 tw-grid tw-flex-1 tw-grid-cols-[auto_1fr] tw-gap-x-5 tw-gap-y-2 tw-text-sm">
              {facts(selectedRecruiter).map(([k, v]) => (
                <React.Fragment key={k}>
                  <dt className="tw-text-ink-faint">{k}</dt>
                  <dd className="tw-m-0 tw-break-words tw-text-ink">{v}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        )}
      </Modal>
    </>
  );
};

export default RecruiterRequests;
