
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function AdminNavbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  }

  const displayName =
    user?.first_name ||
    user?.username ||
    "Administrator";

  const initials = displayName.charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] min-w-0 items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 sm:px-6 lg:px-8">
      {/* Left */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div className="min-w-0">
          <p className="truncate text-[10px] text-gray-400 sm:text-xs">
            JAY TRADERS / ADMIN
          </p>

          <h2 className="truncate text-base font-bold text-[#111827] sm:text-lg">
            Dashboard
          </h2>
        </div>
      </div>

      {/* Right */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
        <button
          type="button"
          aria-label="Notifications"
          title="Notifications"
          className="relative flex h-10 w-10 items-center justify-center rounded-xl text-gray-500 transition hover:bg-gray-100"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#c49a50]" />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((current) => !current)}
            aria-expanded={profileOpen}
            aria-label="Administrator profile menu"
            className="flex min-h-10 items-center gap-2 rounded-xl p-1.5 transition hover:bg-gray-100"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111827] text-sm font-bold text-[#c49a50]">
              {initials}
            </div>

            <div className="hidden max-w-32 text-left sm:block">
              <p className="truncate text-sm font-semibold text-gray-800">
                {displayName}
              </p>
              <p className="text-xs text-gray-400">
                Administrator
              </p>
            </div>

            <ChevronDown
              size={16}
              className="hidden text-gray-400 sm:block"
            />
          </button>

          {profileOpen && (
            <>
              <button
                type="button"
                aria-label="Close profile menu"
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setProfileOpen(false)}
              />

              <div className="absolute right-0 top-14 z-50 w-[min(240px,calc(100vw-24px))] rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
                <div className="border-b border-gray-100 px-3 py-2">
                  <p className="text-sm font-semibold text-gray-800">
                    {displayName}
                  </p>
                  <p className="break-all text-xs text-gray-400">
                    {user?.email}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  className="mt-1 flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
                >
                  <UserRound size={16} />
                  Admin account
                </button>

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={16} />
                  {loggingOut ? "Signing out..." : "Logout"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;
