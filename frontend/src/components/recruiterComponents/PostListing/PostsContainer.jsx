import React, { useEffect, useState } from "react";

import {
  useRecruiterListPostsMutation,
  useRecruiterMyProfileMutation,
  useRecruiterLogoutMutation,
  useRecruiterCreatePostMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import { logout } from "../../../redux/recruiterSlices/recruiterAuthSlice.js";

import PostCard from "./PostCard";
import FeedLayout, { Composer, EmptyFeed } from "../../Feed/FeedLayout";
import { avatarOf } from "../../Feed/PostView";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Style.css";
import { useDispatch, useSelector } from "react-redux";
import { PROFILE_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Dialog } from "primereact/dialog";

import { MDBValidation, MDBBtn, MDBTextArea, MDBInput } from "mdb-react-ui-kit";
import EmojiPicker from "emoji-picker-react";
import { Tooltip } from "primereact/tooltip";
import Loader from "../../Loader.jsx";

function PostsContainer() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [profileData, setProfileData] = useState({});
  const [followers, setFollowers] = useState(0);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsloading] = useState(true);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [recruiterListPosts] = useRecruiterListPostsMutation();
  const [recruiterCreatePost] = useRecruiterCreatePostMutation();
  const [recruiterMyProfile] = useRecruiterMyProfileMutation();
  const [recruiterLogout] = useRecruiterLogoutMutation();

  const [visible, setVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [mediaItems, setMediaItems] = useState([]);
  const [isEmojiPickerOpen, setEmojiPickerOpen] = useState(false);

  const handleEmojiPickerToggle = () => {
    setEmojiPickerOpen((prev) => !prev);
  };

  const handleEmojiSelected = (emoji) => {
    setDescription((prev) => prev + emoji.emoji);
    setEmojiPickerOpen(false);
  };

  const handleFileChange = (e) => {
    const files = e.target.files;
    const imagesArray = Array.from(files);
    setMediaItems(imagesArray);
  };

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      const responseData = await recruiterMyProfile({
        recruiterId: recruiterData._id,
      }).unwrap();
      setProfileData(responseData.data);
      responseData.followers[0]?.followersList.length
        ? setFollowers(responseData.followers[0].followersList.length)
        : setFollowers(0);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await recruiterListPosts().unwrap();
      setPosts(response);
      setIsloading(false);
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const submitForm = async () => {
    try {
      const formData = new FormData();
      formData.append("recruiterId", profileData._id);
      formData.append("description", description);
      mediaItems.forEach((image, index) => {
        formData.append(`mediaItems`, image);
      });

      const response = await recruiterCreatePost(formData);
      if (response.data.success) {
        setIsloading(false);
        setVisible(false);
        setDescription("");
        setMediaItems([]);
        fetchPosts();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  function redirectToEmail() {
    var email = "muhammedbilal6211@gmail.com";

    var mailtoLink = "mailto:" + email;

    window.location.href = mailtoLink;
  }

  const logoutUser = async () => {
    try {
      await recruiterLogout().unwrap();
      dispatch(logout());
      navigate("/login");
    } catch (error) {
      toast.error(error?.data?.message || error?.message);
    }
  };

  const loadPosts = () => {
    fetchPosts();
    fetchProfileData();
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

  const fullName = [profileData.firstName, profileData.lastName].filter(Boolean).join(" ");
  const avatar = avatarOf(profileData.profileImg || recruiterData?.image);

  return (
    <>
      <FeedLayout
        profile={{ name: fullName, title: profileData.title, avatar, connections: followers }}
        onEditProfile={() => navigate("/Recruiter-Profile")}
        onLogout={logoutUser}
        onStartPost={() => setVisible(true)}
        extraRail={
          <div className="tw-overflow-hidden tw-rounded-2xl tw-bg-forest tw-p-5 tw-text-white">
            <p className="tw-m-0 tw-text-[0.7rem] tw-font-semibold tw-uppercase tw-tracking-label tw-text-lime">Hiring</p>
            <p className="tw-m-0 tw-mt-2 tw-font-serif tw-text-xl tw-font-medium tw-leading-snug tw-text-white">Have a role to fill?</p>
            <p className="tw-m-0 tw-mt-1 tw-text-sm tw-text-white/75">Publish it in a few minutes.</p>
            <button
              type="button"
              onClick={() => navigate("/createJob")}
              className="tw-mt-4 tw-w-full tw-cursor-pointer tw-rounded-lg tw-border-0 tw-bg-lime tw-py-2.5 tw-text-sm tw-font-semibold tw-text-ink"
            >
              Post a job
            </button>
          </div>
        }
        posts={
          posts.length > 0 ? (
            [...posts].reverse().map((post) => <PostCard post={post} key={post._id} loadPosts={loadPosts} />)
          ) : (
            <EmptyFeed onStartPost={() => setVisible(true)} />
          )
        }
      />
      <Composer
        open={visible}
        onClose={() => setVisible(false)}
        author={fullName}
        avatar={avatar}
        description={description}
        setDescription={setDescription}
        mediaItems={mediaItems}
        setMediaItems={setMediaItems}
        onSubmit={submitForm}
      />
    </>
  );
}

export default PostsContainer;
