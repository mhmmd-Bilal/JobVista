import React, { useEffect, useState } from "react";

import {
  useUserlistPostsMutation,
  useGetProfileMutation,
  useUserLogoutMutation,
  useCreatePostMutation,
} from "../../redux/userSlices/userApiSlice";
import { logout } from "../../redux/userSlices/userAuthSlice";

import PostCard from "./PostCard";
import FeedLayout, { Composer, EmptyFeed } from "../Feed/FeedLayout";
import { avatarOf } from "../Feed/PostView";
import "bootstrap/dist/css/bootstrap.min.css";
import "./Style.css";
import { useDispatch, useSelector } from "react-redux";
import { PROFILE_PATH } from "../../Utils/URL";
import defualtProfile from "../../assets/defualtProfile.jpg";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Dialog } from "primereact/dialog";

import { MDBValidation, MDBBtn, MDBTextArea, MDBInput } from "mdb-react-ui-kit";
import EmojiPicker from "emoji-picker-react";
import { Tooltip } from "primereact/tooltip";

import Loader from "../Loader";

function PostsContainer() {
  const { userData } = useSelector((state) => state.auth);

  const [profileData, setProfileData] = useState({});
  const [followers, setFollowers] = useState(0);
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsloading] = useState(true);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [userlistPosts] = useUserlistPostsMutation();
  const [createPost] = useCreatePostMutation();
  const [getProfile] = useGetProfileMutation();
  const [userLogout] = useUserLogoutMutation();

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
      const responseData = await getProfile({ userId: userData._id }).unwrap();
      console.log(responseData)
      setProfileData(responseData.data);
      setFollowers(responseData.followers[0].followersList.length);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await userlistPosts().unwrap();
      setPosts(response);
      setIsloading(false);
    } catch (error) {
      console.log(error?.message || error?.data?.message);
    }
  };

  const submitForm = async () => {
    try {
      const formData = new FormData();
      formData.append("userId", profileData._id);
      formData.append("description", description);
      mediaItems.forEach((image, index) => {
        formData.append(`mediaItems`, image);
      });

      const response = await createPost(formData);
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
      await userLogout().unwrap();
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
  const avatar = avatarOf(profileData.profileImg || userData?.image);

  return (
    <>
      <FeedLayout
        flush
        profile={{ name: fullName, title: profileData.title, avatar, connections: followers }}
        onEditProfile={() => navigate("/profile")}
        onLogout={logoutUser}
        onStartPost={() => setVisible(true)}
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
