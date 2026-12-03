import React, { useState } from "react";
import countrydata from "../../../Utils/Countries";
import { TextField, SelectField } from "../../../components/Auth/Fields";
import { ErrorBox, StepNav } from "./WizardBits";

// Option objects keep the { label, value, _id } shape PostJob sends to the server.
const countryOptions = countrydata.map((c) => ({ label: c.name, value: c.name }));
const openingsOptions = Array.from({ length: 10 }, (_, i) => ({ label: String(i + 1), value: i + 1 }));
const byLabel = (o) => o.label;

function FormOne({
  jobRole,
  industryType,
  company,
  openings,
  location,
  setCompany,
  industries,
  setJobRole,
  handleOpeningsChange,
  handleCountryChange,
  handleIndustryChange,
  setActiveForm,
}) {
  const [errors, setErrors] = useState([]);
  const industryOptions = (industries || []).map((i) => ({ label: i.industryName, value: i.industryName, _id: i._id }));

  const next = () => {
    const e = [];
    if (!jobRole?.trim()) e.push("Add the job role");
    if (!company?.trim()) e.push("Add the company name");
    if (openings === null) e.push("Choose how many openings");
    if (location === null) e.push("Choose a location");
    if (industryType === null) e.push("Choose an industry");
    setErrors(e);
    if (e.length === 0) setActiveForm("second");
  };

  return (
    <div className="tw-space-y-6">
      <div className="tw-grid tw-gap-4 sm:tw-grid-cols-2">
        <TextField label="Job role" placeholder="e.g. Junior frontend developer" value={jobRole} onChange={(e) => setJobRole(e.target.value)} />
        <TextField label="Company" autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} />
        <SelectField label="Openings" options={openingsOptions} getLabel={byLabel} value={openings} onChange={handleOpeningsChange} placeholder="How many?" />
        <SelectField label="Location" options={countryOptions} getLabel={byLabel} value={location} onChange={handleCountryChange} placeholder="Search countries" />
        <SelectField
          label="Industry"
          options={industryOptions}
          getLabel={byLabel}
          value={industryType}
          onChange={handleIndustryChange}
          placeholder="Search industries"
          className="sm:tw-col-span-2"
        />
      </div>
      <ErrorBox errors={errors} />
      <StepNav onNext={next} />
    </div>
  );
}

export default FormOne;
