import React, { useState } from "react";
import countrydata from "../../../Utils/Countries.js";
import "primeicons/primeicons.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "./JobListing.css";
import { useSelector } from "react-redux";

function SearchBar({ jobs, onSearch }) {
  const { userData } = useSelector((state) => state.auth);

  const [countries, setCountries] = useState(countrydata);

  const [locationQuery, setLocalionQuery] = useState("");
  const [locationSuggestion, setLocationSuggestion] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const showLocationSuggestions = (query) => {
    setLocalionQuery(query);

    const filteredCountries = countries.filter((country) =>
      country.name.toLowerCase().includes(query.toLowerCase())
    );

    if (query.length > 0) {
      setLocationSuggestion(filteredCountries);
    } else {
      setLocationSuggestion([]);
    }
  };

  const handleSuggestionClick = (countryName) => {
    setLocalionQuery(countryName);
    setLocationSuggestion([]);
  };

  const showSuggestions = (query) => {
    setSearchQuery(query);

    // Assuming `jobs` is an array of job objects
    const filteredJobs = jobs.filter((job) =>
      job.jobRole.toLowerCase().includes(query.toLowerCase())
    );

    if (query.length > 0) {
      setSuggestions(filteredJobs);
    } else {
      setSuggestions([]);
    }
  };

  const handleSearchClick = (jobRole) => {
    setSearchQuery(jobRole);
    setSuggestions([]);
  };

  // const searchControll = async()=>{
  //   try {
  //     const response = await userSearchJob({userId : userData._id,searchQuery,locationQuery}).unwrap()
  //     console.log(response)
  //   } catch (error) {

  //   }
  // }

  const searchControll = async () => {
    try {
      // Call the onSearch prop with searchQuery and locationQuery
      await onSearch(searchQuery, locationQuery);

      // Clear the search input fields
      setSearchQuery("");
      setLocalionQuery("");
    } catch (error) {
      console.error("Error performing search:", error);
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        searchControll();
      }}
      className="tw-relative tw-flex tw-flex-col tw-gap-2 tw-rounded-xl tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-2 sm:tw-flex-row sm:tw-items-center"
    >
      <label className="tw-flex tw-flex-1 tw-items-center tw-gap-3 tw-px-3">
        <i className="pi pi-search tw-text-ink-faint" aria-hidden="true" />
        <span className="tw-sr-only">Job title, keyword or company</span>
        <input
          type="text"
          placeholder="Job title, keyword or company"
          value={searchQuery}
          onChange={(e) => showSuggestions(e.target.value)}
          className="tw-w-full tw-border-0 tw-bg-transparent tw-py-3 tw-text-base tw-text-ink tw-outline-none placeholder:tw-text-ink-faint"
        />
      </label>
      <span className="tw-hidden tw-h-8 tw-w-px tw-bg-rule sm:tw-block" />
      <div className="tw-relative tw-flex-1">
        <label className="tw-flex tw-items-center tw-gap-3 tw-px-3">
          <i className="pi pi-map-marker tw-text-ink-faint" aria-hidden="true" />
          <span className="tw-sr-only">Location</span>
          <input
            type="text"
            placeholder="Country"
            autoComplete="off"
            value={locationQuery}
            onChange={(e) => showLocationSuggestions(e.target.value)}
            className="tw-w-full tw-border-0 tw-bg-transparent tw-py-3 tw-text-base tw-text-ink tw-outline-none placeholder:tw-text-ink-faint"
          />
        </label>
        {locationSuggestion.length > 0 && (
          <ul className="tw-absolute tw-left-0 tw-top-full tw-z-30 tw-mt-2 tw-max-h-60 tw-w-full tw-list-none tw-overflow-auto tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-bg-white tw-p-1.5 tw-shadow-[0_18px_40px_-16px_rgba(14,15,12,.3)]">
            {locationSuggestion.map((country) => (
              <li key={country.code}>
                <button
                  type="button"
                  onClick={() => handleSuggestionClick(country.name)}
                  className="tw-w-full tw-cursor-pointer tw-rounded-md tw-border-0 tw-bg-transparent tw-px-3 tw-py-2 tw-text-left tw-text-sm tw-text-ink-soft hover:tw-bg-paper-deep hover:tw-text-ink"
                >
                  {country.name}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button
        type="submit"
        className="tw-cursor-pointer tw-rounded-lg tw-border-0 tw-bg-forest tw-px-6 tw-py-3.5 tw-text-[0.95rem] tw-font-semibold tw-text-white tw-transition-colors hover:tw-bg-forest-dark"
      >
        Search
      </button>
    </form>
  );
}

export default SearchBar;
