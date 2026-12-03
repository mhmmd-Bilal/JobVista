import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useSelector } from "react-redux";
import NavbarUi from "../../../components/Navbars/Navbar";
import {
  useUserGetChatsMutation,
  useUserListConnectionsMutation,
  useUserCreateChatMutation,
  useUsersendMessageMutation,
  useUserGetMessagesMutation,
} from "../../../redux/userSlices/userApiSlice";
import { useChat } from "../../../components/Chat/useChat";
import { ChatScreen } from "../../../components/Chat/ChatViews";

export default function UserChat() {
  const { userData } = useSelector((state) => state.auth);
  const [getChats] = useUserGetChatsMutation();
  const [listConnections] = useUserListConnectionsMutation();
  const [createChat] = useUserCreateChatMutation();
  const [sendMessage] = useUsersendMessageMutation();
  const [getMessages] = useUserGetMessagesMutation();
  const chat = useChat(userData, { getChats, listConnections, createChat, sendMessage, getMessages });

  return (
    <>
      <NavbarUi />
      <ChatScreen me={userData} chat={chat} />
    </>
  );
}
