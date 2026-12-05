CREATE TABLE IF NOT EXISTS thought_likes (
 thought_id TEXT NOT NULL,
 visitor_id TEXT NOT NULL,
 PRIMARY KEY (thought_id, visitor_id)
) WITHOUT ROWID;
