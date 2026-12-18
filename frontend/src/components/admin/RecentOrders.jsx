
import { ArrowUpRight } from "lucide-react";

const orders = [
  {
    id: "#JT-1001",
    customer: "Rahul Sharma",
    date: "18 Dec 2026",
    amount: "₹2,499",
    status: "Delivered",
  },
  {
    id: "#JT-1002",
    customer: "Priya Verma",
    date: "18 Dec 2026",
    amount: "₹1,850",
    status: "Processing",
  },
  {
    id: "#JT-1003",
    customer: "Aman Gupta",
    date: "17 Dec 2026",
    amount: "₹3,200",
    status: "Pending",
  },
  {
    id: "#JT-1004",
    customer: "Neha Singh",
    date: "17 Dec 2026",
    amount: "₹999",
    status: "Cancelled",
  },
];

const statusStyles = {
  Delivered: "bg-green-50 text-green-700",
  Processing: "bg-blue-50 text-blue-700",
  Pending: "bg-amber-50 text-amber-700",
  Cancelled: "bg-red-50 text-red-600",
};

function RecentOrders() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5">
        <div>
          <h3 className="font-bold text-#111827">Recent Orders</h3>
          <p className="mt-1 text-xs text-gray-400">
            Latest customer orders
          </p>
        </div>

        <span className="rounded-lg bg-#c49a50/10 px-3 py-2 text-xs font-semibold text-#ad8540">
          Demo data
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-650px text-left">
          <thead className="bg-gray-50">
            <tr className="text-xs uppercase tracking-wider text-gray-400">
              <th className="px-5 py-4 font-semibold">Order ID</th>
              <th className="px-5 py-4 font-semibold">Customer</th>
              <th className="px-5 py-4 font-semibold">Date</th>
              <th className="px-5 py-4 font-semibold">Amount</th>
              <th className="px-5 py-4 font-semibold">Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {orders.map((order) => (
              <tr
                key={order.id}
                className="transition hover:bg-gray-50"
              >
                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-#111827">
                  {order.id}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                  {order.customer}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                  {order.date}
                </td>

                <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-800">
                  {order.amount}
                </td>

                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[order.status]}`}
                  >
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-gray-100 px-5 py-4">
        <p className="flex items-center gap-1 text-xs text-gray-400">
          Order management will be connected in Step 28.
          <ArrowUpRight size={13} />
        </p>
      </div>
    </div>
  );
}

export default RecentOrders;
