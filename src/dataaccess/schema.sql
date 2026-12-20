-- ModeloRelacional (relational model). Iteration 3, 6.3: one table per entity; states stored by enum value name;
-- users identified by username; dates in ISO 8601 text format.
-- "user" stores only what is required to authenticate and identify the account type (supporting UC09 and UC11).

CREATE TABLE IF NOT EXISTS user (
  username      TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  account_type  TEXT NOT NULL CHECK (account_type IN ('VENUE', 'ARTIST'))
);

CREATE TABLE IF NOT EXISTS listing (
  id                   INTEGER PRIMARY KEY AUTOINCREMENT,
  state                TEXT NOT NULL CHECK (state IN ('OPEN', 'AGREED', 'CLOSED')),
  title                TEXT NOT NULL,
  description          TEXT NOT NULL DEFAULT '',
  location             TEXT NOT NULL DEFAULT '',
  payment              REAL NOT NULL,
  starts_at            TEXT NOT NULL,
  ends_at              TEXT NOT NULL DEFAULT '',
  allows_counter_offer INTEGER NOT NULL CHECK (allows_counter_offer IN (0, 1)),
  number_elements      INTEGER,
  material              TEXT,
  venue_username       TEXT NOT NULL REFERENCES user(username)
);

CREATE TABLE IF NOT EXISTS listing_genre (
  listing_id INTEGER NOT NULL REFERENCES listing(id) ON DELETE CASCADE,
  genre      TEXT NOT NULL,
  PRIMARY KEY (listing_id, genre)
);

CREATE TABLE IF NOT EXISTS application (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  state           TEXT NOT NULL CHECK (state IN ('PENDING', 'SUSPENDED', 'ACCEPTED', 'CLOSED')),
  listing_id      INTEGER NOT NULL REFERENCES listing(id),
  artist_username TEXT NOT NULL REFERENCES user(username)
);

-- An Artist can only have one active (non-closed) application per listing (NFR08).
CREATE UNIQUE INDEX IF NOT EXISTS one_active_application_per_artist
  ON application (listing_id, artist_username) WHERE state <> 'CLOSED';

CREATE TABLE IF NOT EXISTS agreement (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id      INTEGER NOT NULL UNIQUE REFERENCES application(id), -- Each application can originate at most one agreement.
  created_at          TEXT NOT NULL,
  state               TEXT NOT NULL CHECK (state IN ('ACTIVE', 'CANCELLED')),
  cancellation_reason TEXT
);

CREATE TABLE IF NOT EXISTS notification (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  type       TEXT NOT NULL CHECK (type IN (
    'APPLICATION_RECEIVED', 'APPLICATION_ACCEPTED', 'APPLICATIONS_SUSPENDED',
    'AGREEMENT_CANCELLED', 'REVIEWS_AVAILABLE', 'REVIEW_REMINDER'
  )),
  recipient  TEXT NOT NULL REFERENCES user(username),
  message    TEXT NOT NULL,
  created_at TEXT NOT NULL,
  listing_id INTEGER NOT NULL REFERENCES listing(id)
);

CREATE INDEX IF NOT EXISTS notifications_by_recipient
  ON notification (recipient, created_at DESC, id DESC);
