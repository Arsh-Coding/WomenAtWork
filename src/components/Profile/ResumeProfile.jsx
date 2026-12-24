import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { CloudUpload, ArrowLeft } from "lucide-react";
import ProfileSidebar from "./ProfileSidebar";
import profileData from "./data/profileData";
import Breadcrumbs from "../BreadCrumbs/Breadcrumbs";
import { apiEndpoint } from "../../services/urls";
import "./Profile.css";

const ResumeUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileUrl, setFileUrl] = useState("");
  const user = useSelector((state) => state.profile.user);
  // console.log("resume user details: ", user);

  const navigate = useNavigate();
  const token = localStorage.getItem("authToken");

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const uploadResume = async () => {
    if (!selectedFile) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("resume", selectedFile);

    try {
      const response = await fetch(`${apiEndpoint}resume/upload`, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setFileUrl(data.fileUrl);
        profileData.resume = data.fileUrl;
        alert("Resume uploaded successfully!");
      } else {
        alert(data.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const previewUrl = fileUrl || user?.resumeUrl;

  return (
    <>
      <div className="profile-header">
        <h2>Resume</h2>
        <div>
          <Breadcrumbs />
        </div>
      </div>
      <div className="profile-resume-container">
        <div className="resume-sidebar">
          <ProfileSidebar />
        </div>
        <div className="profile-resume-main">
          <h2>Upload Resume</h2>
          <p className="resume-hint">
            Employers see this file when you apply. PDF, DOC or DOCX.
          </p>

          <div className="resume-upload">
            <span className="resume-upload-icon">
              <CloudUpload size={24} aria-hidden="true" />
            </span>
            <div className="resume-upload-text">
              <strong>
                {selectedFile ? selectedFile.name : "Choose a file to upload"}
              </strong>
              <span>
                {selectedFile
                  ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
                  : "No file selected yet"}
              </span>
            </div>
            <label className="resume-choose">
              {selectedFile ? "Change file" : "Browse"}
              <input
                className="fileChangeInput"
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
              />
            </label>
            <button
              className="save-btn-profile"
              onClick={uploadResume}
              disabled={!selectedFile}
            >
              Upload Resume
            </button>
          </div>

          <div className="resume-preview-frame">
            {previewUrl ? (
              <iframe src={previewUrl} title="Resume Preview" />
            ) : (
              <img src="/resumedefault.png" alt="Resume Preview" />
            )}
          </div>

          <button
            className="resume-submit-btn"
            onClick={() => navigate("/dashboard/candidate%20profile")}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to profile
          </button>
        </div>
      </div>
    </>
  );
};

export default ResumeUpload;
