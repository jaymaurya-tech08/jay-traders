
import { useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";

function Register() {
  const { register } = useAuth();

  const [form, setForm] = useState({
    username: "",
    email: "",
    phone_number: "",
    password: "",
    password_confirm: "",
  });

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await register(form);
      setMessage(response.message);
      setForm({
        username: "",
        email: "",
        phone_number: "",
        password: "",
        password_confirm: "",
      });
    } catch (err) {
      const data = err.response?.data;
      setError(
        typeof data === "object"
          ? Object.entries(data)
              .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`)
              .join(" | ")
          : "Registration failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const fields = [
    { name: "username", label: "Username", type: "text" },
    { name: "email", label: "Email Address", type: "email" },
    { name: "phone_number", label: "Phone Number", type: "tel" },
    { name: "password", label: "Password", type: "password" },
    { name: "password_confirm", label: "Confirm Password", type: "password" },
  ];

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join JAY TRADERS and enjoy convenient shopping."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {fields.map((field) => (
          <div key={field.name}>
            <label className="mb-2 block text-sm font-semibold text-brand">
              {field.label}
            </label>
            <input
              name={field.name}
              type={field.type}
              required={field.name !== "phone_number"}
              value={form[field.name]}
              onChange={handleChange}
              className="w-full rounded-button border border-border px-4 py-3 text-sm outline-none focus:border-accent"
            />
          </div>
        ))}

        <Button block type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create Account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already registered?{" "}
        <Link to="/login" className="font-bold text-accent hover:underline">
          Sign In
        </Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
