import { React, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Mail, Phone, Briefcase } from "lucide-react";
import { fetchJobs } from "../../../services/slices/jobSlice";
import "../dashboard.css";

const UserCard = () => {
  const { user, status } = useSelector((state) => state.profile);
  const dispatch = useDispatch();

  const { status: jobStatus } = useSelector((state) => state.jobs);
  useEffect(() => {
    if (jobStatus === "idle") {
      dispatch(fetchJobs());
    }
  }, [dispatch, jobStatus]);

  if (status === "loading" || !user) {
    return (
      <div className="user-card user-card-loading" aria-busy="true">
        Loading your details…
      </div>
    );
  }

  // jobDescription holds the area of expertise; employers are saved as
  // "employer", so show their company instead
  const matchedJob =
    user?.jobDescription === "employer"
      ? user?.companyDetails?.companyName || "Employer"
      : user?.jobDescription;
  const firstName = (user.username || "").split(" ")[0];

  return (
    <div className="user-card">
      <div className="user-avatar">
        <img src={user.imageUrl || "/profilePic.jpg"} alt="Profile" />
      </div>
      <div className="user-info">
        <p className="user-greeting">Welcome back{firstName ? "," : ""}</p>
        <h2>{firstName || user.username}</h2>
        <ul className="user-meta">
          {user.email && (
            <li>
              <Mail size={16} aria-hidden="true" />
              {user.email}
            </li>
          )}
          {user.phone && (
            <li>
              <Phone size={16} aria-hidden="true" />
              {user.phone}
            </li>
          )}
          <li>
            <Briefcase size={16} aria-hidden="true" />
            {matchedJob ? matchedJob : "No area of expertise yet"}
          </li>
        </ul>
      </div>
      <Link to="/dashboard/candidate%20profile" className="user-card-action">
        Edit profile
      </Link>
    </div>
  );
};

export default UserCard;
