import { Outlet } from "react-router-dom";
import CustomerSidebar from "../components/customer/CustomerSidebar";

export default function CustomerLayout() {
  return (
    <main className="min-h-screen bg-[#fafafa] px-5 py-10 md:py-14">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
            JAY TRADERS
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-950">
            My Account
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your profile, orders and delivery addresses.
          </p>
        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[260px_1fr]">
          <CustomerSidebar />

          <section className="min-w-0">
            <Outlet />
          </section>
        </div>
      </div>
    </main>
  );
}