export type Role = "admin" | "user" | "store_owner";

export type AuthUser = {
    id: number;
    username: string;
    email: string;
    role: Role;
    address: string;
};

export type LoginResponse = {
    message: string;
    data: {
        accessToken: string;
        user: AuthUser;
    };
};
