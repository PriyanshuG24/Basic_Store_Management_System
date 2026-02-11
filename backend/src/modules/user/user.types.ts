export type StoreListQuery = {
    q?: string;
    page?: number;
    limit?: number;
};

export type StoreListItem = {
    id: number;
    store_name: string;
    store_address: string;
    overall_rating: number;
    my_rating: number | null;
};

export type PaginatedResponse<T> = {
    data: T[];
    page: number;
    limit: number;
    total: number;
    totalPages: number;
};
