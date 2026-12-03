import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import SiteNav from "../../Navbars/SiteNav";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { PROFILE_PATH } from "../../../Utils/URL";
import { useRecruiterRequestCountMutation } from "../../../redux/recruiterSlices/recruiterApiSlices";

function RecruiterNavbar() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);
  const [recruiterRequestCount] = useRecruiterRequestCountMutation();
  const [requests, setRequests] = useState(0);

  useEffect(() => {
    if (!recruiterData) return;
    recruiterRequestCount({ userId: recruiterData._id })
      .unwrap()
      .then((response) => setRequests(response.length))
      .catch((error) => console.log(error?.data?.message || error?.message));
  }, []);

  const links = [
    { to: "/recruiter", label: "Home", end: true },
    { to: "/myJobs", label: "My jobs" },
    { to: "/createJob", label: "Post a job" },
    { to: "/Recruiter-Network", label: "Network", badge: requests },
    { to: "/Recruiter-Messages", label: "Messages" },
  ];

  return (
    <SiteNav
      homeTo="/recruiter"
      links={links}
      signedIn={!!recruiterData}
      roleLabel="Employer"
      profileTo="/Recruiter-Profile"
      avatar={recruiterData?.image ? PROFILE_PATH + recruiterData.image : defualtProfile}
    />
  );
}

export default RecruiterNavbar;
