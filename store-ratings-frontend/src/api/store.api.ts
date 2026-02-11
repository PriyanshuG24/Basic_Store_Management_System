import { api } from "./api";

export async function apiGetAllStores(params?: {
    q?: string;
    page?: number;
    limit?: number;
}) {
    const res = await api.get("/store/get-all-stores", { params });
    return res.data;
}

export async function apiGetStoreRating(id: number) {
    const res = await api.get(`/store/get-store-rating/${id}`);
    return res.data;
}
