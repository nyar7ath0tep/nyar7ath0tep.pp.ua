CREATE TABLE IF NOT EXISTS editorial_content_translations_extra (
 kind TEXT NOT NULL CHECK(kind IN ('thought','topic','tag','activity','quotes')),
 entity_id TEXT NOT NULL CHECK(length(entity_id) BETWEEN 1 AND 128),
 locale TEXT NOT NULL CHECK(locale IN ('es','de','fr','it')),
 draft_json TEXT CHECK(draft_json IS NULL OR (json_valid(draft_json) AND json_type(draft_json)='object')),
 live_json TEXT CHECK(live_json IS NULL OR (json_valid(live_json) AND json_type(live_json)='object')),
 revision INTEGER NOT NULL DEFAULT 1 CHECK(revision>=1),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 published_at TEXT,
 PRIMARY KEY(kind,entity_id,locale)
);
CREATE TABLE IF NOT EXISTS page_content_translations_extra (
 page TEXT NOT NULL CHECK(length(page) BETWEEN 1 AND 150),
 locale TEXT NOT NULL CHECK(locale IN ('es','de','fr','it')),
 draft_json TEXT CHECK(draft_json IS NULL OR (json_valid(draft_json) AND json_type(draft_json)='object')),
 live_json TEXT CHECK(live_json IS NULL OR (json_valid(live_json) AND json_type(live_json)='object')),
 revision INTEGER NOT NULL DEFAULT 0 CHECK(revision>=0),
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 published_at TEXT,
 PRIMARY KEY(page,locale)
);

