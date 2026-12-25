import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminBookings from "./pages/AdminBookings.jsx";
import AdminOverview from "./pages/AdminOverview.jsx";
import AdminProperties from "./pages/AdminProperties.jsx";
import AdminUsers from "./pages/AdminUsers.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Home from "./pages/Home.jsx";
import NotFound from "./pages/NotFound.jsx";
import OwnerBookings from "./pages/OwnerBookings.jsx";
import OwnerProperties from "./pages/OwnerProperties.jsx";
import PropertyDetail from "./pages/PropertyDetail.jsx";
import PropertyForm from "./pages/PropertyForm.jsx";
import RenterBookings from "./pages/RenterBookings.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="properties/:id" element={<PropertyDetail />} />
        <Route path="login" element={<AuthPage key="login" mode="login" />} />
        <Route path="register" element={<AuthPage key="register" mode="register" />} />

        <Route element={<ProtectedRoute role="renter" />}>
          <Route path="bookings" element={<RenterBookings />} />
        </Route>

        <Route path="owner" element={<ProtectedRoute role="owner" />}>
          <Route path="properties" element={<OwnerProperties />} />
          <Route path="properties/new" element={<PropertyForm />} />
          <Route path="properties/:id/edit" element={<PropertyForm />} />
          <Route path="bookings" element={<OwnerBookings />} />
        </Route>

        <Route path="admin" element={<ProtectedRoute role="admin" />}>
          <Route index element={<AdminOverview />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="properties" element={<AdminProperties />} />
          <Route path="bookings" element={<AdminBookings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
