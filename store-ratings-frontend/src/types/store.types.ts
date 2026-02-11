export interface Store {
    id: string;
    store_name: string;
    store_address: string;
    overall_rating: number;
    my_rating: number | null;
}
export interface StoreResponse {
    stores: {
        data: Store[];
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
    message: string;
}

export interface StoreCardProps {
    stores: Store[];
    loading: boolean;
    open: boolean;
    setOpen: (open: boolean) => void;
    activeStore: Store | null;
    setActiveStore: (store: Store | null) => void;
    selectedRating: number;
    setSelectedRating: (rating: number) => void;
    hoverRating: number;
    setHoverRating: (rating: number) => void;
    submitting: boolean;
    submitRating: () => void;
    page: number;
    totalPages: number;
    setPage: (page: number) => void;
    search: string;
    setSearch: (search: string) => void;
    fetchStores: (page: number, search: string) => void;
}
