
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "../services/api";

const SubscriptionContext = createContext({
  hasAccess: false,
  checking: true,
});

export const useSubscription = () => {
  return useContext(SubscriptionContext);
};

export default function SubscriptionGate({ children }) {
  const [hasAccess, setHasAccess] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const checkSubscription = async () => {
      const token =
        localStorage.getItem("token") ||
        sessionStorage.getItem("token");

      if (!token) {
        if (!cancelled) {
          setHasAccess(false);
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

      if (role === "owner" || role === "admin") {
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
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{ hasAccess, checking }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}
