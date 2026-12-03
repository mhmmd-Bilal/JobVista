import React, { useEffect, useState } from "react";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";
import "./RecruiterProfileVisit.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { useParams, Link, useNavigate } from "react-router-dom";
import VisitProfileView from "../../../components/Profile/VisitProfileView";
import {
  useRecruiterVisitProfileMutation,
  useRecruiterConnectMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { PROFILE_PATH, POST_IMAGES_PATH } from "../../../Utils/URL";
import SkeletonUi from "../../../components/Skeleton";
import { Dialog } from "primereact/dialog";
import { MDBInput, MDBValidation } from "mdb-react-ui-kit";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import "primeicons/primeicons.css";
import RecruiterPostCard from "../../../components/recruiterComponents/PostCard/RecruiterPostCard";
import { Chip } from "primereact/chip";

function RecruiterProfileVisit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [profileData, setProfileData] = useState([]);
  const [posts, setPosts] = useState([]);
  const [followers, setFollowers] = useState(0);
  const [skills, setSkills] = useState(null);
  const [showContact, setShowContact] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, setIsPending] = useState(false);
  const [showAllPosts, setShowAllPosts] = useState(false);

  const [recruiterVisitProfile] = useRecruiterVisitProfileMutation();
  const [recruiterConnect] = useRecruiterConnectMutation();

  const fetchUserDetails = async () => {
    try {
      const response = await recruiterVisitProfile({
        userId: id,
        ogId: recruiterData._id,
      }).unwrap();
      console.log(response);
      setProfileData(response.user[0]);
      setFollowers(response.connections.length);
      setPosts(response.detailedPosts);
      setSkills(response.skills?.skills || null);
      setIsLoading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  const connectUser = async (connectId) => {
    try {
      const requested = await recruiterConnect({
        connectId: connectId,
        userId: recruiterData._id,
      });
      setIsPending(true);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, []);

  const userName = profileData.firstName + profileData.lastName;
  const isMobile = window.innerWidth <= 767;

  const loadPosts = () => {
    fetchUserDetails();
  };

  const handleShowMore = () => {
    setShowAllPosts(!showAllPosts);
  };

  const JoinedDate = new Date(profileData?.createdAt);
  const options = { year: "numeric", month: "long", day: "numeric" };
  const formattedDate = JoinedDate.toLocaleDateString(undefined, options);

  return (
    <>
      <RecruiterNavbar />
      <VisitProfileView
        isLoading={isLoading}
        profileData={profileData}
        followers={followers}
        posts={posts}
        skills={skills}
        joined={profileData.createdAt ? formattedDate : null}
        isPending={isPending}
        onConnect={connectUser}
        onMessage={() => navigate("/Recruiter-Messages")}
        PostCardComponent={RecruiterPostCard}
        loadPosts={loadPosts}
      />
    </>
  );
}

export default RecruiterProfileVisit;
