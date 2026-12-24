import React, { useState, useEffect } from "react";
import Select from "react-select";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { httpPost, httpGet, httpPut } from "../../services/api";
import { URLS } from "../../services/urls";
import { fetchJobs } from "../../services/slices/jobSlice";
import useMembership from "../../services/useMembership";
import "./employerForms.css";

const AddJobForm = () => {
  const dispatch = useDispatch();
  const { jobId } = useParams();
  const navigate = useNavigate();
  const { membership, reload: reloadMembership } = useMembership(true);

  const [formData, setFormData] = useState({
    id: "",
    title: "",
    location: "",
    remote: false,
    categoryIds: [],
    jobType: "Full-time",
    companyId: "",
    description: "",
    featured: false,
    salary: "",
    roles: [
      {
        role: "",
        requirements: [""],
        responsibilities: [""],
        optionalConditions: [""],
        importantDetails: [""],
      },
    ],
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await httpGet(URLS.categories);
        setCategories(response);
      } catch (err) {
        console.error("Error found: ", err);
      }
    };
    fetchCategories();
  }, []);
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "categoryIds") {
      setFormData({
        ...formData,
        categoryIds: value.split(",").map((id) => Number(id.trim())),
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === "checkbox" ? checked : value,
      });
    }
  };
  //fetch existing job data
  useEffect(() => {
    const fetchJobData = async () => {
      if (jobId) {
        try {
          const res = await httpGet(URLS.jobs(jobId));
          setFormData(res?.job);
        } catch (error) {
          console.error("Failed to fetch job for editing", error);
        }
      }
    };
    fetchJobData();
  }, [jobId]);
  const addNewRole = () => {
    setFormData({
      ...formData,
      roles: [
        ...formData.roles,
        {
          role: "",
          requirements: [""],
          responsibilities: [""],
          optionalConditions: [""],
          importantDetails: [""],
        },
      ],
    });
  };

  const handleRoleChange = (index, field, value) => {
    const updatedRoles = [...formData.roles];
    if (
      field === "requirements" ||
      field === "responsibilities" ||
      field === "optionalConditions" ||
      field === "importantDetails"
    ) {
      updatedRoles[index][field] = value.split(",").map((item) => item.trim());
    } else {
      updatedRoles[index][field] = value;
    }

    setFormData({ ...formData, roles: updatedRoles });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      datePosted: new Date().toISOString(),
      // companyId: 1,
      // id: Math.floor(Math.random() * 100000),
    };

    try {
      if (jobId) {
        // Updating job
        await httpPut(URLS.updateJob(jobId), payload);
        setMessage("Job updated successfully!");
      } else {
        // Creating job
        await httpPost(URLS.postJob, payload);
        setMessage("Job posted successfully!");
      }
      setError("");
      dispatch(fetchJobs());
      reloadMembership(); // live-job usage changed
      navigate("/dashboard/Jobs-Manager");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to post job");
      setMessage("");
    }
  };
  const categoryOptions = categories.map((cat) => ({
    value: cat.id,
    label: cat.name,
  }));

  const isEditing = Boolean(jobId);
  // plan rules (the backend enforces them too; this just explains them)
  const usage = membership?.usage;
  const atPostingLimit = !isEditing && membership && !membership.canPostJob;
  // a job that is already featured keeps it when edited
  const featuredLocked =
    membership && !membership.plan.featuredJobs && !(isEditing && formData.featured);
  const roleFields = [
    { key: "requirements", label: "Requirements" },
    { key: "responsibilities", label: "Responsibilities" },
    { key: "optionalConditions", label: "Optional conditions" },
    { key: "importantDetails", label: "Important details" },
  ];

  return (
    <div className="emp-form emp-form--job">
      <div className="emp-form-head">
        <h2>{isEditing ? "Edit Job" : "Post a New Job"}</h2>
        <p>Fields marked * are required.</p>
        {!isEditing && membership && (
          <p className="emp-plan-usage">
            {usage.limit === null
              ? `${usage.liveJobs} live job posts on your ${membership.plan.title} plan (unlimited).`
              : `${usage.liveJobs} of ${usage.limit} live job posts used on your ${membership.plan.title} plan.`}{" "}
            New jobs stay visible for {membership.plan.jobVisibilityDays} days.
          </p>
        )}
      </div>
      {atPostingLimit && (
        <div className="emp-plan-notice" role="alert">
          <p>
            You've used all {usage.limit} live job posts on the{" "}
            {membership.plan.title} plan. Upgrade your plan, or remove a job, to
            post another.
          </p>
          <Link to="/membership-plans" className="emp-plan-link">
            See plans
          </Link>
        </div>
      )}
      <form onSubmit={handleSubmit}>
        <div className="emp-form-grid">
          <div className="emp-field">
            <label htmlFor="job-id">
              Job ID<span aria-hidden="true"> *</span>
            </label>
            <input
              id="job-id"
              name="id"
              placeholder="e.g. 1024"
              value={formData.id}
              onChange={handleChange}
              required
            />
          </div>
          <div className="emp-field">
            <label htmlFor="job-title">
              Job title<span aria-hidden="true"> *</span>
            </label>
            <input
              id="job-title"
              name="title"
              placeholder="e.g. Frontend Developer"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>
          <div className="emp-field">
            <label htmlFor="job-location">
              Location<span aria-hidden="true"> *</span>
            </label>
            <input
              id="job-location"
              name="location"
              placeholder="e.g. Bangalore"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>
          <div className="emp-field">
            <label htmlFor="job-company">Company ID</label>
            <input
              id="job-company"
              name="companyId"
              value={formData.companyId}
              onChange={handleChange}
            />
          </div>
          <div className="emp-field emp-field--full">
            <label htmlFor="job-categories">Categories</label>
            <Select
              isMulti
              inputId="job-categories"
              name="categoryIds"
              options={categoryOptions}
              className="basic-multi-select emp-select"
              classNamePrefix="select"
              placeholder="Choose one or more categories"
              value={categoryOptions.filter((option) =>
                (formData.categoryIds || []).includes(option.value)
              )}
              onChange={(selectedOptions) =>
                setFormData({
                  ...formData,
                  categoryIds: selectedOptions.map((option) => option.value),
                })
              }
            />
          </div>
          <div className="emp-field">
            <label htmlFor="job-type">Job type</label>
            <select
              id="job-type"
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
          <div className="emp-field">
            <label htmlFor="job-salary">
              Salary<span aria-hidden="true"> *</span>
            </label>
            <input
              id="job-salary"
              name="salary"
              placeholder="e.g. ₹12 LPA"
              value={formData.salary}
              onChange={handleChange}
              required
            />
          </div>
          <div className="emp-field emp-field--full">
            <label htmlFor="job-description">
              Job description<span aria-hidden="true"> *</span>
            </label>
            <textarea
              id="job-description"
              name="description"
              rows={5}
              value={formData.description}
              onChange={handleChange}
              required
            />
          </div>
          <div className="emp-field emp-field--full emp-toggles">
            <label className="emp-check">
              <input
                type="checkbox"
                name="remote"
                checked={formData.remote}
                onChange={handleChange}
              />
              <span>Remote</span>
            </label>
            <label
              className={`emp-check${featuredLocked ? " is-disabled" : ""}`}
            >
              <input
                type="checkbox"
                name="featured"
                checked={featuredLocked ? false : formData.featured}
                onChange={handleChange}
                disabled={featuredLocked}
                aria-describedby={featuredLocked ? "featured-hint" : undefined}
              />
              <span>Featured</span>
            </label>
            {featuredLocked && (
              <p id="featured-hint" className="emp-hint emp-hint--inline">
                Featured listings come with the Growth and Premium plans.{" "}
                <Link to="/membership-plans">See plans</Link>
              </p>
            )}
          </div>
        </div>

        {(formData.roles || []).map((roleObj, index) => (
          <fieldset key={index} className="emp-role">
            <legend>Role details</legend>
            <p className="emp-hint">Separate multiple items with commas.</p>
            <div className="emp-form-grid">
              {roleFields.map(({ key, label }) => (
                <div key={key} className="emp-field">
                  <label htmlFor={`role-${index}-${key}`}>{label}</label>
                  <textarea
                    id={`role-${index}-${key}`}
                    rows={3}
                    value={(roleObj[key] || []).join(", ")}
                    onChange={(e) =>
                      handleRoleChange(index, key, e.target.value)
                    }
                  />
                </div>
              ))}
            </div>
          </fieldset>
        ))}

        <div className="emp-form-actions">
          {message && (
            <p className="emp-msg emp-msg--ok" role="status">
              {message}
            </p>
          )}
          {error && (
            <p className="emp-msg emp-msg--error" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="emp-form-submit"
            disabled={atPostingLimit}
          >
            {isEditing ? "Update Job" : "Post Job"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddJobForm;
