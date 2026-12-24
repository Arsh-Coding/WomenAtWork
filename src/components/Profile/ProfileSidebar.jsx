import React, { useEffect, useCallback, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchUserProfile } from "../../services/slices/profileSlice";
import { deleteUserProfile } from "../../services/api";
import { ConfirmDialog } from "primereact/confirmdialog";
import { confirmDialog } from "primereact/confirmdialog";
import { Toast } from "primereact/toast";
import {
  LayoutDashboard,
  UserRound,
  FileText,
  Building2,
  BriefcaseBusiness,
  CreditCard,
  LogOut,
  Trash2,
} from "lucide-react";
import "primereact/resources/themes/lara-light-indigo/theme.css";
import "primereact/resources/primereact.min.css";
import "./Profile.css";
import "./confirm-box.css";

const ProfileSidebar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();
  const toast = useRef(null);
  const profile = useSelector((state) => state.profile);
  const user = profile?.user || {};
  // const status = profile?.status || "idle";
  // const profileCompletion = profile?.completion || 0;

  useEffect(() => {
    // user is an object {} by default, so check keys
    if (!user || Object.keys(user).length === 0) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch]);

  // console.log("fetching sidebar profile:", profile);

  const calculateCompletion = useCallback(() => {
    const excludedFields = [
      "currentPassword",
      "newPassword",
      "repeatNewPassword",
      "image",
      "appliedJobs",
    ];

    const relevantFields = Object.keys(user).filter(
      (field) => !excludedFields.includes(field)
    );

    const filledFields = relevantFields.filter((field) => {
      const value = user[field];
      if (typeof value === "string") return value.trim() !== "";
      if (typeof value === "number" || typeof value === "boolean") return true;
      return false;
    });

    const totalPercentageCompleted = Math.round(
      (filledFields.length / relevantFields.length) * 100
    );

    return isNaN(totalPercentageCompleted) ? 0 : totalPercentageCompleted;
  }, [user]);

  const profileCompletion = calculateCompletion();
  //logout
  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/login");
    // setisAuthenticated(false);
  };
  //progress
  const progress = useSelector((state) => state.profile.progress);
  const currentPath = location.pathname;
  // console.log("sidebar progress ", progress);
  //delete profile
  const handleDeleteProfile = () => {
    confirmDialog({
      message:
        "Are you sure you want to delete your profile? This action cannot be undone.",
      header: "Delete Confirmation",
      icon: "pi pi-exclamation-triangle",
      acceptClassName: "p-button-danger",
      accept: async () => {
        try {
          await deleteUserProfile();
          toast.current.show({
            severity: "success",
            summary: "Deleted",
            detail: "Your profile was deleted successfully.",
            life: 3000,
          });
          localStorage.removeItem("authToken");
          setTimeout(() => navigate("/signup"), 2000);
        } catch (err) {
          console.error(err);
          toast.current.show({
            severity: "error",
            summary: "Error",
            detail: "Failed to delete profile. Try again.",
            life: 3000,
          });
        }
      },
      reject: () => {
        toast.current.show({
          severity: "info",
          summary: "Cancelled",
          detail: "Profile deletion cancelled",
          life: 3000,
        });
      },
    });
  };

  const isEmployer = user?.role === "employer";
  const menu = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, paths: ["/dashboard"] },
    {
      to: "/dashboard/candidate%20profile",
      label: "Edit Profile",
      icon: UserRound,
      paths: ["/dashboard/candidate%20profile"],
    },
    isEmployer
      ? {
          to: "/dashboard/company-details",
          label: "Company Details",
          icon: Building2,
          paths: ["/dashboard/company-details"],
        }
      : {
          to: "/dashboard/resumeUpload",
          label: "Resume",
          icon: FileText,
          paths: ["/dashboard/resumeUpload"],
        },
    isEmployer
      ? {
          to: "/dashboard/Jobs-Manager",
          label: "Manage Jobs",
          icon: BriefcaseBusiness,
          paths: ["/dashboard/Jobs-Manager"],
        }
      : {
          to: "/dashboard/applied-jobs",
          label: "Applied Jobs",
          icon: BriefcaseBusiness,
          paths: ["/dashboard/applied-jobs"],
        },
    { to: "/membership-plans", label: "Pricing Plans", icon: CreditCard, paths: ["/membership-plans"] },
  ];

  return (
    <aside className="profile-sidebar">
      <Toast ref={toast} />
      <ConfirmDialog />
      <div className="profile-sidebar-head">
        <img
          src={user?.imageUrl || "/tommy shelby.png"}
          alt="profile pic"
          className="profile-pic"
        />
        <h3>{user?.username}</h3>
        {user?.role && (
          <span className="profile-role">
            {isEmployer ? "Employer" : "Candidate"}
          </span>
        )}
      </div>

      <div className="profile-completion">
        <p className="profile-percentage">
          Profile complete <span>{profileCompletion}%</span>
        </p>
        <div
          className="progress-bar"
          role="progressbar"
          aria-valuenow={profileCompletion}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Profile completion"
        >
          <div className="progress" style={{ width: `${profileCompletion}%` }}></div>
        </div>
      </div>

      <nav className="sidebar-menu" aria-label="Account">
        {menu.map(({ to, label, icon: Icon, paths }) => {
          const isActive = paths.includes(currentPath);
          return (
            <Link
              key={label}
              to={to}
              className={`sidebar-link ${isActive ? "active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-actions">
        <button type="button" className="sidebar-link logout-btn-sidebar" onClick={handleLogout}>
          <LogOut size={18} aria-hidden="true" />
          Log Out
        </button>
        <button type="button" className="sidebar-link sidebar-danger" onClick={handleDeleteProfile}>
          <Trash2 size={18} aria-hidden="true" />
          Delete Profile
        </button>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
