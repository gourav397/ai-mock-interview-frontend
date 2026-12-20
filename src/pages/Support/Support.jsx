import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://ai-mock-interview-backend-ymuh.onrender.com"
).replace(/\/$/, "");

const CATEGORIES = [
  "Login & Account",
  "Subscription & Payment",
  "Practice Test",
  "AI Interview",
  "Quiz Battle",
  "Resume Upload",
  "Technical Issue",
  "Other",
];

const getToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token") ||
  "";

const STATUS = {
  pending: {
    label: "Pending",
    color: "bg-yellow-100 text-yellow-800",
  },
  in_progress: {
    label: "In Progress",
    color: "bg-blue-100 text-blue-800",
  },
  resolved: {
    label: "Resolved",
    color: "bg-green-100 text-green-800",
  },
};

export default function Support() {
  const [category, setCategory] = useState("Other");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [screenshot, setScreenshot] = useState(null);

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = getToken();

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/support/my-tickets`,
        { headers }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load support requests.");
      }

      setTickets(data.tickets || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  const handleScreenshot = (file) => {
    setError("");
    setScreenshot(null);

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WEBP screenshots are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be 5 MB or smaller.");
      return;
    }

    setScreenshot(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError("Please login first to submit a support request.");
      return;
    }

    if (!subject.trim() || !message.trim()) {
      setError("Please enter subject and problem description.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("category", category);
      formData.append("subject", subject.trim());
      formData.append("message", message.trim());

      if (screenshot) {
        formData.append("screenshot", screenshot);
      }

      const response = await fetch(
        `${API_URL}/api/support/submit`,
        {
          method: "POST",
          headers,
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit request.");
      }

      setSubject("");
      setMessage("");
      setCategory("Other");
      setScreenshot(null);

      const fileInput = document.getElementById("support-screenshot");
      if (fileInput) fileInput.value = "";

      setSuccess("Your support request has been submitted successfully.");

      await loadTickets();
    } catch (err) {
      setError(err.message || "Unable to submit support request.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Help & Support
          </h1>

          <p className="mt-2 text-gray-600">
            Facing a problem? Submit your issue and our team will review it.
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Submit Form */}
        <div className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Submit a Problem
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Problem Category
              </label>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none focus:border-blue-500"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Subject
              </label>

              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={150}
                required
                placeholder="Example: Unable to start practice test"
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Describe Your Problem
              </label>

              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={5000}
                required
                rows={5}
                placeholder="Explain what problem you are facing..."
                className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />

              <p className="mt-1 text-right text-xs text-gray-500">
                {message.length}/5000
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Attach Screenshot (Optional)
              </label>

              <input
                id="support-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) =>
                  handleScreenshot(e.target.files?.[0])
                }
                className="block w-full rounded-lg border border-gray-300 p-3 text-sm"
              />

              <p className="mt-1 text-xs text-gray-500">
                JPG, PNG or WEBP. Maximum size 5 MB.
              </p>

              {screenshot && (
                <p className="mt-2 text-sm text-green-700">
                  Selected: {screenshot.name}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {submitting ? "Submitting..." : "Submit Problem"}
            </button>

          </form>
        </div>

        {/* My Tickets */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-gray-900">
              My Support Requests
            </h2>

            <button
              type="button"
              onClick={loadTickets}
              disabled={loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading your support requests...
            </p>
          ) : tickets.length === 0 ? (
            <div className="rounded-lg bg-gray-50 py-10 text-center">
              <p className="font-medium text-gray-700">
                No support requests yet.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Your submitted problems will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((ticket) => {
                const status =
                  STATUS[ticket.status] || STATUS.pending;

                return (
                  <div
                    key={ticket._id}
                    className="rounded-xl border border-gray-200 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {ticket.subject}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {ticket.category}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap text-sm text-gray-700">
                      {ticket.message}
                    </p>

                   {ticket.screenshot?.url && (
  <ProtectedScreenshot
    ticketId={ticket._id}
    token={token}
    label="View Attached Screenshot"
  />
)}

                    {ticket.adminReply && (
                      <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
                        <p className="mb-1 text-sm font-semibold text-blue-900">
                          Admin Reply
                        </p>

                        <p className="whitespace-pre-wrap text-sm text-blue-800">
                          {ticket.adminReply}
                        </p>
                      </div>
                    )}

                    <p className="mt-4 text-xs text-gray-500">
                      Submitted: {formatDate(ticket.createdAt)}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
function ProtectedScreenshot({ ticketId, token, label }) {
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let objectUrl = "";

    const loadImage = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/support/tickets/${ticketId}/screenshot`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Screenshot load nahi hua.");
        }

        const blob = await response.blob();
        objectUrl = URL.createObjectURL(blob);
        setImageUrl(objectUrl);
      } catch (err) {
        setError(err.message);
      }
    };

    loadImage();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [ticketId, token]);

  if (error) {
    return <p className="mt-3 text-sm text-red-600">{error}</p>;
  }

  if (!imageUrl) {
    return <p className="mt-3 text-sm text-gray-500">Loading screenshot...</p>;
  }

  return (
    <a
      href={imageUrl}
      target="_blank"
      rel="noreferrer"
      className="mt-3 inline-block text-sm font-medium text-blue-600 hover:underline"
    >
      {label}
    </a>
  );
}
