import { useEffect, useState } from "react";

const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://ai-mock-interview-backend-ymuh.onrender.com"
).replace(/\/$/, "");

const getToken = () =>
  localStorage.getItem("token") ||
  sessionStorage.getItem("token") ||
  "";

const STATUS = {
  pending: "Pending",
  in_progress: "In Progress",
  resolved: "Resolved",
};
export default function SupportTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");
  

  const loadTickets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/support/admin/all`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load tickets.");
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

  const updateTicket = async (ticketId, status, adminReply) => {
    try {
      setUpdating(ticketId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/support/admin/${ticketId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getToken()}`,
          },
          body: JSON.stringify({
            status,
            adminReply,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update ticket.");
      }

      setTickets((previous) =>
        previous.map((ticket) =>
          ticket._id === ticketId ? data.ticket : ticket
        )
      );
    } catch (err) {
      setError(err.message || "Unable to update ticket.");
    } finally {
      setUpdating("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const count = (status) =>
    tickets.filter((ticket) => ticket.status === status).length;

  if (loading) {
    return (
      <div className="p-6 text-center text-gray-500">
        Loading support tickets...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Help & Support Tickets
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Review and manage problems submitted by users.
          </p>
        </div>

        <button
          onClick={loadTickets}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Pending", count("pending"), "bg-yellow-50 text-yellow-800"],
          ["In Progress", count("in_progress"), "bg-blue-50 text-blue-800"],
          ["Resolved", count("resolved"), "bg-green-50 text-green-800"],
        ].map(([label, value, color]) => (
          <div key={label} className={`rounded-xl p-5 ${color}`}>
            <p className="text-sm font-medium">{label}</p>
            <p className="mt-2 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {tickets.length === 0 ? (
        <div className="rounded-xl border bg-white p-10 text-center text-gray-500">
          No support tickets submitted yet.
        </div>
      ) : (
        <div className="space-y-5">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket._id}
              ticket={ticket}
              updating={updating === ticket._id}
              onUpdate={updateTicket}
              formatDate={formatDate}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TicketCard({
  ticket,
  updating,
  onUpdate,
  formatDate,
}) {
  const [status, setStatus] = useState(ticket.status);
  const [reply, setReply] = useState(ticket.adminReply || "");

  const userName = ticket.user?.name || "Unknown User";
  const userEmail = ticket.user?.email || "No email";

  

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-gray-900">
            {ticket.subject}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            {ticket.category}
          </p>
        </div>

        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
          {STATUS[ticket.status] || ticket.status}
        </span>
      </div>

      <div className="mt-4 rounded-lg bg-gray-50 p-4">
        <p className="font-semibold text-gray-800">{userName}</p>
        <p className="text-sm text-gray-500">{userEmail}</p>
      </div>

      <div className="mt-4">
        <p className="text-sm font-semibold text-gray-700">
          Problem Description
        </p>

        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
          {ticket.message}
        </p>
      </div>

     {ticket.screenshot?.url && (
  <ProtectedScreenshot
    ticketId={ticket._id}
    token={getToken()}
    label="View User Screenshot"
  />
)}

      <p className="mt-3 text-xs text-gray-400">
        Submitted: {formatDate(ticket.createdAt)}
      </p>

      <div className="mt-5 border-t pt-5">
        <label className="mb-2 block text-sm font-semibold text-gray-700">
          Update Status
        </label>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-lg border border-gray-300 px-3 py-3"
        >
          <option value="pending">Pending</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
        </select>

        <label className="mb-2 mt-4 block text-sm font-semibold text-gray-700">
          Reply to User
        </label>

        <textarea
          rows={3}
          maxLength={5000}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write your response to the user..."
          className="w-full rounded-lg border border-gray-300 p-3"
        />

        <button
          disabled={updating}
          onClick={() =>
            onUpdate(ticket._id, status, reply)
          }
          className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {updating ? "Saving..." : "Save Update"}
        </button>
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
      className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:underline"
    >
      {label}
    </a>
  );
}