
import { Link } from "react-router-dom";

function AuthLayout({ title, subtitle, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 block text-center">
          <span className="text-3xl font-extrabold tracking-tight text-brand">
            JAY <span className="text-accent">TRADERS</span>
          </span>
          <span className="mt-1 block text-xs uppercase tracking-[0.25em] text-text-secondary">
            Your Trusted Store
          </span>
        </Link>

        <div className="rounded-2xl border border-border bg-white p-7 shadow-sm sm:p-9">
          <h1 className="text-2xl font-bold text-brand">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-text-secondary">
            {subtitle}
          </p>

          <div className="mt-7">{children}</div>
        </div>

        <p className="mt-6 text-center text-xs text-text-secondary">
          © {new Date().getFullYear()} JAY TRADERS. All rights reserved.
        </p>
      </div>
    </main>
  );
}

export default AuthLayout;
