CREATE TABLE IF NOT EXISTS posts (
  slug TEXT PRIMARY KEY,
  date TEXT NOT NULL,
  title TEXT NOT NULL,
  dek TEXT,
  category TEXT,
  series TEXT,
  big_value TEXT,
  big_label TEXT,
  story TEXT,      -- JSON array of paragraphs
  caveats TEXT,    -- JSON array of strings
  tip TEXT,
  question TEXT,
  sources TEXT,    -- JSON array of {"text":..,"url":..}
  image_src TEXT,  -- original image URL; copied into KV on first view
  video_url TEXT,
  status TEXT NOT NULL DEFAULT 'live',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS posts_date ON posts(date DESC);
