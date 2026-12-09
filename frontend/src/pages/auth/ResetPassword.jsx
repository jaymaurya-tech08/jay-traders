
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import AuthLayout from "../../components/auth/AuthLayout";
import Button from "../../components/ui/Button";

function ResetPassword() {
  const { uid, token } = useParams();

  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await api.post("auth/reset-password/", {
        uid,
        token,
        password,
        password_confirm: passwordConfirm,
      });

      setMessage(response.data.message);
    } catch (err) {
      const data = err.response?.data;
      setError(
        Array.isArray(data?.message)
          ? data.message.join(", ")
          : data?.message || "Password reset failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Choose a new password for your account."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {message && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand">
            New Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-button border border-border px-4 py-3 text-sm outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-brand">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            value={passwordConfirm}
            onChange={(e) => setPasswordConfirm(e.target.value)}
            className="w-full rounded-button border border-border px-4 py-3 text-sm outline-none focus:border-accent"
          />
        </div>

        <Button block type="submit" disabled={loading}>
          {loading ? "Updating..." : "Reset Password"}
        </Button>
      </form>

      {message && (
        <Link to="/login" className="mt-5 block text-center text-sm font-semibold text-accent">
          Go to Login
        </Link>
      )}
    </AuthLayout>
  );
}

export default ResetPassword;
