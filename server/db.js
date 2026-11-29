import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

let pool = null;

if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes("localhost")
      ? false
      : { rejectUnauthorized: false },
  });
}

/* =========================
   INITIALIZE DATABASE
========================= */

export async function initDb() {
  if (!pool) {
    console.log(
      "DATABASE_URL not configured. Database disabled for now."
    );
    return;
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS profiles (
      user_id TEXT PRIMARY KEY,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS progress (
      user_id TEXT PRIMARY KEY REFERENCES profiles(user_id) ON DELETE CASCADE,
      streak INTEGER NOT NULL DEFAULT 0,
      xp INTEGER NOT NULL DEFAULT 0,
      memorized_ayahs INTEGER NOT NULL DEFAULT 0,
      completed_challenges INTEGER NOT NULL DEFAULT 0,
      last_activity DATE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS favorites (
      user_id TEXT NOT NULL REFERENCES profiles(user_id) ON DELETE CASCADE,
      surah INTEGER NOT NULL,
      ayah INTEGER NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, surah, ayah)
    );
  `);

  console.log("Database initialized.");
}

/* =========================
   ENSURE USER
========================= */

async function ensureUser(userId) {
  await pool.query(
    `
    INSERT INTO profiles (user_id)
    VALUES ($1)
    ON CONFLICT (user_id) DO NOTHING
    `,
    [userId]
  );

  await pool.query(
    `
    INSERT INTO progress (user_id)
    VALUES ($1)
    ON CONFLICT (user_id) DO NOTHING
    `,
    [userId]
  );
}

/* =========================
   GET PROGRESS
========================= */

export async function getProgress(userId) {
  if (!pool) {
    return {
      userId,
      streak: 0,
      xp: 0,
      memorizedAyahs: 0,
      completedChallenges: 0,
      database: false,
    };
  }

  await ensureUser(userId);

  const result = await pool.query(
    `
    SELECT
      user_id,
      streak,
      xp,
      memorized_ayahs,
      completed_challenges,
      last_activity
    FROM progress
    WHERE user_id = $1
    `,
    [userId]
  );

  return result.rows[0];
}

/* =========================
   UPDATE PROGRESS
========================= */

export async function updateProgress(userId, data) {
  if (!pool) {
    return {
      ...data,
      userId,
      database: false,
    };
  }

  await ensureUser(userId);

  const result = await pool.query(
    `
    UPDATE progress
    SET
      streak = COALESCE($2, streak),
      xp = COALESCE($3, xp),
      memorized_ayahs = COALESCE($4, memorized_ayahs),
      completed_challenges = COALESCE($5, completed_challenges),
      last_activity = COALESCE($6, last_activity),
      updated_at = NOW()
    WHERE user_id = $1
    RETURNING *
    `,
    [
      userId,
      data.streak,
      data.xp,
      data.memorizedAyahs,
      data.completedChallenges,
      data.lastActivity,
    ]
  );

  return result.rows[0];
}

/* =========================
   ADD FAVORITE
========================= */

export async function addFavorite(userId, surah, ayah) {
  if (!pool) {
    return {
      success: true,
      database: false,
    };
  }

  await ensureUser(userId);

  await pool.query(
    `
    INSERT INTO favorites (user_id, surah, ayah)
    VALUES ($1, $2, $3)
    ON CONFLICT DO NOTHING
    `,
    [userId, surah, ayah]
  );

  return {
    success: true,
  };
}

/* =========================
   REMOVE FAVORITE
========================= */

export async function removeFavorite(userId, surah, ayah) {
  if (!pool) {
    return {
      success: true,
      database: false,
    };
  }

  await pool.query(
    `
    DELETE FROM favorites
    WHERE user_id = $1
      AND surah = $2
      AND ayah = $3
    `,
    [userId, surah, ayah]
  );

  return {
    success: true,
  };
}