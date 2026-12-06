CREATE TABLE IF NOT EXISTS thought_likes (
 thought_id TEXT NOT NULL REFERENCES thoughts(id) ON DELETE CASCADE,
 visitor_id TEXT NOT NULL,
 PRIMARY KEY (thought_id, visitor_id)
) WITHOUT ROWID;
