CREATE TABLE IF NOT EXISTS thought_comments (
 id TEXT PRIMARY KEY,
 thought_id TEXT NOT NULL,
 author TEXT NOT NULL,
 body TEXT NOT NULL,
 lang TEXT NOT NULL CHECK(lang IN ('uk','ru','en')),
 status TEXT NOT NULL CHECK(status IN ('pending','approved','rejected')),
 created_at INTEGER NOT NULL,
 rate_key TEXT
);
CREATE INDEX IF NOT EXISTS thought_comments_public ON thought_comments(thought_id,status,created_at,id);
CREATE INDEX IF NOT EXISTS thought_comments_moderation ON thought_comments(status,created_at,id);
CREATE INDEX IF NOT EXISTS thought_comments_rate ON thought_comments(rate_key,created_at);
