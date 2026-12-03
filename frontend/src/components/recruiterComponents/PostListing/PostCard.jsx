import React, { useState, useEffect } from "react";
import { POST_IMAGES_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import TimeAgo from "../../../Utils/TimeAgo.jsx";
import "bootstrap/dist/css/bootstrap.min.css";
import { useSelector } from "react-redux";
import {
  useRecruiterLikePostMutation,
  useRecruiterAddCommentMutation,
  useRecruiterDeleteCommentMutation,
  useRecruitersavePostMutation,
  useRecruiterunSavePostMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices.js";
import PostView, { avatarOf } from "../../Feed/PostView";
import { PROFILE_PATH } from "../../../Utils/URL.js";
import { useNavigate } from "react-router-dom";

function PostCard({ post, loadPosts }) {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState("");
  const [displayedComments, setDisplayedComments] = useState(2);
  const [commentsExpanded, setCommentsExpanded] = useState(false);

  const [recruiterLikePost] = useRecruiterLikePostMutation();
  const [recruiterAddComment] = useRecruiterAddCommentMutation();
  const [recruiterDeleteComment] = useRecruiterDeleteCommentMutation();
  const [recruitersavePost] = useRecruitersavePostMutation();
  const [recruiterunSavePost] = useRecruiterunSavePostMutation();

  const navigate = useNavigate();

  useEffect(() => {
    if (post.likes.users.includes(recruiterData._id)) {
      setIsLiked(true);
    }
    setLikesCount(post.likes.count);
  }, [post]);

  const handleShowMore = () => {
    setDisplayedComments(post.comments.length);
    setCommentsExpanded(true);
  };

  const handleShowLess = () => {
    setDisplayedComments(2);
    setCommentsExpanded(false);
  };

  const handleLikeClick = async () => {
    try {
      // Make the API request to like/unlike the post
      const response = await recruiterLikePost({ postId: post._id });

      // Update the likes count based on the response
      setLikesCount(response.data.likes.count);

      // Toggle the isLiked state
      setIsLiked(!isLiked);
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const nextImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex < post.mediaItems.length - 1 ? prevIndex + 1 : 0
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex > 0 ? prevIndex - 1 : post.mediaItems.length - 1
    );
  };

  const isVideo =
    post.mediaItems.length > 0 &&
    post.mediaItems[currentImageIndex].endsWith(".mp4"); // Assuming videos end with '.mp4'

  const addComment = async () => {
    try {
      const responseData = await recruiterAddComment({
        postId: post._id,
        ownerId: recruiterData._id,
        content: comment,
      }).unwrap();
      setComment("");
      loadPosts();
    } catch (error) {}
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const deleted = await recruiterDeleteComment({ commentId: commentId });
      loadPosts();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const savepost = async () => {
    try {
      if (post.isSaved) {
        const response = await recruiterunSavePost({
          recruiterId: recruiterData._id,
          postId: post._id,
        }).unwrap();
        loadPosts();
      } else {
        const response = await recruitersavePost({
          recruiterId: recruiterData._id,
          postId: post._id,
        }).unwrap();
        loadPosts();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  return (
    <PostView
      post={post}
      meId={recruiterData._id}
      meAvatar={avatarOf(recruiterData.image)}
      isLiked={isLiked}
      likesCount={likesCount}
      onLike={handleLikeClick}
      onToggleSave={savepost}
      comment={comment}
      setComment={setComment}
      onAddComment={addComment}
      onDeleteComment={handleDeleteComment}
      onOpenOwner={() =>
        navigate(post.ownerDetails[0]._id === recruiterData._id ? "/Recruiter-Profile" : `/visitsprofile/${post.ownerDetails[0]._id}`)
      }
    />
  );
}

export default PostCard;
