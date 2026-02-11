import { api } from "./api";

export async function apiAdminDashboard() {
    const res = await api.get("/admin/dashboard");
    return res.data;
}

export async function apiAdminCreateUser(payload: {
    username: string;
    email: string;
    password: string;
    address: string;
    role: "user" | "admin" | "store_owner";
}) {
    const res = await api.post("/admin/create-user", payload);
    return res.data;
}

export async function apiAdminCreateStore(payload: {
    store_owner_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
}) {
    const res = await api.post("/admin/create-store", payload);
    return res.data;
}

export async function apiAdminGetUsers() {
    const res = await api.get("/admin/get-users");
    return res.data;
}

export async function apiAdminGetStores() {
    const res = await api.get("/admin/get-stores");
    return res.data;
}

export async function apiAdminGetUserById(id: number) {
    const res = await api.get(`/admin/get-user/${id}`);
    return res.data;
}
