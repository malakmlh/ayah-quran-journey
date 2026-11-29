import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  Search,
  Sparkles,
  Flame,
  Trophy,
  ArrowRight,
  Play,
  Brain,
  Target,
  ChevronRight,
} from "lucide-react";

import { getSurahs } from "./api";

function App() {
  const navigate = useNavigate();

  const [surahs, setSurahs] = useState([]);
  const [search, setSearch] = useState("");
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [surahError, setSurahError] = useState("");

  const [hifzStats, setHifzStats] = useState({
    xp: 0,
    streak: 0,
    memorized: 0,
    lastSurah: null,
    lastAyah: null,
    lastSurahName: "",
    lastSurahProgress: 0,
  });

  /* =====================================================
     LOAD SURAHS
  ===================================================== */

  useEffect(() => {
    loadSurahs();
  }, []);

  async function loadSurahs() {
    try {
      setLoadingSurahs(true);
      setSurahError("");

      const result = await getSurahs();

      console.log("SURAH HOME DATA:", result);

      let list = [];

      if (Array.isArray(result)) {
        list = result;
      } else if (Array.isArray(result?.data)) {
        list = result.data;
      } else if (Array.isArray(result?.data?.surahs)) {
        list = result.data.surahs;
      } else if (Array.isArray(result?.surahs)) {
        list = result.surahs;
      }

      if (!Array.isArray(list)) {
        list = [];
      }

      setSurahs(list);
    } catch (error) {
      console.error("Unable to load surahs:", error);
      setSurahs([]);
      setSurahError(
        "Unable to load Surahs. Please check that the backend is running."
      );
    } finally {
      setLoadingSurahs(false);
    }
  }

  /* =====================================================
     LOAD HIFZ DATA
  ===================================================== */

  useEffect(() => {
    loadHifzStats();
  }, [surahs]);

  function loadHifzStats() {
    try {
      const progressRaw = localStorage.getItem(
        "ayah_hifz_progress"
      );

      const xpRaw = localStorage.getItem(
        "ayah_hifz_xp"
      );

      const streakRaw = localStorage.getItem(
        "ayah_hifz_streak"
      );

      const progress = progressRaw
        ? JSON.parse(progressRaw)
        : {};

      const xp = Number(xpRaw || 0);
      const streak = Number(streakRaw || 0);

      const memorizedKeys = Object.keys(progress);

      let lastSurah = null;
      let lastAyah = null;

      if (memorizedKeys.length > 0) {
        const lastKey =
          memorizedKeys[memorizedKeys.length - 1];

        const parts = lastKey.split(":");

        if (parts.length >= 2) {
          lastSurah = Number(parts[0]);
          lastAyah = Number(parts[1]);
        }
      }

      let lastSurahName = "";
      let lastSurahProgress = 0;

      if (lastSurah && Array.isArray(surahs)) {
        const found = surahs.find((surah) => {
          const number = Number(
            surah?.number ??
              surah?.id ??
              surah?.surah_number ??
              0
          );

          return number === lastSurah;
        });

        if (found) {
          lastSurahName =
            found?.name_english ||
            found?.name ||
            `Surah ${lastSurah}`;

          const total = Number(
            found?.verses_count ??
              found?.number_of_verses ??
              found?.verses ??
              0
          );

          if (total > 0) {
            const count = memorizedKeys.filter(
              (key) => {
                const parts = key.split(":");

                return (
                  Number(parts[0]) === lastSurah
                );
              }
            ).length;

            lastSurahProgress = Math.min(
              100,
              Math.round((count / total) * 100)
            );
          }
        }
      }

      setHifzStats({
        xp,
        streak,
        memorized: memorizedKeys.length,
        lastSurah,
        lastAyah,
        lastSurahName,
        lastSurahProgress,
      });
    } catch (error) {
      console.error(
        "Unable to load Hifz stats:",
        error
      );

      setHifzStats({
        xp: 0,
        streak: 0,
        memorized: 0,
        lastSurah: null,
        lastAyah: null,
        lastSurahName: "",
        lastSurahProgress: 0,
      });
    }
  }

  /* =====================================================
     SEARCH
  ===================================================== */

  const filteredSurahs = useMemo(() => {
    if (!Array.isArray(surahs)) {
      return [];
    }

    const value = search.trim().toLowerCase();

    if (!value) {
      return surahs.slice(0, 8);
    }

    return surahs
      .filter((surah) => {
        const arabic = String(
          surah?.name_arabic || ""
        ).toLowerCase();

        const english = String(
          surah?.name_english ||
            surah?.name ||
            ""
        ).toLowerCase();

        const number = String(
          surah?.number ??
            surah?.id ??
            surah?.surah_number ??
            ""
        );

        const translation = String(
          surah?.name_translation || ""
        ).toLowerCase();

        return (
          arabic.includes(value) ||
          english.includes(value) ||
          number.includes(value) ||
          translation.includes(value)
        );
      })
      .slice(0, 8);
  }, [surahs, search]);

  /* =====================================================
     NAVIGATION
  ===================================================== */

  function openSurah(number) {
    if (!number) {
      return;
    }

    navigate(`/surah/${number}`);
  }

  function continueHifz() {
    if (hifzStats.lastSurah) {
      navigate(
        `/hifz?surah=${hifzStats.lastSurah}`
      );
    } else {
      navigate("/hifz");
    }
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main className="home-page">

      {/* =================================================
          NAVBAR
      ================================================= */}

      <header className="home-nav">

        <div
          className="home-logo"
          onClick={() => navigate("/")}
        >
          <div className="home-logo-mark">
            <BookOpen size={21} />
          </div>

          <div>
            <strong>AYAH</strong>
            <span>Your Quran Journey</span>
          </div>
        </div>

        <nav className="home-nav-links">

          <button
            className="active"
            onClick={() => navigate("/")}
          >
            Home
          </button>

          <button
            onClick={() => navigate("/hifz")}
          >
            Hifz
          </button>

        </nav>

        <button
          className="nav-hifz-button"
          onClick={() => navigate("/hifz")}
        >
          <Brain size={17} />
          Hifz Journey
        </button>

      </header>

      {/* =================================================
          HERO
      ================================================= */}

      <section className="home-hero">

        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="hero-content">

          <div className="hero-badge">
            <Sparkles size={15} />
            YOUR QURAN JOURNEY
          </div>

          <h1>
            Read.
            <br />
            Reflect.
            <br />
            <span>Remember.</span>
          </h1>

          <p>
            A peaceful space to read the Quran,
            understand its meaning, and build your
            memorization journey — one ayah at a time.
          </p>

          <div className="hero-actions">

            <button
              className="primary-home-button"
              onClick={() => navigate("/surah/1")}
            >
              <Play
                size={17}
                fill="currentColor"
              />

              Start Reading
            </button>

            <button
              className="secondary-home-button"
              onClick={() => navigate("/hifz")}
            >
              Explore Hifz

              <ArrowRight size={17} />
            </button>

          </div>

          <div className="hero-mini-stats">

            <div>
              <strong>114</strong>
              <span>Surahs</span>
            </div>

            <div>
              <strong>6,236+</strong>
              <span>Ayahs</span>
            </div>

            <div>
              <strong>∞</strong>
              <span>Moments</span>
            </div>

          </div>

        </div>

        {/* QURAN CARD */}

        <div className="hero-quran-card">

          <div className="quran-card-decoration">
            ✦
          </div>

          <div className="quran-card-inner">

            <span className="quran-card-label">
              TODAY'S READING
            </span>

            <div className="quran-ornament">
              ﷽
            </div>

            <h2>الفاتحة</h2>

            <p>
              Al-Fatihah · The Opener
            </p>

            <div className="quran-divider">
              <span />
              <i>✦</i>
              <span />
            </div>

            <div className="quran-card-footer">
              <span>Surah 1</span>
              <span>7 Ayahs</span>
            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          STATS
      ================================================= */}

      <section className="home-stats">

        <div className="home-stat-card">

          <div className="stat-icon">
            <Flame size={20} />
          </div>

          <div>
            <strong>
              {hifzStats.streak}
            </strong>

            <span>Day Streak</span>
          </div>

        </div>

        <div className="home-stat-card">

          <div className="stat-icon">
            <Trophy size={20} />
          </div>

          <div>
            <strong>
              {hifzStats.xp}
            </strong>

            <span>Total XP</span>
          </div>

        </div>

        <div className="home-stat-card">

          <div className="stat-icon">
            <BookOpen size={20} />
          </div>

          <div>
            <strong>
              {hifzStats.memorized}
            </strong>

            <span>Ayahs Memorized</span>
          </div>

        </div>

      </section>

      {/* =================================================
          HIFZ JOURNEY
      ================================================= */}

      <section className="home-hifz-section">

        <div className="home-section-heading">

          <div>

            <span className="home-eyebrow">
              HIFZ JOURNEY
            </span>

            <h2>
              Your memorization,
              <br />
              <span>one ayah at a time.</span>
            </h2>

          </div>

          <button
            className="text-link"
            onClick={() => navigate("/hifz")}
          >
            View journey
            <ArrowRight size={16} />
          </button>

        </div>

        <div className="home-hifz-grid">

          {/* MAIN HIFZ CARD */}

          <div className="home-hifz-main-card">

            <div className="hifz-card-top">

              <div className="hifz-card-icon">
                <Brain size={22} />
              </div>

              <span>
                {hifzStats.lastSurah
                  ? "CONTINUE WHERE YOU LEFT OFF"
                  : "START YOUR JOURNEY"}
              </span>

            </div>

            {hifzStats.lastSurah ? (
              <>
                <div className="hifz-current">

                  <div>

                    <span>
                      Currently memorizing
                    </span>

                    <h3>
                      {hifzStats.lastSurahName ||
                        `Surah ${hifzStats.lastSurah}`}
                    </h3>

                    <p>
                      Ayah {hifzStats.lastAyah}
                    </p>

                  </div>

                  <div className="home-progress-circle">

                    <strong>
                      {hifzStats.lastSurahProgress}%
                    </strong>

                    <span>
                      progress
                    </span>

                  </div>

                </div>

                <div className="home-progress-track">

                  <div
                    style={{
                      width: `${hifzStats.lastSurahProgress}%`,
                    }}
                  />

                </div>

                <button
                  className="continue-hifz-button"
                  onClick={continueHifz}
                >
                  Continue Memorizing

                  <ArrowRight size={18} />
                </button>
              </>
            ) : (
              <>
                <div className="hifz-empty">

                  <div className="hifz-empty-icon">
                    <Target size={25} />
                  </div>

                  <div>

                    <h3>
                      Begin your Hifz journey
                    </h3>

                    <p>
                      Choose a Surah and start
                      memorizing at your own pace.
                    </p>

                  </div>

                </div>

                <button
                  className="continue-hifz-button"
                  onClick={() => navigate("/hifz")}
                >
                  Start Hifz

                  <ArrowRight size={18} />
                </button>

              </>
            )}

          </div>

          {/* DAILY CHALLENGE */}

          <div className="home-daily-card">

            <div className="daily-card-icon">
              <Sparkles size={21} />
            </div>

            <span className="daily-label">
              DAILY CHALLENGE
            </span>

            <h3>
              Keep your
              <br />
              <span>momentum.</span>
            </h3>

            <p>
              Memorize 3 ayahs today and
              earn bonus XP.
            </p>

            <div className="daily-progress">

              <div className="daily-progress-header">

                <span>
                  Today's progress
                </span>

                <strong>
                  0 / 3
                </strong>

              </div>

              <div className="daily-track">

                <div
                  style={{
                    width: "0%",
                  }}
                />

              </div>

            </div>

            <button
              onClick={() => navigate("/hifz")}
            >
              Take the challenge

              <ChevronRight size={17} />
            </button>

          </div>

        </div>

      </section>

      {/* =================================================
          QURAN EXPLORER
      ================================================= */}

      <section className="home-explorer">

        <div className="home-section-heading">

          <div>

            <span className="home-eyebrow">
              QURAN EXPLORER
            </span>

            <h2>
              Find a Surah.
              <br />
              <span>Begin reading.</span>
            </h2>

          </div>

        </div>

        {/* SEARCH */}

        <div className="home-search">

          <Search size={20} />

          <input
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search by Surah name or number..."
          />

        </div>

        {/* ERROR */}

        {surahError && (
          <div
            style={{
              padding: "18px",
              marginBottom: "20px",
              borderRadius: "14px",
              background: "#fff1f1",
              color: "#9a3d3d",
              fontSize: "13px",
            }}
          >
            {surahError}
          </div>
        )}

        {/* LOADING */}

        {loadingSurahs && (
          <div
            style={{
              padding: "35px",
              textAlign: "center",
              color: "#788078",
            }}
          >
            Loading Surahs...
          </div>
        )}

        {/* EMPTY */}

        {!loadingSurahs &&
          !surahError &&
          filteredSurahs.length === 0 && (
            <div
              style={{
                padding: "35px",
                textAlign: "center",
                color: "#788078",
                background: "rgba(255,255,255,0.7)",
                borderRadius: "18px",
              }}
            >
              No Surahs found.
            </div>
          )}

        {/* SURAH CARDS */}

        {!loadingSurahs &&
          filteredSurahs.length > 0 && (
            <div className="surah-home-grid">

              {filteredSurahs.map((surah) => {

                const number =
                  surah?.number ??
                  surah?.id ??
                  surah?.surah_number;

                const nameEnglish =
                  surah?.name_english ||
                  surah?.name ||
                  `Surah ${number}`;

                const nameArabic =
                  surah?.name_arabic || "";

                const translation =
                  surah?.name_translation ||
                  "Quran";

                const verses =
                  surah?.verses_count ??
                  surah?.number_of_verses ??
                  surah?.verses ??
                  "—";

                return (
                  <button
                    key={number}
                    className="surah-home-card"
                    onClick={() =>
                      openSurah(number)
                    }
                  >

                    <div className="surah-number">
                      {number}
                    </div>

                    <div className="surah-home-info">

                      <strong>
                        {nameEnglish}
                      </strong>

                      <span>
                        {translation}
                      </span>

                      <small>
                        {verses} verses
                      </small>

                    </div>

                    <div className="surah-home-arabic">
                      {nameArabic}
                    </div>

                    <ChevronRight
                      size={18}
                      className="surah-arrow"
                    />

                  </button>
                );
              })}

            </div>
          )}

        <button
          className="all-surahs-button"
          onClick={() => {
            setSearch("");
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            });
          }}
        >
          Explore all Surahs

          <ArrowRight size={17} />
        </button>

      </section>

      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="home-footer">

        <div className="footer-logo">

          <div className="home-logo-mark">
            <BookOpen size={18} />
          </div>

          <div>
            <strong>AYAH</strong>
            <span>
              Your Quran Journey
            </span>
          </div>

        </div>

        <p>
          Read. Reflect. Remember.
        </p>

      </footer>

    </main>
  );
}

export default App;