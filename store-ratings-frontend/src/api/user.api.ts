import { api } from "./api";

export async function apiUserGetStores(params?: {
    q?: string;
    page?: number;
    limit?: number;
}) {
    const res = await api.get("/stores", { params });
    return res.data;
}

export async function apiUserSubmitRating(storeId: number, rating: number) {
    const res = await api.post(`/stores/${storeId}/ratings`, { rating });
    return res.data;
}

export async function apiUserUpdateRating(storeId: number, rating: number) {
    const res = await api.put(`/stores/${storeId}/ratings`, { rating });
    return res.data;
}
