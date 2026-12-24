// Razorpay Standard Checkout for membership plans.
// Flow: create an order on our backend -> open the Razorpay modal ->
// send the three razorpay_* values back to our backend to verify.
// Only the public key id is used here; the key secret stays on the server.
import { createMembershipOrder, verifyMembershipPayment } from "./api";

const CHECKOUT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptPromise = null;

export const loadRazorpayScript = () => {
  if (window.Razorpay) return Promise.resolve(true);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = CHECKOUT_SRC;
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => {
        scriptPromise = null; // allow a retry
        resolve(false);
      };
      document.body.appendChild(script);
    });
  }
  return scriptPromise;
};

const errorMessage = (err, fallback) =>
  err?.response?.data?.message || err?.message || fallback;

// Resolves with one of:
//   { status: "success", membership, message }
//   { status: "cancelled" }
//   { status: "failed", message }
export const startMembershipCheckout = async ({ plan, user }) => {
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    return {
      status: "failed",
      message: "Could not load the payment window. Check your connection and try again.",
    };
  }

  let order;
  try {
    order = await createMembershipOrder(plan._id);
  } catch (err) {
    return { status: "failed", message: errorMessage(err, "Could not start the payment.") };
  }

  const key = import.meta.env.VITE_RAZORPAY_KEY_ID || order.key_id;
  if (!key) {
    return { status: "failed", message: "Payments are not configured." };
  }

  return new Promise((resolve) => {
    let settled = false;
    let lastFailure = null;
    const finish = (result) => {
      if (!settled) {
        settled = true;
        resolve(result);
      }
    };

    const rzp = new window.Razorpay({
      key,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Women in Workforce",
      description: `${plan.title} membership`,
      prefill: {
        name: user?.username || "",
        email: user?.email || "",
        contact: user?.phone || "",
      },
      theme: { color: "#bf49b3" },
      handler: async (response) => {
        try {
          const result = await verifyMembershipPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
          });
          finish({
            status: "success",
            membership: result?.membership,
            message: result?.message,
          });
        } catch (err) {
          finish({
            status: "failed",
            message: errorMessage(
              err,
              "We couldn't confirm your payment. If money was deducted, please contact support."
            ),
          });
        }
      },
      modal: {
        // fires when the user closes the modal without a successful payment
        ondismiss: () =>
          finish(
            lastFailure
              ? { status: "failed", message: lastFailure }
              : { status: "cancelled" }
          ),
      },
    });

    // Razorpay shows the failure inside the modal and lets the user retry,
    // so only remember it; a later successful retry still reaches `handler`.
    rzp.on("payment.failed", (response) => {
      lastFailure = response?.error?.description || "The payment failed.";
    });

    rzp.open();
  });
};
