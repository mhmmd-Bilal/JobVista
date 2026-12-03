import React, { useState, useEffect } from "react";
import "./Profile.css";
import "./Actions.css";
import { Button } from "primereact/button";
import "bootstrap/dist/css/bootstrap.min.css";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import "primeicons/primeicons.css";
import { Dialog } from "primereact/dialog";

import { MDBValidation, MDBBtn, MDBTextArea, MDBInput } from "mdb-react-ui-kit";
import EmojiPicker from "emoji-picker-react";
import { Tooltip } from "primereact/tooltip";

import {
  useRecruiterCreatePostMutation,
  useRecruiterGetPostsMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices.js";

import Loader from "../../../components/Loader.jsx";
import { useSelector } from "react-redux";
import { Composer } from "../../../components/Feed/FeedLayout";
import { avatarOf } from "../../../components/Feed/PostView";
import { primaryBtn } from "../../../components/Auth/Fields";
import SectionTitle, { EmptyState } from "../../../components/Profile/SectionTitle";
import PostCard from "./PostCard.jsx";
import { PROFILE_PATH } from "../../../Utils/URL.js";

function Posts({ activeTab }) {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [visible, setVisible] = useState(false);
  const [description, setDescription] = useState("");
  const [mediaItems, setMediaItems] = useState([]);
  const [isEmojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [isLoading, setIsloading] = useState(true);

  const [profileData, setProfileData] = useState([]);
  const [posts, setPosts] = useState([]);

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

  const [recruiterGetPosts] = useRecruiterGetPostsMutation();

  useEffect(() => {
    fetchPostData();
  }, []);

  const fetchPostData = async () => {
    try {
      const responseData = await recruiterGetPosts({
        recruiterId: recruiterData._id,
      });
      setProfileData(responseData.data.data[0]);
      setPosts(responseData.data.detailedPosts);
      setIsloading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const [recruiterCreatePost] = useRecruiterCreatePostMutation();

  const submitForm = async () => {
    try {
      const formData = new FormData();
      formData.append("recruiterId", profileData._id);
      formData.append("description", description);
      mediaItems.forEach((image, index) => {
        formData.append(`mediaItems`, image);
      });

      const response = await recruiterCreatePost(formData);
      console.log(response);

      if (response.data.success) {
        setIsloading(false);
        setVisible(false);
        setDescription("");
        setMediaItems([]);
        fetchPostData();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const header = () => {
    return (
      <div className="card">
        <div className="card-body">
          <div class="media d-flex">
            <img
              src={
                profileData.profileImg
                  ? PROFILE_PATH + profileData.profileImg
                  : defualtProfile
              }
              class="d-block ui-w-40 rounded-circle"
              alt=""
            />
            <div class="media-body ml-2">{profileData.userName}</div>
          </div>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return <Loader></Loader>;
  }

  const forPostCard = () => {
    fetchPostData();
  };

  const isMobile = window.innerWidth <= 767;

  const author = [recruiterData?.firstName, recruiterData?.lastName].filter(Boolean).join(" ");

  return (
    <div>
      <SectionTitle
        title="Posts"
        hint="What you've shared with your network."
        action={
          <button type="button" onClick={() => setVisible(true)} className={`${primaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5 !tw-text-sm`}>
            <i className="pi pi-plus tw-text-xs" aria-hidden="true" /> New post
          </button>
        }
      />
      {posts.length > 0 ? (
        posts
          .slice()
          .reverse()
          .map((post) => <PostCard key={post._id} post={post} forPostCard={forPostCard} />)
      ) : (
        <EmptyState icon="pi-pencil" title="You haven't posted yet" body="Share a win, a question or something you learned." />
      )}
      <Composer
        open={visible}
        onClose={() => setVisible(false)}
        author={author}
        avatar={avatarOf(recruiterData?.image)}
        description={description}
        setDescription={setDescription}
        mediaItems={mediaItems}
        setMediaItems={setMediaItems}
        onSubmit={submitForm}
      />
    </div>
  );
}

export default Posts;
