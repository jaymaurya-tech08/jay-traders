
import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import App from "./App";
import CatalogManagement from "./pages/admin/catalog/CatalogManagement";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import VerifyEmail from "./pages/auth/VerifyEmail";

import Profile from "./pages/customer/Profile";
import Shop from "./pages/storefront/Shop";
import ProductDetail from "./pages/storefront/ProductDetail";
import AdminCustomers from "./pages/admin/customers/AdminCustomers";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AdminRoute from "./components/auth/AdminRoute";

import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/products/AdminProducts";
import AdminProductForm from "./pages/admin/products/AdminProductForm";
import AdminOrders from "./pages/admin/orders/AdminOrders";
import Cart from "./pages/storefront/Cart";
import StorefrontLayout from "./layouts/StorefrontLayout";
import Wishlist from "./pages/storefront/Wishlist";
import Checkout from "./pages/storefront/Checkout";
import OrderSuccess from "./pages/storefront/OrderSuccess";
import CustomerLayout from "./layouts/CustomerLayout";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import Addresses from "./pages/customer/Addresses";
import MyOrders from "./pages/customer/MyOrders";
import OrderDetails from "./pages/customer/OrderDetails";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Storefront */}
        <Route path="/" element={<App />} />

        {/* Public authentication */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />
        <Route
          path="/reset-password/:uid/:token"
          element={<ResetPassword />}
        />
        <Route
          path="/verify-email/:uid/:token"
          element={<VerifyEmail />}
        />

        {/* Public shopping pages */}
       <Route element={<StorefrontLayout />}>
  <Route path="/shop" element={<Shop />} />

  <Route
    path="/product/:slug"
    element={<ProductDetail />}
  />

  <Route path="/cart" element={<Cart />} />

  <Route path="/wishlist" element={<Wishlist />} />
</Route>
        {/* Protected customer pages */}
        
          
        <Route element={<ProtectedRoute />}>
  {/* Customer account */}
  <Route element={<CustomerLayout />}>
    <Route
      path="/account/dashboard"
      element={<CustomerDashboard />}
    />

    <Route
      path="/account/addresses"
      element={<Addresses />}
    />

    <Route
      path="/account/orders"
      element={<MyOrders />}
    />

    <Route
      path="/account/orders/:orderNumber"
      element={<OrderDetails />}
    />
  </Route>

  {/* Existing profile */}
  <Route path="/account" element={<Profile />} />

  {/* Checkout */}
  <Route path="/checkout" element={<Checkout />} />

  <Route
    path="/order-success"
    element={<OrderSuccess />}
  />
</Route>
       

        {/* Protected administrator pages */}
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Dashboard />} />

            {/* Product management */}
            <Route
              path="products"
              element={<AdminProducts />}
            />

            <Route
              path="products/new"
              element={<AdminProductForm />}
            />
            <Route
  path="categories-brands"
  element={<CatalogManagement />}
/>

            <Route
              path="products/:id/edit"
              element={<AdminProductForm />}
            />
              <Route
      path="customers"
      element={<AdminCustomers />}
    />
    <Route
  path="orders"
  element={<AdminOrders />}
/>
          </Route>
        </Route>
        

        {/* Not found */}
        <Route
          path="*"
          element={
            <div className="flex min-h-screen items-center justify-center">
              <div className="text-center">
                <h1 className="text-4xl font-bold text-brand">
                  404
                </h1>

                <p className="mt-2 text-text-secondary">
                  Page not found.
                </p>

                <a
                  href="/"
                  className="mt-4 inline-block font-semibold text-accent"
                >
                  Return Home
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
