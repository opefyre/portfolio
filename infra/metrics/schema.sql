CREATE TABLE IF NOT EXISTS daily_counts (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  event TEXT NOT NULL,
  detail TEXT NOT NULL,
  source TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, path, event, detail, source)
) WITHOUT ROWID;
