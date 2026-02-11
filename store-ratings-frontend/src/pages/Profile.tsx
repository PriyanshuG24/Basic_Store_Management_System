import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { apiMe, apiUpdatePassword } from "@/api/auth.api";
import { useAuth } from "../auth/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UserRound, Mail, MapPin, Shield, ArrowRight } from "lucide-react";

type MeUser = {
    id: number;
    username: string;
    email: string;
    address: string;
    role: "user" | "admin" | "store_owner";
};

export default function Profile() {
    const navigate = useNavigate();
    const { login, user: authUser } = useAuth();

    const [loading, setLoading] = useState(true);
    const [me, setMe] = useState<MeUser | null>(null);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

    const canUpdatePassword =
        newPassword.trim().length >= 8 &&
        currentPassword.trim() &&
        !isUpdatingPassword;

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canUpdatePassword) {
            toast.error("Please fill all fields properly", {
                description: "New password must be at least 8 characters",
            });
            return;
        }

        setIsUpdatingPassword(true);
        setPasswordError("");

        try {
            await apiUpdatePassword({
                password: currentPassword.trim(),
                newPassword: newPassword.trim(),
            });

            toast.success("Password updated successfully");
            setCurrentPassword("");
            setNewPassword("");
            setShowPasswordForm(false);
        } catch (e: any) {
            const errorMessages = e.response.data.error.details
                .map((detail: any) => detail.message)
                .join(", ");
            toast.error("Failed to update Password user", {
                description: errorMessages || "Password requirements not met",
            });
            setPasswordError(errorMessages);
        } finally {
            setIsUpdatingPassword(false);
        }
    };

    const dashboardPath = useMemo(() => {
        if (!me) return "/login";
        if (me.role === "admin") return "/admin/dashboard";
        if (me.role === "store_owner") return "/store/dashboard";
        return "/user/stores";
    }, [me]);

    useEffect(() => {
        let mounted = true;
        async function load() {
            setLoading(true);
            try {
                const res = await apiMe();
                if (!mounted) return;
                setMe(res.data.user);
                if (!authUser || authUser.id !== res.data.user.id) {
                    login({
                        accessToken: localStorage.getItem("accessToken") || "",
                        user: res.data.user,
                    });
                }

                toast.success(res.message || "Profile loaded");
            } catch (e: any) {
                toast.error("Failed to load profile", {
                    description:
                        e?.response?.data?.message || "Please login again.",
                });
                navigate("/login", { replace: true });
            } finally {
                if (mounted) setLoading(false);
            }
        }

        load();
        return () => {
            mounted = false;
        };
    }, [navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white px-4 py-10">
            <div className="mx-auto max-w-3xl">
                {loading ? (
                    <Card className="border bg-white shadow-sm">
                        <CardHeader>
                            <Skeleton className="h-7 w-40" />
                            <Skeleton className="mt-2 h-4 w-64" />
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-10 w-48" />
                        </CardContent>
                    </Card>
                ) : !me ? (
                    <Card className="border bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle>Profile</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm text-muted-foreground">
                            No profile data.
                        </CardContent>
                    </Card>
                ) : (
                    <Card className="border bg-white shadow-sm">
                        <CardHeader className="space-y-1">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <CardTitle className="text-2xl tracking-tight">
                                        Profile
                                    </CardTitle>
                                    <p className="text-sm text-muted-foreground">
                                        Your account details.
                                    </p>
                                </div>
                                <Badge
                                    variant="secondary"
                                    className="capitalize"
                                >
                                    {me.role.replace("_", " ")}
                                </Badge>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-5">
                            <Separator />

                            <div className="grid gap-3">
                                <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                                    <UserRound className="h-5 w-5 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">
                                            Username
                                        </p>
                                        <p className="font-medium truncate">
                                            {me.username}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                                    <Mail className="h-5 w-5 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">
                                            Email
                                        </p>
                                        <p className="font-medium truncate">
                                            {me.email}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                                    <MapPin className="h-5 w-5 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">
                                            Address
                                        </p>
                                        <p className="font-medium">
                                            {me.address}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 rounded-lg border bg-muted/20 p-3">
                                    <Shield className="h-5 w-5 text-muted-foreground" />
                                    <div className="min-w-0">
                                        <p className="text-xs text-muted-foreground">
                                            Role
                                        </p>
                                        <p className="font-medium capitalize">
                                            {me.role.replace("_", " ")}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <Separator />

                            {/* Password Change Section */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-semibold">
                                        Change Password
                                    </h3>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            setShowPasswordForm(
                                                !showPasswordForm,
                                            )
                                        }
                                    >
                                        {showPasswordForm
                                            ? "Cancel"
                                            : "Change Password"}
                                    </Button>
                                </div>

                                {showPasswordForm && (
                                    <form
                                        onSubmit={handleUpdatePassword}
                                        className="space-y-4"
                                    >
                                        {passwordError && (
                                            <Alert variant="destructive">
                                                <AlertDescription>
                                                    {passwordError}
                                                </AlertDescription>
                                            </Alert>
                                        )}

                                        <div className="space-y-2">
                                            <div className="space-y-2">
                                                <Label htmlFor="currentPassword">
                                                    Current Password
                                                </Label>
                                                <Input
                                                    id="currentPassword"
                                                    type="password"
                                                    placeholder="Enter current password"
                                                    value={currentPassword}
                                                    onChange={(e) => {
                                                        setCurrentPassword(
                                                            e.target.value,
                                                        );
                                                        if (passwordError)
                                                            setPasswordError(
                                                                "",
                                                            );
                                                    }}
                                                    autoComplete="current-password"
                                                    required
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="newPassword">
                                                    New Password
                                                </Label>
                                                <Input
                                                    id="newPassword"
                                                    type="password"
                                                    placeholder="Enter new password (min 8 chars)"
                                                    value={newPassword}
                                                    onChange={(e) => {
                                                        setNewPassword(
                                                            e.target.value,
                                                        );
                                                        if (passwordError)
                                                            setPasswordError(
                                                                "",
                                                            );
                                                    }}
                                                    autoComplete="new-password"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <Button
                                            className="w-full"
                                            disabled={!canUpdatePassword}
                                        >
                                            {isUpdatingPassword
                                                ? "Updating..."
                                                : "Update Password"}
                                        </Button>
                                    </form>
                                )}
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <Button
                                    className="w-full sm:w-auto"
                                    onClick={() => {
                                        navigate(dashboardPath);
                                    }}
                                >
                                    Go to dashboard{" "}
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>

                                <Button
                                    variant="outline"
                                    className="w-full sm:w-auto"
                                    onClick={() => navigate(-1)}
                                >
                                    Back
                                </Button>
                            </div>

                            <p className="text-xs text-muted-foreground">
                                User ID:{" "}
                                <span className="font-medium text-foreground">
                                    {me.id}
                                </span>
                            </p>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
