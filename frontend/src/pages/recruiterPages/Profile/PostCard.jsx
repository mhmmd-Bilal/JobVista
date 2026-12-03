import React, { useState, useEffect } from "react";
import "./Profile.css";
import "./Actions.css";
import { POST_IMAGES_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import TimeAgo from "../../../Utils/TimeAgo.jsx";
import "bootstrap/dist/css/bootstrap.min.css";
import { useSelector } from "react-redux";
import {
  useRecruiterLikePostMutation,
  useRecruiterAddCommentMutation,
  useRecruiterDeleteCommentMutation,
  useRecruiterDeletePostMutation,
  useRecruiterEditPostMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices.js";
import { PROFILE_PATH } from "../../../Utils/URL.js";
import { toast } from "react-toastify";
import PostView, { avatarOf } from "../../../components/Feed/PostView";
import OverflowMenu from "../../../components/UI/OverflowMenu";
import Modal from "../../../components/UI/Modal";
import { primaryBtn, secondaryBtn } from "../../../components/Auth/Fields";

function PostCard({ post, forPostCard }) {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comment, setComment] = useState("");
  const [displayedComments, setDisplayedComments] = useState(2);
  const [commentsExpanded, setCommentsExpanded] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [description, setDescription] = useState(post.description);

  const [isEmojiPickerOpen, setEmojiPicker] = useState(false);

  const handleEmojiPickerToggle = () => {
    setEmojiPicker((prev) => !prev);
  };

  const handleEmojiSelected = (emoji) => {
    setDescription((prev) => prev + emoji.emoji);
    setEmojiPicker(false);
  };

  const [recruiterLikePost] = useRecruiterLikePostMutation();
  const [recruiterAddComment] = useRecruiterAddCommentMutation();
  const [recruiterDeleteComment] = useRecruiterDeleteCommentMutation();
  const [recruiterDeletePost] = useRecruiterDeletePostMutation();
  const [recruiterEditPost] = useRecruiterEditPostMutation();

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
      forPostCard();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const deleted = await recruiterDeleteComment({ commentId: commentId });
      forPostCard();
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const handleDeletePost = async (postId) => {
    try {
      const response = await recruiterDeletePost({ postId: postId });
      if (response.data.success) {
        toast.success("post removed successfully");
        forPostCard();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const handleEditPost = async () => {
    try {
      const response = await recruiterEditPost({
        postId: post._id,
        description: description,
      });
      if (response.data.success) {
        setShowEdit(false);
        forPostCard();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.data);
    }
  };

  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <>
      <PostView
        post={{
          ...post,
          ownerDetails: post.ownerDetails?.length
            ? post.ownerDetails
            : [{ _id: recruiterData._id, firstName: recruiterData.firstName, lastName: recruiterData.lastName, profileImg: recruiterData.image }],
        }}
        meId={recruiterData._id}
        meAvatar={avatarOf(recruiterData.image)}
        isLiked={isLiked}
        likesCount={likesCount}
        onLike={handleLikeClick}
        comment={comment}
        setComment={setComment}
        onAddComment={addComment}
        onDeleteComment={handleDeleteComment}
        onOpenOwner={() => {}}
        menu={
          <OverflowMenu
            label="Post options"
            items={[
              {
                label: "Edit post",
                icon: "pi-pencil",
                onClick: () => {
                  setDescription(post.description);
                  setShowEdit(true);
                },
              },
              { label: "Delete post", icon: "pi-trash", danger: true, onClick: () => setConfirmDelete(true) },
            ]}
          />
        }
      />

      <Modal
        open={showEdit}
        onClose={() => setShowEdit(false)}
        title="Edit post"
        footer={
          <div className="tw-flex tw-justify-end tw-gap-2">
            <button type="button" onClick={() => setShowEdit(false)} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              Cancel
            </button>
            <button type="button" disabled={!description?.trim()} onClick={handleEditPost} className={`${primaryBtn} !tw-w-auto !tw-px-6 !tw-py-2.5`}>
              Save
            </button>
          </div>
        }
      >
        <textarea
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="tw-block tw-w-full tw-resize-none tw-rounded-lg tw-border tw-border-solid tw-border-rule tw-p-3 tw-text-base tw-leading-relaxed tw-text-ink tw-outline-none focus:tw-border-forest focus:tw-ring-4 focus:tw-ring-forest/10"
        />
      </Modal>

      <Modal
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        title="Delete this post?"
        size="sm"
        footer={
          <div className="tw-flex tw-justify-end tw-gap-2">
            <button type="button" onClick={() => setConfirmDelete(false)} className={`${secondaryBtn} !tw-w-auto !tw-px-5 !tw-py-2.5`}>
              Keep it
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmDelete(false);
                handleDeletePost(post._id);
              }}
              className="tw-cursor-pointer tw-rounded-lg tw-border-0 tw-bg-[#b42318] tw-px-6 tw-py-2.5 tw-text-[0.95rem] tw-font-semibold tw-text-white hover:tw-bg-[#912018]"
            >
              Delete
            </button>
          </div>
        }
      >
        <p className="tw-m-0 tw-text-ink-soft">This removes the post and its comments for everyone. It can't be undone.</p>
      </Modal>
    </>
  );
}

export default PostCard;
