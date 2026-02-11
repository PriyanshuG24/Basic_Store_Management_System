import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { RoleRoute } from "./routes/RoleRoute";
import Navbar from "./components/layout/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Unauthorized from "./pages/Unauthorized";
import NotFound from "./pages/NotFound";
import Stores from "./pages/users/Stores";
import StoreDashboard from "./pages/store_owner/StoreDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import StoreRatings from "./pages/store_owner/StoreRatings";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminStores from "./pages/admin/AdminStores";
import Profile from "./pages/Profile";
export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <TooltipProvider>
                    <Navbar />
                    <Toaster />
                    <Routes>
                        <Route
                            path="/"
                            element={<Navigate to="/login" replace />}
                        />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route
                            path="/unauthorized"
                            element={<Unauthorized />}
                        />
                        <Route element={<ProtectedRoute />}>
                            <Route path="/profile" element={<Profile />} />
                            <Route element={<RoleRoute roles={["admin"]} />}>
                                <Route
                                    path="/admin/dashboard"
                                    element={<AdminDashboard />}
                                />
                                <Route
                                    path="/admin/users"
                                    element={<AdminUsers />}
                                />
                                <Route
                                    path="/admin/stores"
                                    element={<AdminStores />}
                                />
                            </Route>
                            <Route element={<RoleRoute roles={["user"]} />}>
                                <Route
                                    path="/user/stores"
                                    element={<Stores />}
                                />
                            </Route>
                            <Route
                                element={<RoleRoute roles={["store_owner"]} />}
                            >
                                <Route
                                    path="/store/dashboard"
                                    element={<StoreDashboard />}
                                />
                                <Route
                                    path="/store/:storeId/ratings"
                                    element={<StoreRatings />}
                                />
                            </Route>
                        </Route>

                        <Route path="*" element={<NotFound />} />
                    </Routes>
                </TooltipProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
