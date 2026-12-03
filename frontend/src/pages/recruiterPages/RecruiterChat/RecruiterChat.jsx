import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import { useSelector } from "react-redux";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";
import {
  useRecruiterGetChatsMutation,
  useRecruitersendMessageMutation,
  useRecruiterGetMessagesMutation,
  useRecruiterCreateChatMutation,
  useRecruiterListConnectionsMutation,
} from "../../../redux/recruiterSlices/recruiterApiSlices";
import { useChat } from "../../../components/Chat/useChat";
import { ChatScreen } from "../../../components/Chat/ChatViews";

export default function RecruiterChat() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);
  const [getChats] = useRecruiterGetChatsMutation();
  const [listConnections] = useRecruiterListConnectionsMutation();
  const [createChat] = useRecruiterCreateChatMutation();
  const [sendMessage] = useRecruitersendMessageMutation();
  const [getMessages] = useRecruiterGetMessagesMutation();
  const chat = useChat(recruiterData, { getChats, listConnections, createChat, sendMessage, getMessages });

  return (
    <>
      <RecruiterNavbar />
      <ChatScreen me={recruiterData} chat={chat} />
    </>
  );
}
