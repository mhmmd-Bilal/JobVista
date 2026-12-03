import React from "react";
import { useSelector } from "react-redux";

import SiteNav from "./SiteNav";
import defualtProfile from "../../assets/defualtProfile.jpg";
import { PROFILE_PATH } from "../../Utils/URL";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/jobs", label: "Jobs" },
  { to: "/MyNetwork", label: "Network" },
  { to: "/messages", label: "Messages" },
];

function NavbarUi() {
  const { userData } = useSelector((state) => state.auth);

  return (
    <SiteNav
      homeTo="/"
      links={links}
      signedIn={!!userData}
      profileTo="/profile"
      avatar={userData?.image ? PROFILE_PATH + userData.image : defualtProfile}
    />
  );
}

export default NavbarUi;
