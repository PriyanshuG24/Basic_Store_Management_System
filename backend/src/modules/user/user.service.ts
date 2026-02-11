import type { PaginatedResponse, StoreListItem } from "./user.types.js";
import {
    countStoresRepo,
    getStoresForUserRepo,
    createRatingToStoreRepo,
    updateRatingToStoreRepo,
} from "./user.repository.js";

export async function getStoresForUserService(params: {
    userId: number;
    q?: string;
    page?: number;
    limit?: number;
}): Promise<PaginatedResponse<StoreListItem>> {
    const q = (params.q ?? "").trim();

    const page = Math.max(1, Number(params.page ?? 1));
    const limitRaw = Number(params.limit ?? 10);
    const limit = Math.min(50, Math.max(1, limitRaw)); // 1..50
    const offset = (page - 1) * limit;

    const total = await countStoresRepo({ q });
    const data = await getStoresForUserRepo({
        userId: params.userId,
        q,
        limit,
        offset,
    });

    const totalPages = Math.max(1, Math.ceil(total / limit));

    return {
        data,
        page,
        limit,
        total,
        totalPages,
    };
}

export async function createRatingToStore(params: {
    storeId: number;
    userId: number;
    rating: number;
}): Promise<number> {
    const rating = await createRatingToStoreRepo(params);
    return rating;
}

export async function updateRatingToStore(params: {
    storeId: number;
    userId: number;
    rating: number;
}): Promise<number> {
    const rating = await updateRatingToStoreRepo(params);
    return rating;
}
