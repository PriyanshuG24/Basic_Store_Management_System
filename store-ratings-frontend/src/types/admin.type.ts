export type User = {
    id: number;
    username: string;
    email: string;
    address: string;
    role: "user" | "admin" | "store_owner";
    stores?: any[];
    created_at?: string;
    updated_at?: string;
};
