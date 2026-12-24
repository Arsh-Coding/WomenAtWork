import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserProfile } from "../../services/slices/profileSlice";
import UserCard from "./Dashboard/UserCard";
import ProfileSidebar from "./ProfileSidebar";
import JobAppliedChart from "./Dashboard/JobAppliedChart";
import NotificationsPanel from "./Dashboard/NotificationsPanel";
import JobStats from "./Dashboard/JobStats";
import MembershipCard from "./Dashboard/MembershipCard";
import Breadcrumbs from "../BreadCrumbs/Breadcrumbs";
import "./dashboard.css";

const Dashboard = () => {
  const dispatch = useDispatch();
  const isEmployer = useSelector(
    (state) => state.profile.user?.role === "employer"
  );

  useEffect(() => {
    dispatch(fetchUserProfile());
  }, [dispatch]);

  return (
    <>
      <div className="profile-header">
        <h2>Dashboard</h2>
        <div>
          <Breadcrumbs />
        </div>
      </div>
      <div className="main-dashboard">
        <div className="main-dashboard-sidebar">
          <ProfileSidebar />
        </div>
        <div className="main-dashboard-contentMain">
          <UserCard />
          {isEmployer && <MembershipCard />}
          <JobStats />
          <div className="dash-grid">
            <JobAppliedChart />
            <NotificationsPanel />
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
