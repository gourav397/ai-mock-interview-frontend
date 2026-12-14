
import { useEffect, useState } from "react";
import API from "../../services/api";


const plans = [
  {
    id: "monthly",
    name: "Monthly Plan",
    price: 49,
    duration: "30 Days",
  },
  {
    id: "six_month",
    name: "6 Months Plan",
    price: 200,
    duration: "180 Days",
    popular: true,
  },
];

export default function Subscription() {
  const [subscription, setSubscription] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState("monthly");
  const [utrNumber, setUtrNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [requestSubmitted, setRequestSubmitted] = useState(false);

  const loadStatus = async () => {
    try {
      const res = await API.get("/api/subscription/status");
      setSubscription(res.data.subscription);
    } catch (err) {
      setError(
        err.response?.data?.message || "Subscription status load nahi hua."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!/^[a-zA-Z0-9]{8,30}$/.test(utrNumber.trim())) {
      setError("Valid UTR number enter karein (8–30 characters).");
      return;
    }

    setSubmitting(true);

    try {
      const res = await API.post("/api/subscription/request", {
        plan: selectedPlan,
        utrNumber: utrNumber.trim(),
      });

      setRequestSubmitted(true);
      setMessage(
        res.data.message ||
          "Payment request submit ho gayi. Verification pending hai."
      );
      setUtrNumber("");
    } catch (err) {
      setError(
        err.response?.data?.message || "Request submit nahi ho payi."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center">Loading subscription...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center">
          AI Interview Subscription
        </h1>
        <p className="text-slate-400 text-center mt-2">
          Choose your plan and unlock premium access.
        </p>

        {subscription?.status === "active" && (
          <div className="mt-6 rounded-xl bg-green-900/40 border border-green-600 p-4">
            <h2 className="font-bold text-green-400">
              Subscription Active
            </h2>
            <p className="text-sm mt-1">
              Plan: {subscription.plan || "Active"}
            </p>
            <p className="text-sm">
              Valid till:{" "}
              {subscription.endDate
                ? new Date(subscription.endDate).toLocaleDateString("en-IN")
                : "Not available"}
            </p>
          </div>
        )}

        {subscription?.status !== "active" && (
          <>
            <div className="grid md:grid-cols-2 gap-5 mt-8">
              {plans.map((plan) => (
                <button
                  type="button"
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative text-left rounded-2xl border p-6 transition ${
                    selectedPlan === plan.id
                      ? "border-blue-500 bg-blue-950/50"
                      : "border-slate-700 bg-slate-900"
                  }`}
                >
                  {plan.popular && (
                    <span className="text-xs text-blue-300">
                      RECOMMENDED
                    </span>
                  )}
                  <h2 className="text-xl font-bold mt-2">{plan.name}</h2>
                  <p className="text-3xl font-bold mt-3">
                    ₹{plan.price}
                  </p>
                  <p className="text-slate-400 mt-1">{plan.duration}</p>
                  <p className="text-sm mt-4">
                    {selectedPlan === plan.id
                      ? "✓ Selected"
                      : "Select this plan"}
                  </p>
                </button>
              ))}
            </div>

            <div className="mt-8 rounded-2xl bg-white text-slate-900 p-6 max-w-md mx-auto">
              <h2 className="text-xl font-bold text-center">
                Pay using UPI
              </h2>
              <p className="text-center text-sm text-slate-600 mt-1">
                Scan QR using PhonePe, Google Pay or another UPI app.
              </p>

              <img
                src="/upi-qr.jpeg"
                alt="AI Interview UPI payment QR"
                className="w-64 h-64 object-contain mx-auto my-5"
              />

              <p className="text-center font-semibold">
                UPI ID: gouravjangra782@okhdfcbank
              </p>
              <p className="text-center text-sm text-slate-500 mt-1">
                Selected amount: ₹
                {plans.find((p) => p.id === selectedPlan)?.price}
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-8 max-w-md mx-auto rounded-2xl bg-slate-900 border border-slate-700 p-6"
            >
              <h2 className="text-xl font-bold">Submit Payment Details</h2>

              <label className="block text-sm mt-5 mb-2">
                UTR / Transaction Reference Number
              </label>

              <input
                type="text"
                value={utrNumber}
                onChange={(e) => setUtrNumber(e.target.value)}
                placeholder="Enter UTR number"
                maxLength={30}
                required
                className="w-full rounded-lg bg-slate-800 border border-slate-600 p-3 text-white"
              />

              <p className="text-xs text-slate-400 mt-2">
                UTR submit karne se subscription activate nahi hogi.
                Owner actual payment verify karne ke baad approve karega.
              </p>

              {error && (
                <p className="text-red-400 text-sm mt-4">{error}</p>
              )}

              {message && (
                <p className="text-green-400 text-sm mt-4">{message}</p>
              )}

              <button
                type="submit"
                disabled={submitting || requestSubmitted}
                className="w-full mt-5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 p-3 font-semibold"
              >
                {submitting
                  ? "Submitting..."
                  : requestSubmitted
                  ? "Request Submitted"
                  : "Submit Payment Request"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
