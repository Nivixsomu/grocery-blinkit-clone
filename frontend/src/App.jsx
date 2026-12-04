import { Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { LocationProvider } from "./context/LocationContext";

// ── Auth & Onboarding pages ─────────────────────────────────
import Welcome        from "./pages/Welcome";
import Login          from "./pages/Login";
import Register       from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword  from "./pages/ResetPassword";

// ── Customer pages ──────────────────────────────────────────
import CustomerHome   from "./pages/customer/Home";
import Explore        from "./pages/customer/Explore";
import ProductDetails from "./pages/customer/ProductDetails";
import Favourites     from "./pages/customer/Favourites";
import Account        from "./pages/customer/Account";
import Cart           from "./pages/customer/Cart";
import Checkout       from "./pages/customer/Checkout";
import Success        from "./pages/customer/Success";
import OrderFailed    from "./pages/customer/OrderFailed";
import MyOrders       from "./pages/customer/MyOrders";

// ── Vendor pages ────────────────────────────────────────────
import VendorDashboard from "./pages/vendor/VendorDashboard";
import AddProduct      from "./pages/vendor/AddProduct";
import MyProducts      from "./pages/vendor/MyProducts";
import EditProduct     from "./pages/vendor/EditProduct";
import VendorOrders    from "./pages/vendor/VendorOrders";

// ── Admin pages ─────────────────────────────────────────────
import AdminDashboard  from "./pages/admin/Dashboard";
import PendingProducts from "./pages/admin/PendingProducts";
import Vendors         from "./pages/admin/Vendors";
import Customers       from "./pages/admin/Customers";
import Orders          from "./pages/admin/Orders";
import DeliveryAgents  from "./pages/admin/DeliveryAgents";

// ── Delivery pages ──────────────────────────────────────────
import DeliveryHome   from "./pages/delivery/DeliveryHome";
import DeliveryOrders from "./pages/delivery/Orders";
import VerifyOTP      from "./pages/delivery/VerifyOTP";

// ── Layouts ─────────────────────────────────────────────────
import VendorLayout from "./layouts/VendorLayout";
import AdminLayout  from "./layouts/AdminLayout";

// ── Utility pages ───────────────────────────────────────────
import QRCode from "./pages/QRCode";

function App() {
  return (
    <LocationProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          style: { borderRadius: "12px", fontFamily: "Inter, sans-serif", fontSize: "14px" },
          success: { iconTheme: { primary: "#16a34a", secondary: "#fff" } },
        }}
      />
      <Routes>

        {/* ── AUTH & ONBOARDING ────────────────────── */}
        <Route path="/"                 element={<Welcome />} />
        <Route path="/welcome"          element={<Welcome />} />
        <Route path="/login"            element={<Login />} />
        <Route path="/register"         element={<Register />} />
        <Route path="/forgot-password"  element={<ForgotPassword />} />
        <Route path="/reset-password"   element={<ResetPassword />} />

        {/* ── CUSTOMER ─────────────────────────────── */}
        <Route path="/customer"             element={<CustomerHome />} />
        <Route path="/customer/home"        element={<CustomerHome />} />
        <Route path="/customer/explore"     element={<Explore />} />
        <Route path="/customer/product/:id" element={<ProductDetails />} />
        <Route path="/customer/favourites"  element={<Favourites />} />
        <Route path="/customer/account"     element={<Account />} />
        <Route path="/customer/cart"        element={<Cart />} />
        <Route path="/customer/checkout"    element={<Checkout />} />
        <Route path="/customer/success"     element={<Success />} />
        <Route path="/customer/order-failed" element={<OrderFailed />} />
        <Route path="/customer/orders"      element={<MyOrders />} />

        {/* ── VENDOR (with sidebar layout) ─────────── */}
        <Route element={<VendorLayout />}>
          <Route path="/vendor/dashboard"   element={<VendorDashboard />} />
          <Route path="/vendor/add-product" element={<AddProduct />} />
          <Route path="/vendor/products"    element={<MyProducts />} />
          <Route path="/vendor/edit/:id"    element={<EditProduct />} />
          <Route path="/vendor/orders"      element={<VendorOrders />} />
        </Route>

        {/* ── ADMIN (with sidebar layout) ──────────── */}
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard"        element={<AdminDashboard />} />
          <Route path="/admin/pending-products" element={<PendingProducts />} />
          <Route path="/admin/vendors"          element={<Vendors />} />
          <Route path="/admin/customers"        element={<Customers />} />
          <Route path="/admin/orders"           element={<Orders />} />
          <Route path="/admin/delivery-agents"  element={<DeliveryAgents />} />
        </Route>

        {/* ── DELIVERY AGENT ───────────────────────── */}
        <Route path="/delivery/home"          element={<DeliveryHome />} />
        <Route path="/delivery/orders"        element={<DeliveryOrders />} />
        <Route path="/delivery/verify/:orderId" element={<VerifyOTP />} />

        {/* ── UTILITY ──────────────────────────────── */}
        <Route path="/qr"  element={<QRCode />} />
        <Route path="/qr-code" element={<QRCode />} />

      </Routes>
    </LocationProvider>
  );
}

export default App;
