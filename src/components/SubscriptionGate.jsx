
import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import API from "../services/api";

export default function SubscriptionGate({ children }) {
  const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkSubscription = async () => {
      setChecking(true);

      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      // Public visitors can access public pages.
      if (!token) {
        if (!cancelled) {
          setHasAccess(true);
          setChecking(false);
        }
        return;
      }

      let user = {};

      try {
        user = JSON.parse(
          localStorage.getItem("user") || "{}"
        );
      } catch {
        user = {};
      }

      const role = String(user.role || "").toLowerCase();

      // Owner/Admin bypass
      if (role === "owner" || role === "admin") {
        if (!cancelled) {
          setHasAccess(true);
          setChecking(false);
        }
        return;
      }

      // Subscription page must remain accessible.
      if (location.pathname === "/subscription") {
        if (!cancelled) {
          setHasAccess(true);
          setChecking(false);
        }
        return;
      }

      try {
        const res = await API.get("/api/subscription/status");
        const subscription = res.data?.subscription;

        const endDate = subscription?.endDate
          ? new Date(subscription.endDate)
          : null;

        const active =
          subscription?.status === "active" &&
          endDate &&
          !Number.isNaN(endDate.getTime()) &&
          endDate > new Date();

        if (!cancelled) {
          setHasAccess(Boolean(active));
          setChecking(false);
        }
      } catch (error) {
        console.error("Subscription check failed:", error);

        if (!cancelled) {
          setHasAccess(false);
          setChecking(false);
        }
      }
    };

    checkSubscription();

    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        Checking subscription...
      </div>
    );
  }

  if (!hasAccess) {
    return <Navigate to="/subscription" replace />;
  }

  return children;
}
