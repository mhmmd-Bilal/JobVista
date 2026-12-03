import React from "react";
import NavbarUi from "../../../components/Navbars/Navbar";
import Banner from "../../../components/Banner/Banner";
import Footer from "../../../components/Footer/Footer";
import PostsContainer from "../../../components/PostListing/PostsContainer";
import { RoleTicker, WorkMosaic, FieldIndex, HowItWorks, EmployerBand } from "../../../components/Home/HomeSections";
import { useSelector } from "react-redux";
function userHome() {
  const { userData } = useSelector((state) => state.auth);

  return (
    <>
      <NavbarUi></NavbarUi>
      <Banner></Banner>
      {userData ? (
        <PostsContainer></PostsContainer>
      ) : (
        <>
          <RoleTicker />
          <WorkMosaic />
          <FieldIndex />
          <HowItWorks />
          <EmployerBand />
        </>
      )}
      <Footer></Footer>
    </>
  );
}

export default userHome;
