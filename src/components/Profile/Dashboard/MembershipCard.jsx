import React from "react";
import { Link } from "react-router-dom";
import { CreditCard } from "lucide-react";
import useMembership from "../../../services/useMembership";

const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

// Employer dashboard: current plan, when it ends, and live job posts used.
const MembershipCard = () => {
  const { membership, loading, error } = useMembership(true);

  if (loading) {
    return (
      <div className="dash-card membership-card" aria-busy="true">
        <p className="membership-muted">Loading your plan…</p>
      </div>
    );
  }
  if (error || !membership) {
    return (
      <div className="dash-card membership-card">
        <p className="membership-muted">
          We couldn't load your plan right now.
        </p>
      </div>
    );
  }

  const { plan, status, expiresAt, usage } = membership;
  const limited = usage.limit !== null;
  const percent = limited
    ? Math.min(100, Math.round((usage.liveJobs / Math.max(usage.limit, 1)) * 100))
    : 0;
  const atLimit = limited && usage.liveJobs >= usage.limit;

  return (
    <div className="dash-card membership-card">
      <div className="dash-card-head">
        <h3>
          <CreditCard size={18} aria-hidden="true" />
          Membership
        </h3>
        <span className="membership-plan-chip">{plan.title}</span>
      </div>

      <p className="membership-status">
        {status === "active"
          ? `Active until ${formatDate(expiresAt)}`
          : status === "expired"
          ? `Your paid plan ended on ${formatDate(expiresAt)}. You're on the free plan.`
          : "You're on the free plan."}
      </p>

      {limited ? (
        <div className="membership-usage">
          <div className="membership-usage-label">
            <span>Live job posts</span>
            <strong>
              {usage.liveJobs} of {usage.limit}
            </strong>
          </div>
          <div
            className="membership-meter"
            role="progressbar"
            aria-label="Live job posts used"
            aria-valuemin={0}
            aria-valuemax={usage.limit}
            aria-valuenow={usage.liveJobs}
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          {atLimit && (
            <p className="membership-warning">
              You've reached your limit. Upgrade to post more jobs.
            </p>
          )}
        </div>
      ) : (
        <p className="membership-usage-label">
          <span>Live job posts</span>
          <strong>{usage.liveJobs} (unlimited)</strong>
        </p>
      )}

      <Link to="/membership-plans" className="user-card-action membership-action">
        {plan.slug === "premium" && status === "active" ? "Manage plan" : "Upgrade plan"}
      </Link>
    </div>
  );
};

export default MembershipCard;
