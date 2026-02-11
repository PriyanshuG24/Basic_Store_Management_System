import { query } from "../../db/db.js";

export async function getUser(email: string) {
    const result = await query<{
        id: number;
        username: string;
        email: string;
        address: string;
        role: string;
        password_hash: string;
    }>(
        `SELECT id, username, email, address, role, password_hash FROM users WHERE email = $1`,
        [email],
    );
    return result.rows[0] || null;
}

export async function createUser(params: {
    username: string;
    email: string;
    password: string;
    address: string;
}) {
    const result = await query<{
        id: number;
        username: string;
        email: string;
        address: string;
        role: string;
    }>(
        `
        INSERT INTO users (username, email, password_hash, address, role) 
        VALUES ($1, $2, $3, $4, $5) 
        RETURNING id, username, email, address, role
        `,
        [
            params.username,
            params.email,
            params.password,
            params.address,
            "user",
        ],
    );
    return result.rows[0];
}

export async function updateUserPassword(params: {
    id: number;
    password: string;
}) {
    const result = await query(
        `
        UPDATE users 
        SET password_hash=$2, updated_at=NOW()
        WHERE id=$1
        `,
        [params.id, params.password],
    );
    return result.rows[0];
}
