import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./MyJobs.css";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";

import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import "primeicons/primeicons.css";

import { useNavigate } from "react-router-dom";

import { useSelector } from "react-redux";
import {
  useRecruiterListJobsMutation,
  useRecruiterFilterLocationMutation,
  useRecruiterSearchJobMutation,
  useRecruitereditJobMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import Loader from "../../../components/Loader";
import countrydata from "../../../Utils/Countries";
import { Dialog } from "primereact/dialog";
import { InputNumber } from "primereact/inputnumber";
import { InputTextarea } from "primereact/inputtextarea";
import { Chip } from "primereact/chip";
import { toast } from "react-toastify";
import { RadioButton } from "primereact/radiobutton";

import Modal from "../../../components/UI/Modal";
import { TextField, SelectField, primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";
import { EmptyState } from "../../../components/Profile/SectionTitle";

function MyJobs() {
  const navigate = useNavigate();

  const [myJobs, setMyjobs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [countryData, setCountryData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [position, setPosition] = useState("top");

  const [selectedJob, setSelectedJob] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [openings, setOpenings] = useState();
  const [description, setDescription] = useState("");
  const [checked, setChecked] = useState("No");

  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [recruiterListJobs] = useRecruiterListJobsMutation();
  const [recruiterSearchJob] = useRecruiterSearchJobMutation();
  const [recruiterFilterLocation] = useRecruiterFilterLocationMutation();
  const [recruitereditJob] = useRecruitereditJobMutation();

  useEffect(() => {
    fetchJobs();
    setCountryData([{ name: "all" }, ...countrydata]);
  }, []);

  const [selectedCity, setSelectedCity] = useState(null);

  const fetchJobs = async () => {
    const response = await recruiterListJobs({
      recruiterId: recruiterData._id,
    });
    setMyjobs(response.data.data);
    setIsLoading(false);
  };

  const handleChange = async (e) => {
    setSearchTerm(e.target.value);

    try {
      const responseSearch = await recruiterSearchJob({
        searchTerm: e.target.value, // Use e.target.value here
      }).unwrap();
      setMyjobs(responseSearch);
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const filterLocation = async (e) => {
    setSelectedCity(e.target.value);
    try {
      if (!e.target.value || e.target.value.name === "all") {
        fetchJobs();
      } else {
        const locationResult = await recruiterFilterLocation({
          location: e.target.value.name,
        }).unwrap();
        if (locationResult) {
          setMyjobs(locationResult);
        }
      }
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const handleJobClick = (id) => {
    const findJob = myJobs.filter((job) => {
      return job._id === id;
    });
    setSelectedJob(findJob[0]._id);
    setJobRole(findJob[0].jobRole);
    setOpenings(findJob[0].openings);
    setDescription(findJob[0].description);
    setShowModal(true);
  };

  const editJob = async (id) => {
    try {
      const responseData = await recruitereditJob({
        id: id,
        jobRole: jobRole,
        openings: openings,
        description: description,
        checked : checked
      }).unwrap();
      console.log(responseData);
      if (responseData.status) {
        toast.success("Job updated");
        setShowModal(false);
        fetchJobs();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

  const statusOf = (job) =>
    job.recruited
      ? ["Closed", "tw-bg-paper-deep tw-text-ink-soft"]
      : new Date(job.deadline) <= new Date()
      ? ["Deadline passed", "tw-bg-brass-light tw-text-[#9a3a17]"]
      : ["Open", "tw-bg-forest-light tw-text-forest"];

  return (
    <>
      <RecruiterNavbar />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-5xl tw-px-4 sm:tw-px-5">
          <div className="tw-flex tw-flex-wrap tw-items-end tw-justify-between tw-gap-4">
            <div>
              <h1 className="tw-m-0 tw-font-serif tw-text-4xl tw-font-medium">My jobs</h1>
            </div>
            <button type="button" onClick={() => navigate("/createJob")} className={`${primaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              <i className="pi pi-plus tw-text-xs" aria-hidden="true" /> Post a job
            </button>
          </div>

          <div className="tw-mt-6 tw-grid tw-gap-3 sm:tw-grid-cols-[1fr_240px]">
            <label className="tw-flex tw-items-center tw-gap-2 tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-px-3">
              <i className="pi pi-search tw-text-sm tw-text-ink-faint" aria-hidden="true" />
              <span className="tw-sr-only">Search your jobs</span>
              <input value={searchTerm} onChange={handleChange} placeholder="Search by role" className="tw-w-full tw-border-0 tw-bg-transparent tw-py-3 tw-text-[0.95rem] tw-outline-none" />
            </label>
            <SelectField options={countryData} value={selectedCity} onChange={(o) => filterLocation({ target: { value: o } })} placeholder="All locations" />
          </div>

          <div className="tw-mt-6">
            {myJobs?.length > 0 ? (
              <ul className="tw-m-0 tw-list-none tw-space-y-3 tw-p-0">
                {myJobs.map((job) => {
                  const [label, tone] = statusOf(job);
                  return (
                    <li key={job._id} className="tw-flex tw-flex-col tw-gap-4 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-5 sm:tw-flex-row sm:tw-items-center">
                      <div className="tw-min-w-0 tw-flex-1">
                        <div className="tw-flex tw-flex-wrap tw-items-center tw-gap-2">
                          <h2 className="tw-m-0 tw-font-serif tw-text-xl tw-font-medium">{job.jobRole}</h2>
                          <span className={`tw-rounded-full tw-px-2.5 tw-py-0.5 tw-text-xs tw-font-semibold ${tone}`}>{label}</span>
                        </div>
                        <p className="tw-m-0 tw-mt-1.5 tw-text-sm tw-text-ink-faint">
                          {job.company} · {job.location} · posted {new Date(job.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="tw-flex tw-items-center tw-gap-5">
                        <div className="tw-text-right">
                          <p className="tw-m-0 tw-font-serif tw-text-2xl tw-font-medium tw-leading-none">{job.applicationCount ?? 0}</p>
                          <p className="tw-m-0 tw-mt-1 tw-text-xs tw-text-ink-faint">applicants</p>
                        </div>
                        <div className="tw-flex tw-gap-2">
                          {!job.recruited && (
                            <button type="button" onClick={() => handleJobClick(job._id)} className={`${secondaryBtn} !tw-w-auto !tw-px-4 !tw-py-2 !tw-text-sm`}>
                              Edit
                            </button>
                          )}
                          <button type="button" onClick={() => navigate(`/viewApplications/${job._id}`)} className={`${primaryBtn} !tw-w-auto !tw-px-4 !tw-py-2 !tw-text-sm`}>
                            Applicants
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyState
                icon="pi-briefcase"
                title={searchTerm ? "No jobs match your search" : "No jobs posted yet"}
                body={searchTerm ? undefined : "Post your first opening and applicants will appear here."}
                action={
                  !searchTerm && (
                    <button type="button" onClick={() => navigate("/createJob")} className={`${primaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
                      Post a job
                    </button>
                  )
                }
              />
            )}
          </div>
        </div>
      </main>

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Edit job"
        footer={
          <div className="tw-flex tw-justify-end tw-gap-2">
            <button type="button" onClick={() => setShowModal(false)} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              Cancel
            </button>
            <button type="button" onClick={() => editJob(selectedJob)} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
              Save changes
            </button>
          </div>
        }
      >
        <div className="tw-space-y-4">
          <div className="tw-grid tw-gap-4 sm:tw-grid-cols-[2fr_1fr]">
            <TextField label="Role" value={jobRole} onChange={(e) => setJobRole(e.target.value)} />
            <TextField
              label="Openings"
              type="number"
              min="1"
              value={openings ?? ""}
              onChange={(e) => setOpenings(e.target.value === "" ? undefined : Number(e.target.value))}
            />
          </div>
          <div>
            <label htmlFor="edit-desc" className="tw-mb-1.5 tw-block tw-text-[0.8rem] tw-font-semibold tw-text-ink">
              Description
            </label>
            <textarea
              id="edit-desc"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="tw-block tw-w-full tw-resize-y tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-p-3 tw-text-[0.95rem] tw-leading-relaxed tw-outline-none focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10"
            />
          </div>
          <fieldset className="tw-m-0 tw-border-0 tw-p-0">
            <legend className="tw-mb-2 tw-p-0 tw-text-[0.8rem] tw-font-semibold tw-text-ink">Stop accepting applications?</legend>
            <div className="tw-flex tw-flex-wrap tw-gap-2">
              {["No", "Yes"].map((v) => (
                <label
                  key={v}
                  className={`tw-cursor-pointer tw-rounded-lg tw-border tw-border-solid tw-px-4 tw-py-2 tw-text-sm tw-font-medium ${
                    checked === v ? "tw-border-forest tw-bg-forest-light tw-text-forest" : "tw-border-rule tw-text-ink-soft hover:tw-border-ink"
                  }`}
                >
                  <input type="radio" name="close-job" value={v} checked={checked === v} onChange={() => setChecked(v)} className="tw-sr-only" />
                  {v === "Yes" ? "Yes, close this job" : "No, keep it open"}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </Modal>
    </>
  );
}

export default MyJobs;
