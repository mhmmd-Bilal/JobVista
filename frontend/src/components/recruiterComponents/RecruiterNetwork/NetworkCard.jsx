import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import NetworkView from "../../Network/NetworkView";
import { useSelector } from "react-redux";
import { PROFILE_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { Button } from "primereact/button";
import {
  useRecruiterConnectMutation,
  useRecruiterAcceptRequestMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";

import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function RecruiterNetworkCard({ users, requests, reFetchusers }) {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);
  const [pendingUsers, setPendingUsers] = useState([]);

  const [recruiterConnect] = useRecruiterConnectMutation();
  const [recruiterAcceptRequest] = useRecruiterAcceptRequestMutation();

  const navigate = useNavigate();

  const ConnectUser = async (connectId, index) => {
    try {
      const responseData = await recruiterConnect({
        connectId,
        userId: recruiterData._id,
      }).unwrap();
      if (responseData.success) {
        const updatedPendingUsers = [...pendingUsers, responseData.id];
        setPendingUsers(updatedPendingUsers);
      }
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  const acceptUser = async (connectId) => {
    try {
      const response = await recruiterAcceptRequest({
        connectId,
        userId: recruiterData._id,
      }).unwrap();
      if (response.success) {
        toast.success("connection request accepted");
        reFetchusers();
      }
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };


  return (
    <NetworkView
      requests={requests}
      users={users}
      pendingUsers={pendingUsers}
      onConnect={ConnectUser}
      onAccept={acceptUser}
      visitPath="/visitsprofile/"
      connectionsPath="/recruiter-connections"
    />
  );
}

export default RecruiterNetworkCard;
