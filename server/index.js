import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

import {
  initDb,
  getProgress,
  updateProgress,
  addFavorite,
  removeFavorite,
} from "./db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const UMMAH_API = "https://ummahapi.com";

async function ummah(pathname) {
  const response = await fetch(`${UMMAH_API}${pathname}`);

  if (!response.ok) {
    throw new Error(`UmmahAPI returned ${response.status}`);
  }

  return response.json();
}

/* =========================
   HEALTH CHECK
========================= */

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    message: "AYAH backend is running",
  });
});

/* =========================
   QURAN
========================= */

app.get("/api/surahs", async (req, res) => {
  try {
    const data = await ummah("/api/quran/surahs");
    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load surahs",
    });
  }
});

app.get("/api/surah/:number", async (req, res) => {
  try {
    const data = await ummah(
      `/api/quran/surah/${req.params.number}`
    );

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load surah",
    });
  }
});

/* =========================
   SEARCH
========================= */

app.get("/api/search", async (req, res) => {
  try {
    const query = req.query.q;

    if (!query) {
      return res.status(400).json({
        error: "Search query is required",
      });
    }

    const data = await ummah(
      `/api/quran/search?q=${encodeURIComponent(query)}`
    );

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Search failed",
    });
  }
});

/* =========================
   RANDOM AYAH
========================= */

app.get("/api/random", async (req, res) => {
  try {
    const data = await ummah("/api/quran/random");

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load random ayah",
    });
  }
});

/* =========================
   WORD BY WORD
========================= */

app.get("/api/words/:surah/:ayah", async (req, res) => {
  try {
    const { surah, ayah } = req.params;

    const data = await ummah(
      `/api/quran/ayah/${surah}/${ayah}/words`
    );

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load word-by-word data",
    });
  }
});

/* =========================
   TAFSIR
========================= */

app.get(
  "/api/tafsir/:tafsir/surah/:surah/ayah/:ayah",
  async (req, res) => {
    try {
      const { tafsir, surah, ayah } = req.params;

      const data = await ummah(
  `/api/tafsir/${tafsir}/surah/${surah}/ayah/${ayah}`
);

      res.json(data);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        error: "Unable to load tafsir",
      });
    }
  }
);

/* =========================
   PROGRESS
========================= */

app.get("/api/progress/:userId", async (req, res) => {
  try {
    const data = await getProgress(req.params.userId);

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to load progress",
    });
  }
});

app.put("/api/progress/:userId", async (req, res) => {
  try {
    const data = await updateProgress(
      req.params.userId,
      req.body
    );

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to update progress",
    });
  }
});

/* =========================
   FAVORITES
========================= */

app.post("/api/favorites/:userId", async (req, res) => {
  try {
    const { surah, ayah } = req.body;

    const data = await addFavorite(
      req.params.userId,
      surah,
      ayah
    );

    res.json(data);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Unable to add favorite",
    });
  }
});

app.delete(
  "/api/favorites/:userId/:surah/:ayah",
  async (req, res) => {
    try {
      const data = await removeFavorite(
        req.params.userId,
        Number(req.params.surah),
        Number(req.params.ayah)
      );

      res.json(data);
    } catch (error) {
      console.error(error);

      res.status(500).json({
        error: "Unable to remove favorite",
      });
    }
  }
);

/* =========================
   FRONTEND PRODUCTION
========================= */

const distPath = path.join(__dirname, "..", "dist");

app.use(express.static(distPath));

app.get("*splat", (req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

/* =========================
   START SERVER
========================= */

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(
        `AYAH backend running on http://localhost:${PORT}`
      );
    });
  })
  .catch((error) => {
    console.error(
      "Database initialization failed:",
      error
    );

    app.listen(PORT, () => {
      console.log(
        `AYAH backend running without database on http://localhost:${PORT}`
      );
    });
  });