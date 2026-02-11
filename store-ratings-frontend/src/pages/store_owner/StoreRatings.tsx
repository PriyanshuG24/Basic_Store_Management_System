import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { apiGetStoreRating } from "@/api/store.api";
import { toast } from "sonner";
import { ArrowLeft, Star, User } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

type RatingRow = {
    username: string;
    email: string;
    address: string;
    rating: number;
    created_at: string;
    store_name: string;
};

type RatingsResponse = {
    message: string;
    ratings: RatingRow[];
};

function formatDate(iso: string) {
    try {
        return new Date(iso).toLocaleString();
    } catch {
        return iso;
    }
}

export default function StoreRatings() {
    const navigate = useNavigate();
    const { storeId } = useParams();
    const location = useLocation();

    const storeNameFromState = (location.state as any)?.storeName as
        | string
        | undefined;

    const [loading, setLoading] = useState(false);
    const [ratings, setRatings] = useState<RatingRow[]>([]);

    useEffect(() => {
        let isMounted = true;

        async function load() {
            if (!storeId) return;

            setLoading(true);
            try {
                const res: RatingsResponse = await apiGetStoreRating(
                    Number(storeId),
                );
                if (!isMounted) return;
                setRatings(res.ratings || []);
            } catch (e: any) {
                toast.error("Failed to load ratings", {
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
    }, [storeId]);

    const storeName = useMemo(() => {
        return (
            storeNameFromState || ratings?.[0]?.store_name || "Store Ratings"
        );
    }, [storeNameFromState, ratings]);

    const avg = useMemo(() => {
        if (!ratings.length) return 0;
        const sum = ratings.reduce((acc, r) => acc + Number(r.rating || 0), 0);
        return sum / ratings.length;
    }, [ratings]);

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
            <div className="sticky top-0 z-40 border-b bg-white/80 backdrop-blur">
                <div className="mx-auto max-w-5xl px-4 py-5">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <Button
                                variant="outline"
                                size="icon"
                                onClick={() => navigate(-1)}
                            >
                                <ArrowLeft className="h-4 w-4" />
                            </Button>

                            <div>
                                <h1 className="text-xl font-semibold">
                                    {storeName}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {ratings.length} ratings • Avg{" "}
                                    <span className="font-medium text-foreground">
                                        {avg.toFixed(2)}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <Badge variant="secondary" className="gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            {avg.toFixed(2)}
                        </Badge>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-5xl px-4 py-8">
                {loading ? (
                    <div className="space-y-4">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <Card key={i}>
                                <CardHeader>
                                    <Skeleton className="h-5 w-1/2" />
                                    <Skeleton className="mt-2 h-4 w-3/4" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-4 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : ratings.length === 0 ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>No ratings yet</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                This store has no ratings so far.
                            </p>
                            <Button
                                variant="outline"
                                onClick={() => navigate(-1)}
                            >
                                Back to stores
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {ratings.map((r, idx) => (
                            <Card
                                key={`${r.email}-${idx}`}
                                className="border bg-white shadow-sm"
                            >
                                <CardHeader className="space-y-1">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-muted-foreground" />
                                                <CardTitle className="text-base line-clamp-1">
                                                    {r.username}
                                                </CardTitle>
                                            </div>
                                            <p className="mt-1 text-sm text-muted-foreground line-clamp-1">
                                                {r.email}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: 5 }).map(
                                                (_, i) => {
                                                    const s = i + 1;
                                                    const active =
                                                        s <= r.rating;
                                                    return (
                                                        <Star
                                                            key={s}
                                                            className={`h-4 w-4 ${
                                                                active
                                                                    ? "fill-yellow-400 text-yellow-400"
                                                                    : "text-muted-foreground/25"
                                                            }`}
                                                        />
                                                    );
                                                },
                                            )}
                                            <Badge
                                                variant="outline"
                                                className="ml-2"
                                            >
                                                {r.rating}/5
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-3">
                                    <Separator />
                                    <p className="text-sm text-muted-foreground">
                                        {r.address}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Rated at: {formatDate(r.created_at)}
                                    </p>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
