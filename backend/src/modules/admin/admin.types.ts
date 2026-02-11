export type StoreRow = {
    store_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
    store_avg_rating: number;
};

export type UserWithStores = {
    id: number;
    username: string;
    email: string;
    role: string;
    address: string;
    stores: StoreRow[];
};

export type UserStoreQueryRow = {
    id: number;
    username: string;
    email: string;
    role: string;
    address: string;
    store_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
    store_avg_rating: number;
};
