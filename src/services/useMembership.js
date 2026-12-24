import { useCallback, useEffect, useState } from "react";
import { getMyMembership } from "./api";

// Loads the logged-in employer's membership (plan, expiry, live-job usage).
// Pass enabled=false for anyone who isn't an employer: nothing is fetched.
const useMembership = (enabled = true) => {
  const [membership, setMembership] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);

  const reload = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setMembership(await getMyMembership());
      setError(null);
    } catch (err) {
      console.error("Error loading membership", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { membership, loading, error, reload };
};

export default useMembership;
