import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
    apiAdminDashboard,
    apiAdminCreateUser,
    apiAdminCreateStore,
} from "@/api/admin.api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Users, Store, Star, Plus } from "lucide-react";
type DashboardResponse = {
    message?: string;
    data: {
        users: string;
        stores: string;
        ratings: string;
    };
};
export default function AdminDashboard() {
    const navigate = useNavigate();

    const [loadingStats, setLoadingStats] = useState(false);
    const [stats, setStats] = useState<DashboardResponse>({
        message: "",
        data: {
            users: "0",
            stores: "0",
            ratings: "0",
        },
    });

    const [cuLoading, setCuLoading] = useState(false);
    const [cuUsername, setCuUsername] = useState("");
    const [cuEmail, setCuEmail] = useState("");
    const [cuPassword, setCuPassword] = useState("");
    const [cuAddress, setCuAddress] = useState("");
    const [cuRole, setCuRole] = useState<"user" | "admin" | "store_owner">(
        "user",
    );
    const [csLoading, setCsLoading] = useState(false);
    const [csOwnerId, setCsOwnerId] = useState("");
    const [csName, setCsName] = useState("");
    const [csEmail, setCsEmail] = useState("");
    const [csAddress, setCsAddress] = useState("");

    const canCreateUser = useMemo(() => {
        return (
            cuUsername.trim() &&
            cuEmail.trim() &&
            cuPassword.trim().length >= 8 &&
            cuAddress.trim()
        );
    }, [cuUsername, cuEmail, cuPassword, cuAddress]);

    const canCreateStore = useMemo(() => {
        return (
            csOwnerId.trim() &&
            csName.trim() &&
            csEmail.trim() &&
            csAddress.trim()
        );
    }, [csOwnerId, csName, csEmail, csAddress]);

    const fetchDashboard = async () => {
        setLoadingStats(true);
        try {
            const res: DashboardResponse = await apiAdminDashboard();
            setStats(res);
        } catch (e: any) {
            console.log(e);
            toast.error("Failed to load dashboard stats", {
                description: e?.response?.data?.error?.message || "Try again.",
            });
        } finally {
            setLoadingStats(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const handleCreateUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canCreateUser) {
            toast.error("Please fill all fields properly", {
                description:
                    "Password should be at least 8 characters with 1 uppercase, 1 special character, and 1 digit.",
            });
            return;
        }

        try {
            setCuLoading(true);

            await apiAdminCreateUser({
                username: cuUsername.trim(),
                email: cuEmail.trim(),
                password: cuPassword,
                address: cuAddress.trim(),
                role: cuRole,
            });

            toast.success("User created", {
                description: `${cuUsername} created successfully.`,
            });

            setCuUsername("");
            setCuEmail("");
            setCuPassword("");
            setCuAddress("");
            setCuRole("user");
            fetchDashboard();
        } catch (e: any) {
            console.log(e);
            if (
                e?.response?.data?.error?.details &&
                Array.isArray(e.response.data.error.details)
            ) {
                const errorMessages = e.response.data.error.details
                    .map((detail: any) => detail.message)
                    .join(", ");
                toast.error("Failed to create user", {
                    description:
                        errorMessages || "Password requirements not met",
                });
            } else {
                toast.error("Failed to create user", {
                    description:
                        e?.response?.data?.error?.message || "Try again.",
                });
            }
        } finally {
            setCuLoading(false);
        }
    };

    const handleCreateStore = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canCreateStore) {
            toast.error("Please fill all fields properly");
            return;
        }

        const ownerIdNum = Number(csOwnerId);
        if (!Number.isFinite(ownerIdNum) || ownerIdNum <= 0) {
            toast.error("Invalid Store Owner ID");
            return;
        }

        try {
            setCsLoading(true);
            await apiAdminCreateStore({
                store_owner_id: ownerIdNum,
                store_name: csName.trim(),
                store_email: csEmail.trim(),
                store_address: csAddress.trim(),
            });

            toast.success("Store created", {
                description: `${csName} created successfully.`,
            });

            setCsOwnerId("");
            setCsName("");
            setCsEmail("");
            setCsAddress("");
            fetchDashboard();
        } catch (e: any) {
            console.log(e);
            toast.error("Failed to create store", {
                description:
                    e?.response?.data?.error?.message ||
                    e?.response?.data?.message ||
                    "Try again.",
            });
        } finally {
            setCsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 py-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Admin Dashboard
                            </h1>
                            <p className="text-sm text-muted-foreground">
                                Manage users and stores in one place.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => navigate("/admin/users")}
                            >
                                Show Users
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => navigate("/admin/stores")}
                            >
                                Show Stores
                            </Button>
                            <Button
                                onClick={fetchDashboard}
                                disabled={loadingStats}
                            >
                                Refresh
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
                {/* Stats */}
                <div className="grid gap-5 md:grid-cols-3">
                    <Card className="border bg-white shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-sm text-muted-foreground">
                                Total Users
                            </CardTitle>
                            <Users className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-semibold">
                                {loadingStats ? "…" : stats.data.users}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border bg-white shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-sm text-muted-foreground">
                                Total Stores
                            </CardTitle>
                            <Store className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-semibold">
                                {loadingStats ? "…" : stats.data.stores}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border bg-white shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0">
                            <CardTitle className="text-sm text-muted-foreground">
                                Total Ratings
                            </CardTitle>
                            <Star className="h-5 w-5 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-semibold">
                                {loadingStats ? "…" : stats.data.ratings}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Separator />

                {/* Forms */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Create User */}
                    <Card className="border bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                Create User
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleCreateUser}
                                className="space-y-4"
                            >
                                <div className="space-y-2">
                                    <Label>Username</Label>
                                    <Input
                                        value={cuUsername}
                                        onChange={(e) =>
                                            setCuUsername(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Email</Label>
                                    <Input
                                        value={cuEmail}
                                        onChange={(e) =>
                                            setCuEmail(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Password</Label>
                                    <Input
                                        type="password"
                                        value={cuPassword}
                                        onChange={(e) =>
                                            setCuPassword(e.target.value)
                                        }
                                        placeholder="Enter password"
                                    />
                                    <p className="text-xs text-muted-foreground">
                                        Password must be 8-16 characters with at
                                        least 1 uppercase letter, 1 special
                                        character, and 1 digit
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    <Label>Address</Label>
                                    <Input
                                        value={cuAddress}
                                        onChange={(e) =>
                                            setCuAddress(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Role</Label>
                                    <Select
                                        value={cuRole}
                                        onValueChange={(v: any) => setCuRole(v)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="user">
                                                user
                                            </SelectItem>
                                            <SelectItem value="store_owner">
                                                store_owner
                                            </SelectItem>
                                            <SelectItem value="admin">
                                                admin
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button className="w-full" disabled={cuLoading}>
                                    {cuLoading ? "Creating..." : "Create User"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="border bg-white shadow-sm">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Plus className="h-5 w-5" />
                                Create Store
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={handleCreateStore}
                                className="space-y-4"
                            >
                                <div className="space-y-2">
                                    <Label>Store Owner ID</Label>
                                    <Input
                                        value={csOwnerId}
                                        onChange={(e) =>
                                            setCsOwnerId(e.target.value)
                                        }
                                        placeholder="Example: 3"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Name</Label>
                                    <Input
                                        value={csName}
                                        onChange={(e) =>
                                            setCsName(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Email</Label>
                                    <Input
                                        value={csEmail}
                                        onChange={(e) =>
                                            setCsEmail(e.target.value)
                                        }
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Store Address</Label>
                                    <Input
                                        value={csAddress}
                                        onChange={(e) =>
                                            setCsAddress(e.target.value)
                                        }
                                    />
                                </div>

                                <Button className="w-full" disabled={csLoading}>
                                    {csLoading ? "Creating..." : "Create Store"}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
