import React, { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import NetworkView from "../Network/NetworkView";
import { useSelector } from "react-redux";
import { PROFILE_PATH } from "../../Utils/URL";
import defualtProfile from "../../assets/defualtProfile.jpg";
import { Button } from "primereact/button";
import {
  useUserConnectMutation,
  useUserAcceptRequestMutation,
} from "../../redux/userSlices/userApiSlice";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function NetworkCard({ users, requests, reFetchusers }) {
  const { userData } = useSelector((state) => state.auth);
  const [pendingUsers, setPendingUsers] = useState([]);

  const [userConnect] = useUserConnectMutation();
  const [userAcceptRequest] = useUserAcceptRequestMutation();

  const navigate = useNavigate();

  const ConnectUser = async (connectId, index) => {
    try {
      const responseData = await userConnect({
        connectId,
        userId: userData._id,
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
      const response = await userAcceptRequest({
        connectId,
        userId: userData._id,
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
      visitPath="/visitProfile/"
      connectionsPath="/connections"
    />
  );
}

export default NetworkCard;
