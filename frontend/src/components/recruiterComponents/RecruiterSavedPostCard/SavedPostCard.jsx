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
  useRecruiterunSavePostMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices.js";
import PostView, { avatarOf } from "../../Feed/PostView";
import { PROFILE_PATH } from "../../../Utils/URL.js";

function PostCard({ postDetails, loadPosts }) {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [post, setPosts] = useState();
  const [postOwner, setPostOwner] = useState();
  const [comments, setComments] = useState([]);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState("");
  const [displayedComments, setDisplayedComments] = useState(2);
  const [commentsExpanded, setCommentsExpanded] = useState(false);

  const [recruiterLikePost] = useRecruiterLikePostMutation();
  const [recruiterAddComment] = useRecruiterAddCommentMutation();
  const [recruiterDeleteComment] = useRecruiterDeleteCommentMutation();
  const [recruiterunSavePost] = useRecruiterunSavePostMutation();

  // Re-sync whenever the parent reloads, so new comments show up.
  useEffect(() => {
    setPosts(postDetails.post[0]);
    setPostOwner(postDetails.postOwner[0]);
    setComments(postDetails.comments);
  }, [postDetails]);

  useEffect(() => {
    if (post?.likes.users.includes(recruiterData._id)) {
      setIsLiked(true);
    }
    setLikesCount(post?.likes.count);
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
      prevIndex < post?.mediaItems.length - 1 ? prevIndex + 1 : 0
    );
  };

  const prevImage = () => {
    setCurrentImageIndex((prevIndex) =>
      prevIndex > 0 ? prevIndex - 1 : post?.mediaItems.length - 1
    );
  };

  const isVideo =
    post?.mediaItems.length > 0 &&
    post?.mediaItems[currentImageIndex].endsWith(".mp4"); // Assuming videos end with '.mp4'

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
      const response = await recruiterunSavePost({
        recruiterId: recruiterData._id,
        postId: post._id,
      }).unwrap();
      loadPosts();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  if (!post) return null;

  return (
    <PostView
      post={{ ...post, ownerDetails: [postOwner || {}], comments, isSaved: true }}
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
      onOpenOwner={() => {}}
    />
  );
}

export default PostCard;
