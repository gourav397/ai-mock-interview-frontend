
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await API.post("/api/auth/login", formData);

      const token = res.data.token;
      const user = res.data.user;

      localStorage.setItem("token", token);

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...user,
          token,
        })
      );

      const role = String(user?.role || "student").toLowerCase();

      if (role === "owner" || role === "admin") {
        localStorage.setItem("alex_owner", "true");
        alert("Login Successful");
        navigate(role === "admin" ? "/admin" : "/dashboard");
        return;
      }

      localStorage.removeItem("alex_owner");

      // Student subscription status check
      try {
        const statusRes = await API.get("/api/subscription/status");

        const subscription = statusRes.data?.subscription;

        const endDate = subscription?.endDate
          ? new Date(subscription.endDate)
          : null;

        const isPremiumActive =
          subscription?.status === "active" &&
          endDate &&
          !Number.isNaN(endDate.getTime()) &&
          endDate > new Date();

        alert("Login Successful");

        if (isPremiumActive) {
          navigate("/dashboard");
        } else {
          navigate("/subscription");
        }
      } catch (statusError) {
        console.error(
          "Subscription status check failed:",
          statusError.response?.data || statusError.message
        );

        // Status unavailable: send student to subscription page.
        navigate("/subscription");
      }
    } catch (error) {
      alert(error.response?.data?.message || "Login Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-center">
          Welcome Back
        </h1>

        <p className="text-center text-gray-500 mt-2">
          Login to continue
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full mt-2 px-4 py-3 border rounded-lg"
            />
          </div>

          <div>
            <div className="flex justify-between items-center">
              <label>Password</label>

              <Link
                to="/forgot-password"
                className="text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Forgot Password?
              </Link>
            </div>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full mt-2 px-4 py-3 border rounded-lg"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 rounded-lg font-semibold"
          >
            {loading ? "Checking Account..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
