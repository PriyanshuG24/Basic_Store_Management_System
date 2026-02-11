import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiGetAllStores } from "@/api/store.api";
import { toast } from "sonner";
import { Search, Store as StoreIcon, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

type Store = {
    id: string;
    store_owner_id: string;
    store_name: string;
    store_email: string;
    store_address: string;
    store_avg_rating: string;
    created_at: string;
    updated_at: string;
};

type StoreListResponse = {
    message: string;
    stores: {
        data: Store[];
        page: number;
        limit: number;
        total: number;
        totalPages: number;
        hasNext: boolean;
        hasPrev: boolean;
    };
};

export default function StoreDashboard() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState<Store[]>([]);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 450);
        return () => clearTimeout(t);
    }, [search]);
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    useEffect(() => {
        let isMounted = true;

        async function load() {
            setLoading(true);
            try {
                const res: StoreListResponse = await apiGetAllStores({
                    q: debouncedSearch || undefined,
                    page,
                    limit: 10,
                });

                if (!isMounted) return;
                setStores(res.stores.data || []);
                setTotalPages(res.stores.totalPages || 1);
            } catch (e: any) {
                toast.error("Failed to load stores", {
                    description:
                        e?.response?.data?.message || "Please try again.",
                });
            } finally {
                if (isMounted) setLoading(false);
            }
        }

        load();
        return () => {
            isMounted = false;
        };
    }, [debouncedSearch, page]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-6xl px-4 py-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 rounded-xl border bg-white p-2 shadow-sm">
                                <StoreIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight">
                                    My Stores
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Click a store to view all user ratings.
                                </p>
                            </div>
                        </div>

                        <div className="relative w-full md:w-[420px]">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name or address..."
                                className="pl-9"
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="mx-auto max-w-6xl px-4 py-8">
                {loading ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Card key={i}>
                                <CardHeader>
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="mt-2 h-4 w-full" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-10 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : stores.length === 0 ? (
                    <Card className="mx-auto max-w-2xl">
                        <CardHeader>
                            <CardTitle>No stores found</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3 gap-2">
                            <p className="text-sm text-muted-foreground">
                                Try changing your search keyword.
                            </p>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => setSearch("")}
                                >
                                    Clear search
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            {stores.map((s) => {
                                const avg = Number(s.store_avg_rating || 0);

                                return (
                                    <Card
                                        key={s.id}
                                        className="border bg-white shadow-sm"
                                    >
                                        <CardHeader className="space-y-1">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <CardTitle className="line-clamp-1">
                                                        {s.store_name}
                                                    </CardTitle>
                                                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                                                        {s.store_address}
                                                    </p>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <Badge
                                                        variant="secondary"
                                                        className="gap-1"
                                                    >
                                                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                        {avg.toFixed(2)}
                                                    </Badge>
                                                </div>
                                            </div>

                                            <p className="text-xs text-muted-foreground">
                                                {s.store_email}
                                            </p>
                                        </CardHeader>

                                        <CardContent>
                                            <Button
                                                className="w-full"
                                                onClick={() =>
                                                    navigate(
                                                        `/store/${s.id}/ratings`,
                                                        {
                                                            state: {
                                                                storeName:
                                                                    s.store_name,
                                                            },
                                                        },
                                                    )
                                                }
                                            >
                                                View Ratings
                                            </Button>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>

                        {totalPages > 1 && (
                            <div className="mt-10 flex items-center justify-center gap-4">
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setPage((p) => Math.max(1, p - 1))
                                    }
                                    disabled={page === 1}
                                >
                                    Previous
                                </Button>
                                <div className="text-sm text-muted-foreground">
                                    Page{" "}
                                    <span className="font-medium text-foreground">
                                        {page}
                                    </span>{" "}
                                    of{" "}
                                    <span className="font-medium text-foreground">
                                        {totalPages}
                                    </span>
                                </div>
                                <Button
                                    variant="outline"
                                    onClick={() =>
                                        setPage((p) =>
                                            Math.min(totalPages, p + 1),
                                        )
                                    }
                                    disabled={page === totalPages}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
