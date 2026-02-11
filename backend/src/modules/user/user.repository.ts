import { query } from "../../db/db.js";
import type { StoreListItem } from "./user.types.js";

type StoreListRow = {
    id: number;
    store_name: string;
    store_address: string;
    overall_rating: string | number | null;
    my_rating: number | null;
};

export async function updateStoreRating(storeId: number) {
    await query(
        `
        UPDATE stores
        SET store_avg_rating = (SELECT AVG(rating) FROM ratings WHERE store_id = $1)
        WHERE id = $1
        `,
        [storeId],
    );
}

export async function countStoresRepo(params: { q?: string }): Promise<number> {
    const search = (params.q ?? "").trim();
    const hasSearch = search.length > 0;

    const result = await query<{ total: string }>(
        `
    SELECT COUNT(*)::text AS total
    FROM stores s
    WHERE
      ($1::boolean = false)
      OR (s.store_name ILIKE '%' || $2 || '%' OR s.store_address ILIKE '%' || $2 || '%')
    `,
        [hasSearch, search],
    );

    return Number(result.rows[0]?.total ?? 0);
}

export async function getStoresForUserRepo(params: {
    userId: number;
    q?: string;
    limit: number;
    offset: number;
}): Promise<StoreListItem[]> {
    const { userId, q, limit, offset } = params;

    const search = (q ?? "").trim();
    const hasSearch = search.length > 0;

    const result = await query<StoreListRow>(
        `
    SELECT
      s.id,
      s.store_name,
      s.store_address,
      COALESCE(AVG(r.rating)::numeric(3,2), 0) AS overall_rating,
      ur.rating AS my_rating
    FROM stores s
    LEFT JOIN ratings r
      ON r.store_id = s.id
    LEFT JOIN ratings ur
      ON ur.store_id = s.id AND ur.user_id = $1
    WHERE
      ($2::boolean = false)
      OR (s.store_name ILIKE '%' || $3 || '%' OR s.store_address ILIKE '%' || $3 || '%')
    GROUP BY s.id, ur.rating
    ORDER BY s.store_name ASC
    LIMIT $4 OFFSET $5
    `,
        [userId, hasSearch, search, limit, offset],
    );

    return result.rows.map((row) => ({
        id: row.id,
        store_name: row.store_name,
        store_address: row.store_address,
        overall_rating: Number(row.overall_rating ?? 0),
        my_rating: row.my_rating,
    }));
}

export async function createRatingToStoreRepo(params: {
    storeId: number;
    userId: number;
    rating: number;
}) {
    const result = await query(
        `
        INSERT INTO ratings (store_id, user_id, rating)
        VALUES ($1, $2, $3)
        RETURNING rating
        `,
        [params.storeId, params.userId, params.rating],
    );
    await updateStoreRating(params.storeId);
    return result.rows[0].rating;
}

export async function updateRatingToStoreRepo(params: {
    storeId: number;
    userId: number;
    rating: number;
}) {
    const result = await query(
        `
        UPDATE ratings
        SET rating = $3 , updated_at =NOW()
        WHERE store_id = $1 AND user_id = $2
        RETURNING rating
        `,
        [params.storeId, params.userId, params.rating],
    );
    await updateStoreRating(params.storeId);
    return result.rows[0].rating;
}
