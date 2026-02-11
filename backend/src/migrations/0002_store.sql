CREATE TABLE IF NOT EXISTS stores (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    store_owner_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store_name TEXT NOT NULL,
    store_email TEXT NOT NULL UNIQUE,
    store_address VARCHAR(400) NOT NULL,
    store_avg_rating NUMERIC(3,2) NOT NULL DEFAULT 0
        CHECK (store_avg_rating >= 0 AND store_avg_rating <= 5),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

 
CREATE INDEX idx_stores_owner_id ON stores(store_owner_id);
CREATE INDEX idx_stores_name ON stores(store_name);
CREATE INDEX idx_stores_address ON stores(store_address);