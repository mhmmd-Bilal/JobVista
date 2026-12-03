import React, { useEffect, useState } from "react";
import NavbarUi from "../../../components/Navbars/Navbar";
import "bootstrap/dist/css/bootstrap.min.css";
import "./UserConnections.css";
import { useUserListConnectionsMutation } from "../../../redux/userSlices/userApiSlice";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import { useNavigate } from "react-router-dom";
import { PROFILE_PATH } from "../../../Utils/URL";
import defualtProfile from "../../../assets/defualtProfile.jpg";
import { InputText } from "primereact/inputtext";
import { Paginator } from "primereact/paginator";

import ConnectionsView from "../../../components/Network/ConnectionsView";

function UserConnections() {
  const { userData } = useSelector((state) => state.auth);

  const [connections, setConnections] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [first, setFirst] = useState(0);
  const [rows, setRows] = useState(5); // Number of rows per page

  const [userListConnections] = useUserListConnectionsMutation();

  const navigate = useNavigate();

  const fetchConnections = async () => {
    try {
      const connectionsData = await userListConnections({
        userId: userData._id,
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
      <NavbarUi />
      <ConnectionsView
        connections={filteredConnections}
        searchText={searchText}
        onSearch={handleSearching}
        first={first}
        rows={rows}
        onPageChange={onPageChange}
        backTo="/profile"
        visitPath="/visitProfile/"
        messagesPath="/messages"
      />
    </>
  );
}

export default UserConnections;
