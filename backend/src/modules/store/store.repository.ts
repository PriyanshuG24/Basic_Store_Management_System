import { query } from "../../db/db.js";

export async function countStoresByStoreOwner(params: {
    store_owner_id: number;
    q?: string;
}): Promise<number> {
    const search = (params.q ?? "").trim();
    const hasSearch = search.length > 0;

    if (hasSearch) {
        const result = await query<{ total: string }>(
            `
        SELECT COUNT(*)::text AS total
        FROM stores s
        WHERE s.store_owner_id = $1 AND
          (s.store_name ILIKE '%' || $2 || '%' OR s.store_address ILIKE '%' || $2 || '%')
        `,
            [params.store_owner_id, search],
        );
        return Number(result.rows[0]?.total ?? 0);
    } else {
        const result = await query<{ total: string }>(
            `
        SELECT COUNT(*)::text AS total
        FROM stores s
        WHERE s.store_owner_id = $1
        `,
            [params.store_owner_id],
        );
        return Number(result.rows[0]?.total ?? 0);
    }
}

export async function getStoreByStoreAdmin(params: {
    store_owner_id: number;
    q?: string;
    page?: number;
    limit?: number;
}) {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const offset = (page - 1) * limit;
    const search = (params.q ?? "").trim();
    const hasSearch = search.length > 0;

    let stores;
    if (hasSearch) {
        stores = await query(
            `
            SELECT * FROM stores 
            WHERE store_owner_id = $1 AND
            (store_name ILIKE '%' || $2 || '%' OR store_address ILIKE '%' || $2 || '%')
            ORDER BY created_at DESC
            LIMIT $3 OFFSET $4
            `,
            [params.store_owner_id, search, limit, offset],
        );
    } else {
        stores = await query(
            `
            SELECT * FROM stores 
            WHERE store_owner_id = $1
            ORDER BY created_at DESC
            LIMIT $2 OFFSET $3
            `,
            [params.store_owner_id, limit, offset],
        );
    }

    const total = await countStoresByStoreOwner({
        store_owner_id: params.store_owner_id,
        q: params.q,
    });

    const totalPages = Math.ceil(total / limit);

    return {
        data: stores.rows,
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
    };
}

export async function getStoreRatingByStoreAdmin(params: {
    store_owner_id: number;
    store_id: number;
}) {
    const rating = await query(
        `
        SELECT u.username,u.email,u.address,r.rating,r.created_at,s.store_name FROM ratings r
        LEFT JOIN users u ON r.user_id = u.id
        LEFT JOIN stores s ON r.store_id = s.id
        WHERE s.store_owner_id = $1 and s.id = $2
        ORDER BY created_at DESC
        `,
        [params.store_owner_id, params.store_id],
    );
    return rating.rows;
}
