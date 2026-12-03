import React, { useEffect, useState } from "react";
import "./Profile.css";
import "./Actions.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "primeicons/primeicons.css";
import { Button } from "primereact/button";

import SectionTitle, { EmptyState } from "../../../components/Profile/SectionTitle";
import Loader from "../../../components/Loader.jsx";
import { useRecruiterListSavedPostsMutation } from "../../../redux/recruiterSlices/recruiterApiSlices.js";
import SavedPostCard from "../../../components/recruiterComponents/RecruiterSavedPostCard/SavedPostCard.jsx";

function SavedPosts({ activeTab }) {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsloading] = useState(true);

  const [recruiterListSavedPosts] = useRecruiterListSavedPostsMutation();

  const fetchPosts = async () => {
    try {
      const response = await recruiterListSavedPosts().unwrap();
      setPosts(response);
      setIsloading(false);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const loadPosts = () => {
    setIsloading(true)
    fetchPosts();
  };

  return (
    <div>
      <SectionTitle title="Saved posts" hint="Posts you bookmarked from your feed." />
      {isLoading ? (
        <Loader></Loader>
      ) : posts.length > 0 ? (
        posts.map((postDetails, index) => <SavedPostCard postDetails={postDetails} key={postDetails._id || index} loadPosts={loadPosts} />)
      ) : (
        <EmptyState icon="pi-bookmark" title="No saved posts" body="Use the bookmark on any post to keep it here." />
      )}
    </div>
  );
}

export default SavedPosts;
