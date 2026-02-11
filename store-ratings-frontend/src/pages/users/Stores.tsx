import { useEffect, useMemo, useState } from "react";
import {
    apiUserGetStores,
    apiUserSubmitRating,
    apiUserUpdateRating,
} from "@/api/user.api";
import { toast } from "sonner";
import { Search, Store as StoreIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import StoreCard from "@/components/store/StoreCard";

import type { Store, StoreResponse } from "@/types/store.types";

function clampRating(n: number) {
    if (n < 1) return 1;
    if (n > 5) return 5;
    return n;
}

export default function Stores() {
    const [loading, setLoading] = useState(false);
    const [stores, setStores] = useState<Store[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [open, setOpen] = useState(false);
    const [activeStore, setActiveStore] = useState<Store | null>(null);
    const [selectedRating, setSelectedRating] = useState<number>(5);
    const [hoverRating, setHoverRating] = useState<number>(0);
    const [submitting, setSubmitting] = useState(false);
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(search.trim()), 450);
        return () => clearTimeout(t);
    }, [search]);
    useEffect(() => {
        setPage(1);
    }, [debouncedSearch]);

    async function fetchStores(currentPage: number, q: string) {
        const res: StoreResponse = await apiUserGetStores({
            q,
            page: currentPage,
            limit: 10,
        });
        setStores(res.stores.data);
        setTotalPages(res.stores.totalPages);
    }

    useEffect(() => {
        let isMounted = true;

        async function load() {
            setLoading(true);
            try {
                await fetchStores(page, debouncedSearch);
            } catch (e) {
                toast.error("Failed to load stores", {
                    description: "Please check your connection and try again.",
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

    const submitRating = async () => {
        if (!activeStore) return;

        const rating = clampRating(hoverRating || selectedRating);

        try {
            setSubmitting(true);

            const alreadyRated = activeStore.my_rating !== null;
            const toastId = toast.loading(
                alreadyRated ? "Updating rating..." : "Submitting rating...",
            );

            if (alreadyRated) {
                await apiUserUpdateRating(Number(activeStore.id), rating);
                toast.success("Rating updated successfully!", {
                    id: toastId,
                    description: `You updated your rating to ${rating} stars.`,
                });
            } else {
                await apiUserSubmitRating(Number(activeStore.id), rating);
                toast.success("Thanks for rating!", {
                    id: toastId,
                    description: `You rated this store ${rating} stars.`,
                });
            }
            await fetchStores(page, debouncedSearch);

            setOpen(false);
            setActiveStore(null);
        } catch (error: any) {
            const apiMsg =
                error?.response?.data?.error?.message ||
                error?.message ||
                "Failed to submit rating";

            toast.error("Action failed", {
                description: apiMsg,
            });
        } finally {
            setSubmitting(false);
        }
    };

    const stats = useMemo(() => {
        const rated = stores.filter((s) => s.my_rating !== null).length;
        return { rated, total: stores.length };
    }, [stores]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            {/* Header */}
            <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-7xl px-4 py-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 rounded-xl border bg-white p-2 shadow-sm">
                                <StoreIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-semibold tracking-tight">
                                    Store Directory
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    Search stores and rate them. ({stats.rated}/
                                    {stats.total} rated on this page)
                                </p>
                            </div>
                        </div>

                        <div className="relative w-full md:w-[420px]">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by store name or address..."
                                className="pl-9"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <StoreCard
                stores={stores}
                loading={loading}
                open={open}
                setOpen={setOpen}
                activeStore={activeStore}
                setActiveStore={setActiveStore}
                selectedRating={selectedRating}
                setSelectedRating={setSelectedRating}
                hoverRating={hoverRating}
                setHoverRating={setHoverRating}
                submitting={submitting}
                submitRating={submitRating}
                page={page}
                totalPages={totalPages}
                setPage={setPage}
                search={search}
                setSearch={setSearch}
                fetchStores={fetchStores}
            />
        </div>
    );
}
