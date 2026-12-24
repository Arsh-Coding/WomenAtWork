// Three headline numbers for the dashboard. These used to be a pie chart,
// but "total", "active" and "applied/posted" are not slices of one whole,
// so they read better as separate figures.
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Briefcase, TrendingUp, Send } from "lucide-react";
import { fetchCompanyById } from "../../../services/slices/companySlice";
import { apiEndpoint } from "../../../services/urls";

const JobStats = () => {
  const dispatch = useDispatch();
  const [stats, setStats] = useState(null);
  const user = useSelector((state) => state.profile.user);
  const { companyDetails } = useSelector((state) => state.company);
  const companyId = user?.companyDetails?.companyId;
  const token = localStorage.getItem("authToken");
  const isEmployer = user?.role === "employer";

  useEffect(() => {
    if (isEmployer && companyId) {
      dispatch(fetchCompanyById(companyId));
    }
  }, [dispatch, isEmployer, companyId]);

  useEffect(() => {
    axios
      .get(`${apiEndpoint}jobs/job-stats`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        let { totalJobs, activeJobs, appliedJobs } = res.data;
        if (isEmployer) {
          appliedJobs = companyDetails?.jobsPosted?.length || 0;
        }
        setStats({ totalJobs, activeJobs, appliedJobs });
      })
      .catch((err) => console.error("Error fetching stats", err));
  }, [isEmployer, companyDetails, token]);

  const tiles = [
    { label: "Total jobs", value: stats?.totalJobs, icon: Briefcase },
    { label: "Active jobs", value: stats?.activeJobs, icon: TrendingUp },
    {
      label: isEmployer ? "Jobs you posted" : "Jobs you applied to",
      value: stats?.appliedJobs,
      icon: Send,
      highlight: true,
    },
  ];

  return (
    <section className="stat-tiles" aria-label="Job statistics">
      {tiles.map(({ label, value, icon: Icon, highlight }) => (
        <div key={label} className={`stat-tile ${highlight ? "is-highlight" : ""}`}>
          <span className="stat-tile-icon">
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="stat-tile-value">{value ?? "–"}</p>
            <p className="stat-tile-label">{label}</p>
          </div>
        </div>
      ))}
    </section>
  );
};

export default JobStats;
