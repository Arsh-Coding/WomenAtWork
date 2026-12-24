// components/JobApplicationChart.jsx
import React, { useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useDispatch, useSelector } from "react-redux";
import { fetchCompanyById } from "../../../services/slices/companySlice";

const JobAppliedChart = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.profile.user); // Adjust based on your slice
  const companyId = user?.companyDetails?.companyId;
  // console.log(companyId);

  const { companyDetails, loading, error } = useSelector(
    (state) => state.company
  );
  // console.log("companies: ", user);
  useEffect(() => {
    if (companyId) {
      dispatch(fetchCompanyById(companyId));
    }
  }, [dispatch, companyId]);

  const jobsPosted = companyDetails?.jobsPosted || [];
  // console.log("jobs posted: ", jobsPosted);

  const appliedJobs = user?.appliedJobs || [];

  // utils/transformData.js
  const getCumulativeJobData = (appliedJobs) => {
    // 1. Extract and sort dates
    const sorted = appliedJobs
      .map((job) => new Date(job.dateApplied).toISOString().slice(0, 10)) // 'YYYY-MM-DD'
      .sort();

    const dateCounts = {};
    sorted.forEach((date) => {
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    });

    // 2. Build cumulative array
    const cumulativeData = [];
    let total = 0;

    Object.entries(dateCounts).forEach(([date, count]) => {
      total += count;
      cumulativeData.push({ date, total });
    });

    return cumulativeData;
  };

  const data = getCumulativeJobData(appliedJobs);
  const getJobsPostedCumulative = (jobsPosted) => {
    const dateCounts = {};
    jobsPosted.forEach((job) => {
      const date = new Date(job.datePosted).toISOString().slice(0, 10);
      dateCounts[date] = (dateCounts[date] || 0) + 1;
    });

    let total = 0;
    const cumulativeData = [];
    Object.entries(dateCounts)
      .sort()
      .forEach(([date, count]) => {
        total += count;
        cumulativeData.push({ date, total });
      });

    return cumulativeData;
  };

  // 3. Decide data based on role
  const chartData =
    user && user.role === "employer"
      ? getJobsPostedCumulative(companyDetails?.jobsPosted || [])
      : getCumulativeJobData(user?.appliedJobs || []);
  const isEmployer = user?.role === "employer";
  const formatTick = (iso) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <section className="dash-card dash-chart">
      <div className="dash-card-head">
        <h3>{isEmployer ? "Jobs posted over time" : "Your applications over time"}</h3>
        <p>Running total</p>
      </div>
      {chartData.length === 0 ? (
        <div className="dash-empty">
          {isEmployer
            ? "Jobs you post will show up here."
            : "Jobs you apply to will show up here."}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData} margin={{ top: 10, right: 12, bottom: 0, left: -18 }}>
            <CartesianGrid stroke="#f0e9f1" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatTick}
              tick={{ fill: "#6b6b76", fontSize: 12 }}
              axisLine={{ stroke: "#ece4ee" }}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fill: "#6b6b76", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              labelFormatter={formatTick}
              formatter={(value) => [value, isEmployer ? "Jobs posted" : "Applications"]}
              cursor={{ stroke: "#e7a2df", strokeDasharray: "4 4" }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #ece4ee",
                boxShadow: "0 12px 30px -12px rgba(142,47,134,0.35)",
                fontFamily: "Noto Sans, sans-serif",
                fontSize: 13,
              }}
            />
            <Line
              type="monotone"
              dataKey="total"
              stroke="#bf49b3"
              strokeWidth={2}
              dot={{ r: 4, fill: "#bf49b3", stroke: "#fff", strokeWidth: 2 }}
              activeDot={{ r: 6, fill: "#bf49b3", stroke: "#fff", strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
};

export default JobAppliedChart;
