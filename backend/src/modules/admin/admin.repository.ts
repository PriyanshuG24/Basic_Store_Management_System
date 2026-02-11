import { query } from "../../db/db.js";
import { UserWithStores, UserStoreQueryRow } from "./admin.types.js";
export async function getUserById(id: number) {
    const result = await query<{ count: number }>(
        `
        SELECT COUNT(*) FROM users
        WHERE id = $1 AND role = 'store_owner'
        `,
        [id],
    );
    return result.rows[0].count > 0;
}

export async function checkEmailExists(email: string) {
    const result = await query<{ count: number }>(
        `
        SELECT COUNT(*) FROM users
        WHERE email = $1
        `,
        [email],
    );
    return result.rows[0].count > 0;
}

export async function checkUsernameExists(username: string) {
    const result = await query<{ count: number }>(
        `
        SELECT COUNT(*) FROM users
        WHERE username = $1
        `,
        [username],
    );
    return result.rows[0].count > 0;
}

export async function getStoreByEmail(email: string) {
    const result = await query<{ count: number }>(
        `
        SELECT COUNT(*) FROM stores 
        WHERE store_email = $1 
        `,
        [email],
    );
    return result.rows[0].count > 0;
}

export async function insertUserByAdmin(params: {
    username: string;
    email: string;
    password_hash: string;
    address: string;
    role: string;
}) {
    const result = await query(
        `
        INSERT INTO users (username, email, password_hash, address, role) 
        VALUES ($1, $2, $3, $4, $5) 
        RETURNING id, username, email, address, role
        `,
        [
            params.username,
            params.email,
            params.password_hash,
            params.address,
            params.role,
        ],
    );
    return result.rows[0];
}
export async function insertStoreByAdmin(params: {
    store_owner_id: number;
    store_name: string;
    store_email: string;
    store_address: string;
}) {
    const result = await query(
        `
        INSERT INTO stores (store_owner_id, store_name, store_email, store_address) 
        VALUES ($1, $2, $3, $4) 
        RETURNING id, store_owner_id, store_name, store_email, store_address,store_avg_rating
        `,
        [
            params.store_owner_id,
            params.store_name,
            params.store_email,
            params.store_address,
        ],
    );
    return result.rows[0];
}

export async function getUserInDB(adminEmail: string) {
    const result = await query(
        `
        SELECT id, username, email, address, role FROM users
        where email <> $1
        `,
        [adminEmail],
    );
    return result.rows;
}

export async function getStoresInDB() {
    const result = await query(
        `
        SELECT s.id,s.store_name,s.store_email,s.store_address,AVG(r.rating)::numeric(3,2) AS store_avg_rating,s.store_owner_id FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        GROUP BY s.id
        `,
    );
    return result.rows;
}

export async function getUserWithStore(
    id: number,
): Promise<UserWithStores | null> {
    const result = await query<UserStoreQueryRow>(
        `
        SELECT u.id, u.username, u.email, u.address, u.role,
               s.id as store_id, s.store_name, s.store_email, s.store_address, s.store_avg_rating
        FROM users u
        LEFT JOIN stores s ON u.id = s.store_owner_id
        WHERE u.id = $1
        `,
        [id],
    );

    if (result.rows.length === 0) return null;

    const user: UserWithStores = {
        id: result.rows[0].id,
        username: result.rows[0].username,
        email: result.rows[0].email,
        role: result.rows[0].role,
        address: result.rows[0].address,
        stores: [],
    };

    for (const row of result.rows) {
        if (row.store_id) {
            user.stores.push({
                store_id: row.store_id,
                store_name: row.store_name,
                store_email: row.store_email,
                store_address: row.store_address,
                store_avg_rating: row.store_avg_rating,
            });
        }
    }
    return user;
}

export async function getAllCountDetails() {
    const resul1 = await query(`SELECT count(*) as count from users`);
    const result2 = await query(`SELECT count(*) as count from stores`);
    const result3 = await query(`SELECT count(*) as count from ratings`);
    return {
        users: resul1.rows[0].count,
        stores: result2.rows[0].count,
        ratings: result3.rows[0].count,
    };
}
