
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Container from "../../components/ui/Container";
import Button from "../../components/ui/Button";
import { useAuth } from "../../context/AuthContext";

function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => ({
    username: user?.username || "",
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    phone_number: user?.phone_number || "",
  }));

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await updateProfile(form);
      setMessage("Your profile has been updated.");
    } catch (err) {
      setError(
        err.response?.data?.username?.[0] ||
          "Unable to update your profile."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <main className="min-h-screen bg-ivory py-12">
      <Container>
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-accent">
              Customer Account
            </p>
            <h1 className="mt-2 text-3xl font-bold text-brand">
              My Profile
            </h1>
          </div>

          <div className="flex gap-3">
            <Link
              to="/"
              className="rounded-button border border-border bg-white px-5 py-3 text-sm font-semibold text-brand"
            >
              Store Home
            </Link>

            <button
              onClick={handleLogout}
              className="rounded-button bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-accent"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
          <aside className="rounded-2xl border border-border bg-white p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand text-2xl font-bold text-white">
              {user?.username?.charAt(0)?.toUpperCase() || "U"}
            </div>

            <h2 className="mt-4 text-lg font-bold text-brand">
              {user?.username}
            </h2>

            <p className="mt-1 break-all text-sm text-text-secondary">
              {user?.email}
            </p>

            <p className="mt-4 text-xs font-semibold text-success">
              {user?.email_verified
                ? "Email verified"
                : "Email not verified"}
            </p>
          </aside>

          <section className="rounded-2xl border border-border bg-white p-6 sm:p-8">
            <h2 className="text-xl font-bold text-brand">
              Personal Information
            </h2>

            <p className="mt-2 text-sm text-text-secondary">
              Manage your basic account details.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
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

              <div className="grid gap-5 sm:grid-cols-2">
                {[
                  ["first_name", "First Name"],
                  ["last_name", "Last Name"],
                  ["username", "Username"],
                  ["phone_number", "Phone Number"],
                ].map(([name, label]) => (
                  <div key={name}>
                    <label
                      htmlFor={name}
                      className="mb-2 block text-sm font-semibold text-brand"
                    >
                      {label}
                    </label>

                    <input
                      id={name}
                      name={name}
                      value={form[name]}
                      onChange={handleChange}
                      className="w-full rounded-button border border-border px-4 py-3 text-sm outline-none focus:border-accent"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-brand"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full rounded-button border border-border bg-ivory px-4 py-3 text-sm text-text-secondary"
                />

                <p className="mt-2 text-xs text-text-secondary">
                  Email address cannot be changed here.
                </p>
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </section>
        </div>
      </Container>
    </main>
  );
}

export default Profile;
