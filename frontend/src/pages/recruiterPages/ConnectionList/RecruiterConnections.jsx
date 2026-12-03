import React, { useEffect, useState } from "react";
import RecruiterNavbar from "../../../components/recruiterComponents/Navbar/RecruiterNavbar";
import "bootstrap/dist/css/bootstrap.min.css";
import "./RecruiterConnections.css";
import { useRecruiterListConnectionsMutation } from "../../../redux/recruiterSlices/recruiterApiSlices";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";
import { PROFILE_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { InputText } from "primereact/inputtext";
import { Paginator } from "primereact/paginator";

import ConnectionsView from "../../../components/Network/ConnectionsView";

function RecruiterConnections() {
  const { recruiterData } = useSelector((state) => state.recruiterAuth);

  const [connections, setConnections] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(5); // Number of rows per page

  const [recruiterListConnections] = useRecruiterListConnectionsMutation();

  const navigate = useNavigate();

  const fetchConnections = async () => {
    try {
      const connectionsData = await recruiterListConnections({
        userId: recruiterData._id,
      }).unwrap();
      setConnections(connectionsData);
    } catch (error) {
      console.log(error?.data?.message || error?.message);
    }
  };

  const handleSearching = (e) => {
    setSearchText(e);
    setFirst(0); // Reset first to the first page when searching
  };

  const filteredConnections = connections.filter((connection) => {
    const fullName = `${connection.user[0].firstName} ${connection.user[0].lastName}`;
    return fullName.toLowerCase().includes(searchText.toLowerCase());
  });

  const onPageChange = (event) => {
    setFirst(event.first);
    setRows(event.rows);
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  return (
    <>
      <RecruiterNavbar />
      <ConnectionsView
        connections={filteredConnections}
        searchText={searchText}
        onSearch={handleSearching}
        first={first}
        rows={rows}
        onPageChange={onPageChange}
        backTo="/Recruiter-Profile"
        visitPath="/visitsprofile/"
        messagesPath="/Recruiter-Messages"
      />
    </>
  );
}

export default RecruiterConnections;
