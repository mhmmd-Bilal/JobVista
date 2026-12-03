import React, { useState, useEffect } from "react";
import { POST_IMAGES_PATH } from "../../Utils/URL";
import defualtProfile from "../../assets/defualtProfile.jpg";
import TimeAgo from "../../Utils/TimeAgo.jsx";
import "bootstrap/dist/css/bootstrap.min.css";
import { useSelector } from "react-redux";
import {
  useLikePostMutation,
  usePostCommentMutation,
  useDeleteCommentMutation,
  useUserSavePostMutation,
  useUserUnsavePostMutation,
} from "../../redux/userSlices/userApiSlice.js";
import PostView, { avatarOf } from "../Feed/PostView";
import { PROFILE_PATH } from "../../Utils/URL.js";
import { useNavigate } from "react-router-dom";

function PostCard({ post, loadPosts }) {
  const { userData } = useSelector((state) => state.auth);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState("");
  const [displayedComments, setDisplayedComments] = useState(2);
  const [commentsExpanded, setCommentsExpanded] = useState(false);

  const [likePost] = useLikePostMutation();
  const [postComment] = usePostCommentMutation();
  const [deleteComment] = useDeleteCommentMutation();
  const [userSavePost] = useUserSavePostMutation();
  const [userUnsavePost] = useUserUnsavePostMutation();

  const navigate = useNavigate();

  useEffect(() => {
    if (post.likes.users.includes(userData._id)) {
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
      const response = await likePost({ postId: post._id });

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
      const responseData = await postComment({
        postId: post._id,
        ownerId: userData._id,
        content: comment,
      }).unwrap();
      setComment("");
      loadPosts();
    } catch (error) {}
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const deleted = await deleteComment({ commentId: commentId });
      loadPosts();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const savepost = async () => {
    try {
      if (post.isSaved) {
        const response = await userUnsavePost({
          userId: userData._id,
          postId: post._id,
        }).unwrap();
        loadPosts();
      } else {
        const response = await userSavePost({
          userId: userData._id,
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
      meId={userData._id}
      meAvatar={avatarOf(userData.image)}
      isLiked={isLiked}
      likesCount={likesCount}
      onLike={handleLikeClick}
      onToggleSave={savepost}
      comment={comment}
      setComment={setComment}
      onAddComment={addComment}
      onDeleteComment={handleDeleteComment}
      onOpenOwner={() =>
        navigate(post.ownerDetails[0]._id === userData._id ? "/profile" : `/visitProfile/${post.ownerDetails[0]._id}`)
      }
    />
  );
}

export default PostCard;
