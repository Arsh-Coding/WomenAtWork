import React, { useEffect, useState } from "react";
import axios from "axios";
import { apiEndpoint } from "../../../services/urls";

import NotificationsNoneIcon from "@mui/icons-material/NotificationsNone";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";

const NotificationsPanel = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${apiEndpoint}notifications`);
      // console.log("response notification: ", res);
      setNotifications(res.data);
    } catch (error) {
      console.error("Error fetching notifications", error);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "success":
        return <CheckCircleIcon style={{ color: "#22c55e" }} />; // green
      case "error":
        return <ErrorOutlineIcon style={{ color: "#ef4444" }} />; // red
      case "warning":
        return <WarningAmberIcon style={{ color: "#eab308" }} />; // yellow
      default:
        return <InfoIcon style={{ color: "#3b82f6" }} />; // blue
    }
  };

  const formatDate = (iso) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <section className="dash-card notifications">
      <div className="dash-card-head">
        <h3>
          <NotificationsNoneIcon style={{ fontSize: 20 }} />
          Notifications
        </h3>
        {notifications.length > 0 && (
          <span className="dash-count">{notifications.length}</span>
        )}
      </div>
      {notifications.length === 0 ? (
        <div className="dash-empty">You're all caught up.</div>
      ) : (
        <ul className="notification-list">
          {notifications.map((note) => (
            <li key={note._id} className={`notification-item is-${note.type || "info"}`}>
              <span className="notification-icon">{getIcon(note.type)}</span>
              <div className="notification-body">
                <div className="notification-top">
                  <p className="notification-title">{note.title}</p>
                  <time dateTime={note.createdAt}>{formatDate(note.createdAt)}</time>
                </div>
                <p className="notification-message">{note.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default NotificationsPanel;
