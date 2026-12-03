import React, { useEffect, useState } from "react";
import "./PostJob.css";
import "bootstrap/dist/css/bootstrap.min.css";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";

import {
  useRecruiterGetIndustryTypesMutation,
  useRecruiterPostJobMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import FormOne from "./FormOne";
import FormTwo from "./FormTwo";
import FormThree from "./FormThree";
import LastForm from "./LastForm";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {toast} from 'react-toastify'

const jobTypes = [
  { name: "Freelance" },
  { name: "Remote" },
  { name: "Full-Time" },
  { name: "Part-Time" },
  { name: "Temporary" },
  { name: "Internship" },
];

import { Steps } from "../../../components/Auth/Fields";
function PostJob() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [jobRole, setJobRole] = useState("");
  const [jobType, setJobType] = useState([]);
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState(null);
  const [openings, setOpenings] = useState(null);
  const [industryType, setIndustryType] = useState(null);
  const [deadline, setDeadline] = useState("");
  const [rate, setRate] = useState(null);
  const [salaryRange, setSalaryRange] = useState({ minimum: "", maximum: "" });
  const [experience, setExperience] = useState({ minimum: "", maximum: "" });
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [contactAllowed, setContactAllowed] = useState(false);
  const [qualification, setQualification] = useState(null);

  const [activeForm, setActiveForm] = useState("first");
  const [isDeadline, setIsDeadline] = useState(null);

  const [industries, setIndustries] = useState([]);

  const navigate = useNavigate()

  const [recruiterGetIndustryTypes] = useRecruiterGetIndustryTypesMutation();
  const [recruiterPostJob] = useRecruiterPostJobMutation();

  const fetchIndustries = async () => {
    try {
      const response = await recruiterGetIndustryTypes().unwrap();
      setIndustries(response.data || []);
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  useEffect(() => {
    fetchIndustries();
  }, []);

  const handleQualificationChange = (selectedOption) => {
    setQualification(selectedOption);
  };

  const handleCountryChange = (selectedOption) => {
    setLocation(selectedOption);
  };

  const handleIndustryChange = (selectedOption) => {
    setIndustryType(selectedOption);
  };

  const handleOpeningsChange = (selectedOption) => {
    setOpenings(selectedOption);
  };

  const handleRateChange = (selectedOption) => {
    setRate(selectedOption);
  };

  const createPost = async () => {
    try {
      const response = await recruiterPostJob({
        recruiterId: recruiterData._id,
        jobRole,
        company,
        industryType: industryType._id,
        qualification: qualification.value,
        rate: rate.value,
        openings: openings.value,
        location: location.value,
        skills,
        experience,
        salaryRange,
        jobType,
        deadline,
        description,
        contactAllowed,
        questions
      }).unwrap();
      if(response.success){
        toast.success("Job submitted. It goes live once an admin approves it.")
        navigate('/myJobs')
      }
    } catch (error) {
      toast.error(error?.data?.message || "Couldn't publish the job. Please try again.");
    }
  };

  const order = ["first", "second", "third", "last"];
  const step = order.indexOf(activeForm);
  const heads = [
    ["The basics", "Role, company and where the job is."],
    ["About the job", "Type of work, deadline and a description."],
    ["Pay and requirements", "Salary, experience, education and skills."],
    ["Final touches", "Optional screening questions, then publish."],
  ][step];

  return (
    <>
      <RecruiterNavbar />
      <main className="jv-page">
        <div className="tw-mx-auto tw-max-w-3xl tw-px-4 sm:tw-px-5">
          <div className="tw-flex tw-items-center tw-justify-between tw-gap-4">
            <p className="tw-m-0 tw-text-[0.72rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-brass">Post a job</p>
            <button
              type="button"
              onClick={() => navigate("/myJobs")}
              className="tw-cursor-pointer tw-border-0 tw-bg-transparent tw-p-0 tw-text-sm tw-font-semibold tw-text-ink-soft hover:tw-text-ink"
            >
              Cancel
            </button>
          </div>
          <div className="tw-mt-5">
            <Steps current={step} labels={["Basics", "Details", "Pay & skills", "Publish"]} />
          </div>

          <section className="tw-mt-6 tw-rounded-2xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-6 sm:tw-p-9">
            <h1 className="tw-m-0 tw-font-serif tw-text-3xl tw-font-medium">{heads[0]}</h1>
            <p className="tw-m-0 tw-mb-8 tw-mt-2 tw-text-ink-soft">{heads[1]}</p>

            {activeForm === "first" && (
              <FormOne
                jobRole={jobRole}
                company={company}
                openings={openings}
                industryType={industryType}
                location={location}
                setCompany={setCompany}
                setJobRole={setJobRole}
                handleOpeningsChange={handleOpeningsChange}
                handleCountryChange={handleCountryChange}
                handleIndustryChange={handleIndustryChange}
                industries={industries}
                setActiveForm={setActiveForm}
              />
            )}
            {activeForm === "second" && (
              <FormTwo
                setActiveForm={setActiveForm}
                setJobType={setJobType}
                jobType={jobType}
                deadline={deadline}
                setDeadline={setDeadline}
                isDeadline={isDeadline}
                setIsDeadline={setIsDeadline}
                description={description}
                setDescription={setDescription}
              />
            )}
            {activeForm === "third" && (
              <FormThree
                setActiveForm={setActiveForm}
                rate={rate}
                handleRateChange={handleRateChange}
                salaryRange={salaryRange}
                setSalaryRange={setSalaryRange}
                experience={experience}
                setExperience={setExperience}
                skills={skills}
                setSkills={setSkills}
                qualification={qualification}
                handleQualificationChange={handleQualificationChange}
              />
            )}
            {activeForm === "last" && (
              <LastForm
                setActiveForm={setActiveForm}
                activeForm={activeForm}
                questions={questions}
                setQuestions={setQuestions}
                contactAllowed={contactAllowed}
                setContactAllowed={setContactAllowed}
                createPost={createPost}
              />
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export default PostJob;
