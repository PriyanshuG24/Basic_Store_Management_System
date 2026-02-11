import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiAdminGetStores } from "@/api/admin.api";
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

type Store = {
    id: number;
    store_owner_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
    store_avg_rating?: string | number;
};

type StoresResponse = { message?: string; stores: Store[] };

export default function AdminStores() {
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState<Store[]>([]);

    const loadStores = async () => {
        setLoading(true);
        try {
            const res: StoresResponse = await apiAdminGetStores();
            setStores(res.stores || []);
        } catch (e: any) {
            toast.error("Failed to load stores", {
                description: e?.response?.data?.error?.message || "Try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStores();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight">
                            All Stores
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Stores created in the system.
                        </p>
                    </div>
                    <Button onClick={loadStores} disabled={loading}>
                        Refresh
                    </Button>
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 py-8">
                <Card className="border bg-white shadow-sm">
                    <CardHeader>
                        <CardTitle>Stores</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="space-y-3">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        ) : stores.length === 0 ? (
                            <div className="text-sm text-muted-foreground">
                                No stores found.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>ID</TableHead>
                                            <TableHead>Store</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Owner ID</TableHead>
                                            <TableHead>Avg Rating</TableHead>
                                            <TableHead>Address</TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {stores.map((s) => (
                                            <TableRow key={s.id}>
                                                <TableCell>{s.id}</TableCell>
                                                <TableCell className="font-medium">
                                                    {s.store_name}
                                                </TableCell>
                                                <TableCell>
                                                    {s.store_email}
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">
                                                        {s.store_owner_id}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {Number(
                                                        s.store_avg_rating ?? 0,
                                                    ).toFixed(2)}
                                                </TableCell>
                                                <TableCell className="max-w-[320px] truncate">
                                                    {s.store_address}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
