import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiAdminGetUsers, apiAdminGetUserById } from "@/api/admin.api";

// shadcn
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import type { User } from "@/types/admin.type";

type UsersResponse = { message?: string; users: User[] };
type UserByIdResponse = { message?: string; user: User };

function safeDate(v?: string) {
    if (!v) return "-";
    try {
        return new Date(v).toLocaleString();
    } catch {
        return v;
    }
}

export default function AdminUsers() {
    const [loading, setLoading] = useState(false);
    const [users, setUsers] = useState<User[]>([]);

    const [open, setOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res: UsersResponse = await apiAdminGetUsers();
            setUsers(res.users || []);
        } catch (e: any) {
            toast.error("Failed to load users", {
                description: e?.response?.data?.message || "Try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const openUserDialog = async (id: number) => {
        setOpen(true);
        setSelectedUser(null);
        setDetailLoading(true);

        try {
            const res: UserByIdResponse = await apiAdminGetUserById(id);
            setSelectedUser(res.user);
        } catch (e: any) {
            toast.error("Failed to load uesr details", {
                description: e?.response?.data?.error?.message || "Try again.",
            });
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            All Users
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Click any user to view details.
                        </p>
                    </div>
                    <Button onClick={loadUsers} disabled={loading}>
                        Refresh
                    </Button>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 py-8">
                <Card className="border bg-white shadow-sm">
                    <CardHeader>
                        <CardTitle>Users</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-3">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        ) : users.length === 0 ? (
                            <div className="text-sm text-muted-foreground">
                                No users found.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID</TableHead>
                                            <TableHead>Username</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Role</TableHead>
                                            <TableHead className="text-right">
                                                Action
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {users.map((u) => (
                                            <TableRow
                                                key={u.id}
                                                className="cursor-pointer"
                                            >
                                                <TableCell>{u.id}</TableCell>
                                                <TableCell className="font-medium">
                                                    {u.username}
                                                </TableCell>
                                                <TableCell>{u.email}</TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">
                                                        {u.role}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() =>
                                                            openUserDialog(u.id)
                                                        }
                                                    >
                                                        View
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Details Dialog */}
                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>User Details</DialogTitle>
                        </DialogHeader>

                        {detailLoading ? (
                            <div className="space-y-3">
                                <Skeleton className="h-5 w-1/2" />
                                <Skeleton className="h-5 w-3/4" />
                                <Skeleton className="h-5 w-full" />
                            </div>
                        ) : !selectedUser ? (
                            <div className="text-sm text-muted-foreground">
                                No data.
                            </div>
                        ) : (
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        ID
                                    </span>
                                    <span className="font-medium">
                                        {selectedUser.id}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Username
                                    </span>
                                    <span className="font-medium">
                                        {selectedUser.username}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Email
                                    </span>
                                    <span className="font-medium">
                                        {selectedUser.email}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Role
                                    </span>
                                    <Badge variant="secondary">
                                        {selectedUser.role}
                                    </Badge>
                                </div>
                                {selectedUser.role === "store_owner" && (
                                    <div className="flex items-center justify-between">
                                        <span className="text-muted-foreground">
                                            Total Stores
                                        </span>
                                        <Badge variant="outline">
                                            {selectedUser.stores?.length || 0}{" "}
                                            stores
                                        </Badge>
                                    </div>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Address
                                    </span>
                                    <span className="font-medium text-right max-w-[60%]">
                                        {selectedUser.address}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Created
                                    </span>
                                    <span className="font-medium">
                                        {safeDate(selectedUser.created_at)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">
                                        Updated
                                    </span>
                                    <span className="font-medium">
                                        {safeDate(selectedUser.updated_at)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
}
