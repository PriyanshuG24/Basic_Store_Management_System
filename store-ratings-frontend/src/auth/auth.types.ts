export type Role = "admin" | "user" | "store_owner";

export type AuthUser = {
    id: number;
    username: string;
    email: string;
    role: Role;
    address: string;
};

export type AuthState = {
    token: string | null;
    user: AuthUser | null;
    isLoading: boolean;
};

export type LoginPayload = {
    accessToken: string;
    user: AuthUser;
};
