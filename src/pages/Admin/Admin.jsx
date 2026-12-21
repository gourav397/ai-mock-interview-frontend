
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";
import SupportTickets from "./SupportTickets";

function Admin() {
  const navigate = useNavigate();

  const [user] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const loadRequests = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/api/subscription/owner/requests");
      setRequests(res.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Payment requests load nahi ho paayi. Admin access check karo."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleDecision = async (id, action) => {
    const confirmed = window.confirm(
      action === "approve"
        ? "Kya tumne PhonePe/GPay/Bank mein actual payment verify kar li hai? Approve karne par subscription active ho jayega."
        : "Kya tum is payment request ko reject karna chahte ho?"
    );

    if (!confirmed) return;

    setProcessingId(id);
    setError("");
    setMessage("");

    try {
      await API.patch(
        `/api/subscription/owner/requests/${id}/${action}`
      );

      setMessage(
        action === "approve"
          ? "Payment request approve ho gayi. Subscription active kar di gayi."
          : "Payment request reject kar di gayi."
      );

      await loadRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Action complete nahi hua. Dobara try karo."
      );
    } finally {
      setProcessingId(null);
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.paymentStatus === "pending"
  );

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-IN");
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-xl shadow p-5 md:p-8">
          <h1 className="text-3xl font-bold">
            Admin Dashboard 👨‍💼
          </h1>

          <p className="text-gray-500 mt-2">
            Welcome {user?.name || "Admin"}
          </p>

          <div className="grid md:grid-cols-3 gap-5 mt-8">
            <div className="border rounded-xl p-5">
              <h2 className="text-xl font-bold">📤 Bulk Upload</h2>
              <p className="text-gray-500 mt-2">
                Upload multiple questions at once
              </p>
              <button
                className="mt-4 bg-orange-600 text-white px-5 py-2 rounded"
                onClick={() => navigate("/admin/bulk-upload")}
              >
                Upload
              </button>
            </div>

            <div className="border rounded-xl p-5">
              <h2 className="text-xl font-bold">📝 Questions</h2>
              <p className="text-gray-500 mt-2">
                Manage exam questions
              </p>
              <button
                className="mt-4 bg-blue-600 text-white px-5 py-2 rounded"
                onClick={() => navigate("/admin/questions")}
              >
                Manage
              </button>
            </div>

            <div className="border rounded-xl p-5">
              <h2 className="text-xl font-bold">👥 Users</h2>
              <p className="text-gray-500 mt-2">
                View registered users
              </p>
              <button className="mt-4 bg-green-600 text-white px-5 py-2 rounded">
                View
              </button>
            </div>

            <div className="border rounded-xl p-5">
              <h2 className="text-xl font-bold">📊 Analytics</h2>
              <p className="text-gray-500 mt-2">
                Test performance data
              </p>
              <button className="mt-4 bg-purple-600 text-white px-5 py-2 rounded">
                View
              </button>
            </div>
            {/* STUDY NOTES */}
<div className="border-2 border-indigo-300 rounded-xl p-5 bg-indigo-50">
  <h2 className="text-xl font-bold text-indigo-900">
    📚 Study Notes
  </h2>

  <p className="text-gray-600 mt-2">
    Group D subject-wise notes create, edit and publish karo.
  </p>

  <button
    className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded"
    onClick={() => navigate("/admin/study-notes")}
  >
    Manage Notes
  </button>
</div>
          </div>

          <div className="mt-10 border-t pt-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold">
                  💳 Subscription Payment Requests
                </h2>
                <p className="text-gray-500 mt-1">
                  Pending requests: {pendingRequests.length}
                </p>
              </div>

              <button
                onClick={loadRequests}
                disabled={loading}
                className="bg-blue-600 text-white px-5 py-2 rounded disabled:opacity-50"
              >
                {loading ? "Loading..." : "Refresh"}
              </button>
            </div>

            {error && (
              <p className="mt-4 bg-red-100 text-red-700 p-3 rounded">
                {error}
              </p>
            )}

            {message && (
              <p className="mt-4 bg-green-100 text-green-700 p-3 rounded">
                {message}
              </p>
            )}

            {loading ? (
              <p className="py-8 text-center text-gray-500">
                Payment requests load ho rahi hain...
              </p>
            ) : requests.length === 0 ? (
              <p className="py-8 text-center text-gray-500">
                Abhi koi payment request nahi hai.
              </p>
            ) : (
              <div className="space-y-4 mt-6">
                {requests.map((request) => (
                  <div
                    key={request._id}
                    className="border rounded-xl p-4 md:p-5"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-lg">
                          {request.user?.name || "Student"}
                        </h3>
                        <p className="text-gray-500 text-sm">
                          {request.user?.email || "Email unavailable"}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold h-fit ${
                          request.paymentStatus === "approved"
                            ? "bg-green-100 text-green-700"
                            : request.paymentStatus === "rejected"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {request.paymentStatus?.toUpperCase()}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-5 text-sm">
                      <p>
                        <strong>Plan:</strong>{" "}
                        {request.plan === "six_month"
                          ? "6 Months"
                          : "Monthly"}
                      </p>
                      <p>
                        <strong>Amount:</strong> ₹{request.amount}
                      </p>
                      <p>
                        <strong>UTR:</strong> {request.UTR || request.utrNumber || "N/A"}
                      </p>
                      <p>
                        <strong>Request Date:</strong>{" "}
                        {formatDate(request.createdAt)}
                      </p>
                    </div>

                    {request.paymentStatus === "pending" && (
                      <div className="flex flex-wrap gap-3 mt-5">
                        <button
                          disabled={processingId === request._id}
                          onClick={() =>
                            handleDecision(request._id, "approve")
                          }
                          className="bg-green-600 text-white px-5 py-2 rounded disabled:opacity-50"
                        >
                          {processingId === request._id
                            ? "Processing..."
                            : "Approve Payment"}
                        </button>

                        <button
                          disabled={processingId === request._id}
                          onClick={() =>
                            handleDecision(request._id, "reject")
                          }
                          className="bg-red-600 text-white px-5 py-2 rounded disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <p className="text-sm text-red-600 mt-6">
              Important: UTR ya screenshot ko payment proof mat samajhna.
              Approve sirf tab karna jab actual amount PhonePe, GPay ya
              bank statement mein credit confirm ho.
            </p>
                      {/* MANUAL HELP & SUPPORT */}
          <div className="mt-10 border-t pt-8">
            <SupportTickets />
          </div>
          </div>

          <button
            onClick={logout}
            className="mt-8 bg-red-600 text-white px-6 py-2 rounded"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Admin;
