import {
    getStoreByStoreAdmin,
    getStoreRatingByStoreAdmin,
} from "../store/store.repository.js";
export async function getStoreByAdmin(params: {
    store_owner_id: number;
    q?: string;
    page?: number;
    limit?: number;
}) {
    const q = (params.q ?? "").trim();

    const page = Math.max(1, Number(params.page ?? 1));
    const limitRaw = Number(params.limit ?? 10);
    const limit = Math.min(50, Math.max(1, limitRaw)); // 1..50

    const store = await getStoreByStoreAdmin({
        store_owner_id: params.store_owner_id,
        q: q || undefined,
        page,
        limit,
    });
    return store;
}

export async function getStoreRatingByAdmin(params: {
    store_owner_id: number;
    store_id: number;
}) {
    const ratings = await getStoreRatingByStoreAdmin(params);
    return ratings;
}
