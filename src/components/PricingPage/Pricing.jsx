import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { Toast } from "primereact/toast";
import { Check, Minus } from "lucide-react";
import { fetchPlans } from "../../services/slices/planSlice";
import { getMyMembership } from "../../services/api";
import { startMembershipCheckout } from "../../services/razorpayCheckout";
import Footer from "../Home/Footer/Footer";
import Breadcrumbs from "../BreadCrumbs/Breadcrumbs";
import "./pricing.css";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

const planFeatures = (plan) => [
  {
    label: plan.unlimitedPostings
      ? "Unlimited live job posts"
      : `Up to ${plan.jobPostings} live job posts`,
    included: true,
  },
  {
    label: `Each job visible for ${plan.jobVisibilityDays} days`,
    included: Boolean(plan.jobVisibilityDays),
  },
  { label: "Featured job listings", included: Boolean(plan.featuredJobs) },
  {
    label: `${plan.candidateViews} candidate profile views`,
    included: Boolean(plan.candidateViews),
  },
  {
    label: `${plan.resumeDownloadLimit} resume downloads`,
    included: Boolean(plan.resumeDownloadLimit),
  },
  {
    label: `${plan.jobDescriptionLength} job descriptions`,
    included: Boolean(plan.jobDescriptionLength),
  },
  { label: "Email alerts", included: Boolean(plan.emailAlerts) },
  { label: "Profile analytics", included: Boolean(plan.profileAnalytics) },
  {
    label: `${plan.supportPriority} support`,
    included: Boolean(plan.supportPriority),
  },
  { label: "Company branding", included: Boolean(plan.branding) },
];

const Pricing = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useRef(null);
  const { data: plans } = useSelector((state) => state.plans);
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.profile.user);
  const isEmployer = user?.role === "employer";
  const isLoggedIn = Boolean(token);

  const [membership, setMembership] = useState(null);
  const [busyPlanId, setBusyPlanId] = useState(null);

  useEffect(() => {
    dispatch(fetchPlans());
  }, [dispatch]);

  const loadMembership = useCallback(async () => {
    if (!isEmployer) return;
    try {
      setMembership(await getMyMembership());
    } catch (err) {
      console.error("Error loading membership", err);
    }
  }, [isEmployer]);

  useEffect(() => {
    loadMembership();
  }, [loadMembership]);

  const showToast = (severity, summary, detail) =>
    toast.current?.show({ severity, summary, detail, life: 5000 });

  const handleChoosePlan = async (plan) => {
    if (!isLoggedIn) {
      navigate("/EmployerRegister");
      return;
    }
    setBusyPlanId(plan._id);
    const result = await startMembershipCheckout({ plan, user });
    setBusyPlanId(null);

    if (result.status === "success") {
      if (result.membership) setMembership(result.membership);
      else loadMembership();
      showToast(
        "success",
        "Payment successful",
        result.message || `${plan.title} plan activated`
      );
    } else if (result.status === "cancelled") {
      showToast("info", "Payment cancelled", "You have not been charged.");
    } else {
      showToast("error", "Payment failed", result.message);
    }
  };

  const currentSlug = membership?.plan?.slug;
  const hasActivePaidPlan = membership?.status === "active";

  const renderAction = (plan) => {
    const isFree = !plan.amount;
    const isBusy = busyPlanId === plan._id;

    if (!isLoggedIn) {
      return (
        <button
          type="button"
          className="plan-btn plan-btn-primary"
          onClick={() => handleChoosePlan(plan)}
        >
          {isFree ? "Get started free" : "Register to subscribe"}
        </button>
      );
    }
    if (!isEmployer) return null;

    const isCurrent = currentSlug === plan.slug;
    if (isFree) {
      return (
        <button type="button" className="plan-btn" disabled>
          {isCurrent ? "Current plan" : "Free plan"}
        </button>
      );
    }
    return (
      <button
        type="button"
        className={`plan-btn ${isCurrent ? "" : "plan-btn-primary"}`}
        onClick={() => handleChoosePlan(plan)}
        disabled={busyPlanId !== null}
        aria-busy={isBusy}
      >
        {isBusy
          ? "Opening checkout…"
          : isCurrent
          ? `Extend by ${plan.durationDays || 30} days`
          : `Choose ${plan.title}`}
      </button>
    );
  };

  return (
    <>
      <Toast ref={toast} />
      <div className="profile-header">
        <h2>Pricing Plans</h2>
        <div style={{ marginRight: "8vw", width: "fit-content" }}>
          <Breadcrumbs />
        </div>
      </div>
      <div className="pricing-container">
        <div>
          <div className="background-pricing"></div>
          <div className="benefits-pricing">
            <div className="card-content">
              <div className="benefits-img">
                <div className="ribbon">Benefits</div>
              </div>
              <div className="description-content">
                <div className="description-container">
                  <p>Simple Registration</p>
                  <p>Post Jobs In Just A Few Clicks</p>
                  <p>Secure Payments Through Razorpay</p>
                  <p>Easy-To-Use Interfaces And Application Tracking System</p>
                  <p>Multiple Membership Plans To Fit Your Need</p>
                </div>
                {!isLoggedIn && (
                  <Link to="/EmployerRegister">
                    <button>Register as Employer</button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
        <h2>Employer Membership Pricing</h2>

        {isLoggedIn && user && !isEmployer && (
          <p className="plan-status">
            Membership plans are for employer accounts. As a job seeker you
            can apply to jobs for free.
          </p>
        )}

        {isEmployer && membership && (
          <div className="plan-status" role="status">
            <p>
              {membership.status === "active" ? (
                <>
                  You're on <strong>{membership.plan.title}</strong> until{" "}
                  <strong>{formatDate(membership.expiresAt)}</strong>.
                </>
              ) : membership.status === "expired" ? (
                <>
                  Your paid plan ended on {formatDate(membership.expiresAt)}.
                  You're now on <strong>{membership.plan.title}</strong>.
                </>
              ) : (
                <>
                  You're on the free <strong>{membership.plan.title}</strong>{" "}
                  plan.
                </>
              )}{" "}
              {membership.usage.limit === null
                ? `${membership.usage.liveJobs} live job posts.`
                : `${membership.usage.liveJobs} of ${membership.usage.limit} live job posts used.`}
            </p>
            {hasActivePaidPlan && (
              <p className="plan-status-note">
                Choosing a different plan starts a new period today.
              </p>
            )}
          </div>
        )}

        <div className="cards-wrapper">
          {plans.map((plan) => {
            const isCurrent = isEmployer && currentSlug === plan.slug;
            return (
              <div
                key={plan._id}
                className={`card-pricing-plan ${isCurrent ? "is-current" : ""}`}
              >
                <div className="card-header-row">
                  <div className="card-header">{plan.title}</div>
                  {isCurrent && (
                    <span className="plan-current-badge">Current plan</span>
                  )}
                </div>
                <div className="card-price">{plan.price}</div>
                <div className="card-duration">{plan.duration}</div>
                <div className="card-section">
                  <ul className="plan-features">
                    {planFeatures(plan).map(({ label, included }) => (
                      <li
                        key={label}
                        className={included ? "" : "is-excluded"}
                      >
                        {included ? (
                          <Check size={16} aria-hidden="true" />
                        ) : (
                          <Minus size={16} aria-hidden="true" />
                        )}
                        <span>
                          {included ? (
                            label
                          ) : (
                            <>
                              <span className="sr-only">Not included: </span>
                              {label.replace(/^(undefined|null|0) /, "")}
                            </>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {renderAction(plan)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Pricing;
