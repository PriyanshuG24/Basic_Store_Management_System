import { api } from "./api";
import type { LoginResponse } from "../types/auth.types";

export async function apiRegister(payload: {
    username: string;
    email: string;
    password: string;
    address: string;
}) {
    const res = await api.post("/auth/register", payload);
    return res.data;
}

export async function apiLogin(payload: { email: string; password: string }) {
    const res = await api.post<LoginResponse>("/auth/login", payload);
    return res.data;
}

export async function apiLogout() {
    const res = await api.post("/auth/logout");
    return res.data;
}

export async function apiUpdatePassword(payload: {
    password: string;
    newPassword: string;
}) {
    const res = await api.patch("/auth/update-password", payload);
    return res.data;
}

export async function apiMe() {
    const res = await api.get("/auth/me");
    return res.data;
}
