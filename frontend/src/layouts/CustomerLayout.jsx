
import { Outlet } from "react-router-dom";
import CustomerSidebar from "../components/customer/CustomerSidebar";

export default function CustomerLayout() {
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#fafafa] px-3 py-6 sm:px-5 sm:py-10 md:py-14">
      <div className="mx-auto w-full max-w-7xl">
        <div className="mb-6 sm:mb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-400 sm:text-xs">
            JAY TRADERS
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-950 sm:text-3xl">
            My Account
          </h1>

          <p className="mt-2 max-w-xl text-xs leading-6 text-gray-500 sm:text-sm">
            Manage your profile, orders and delivery addresses.
          </p>
        </div>

        <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-7">
          <CustomerSidebar />

          <section className="min-w-0">
            <Outlet />
          </section>
        </div>
      </div>
    </main>
  );
}
