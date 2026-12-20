
import { Link, useLocation, Navigate } from "react-router-dom";
import { CheckCircle2, Package, ShoppingBag } from "lucide-react";

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export default function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return <Navigate to="/shop" replace />;
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafafa] px-5 py-14">
      <section className="w-full max-w-2xl rounded-3xl border border-gray-200 bg-white p-7 text-center shadow-sm sm:p-12">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <CheckCircle2 size={42} className="text-green-600" />
        </div>

        <p className="mt-7 text-xs font-bold uppercase tracking-[0.25em] text-gray-400">
          JAY TRADERS
        </p>

        <h1 className="mt-3 text-3xl font-bold text-gray-950">
          Order placed successfully!
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          Thank you for shopping with JAY TRADERS. Your order has been received.
        </p>

        <div className="mt-8 rounded-2xl bg-gray-50 p-6 text-left">
          <div className="flex items-center gap-3">
            <Package size={22} className="text-gray-700" />
            <div>
              <p className="text-xs text-gray-500">Order number</p>
              <p className="mt-1 font-bold text-gray-950">
                {order.order_number}
              </p>
            </div>
          </div>

          <div className="mt-5 border-t border-gray-200 pt-5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Payment method</span>
              <span className="font-semibold text-gray-900">
                Cash on Delivery
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span className="text-gray-500">Payment status</span>
              <span className="font-semibold capitalize text-gray-900">
                {order.payment_status}
              </span>
            </div>

            <div className="mt-3 flex justify-between text-sm">
              <span className="text-gray-500">Order total</span>
              <span className="font-bold text-gray-950">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/account/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-950 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-gray-700"
          >
            View my orders
          </Link>

          <Link
            to="/shop"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 px-6 py-3.5 text-sm font-bold text-gray-800 transition hover:bg-gray-50"
          >
            <ShoppingBag size={17} />
            Continue shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
