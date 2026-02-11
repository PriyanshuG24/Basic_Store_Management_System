import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, MapPin } from "lucide-react";
import type { Store, StoreCardProps } from "@/types/store.types";

function clampRating(n: number) {
    if (n < 1) return 1;
    if (n > 5) return 5;
    return n;
}

const StoreCard: React.FC<StoreCardProps> = ({
    stores,
    loading,
    open,
    setOpen,
    activeStore,
    setActiveStore,
    selectedRating,
    setSelectedRating,
    hoverRating,
    setHoverRating,
    submitting,
    submitRating,
    page,
    totalPages,
    setPage,
    setSearch,
    fetchStores,
}) => {
    const openRatingDialog = (store: Store) => {
        setActiveStore(store);
        setSelectedRating(clampRating(store.my_rating ?? 5));
        setHoverRating(0);
        setOpen(true);
    };

    return (
        <div className="mx-auto max-w-7xl px-4 py-8">
            {loading ? (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <Card key={i} className="overflow-hidden">
                            <CardHeader>
                                <Skeleton className="h-6 w-3/4" />
                                <Skeleton className="mt-2 h-4 w-full" />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Skeleton className="h-8 w-24" />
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
                    <CardContent className="space-y-3">
                        <p className="text-sm text-muted-foreground">
                            Try a different keyword, or clear the search.
                        </p>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => setSearch("")}
                            >
                                Clear search
                            </Button>
                            <Button onClick={() => fetchStores(1, "")}>
                                Reload
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {stores.map((store) => {
                            const hasMyRating = store.my_rating !== null;

                            return (
                                <Card
                                    key={store.id}
                                    className="group overflow-hidden border bg-white shadow-sm transition hover:shadow-md"
                                >
                                    <CardHeader className="space-y-1">
                                        <div className="flex items-start justify-between gap-3">
                                            <CardTitle>
                                                {store.store_name}
                                            </CardTitle>

                                            <div className="flex flex-col items-end">
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <div className="flex items-center gap-1 rounded-full border bg-white px-2 py-1 text-sm">
                                                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                                            <span className="font-semibold">
                                                                {Number(
                                                                    store.overall_rating,
                                                                ).toFixed(1)}
                                                            </span>
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent>
                                                        Overall rating
                                                    </TooltipContent>
                                                </Tooltip>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                            <MapPin className="mt-0.5 h-4 w-4" />
                                            <p className="line-clamp-2">
                                                {store.store_address}
                                            </p>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="space-y-4">
                                        <Separator />

                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-medium">
                                                    Your rating
                                                </span>
                                                {hasMyRating ? (
                                                    <Badge variant="secondary">
                                                        {store.my_rating} / 5
                                                    </Badge>
                                                ) : (
                                                    <Badge variant="outline">
                                                        Not rated
                                                    </Badge>
                                                )}
                                            </div>

                                            {hasMyRating ? (
                                                <div className="flex items-center gap-1">
                                                    {Array.from({
                                                        length: 5,
                                                    }).map((_, idx) => {
                                                        const star = idx + 1;
                                                        return (
                                                            <Star
                                                                key={star}
                                                                className={`h-4 w-4 ${
                                                                    star <=
                                                                    (store.my_rating ??
                                                                        0)
                                                                        ? "fill-yellow-400 text-yellow-400"
                                                                        : "text-muted-foreground/30"
                                                                }`}
                                                            />
                                                        );
                                                    })}
                                                </div>
                                            ) : (
                                                <div className="text-xs text-muted-foreground">
                                                    Be the first to rate
                                                </div>
                                            )}
                                        </div>

                                        <div className="flex gap-2">
                                            <Dialog
                                                open={open}
                                                onOpenChange={setOpen}
                                            >
                                                <DialogTrigger asChild>
                                                    <Button
                                                        className="w-full"
                                                        variant={
                                                            hasMyRating
                                                                ? "outline"
                                                                : "default"
                                                        }
                                                        onClick={() =>
                                                            openRatingDialog(
                                                                store,
                                                            )
                                                        }
                                                    >
                                                        {hasMyRating
                                                            ? "Update your rating"
                                                            : "Rate this store"}
                                                    </Button>
                                                </DialogTrigger>

                                                <DialogContent className="sm:max-w-md">
                                                    <DialogHeader>
                                                        <DialogTitle>
                                                            {hasMyRating
                                                                ? "Update rating"
                                                                : "Rate store"}
                                                        </DialogTitle>
                                                    </DialogHeader>

                                                    <div className="space-y-4">
                                                        <div className="rounded-lg border bg-muted/30 p-3">
                                                            <div className="font-medium">
                                                                {
                                                                    activeStore?.store_name
                                                                }
                                                            </div>
                                                            <div className="mt-1 text-sm text-muted-foreground">
                                                                {
                                                                    activeStore?.store_address
                                                                }
                                                            </div>
                                                        </div>

                                                        <div className="flex items-center justify-between">
                                                            <div className="text-sm font-medium">
                                                                Choose stars
                                                            </div>
                                                            <Badge variant="secondary">
                                                                {hoverRating ||
                                                                    selectedRating}
                                                                /5
                                                            </Badge>
                                                        </div>

                                                        <div className="flex items-center justify-center gap-2 py-2">
                                                            {[
                                                                1, 2, 3, 4, 5,
                                                            ].map((star) => {
                                                                const active =
                                                                    star <=
                                                                    (hoverRating ||
                                                                        selectedRating);
                                                                return (
                                                                    <button
                                                                        key={
                                                                            star
                                                                        }
                                                                        type="button"
                                                                        onMouseEnter={() =>
                                                                            setHoverRating(
                                                                                star,
                                                                            )
                                                                        }
                                                                        onMouseLeave={() =>
                                                                            setHoverRating(
                                                                                0,
                                                                            )
                                                                        }
                                                                        onClick={() =>
                                                                            setSelectedRating(
                                                                                star,
                                                                            )
                                                                        }
                                                                        className="rounded-md p-1 transition hover:scale-105"
                                                                        aria-label={`Rate ${star} stars`}
                                                                    >
                                                                        <Star
                                                                            className={`h-8 w-8 ${
                                                                                active
                                                                                    ? "fill-yellow-400 text-yellow-400"
                                                                                    : "text-muted-foreground/35"
                                                                            }`}
                                                                        />
                                                                    </button>
                                                                );
                                                            })}
                                                        </div>

                                                        <div className="flex gap-2 flex-col items-center">
                                                            <Button
                                                                variant="outline"
                                                                className="w-full"
                                                                onClick={() =>
                                                                    setOpen(
                                                                        false,
                                                                    )
                                                                }
                                                                disabled={
                                                                    submitting
                                                                }
                                                            >
                                                                Cancel
                                                            </Button>
                                                            <Button
                                                                className="w-full"
                                                                onClick={
                                                                    submitRating
                                                                }
                                                                disabled={
                                                                    submitting
                                                                }
                                                            >
                                                                {submitting
                                                                    ? "Saving..."
                                                                    : hasMyRating
                                                                      ? "Update"
                                                                      : "Submit"}
                                                            </Button>
                                                        </div>

                                                        <p className="text-xs text-muted-foreground">
                                                            Tip: hover on stars
                                                            to preview before
                                                            clicking.
                                                        </p>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>
                    {totalPages > 1 && (
                        <div className="mt-10 flex items-center justify-center gap-4">
                            <Button
                                variant="outline"
                                onClick={() => setPage(Math.max(1, page - 1))}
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
                                    setPage(Math.min(totalPages, page + 1))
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
    );
};

export default StoreCard;
