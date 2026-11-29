import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  Check,
  Trophy,
  ArrowLeft,
  Sparkles,
  RotateCcw,
} from "lucide-react";

import { getSurahs, getSurah } from "../api";
import "../hifz.css";

export default function Hifz() {
  const navigate = useNavigate();

  const [surahs, setSurahs] = useState([]);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [verses, setVerses] = useState([]);

  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);

  const [lastActivityDate, setLastActivityDate] =
    useState("");

  const [badges, setBadges] = useState({});

  const [completedSurahs, setCompletedSurahs] =
    useState({});

  const [dailyChallenge, setDailyChallenge] =
    useState({
      date: "",
      progress: 0,
      completed: false,
      ayahs: [],
    });

  const [reviewQueue, setReviewQueue] =
    useState({});

  const [loading, setLoading] = useState(true);
  const [loadingVerses, setLoadingVerses] =
    useState(false);

  const [error, setError] = useState("");

  const [memorized, setMemorized] =
    useState({});

  const [reviewed, setReviewed] =
    useState({});

  /* =====================================================
     LOAD SAVED DATA
  ===================================================== */

  useEffect(() => {
    const savedMemorized =
      localStorage.getItem("ayah_hifz_progress");

    const savedReviewed =
      localStorage.getItem("ayah_hifz_reviewed");

    const savedXp =
      localStorage.getItem("ayah_hifz_xp");

    const savedStreak =
      localStorage.getItem("ayah_hifz_streak");

    const savedLastActivity =
      localStorage.getItem(
        "ayah_hifz_last_activity"
      );

    const savedCompletedSurahs =
      localStorage.getItem(
        "ayah_hifz_completed_surahs"
      );

    const savedBadges =
      localStorage.getItem("ayah_hifz_badges");

    const savedDailyChallenge =
      localStorage.getItem(
        "ayah_hifz_daily_challenge"
      );

    const savedReviewQueue =
      localStorage.getItem(
        "ayah_hifz_review_queue"
      );

    if (savedMemorized) {
      try {
        setMemorized(
          JSON.parse(savedMemorized)
        );
      } catch (error) {
        console.error(
          "MEMORIZED STORAGE ERROR:",
          error
        );
      }
    }

    if (savedReviewed) {
      try {
        setReviewed(
          JSON.parse(savedReviewed)
        );
      } catch (error) {
        console.error(
          "REVIEW STORAGE ERROR:",
          error
        );
      }
    }

    if (savedXp) {
      setXp(Number(savedXp));
    }

    if (savedStreak) {
      setStreak(Number(savedStreak));
    }

    if (savedLastActivity) {
      setLastActivityDate(
        savedLastActivity
      );
    }

    if (savedCompletedSurahs) {
      try {
        setCompletedSurahs(
          JSON.parse(savedCompletedSurahs)
        );
      } catch (error) {
        console.error(
          "COMPLETED SURAHS STORAGE ERROR:",
          error
        );
      }
    }

    if (savedBadges) {
      try {
        setBadges(
          JSON.parse(savedBadges)
        );
      } catch (error) {
        console.error(
          "BADGES STORAGE ERROR:",
          error
        );
      }
    }

    if (savedDailyChallenge) {
      try {
        const parsed =
          JSON.parse(savedDailyChallenge);

        const today = getTodayDate();

        if (parsed.date === today) {
          setDailyChallenge(parsed);
        } else {
          setDailyChallenge({
            date: today,
            progress: 0,
            completed: false,
            ayahs: [],
          });
        }
      } catch (error) {
        console.error(
          "DAILY CHALLENGE STORAGE ERROR:",
          error
        );
      }
    }

    if (savedReviewQueue) {
      try {
        setReviewQueue(
          JSON.parse(savedReviewQueue)
        );
      } catch (error) {
        console.error(
          "REVIEW QUEUE STORAGE ERROR:",
          error
        );
      }
    }
  }, []);

  /* =====================================================
     SAVE DATA
  ===================================================== */

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_progress",
      JSON.stringify(memorized)
    );
  }, [memorized]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_reviewed",
      JSON.stringify(reviewed)
    );
  }, [reviewed]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_xp",
      String(xp)
    );
  }, [xp]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_streak",
      String(streak)
    );
  }, [streak]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_last_activity",
      lastActivityDate
    );
  }, [lastActivityDate]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_completed_surahs",
      JSON.stringify(completedSurahs)
    );
  }, [completedSurahs]);

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_daily_challenge",
      JSON.stringify(dailyChallenge)
    );
  }, [dailyChallenge]);

  /* =====================================================
     STEP 2 — SAVE REVIEW QUEUE
  ===================================================== */

  useEffect(() => {
    localStorage.setItem(
      "ayah_hifz_review_queue",
      JSON.stringify(reviewQueue)
    );
  }, [reviewQueue]);

  /* =====================================================
     BADGES
  ===================================================== */

  useEffect(() => {
    const newBadges = {};

    if (Object.keys(memorized).length >= 1) {
      newBadges.firstAyah = true;
    }

    if (
      Object.keys(completedSurahs).length >= 1
    ) {
      newBadges.firstSurah = true;
    }

    if (streak >= 3) {
      newBadges.threeDayStreak = true;
    }

    if (xp >= 100) {
      newBadges.hundredXp = true;
    }

    if (
      Object.keys(completedSurahs).length >= 3
    ) {
      newBadges.hifzChampion = true;
    }

    setBadges(newBadges);

    localStorage.setItem(
      "ayah_hifz_badges",
      JSON.stringify(newBadges)
    );
  }, [
    memorized,
    xp,
    streak,
    completedSurahs,
  ]);

  /* =====================================================
     LOAD SURAHS
  ===================================================== */

  useEffect(() => {
    async function loadSurahs() {
      try {
        setLoading(true);
        setError("");

        const response = await getSurahs();

        const list =
          response?.data?.surahs || [];

        setSurahs(list);
      } catch (error) {
        console.error(
          "HIFZ SURAH ERROR:",
          error
        );

        setError(
          error.message ||
            "Unable to load the Surahs."
        );
      } finally {
        setLoading(false);
      }
    }

    loadSurahs();
  }, []);

  /* =====================================================
     SELECT SURAH
  ===================================================== */

  async function selectSurah(surah) {
    try {
      setSelectedSurah(surah);
      setVerses([]);
      setLoadingVerses(true);
      setError("");

      const response =
        await getSurah(surah.number);

      const loadedVerses =
        response?.data?.verses || [];

      setVerses(loadedVerses);
    } catch (error) {
      console.error(
        "HIFZ VERSES ERROR:",
        error
      );

      setError(
        error.message ||
          "Unable to load the verses."
      );
    } finally {
      setLoadingVerses(false);
    }
  }

  /* =====================================================
     PROGRESS
  ===================================================== */

  function getSurahProgress(
    surahNumber,
    totalVerses
  ) {
    let count = 0;

    for (
      let i = 1;
      i <= totalVerses;
      i++
    ) {
      const key =
        `${surahNumber}:${i}`;

      if (memorized[key]) {
        count++;
      }
    }

    return count;
  }

  /* =====================================================
     DATE
  ===================================================== */

  function getTodayDate() {
    const now = new Date();

    const year =
      now.getFullYear();

    const month =
      String(
        now.getMonth() + 1
      ).padStart(2, "0");

    const day =
      String(
        now.getDate()
      ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  /* =====================================================
     STREAK
  ===================================================== */

  function updateStreak() {
    const today =
      getTodayDate();

    if (
      lastActivityDate === today
    ) {
      return;
    }

    if (!lastActivityDate) {
      setStreak(1);
      setLastActivityDate(today);
      return;
    }

    const lastDate =
      new Date(
        `${lastActivityDate}T00:00:00`
      );

    const todayDate =
      new Date(
        `${today}T00:00:00`
      );

    const difference =
      Math.floor(
        (todayDate - lastDate) /
          (1000 * 60 * 60 * 24)
      );

    if (difference === 1) {
      setStreak(
        (currentStreak) =>
          currentStreak + 1
      );
    } else {
      setStreak(1);
    }

    setLastActivityDate(today);
  }

  /* =====================================================
     DAILY CHALLENGE
  ===================================================== */

  function updateDailyChallenge(
    surahNumber,
    ayahNumber
  ) {
    const today =
      getTodayDate();

    const key =
      `${surahNumber}:${ayahNumber}`;

    if (
      dailyChallenge.date !== today
    ) {
      setDailyChallenge({
        date: today,
        progress: 1,
        completed: false,
        ayahs: [key],
      });

      return;
    }

    if (
      dailyChallenge.completed
    ) {
      return;
    }

    if (
      dailyChallenge.ayahs.includes(key)
    ) {
      return;
    }

    const nextAyahs = [
      ...dailyChallenge.ayahs,
      key,
    ];

    const nextProgress =
      Math.min(
        nextAyahs.length,
        3
      );

    if (nextProgress >= 3) {
      setDailyChallenge({
        date: today,
        progress: 3,
        completed: true,
        ayahs: nextAyahs,
      });

      setXp(
        (currentXp) =>
          currentXp + 30
      );
    } else {
      setDailyChallenge({
        date: today,
        progress: nextProgress,
        completed: false,
        ayahs: nextAyahs,
      });
    }
  }

  /* =====================================================
     MEMORIZE AYAH
  ===================================================== */

  function toggleMemorized(
    surahNumber,
    ayahNumber
  ) {
    const key =
      `${surahNumber}:${ayahNumber}`;

    setMemorized((previous) => {
      const alreadyMemorized =
        !!previous[key];

      if (!alreadyMemorized) {
        updateStreak();

        updateDailyChallenge(
          surahNumber,
          ayahNumber
        );

        setXp(
          (currentXp) =>
            currentXp + 10
        );

        const total =
          selectedSurah?.verses_count ||
          0;

        let memorizedCount = 0;

        for (
          let i = 1;
          i <= total;
          i++
        ) {
          if (
            previous[
              `${surahNumber}:${i}`
            ]
          ) {
            memorizedCount++;
          }
        }

        const willComplete =
          memorizedCount + 1 ===
          total;

        const alreadyCompleted =
          !!completedSurahs[
            surahNumber
          ];

        if (
          willComplete &&
          !alreadyCompleted
        ) {
          setXp(
            (currentXp) =>
              currentXp + 50
          );

          setCompletedSurahs(
            (previousCompleted) => ({
              ...previousCompleted,
              [surahNumber]: true,
            })
          );
        }

        /* Add newly memorized ayah
           to the revision queue */
        setReviewQueue(
          (previousQueue) => ({
            ...previousQueue,
            [key]: {
              surah: surahNumber,
              ayah: ayahNumber,
              addedAt:
                new Date().toISOString(),
              reviewed: false,
            },
          })
        );
      }

      return {
        ...previous,
        [key]: !alreadyMemorized,
      };
    });
  }

  /* =====================================================
     REVIEW AYAH
  ===================================================== */

  function markReviewed(
    surahNumber,
    ayahNumber
  ) {
    const key =
      `${surahNumber}:${ayahNumber}`;

    setReviewed((previous) => {
      const alreadyReviewed =
        !!previous[key];

      if (!alreadyReviewed) {
        updateStreak();

        setXp(
          (currentXp) =>
            currentXp + 5
        );
      }

      return {
        ...previous,
        [key]: true,
      };
    });

    setReviewQueue(
      (previousQueue) => ({
        ...previousQueue,
        [key]: {
          ...previousQueue[key],
          reviewed: true,
          reviewedAt:
            new Date().toISOString(),
        },
      })
    );
  }

  /* =====================================================
     BACK
  ===================================================== */

  function goBack() {
    if (selectedSurah) {
      setSelectedSurah(null);
      setVerses([]);
      setError("");
    } else {
      navigate("/");
    }
  }

  /* =====================================================
     SELECTED SURAH DATA
  ===================================================== */

  const selectedNumber =
    selectedSurah?.number;

  const totalVerses =
    selectedSurah?.verses_count || 0;

  const progress =
    selectedSurah
      ? getSurahProgress(
          selectedNumber,
          totalVerses
        )
      : 0;

  const percentage =
    totalVerses > 0
      ? Math.round(
          (progress / totalVerses) *
            100
        )
      : 0;

  const completed =
    totalVerses > 0 &&
    progress === totalVerses;

  const reviewCount =
    Object.values(reviewQueue).filter(
      (item) =>
        item &&
        !item.reviewed
    ).length;

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <main className="hifz-page">
      <header className="hifz-header">
        <button
          className="back-button"
          onClick={goBack}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        <div className="hifz-title">
          <div className="hifz-icon">
            <BookOpen size={32} />
          </div>

          <div>
            <span className="section-label">
              HIFZ JOURNEY
            </span>

            <h1>
              Memorize. Revise. Grow.
            </h1>

            <p>
              Build your Quran
              memorization journey
              one ayah at a time.
            </p>

            <div className="hifz-xp-badge">
              ⭐ {xp} XP
            </div>

            <div className="hifz-streak-badge">
              🔥 {streak} day streak
            </div>
          </div>
        </div>

        {/* DAILY CHALLENGE */}

        <div className="daily-challenge">
          <div className="daily-challenge-icon">
            🎯
          </div>

          <div className="daily-challenge-content">
            <span className="section-label">
              DAILY CHALLENGE
            </span>

            <h3>
              Memorize 3 Ayahs Today
            </h3>

            <p>
              Build your Hifz habit
              one day at a time.
            </p>

            <div className="daily-challenge-progress">
              <div className="daily-challenge-bar">
                <span
                  style={{
                    width: `${
                      Math.min(
                        (dailyChallenge.progress /
                          3) *
                          100,
                        100
                      )
                    }%`,
                  }}
                />
              </div>

              <strong>
                {dailyChallenge.progress}/3
              </strong>
            </div>

            {dailyChallenge.completed ? (
              <div className="daily-challenge-complete">
                ✓ Challenge completed ·
                +30 XP
              </div>
            ) : (
              <small>
                Reward: ⭐ 30 XP
              </small>
            )}
          </div>
        </div>

        {/* REVIEW QUEUE SUMMARY */}

        <div className="review-queue-summary">
          <div>
            <span className="section-label">
              REVISION
            </span>

            <h3>
              {reviewCount} ayah
              {reviewCount !== 1
                ? "s"
                : ""}{" "}
              ready for review
            </h3>

            <p>
              Newly memorized ayahs
              are automatically added
              to your revision queue.
            </p>
          </div>

          <div className="review-queue-icon">
            <RotateCcw size={26} />
          </div>
        </div>

        {/* BADGES */}

        <div className="hifz-badges">
          <h3>
            Your Badges
          </h3>

          <div className="badge-list">
            {badges.firstAyah && (
              <div className="badge-item">
                🥇 First Ayah
              </div>
            )}

            {badges.firstSurah && (
              <div className="badge-item">
                📖 First Surah
              </div>
            )}

            {badges.threeDayStreak && (
              <div className="badge-item">
                🔥 3 Day Streak
              </div>
            )}

            {badges.hundredXp && (
              <div className="badge-item">
                ⭐ 100 XP
              </div>
            )}

            {badges.hifzChampion && (
              <div className="badge-item">
                🏆 Hifz Champion
              </div>
            )}

            {Object.keys(badges).length === 0 && (
              <div className="badge-item">
                🌱 Your first badge
                is waiting...
              </div>
            )}
          </div>
        </div>
      </header>

      {loading && (
        <div className="hifz-message">
          Loading Surahs...
        </div>
      )}

      {error && (
        <div className="hifz-error">
          {error}
        </div>
      )}

      {!loading &&
        !selectedSurah && (
          <section className="hifz-selection">
            <div className="hifz-intro">
              <Sparkles size={22} />

              <div>
                <h2>
                  Choose a Surah
                </h2>

                <p>
                  Select a Surah and
                  start your memorization
                  journey.
                </p>
              </div>
            </div>

            <div className="hifz-surah-grid">
              {surahs.map((surah) => {
                const count =
                  getSurahProgress(
                    surah.number,
                    surah.verses_count
                  );

                const percentage =
                  surah.verses_count > 0
                    ? Math.round(
                        (count /
                          surah.verses_count) *
                          100
                      )
                    : 0;

                return (
                  <button
                    key={surah.number}
                    className="hifz-surah-card"
                    onClick={() =>
                      selectSurah(surah)
                    }
                  >
                    <div className="hifz-card-number">
                      {surah.number}
                    </div>

                    <div className="hifz-card-info">
                      <h3>
                        {surah.name_arabic}
                      </h3>

                      <strong>
                        {surah.name_english}
                      </strong>

                      <span>
                        {surah.verses_count}{" "}
                        verses
                      </span>
                    </div>

                    <div className="hifz-card-progress">
                      <div className="mini-progress">
                        <span
                          style={{
                            width: `${percentage}%`,
                          }}
                        />
                      </div>

                      <small>
                        {percentage}%
                      </small>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

      {!loading &&
        selectedSurah && (
          <section className="hifz-workspace">
            <div className="hifz-surah-header">
              <div>
                <span className="section-label">
                  SURAH {selectedSurah.number}
                </span>

                <h2>
                  {selectedSurah.name_arabic}
                </h2>

                <h3>
                  {selectedSurah.name_english}
                </h3>

                <p>
                  {selectedSurah.revelation_place}{" "}
                  ·{" "}
                  {selectedSurah.verses_count}{" "}
                  verses
                </p>
              </div>

              <div className="hifz-progress-circle">
                <strong>
                  {percentage}%
                </strong>

                <span>
                  {progress}/
                  {totalVerses}
                </span>
              </div>
            </div>

            <div className="hifz-progress-section">
              <div className="progress-label">
                <strong>
                  Memorization Progress
                </strong>

                <span>
                  {progress} /{" "}
                  {totalVerses}
                </span>
              </div>

              <div className="hifz-progress-bar">
                <span
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>

            {completed && (
              <div className="congratulations">
                <div className="congratulations-icon">
                  🎉
                </div>

                <div>
                  <h2>
                    MashaAllah!
                  </h2>

                  <p>
                    You completed this
                    Surah.
                  </p>

                  <div className="completion-badge">
                    <Trophy size={16} />
                    Surah Completed
                  </div>
                </div>
              </div>
            )}

            {loadingVerses && (
              <div className="hifz-message">
                Loading verses...
              </div>
            )}

            {!loadingVerses && (
              <div className="hifz-ayah-list">
                {verses.map(
                  (ayah, index) => {
                    const ayahNumber =
                      ayah.ayah ??
                      index + 1;

                    const key =
                      ayah.verse_key ??
                      `${selectedNumber}:${ayahNumber}`;

                    const isMemorized =
                      !!memorized[key];

                    const isReviewed =
                      !!reviewed[key];

                    return (
                      <article
                        key={key}
                        className={`hifz-ayah ${
                          isMemorized
                            ? "memorized"
                            : ""
                        }`}
                      >
                        <div className="hifz-ayah-number">
                          {ayahNumber}
                        </div>

                        <div className="hifz-ayah-info">
                          <span>
                            Ayah{" "}
                            {ayahNumber}
                          </span>

                          <div className="hifz-arabic">
                            {ayah.arabic}
                          </div>

                          {ayah.transliteration && (
                            <div className="hifz-transliteration">
                              {
                                ayah.transliteration
                              }
                            </div>
                          )}
                        </div>

                        <div className="hifz-ayah-actions">
                          {ayah.audio
                            ?.ayah_audio && (
                            <audio
                              controls
                              preload="none"
                              src={
                                ayah.audio
                                  .ayah_audio
                              }
                            />
                          )}

                          <button
                            className={`memorize-button ${
                              isMemorized
                                ? "checked"
                                : ""
                            }`}
                            onClick={() =>
                              toggleMemorized(
                                selectedNumber,
                                ayahNumber
                              )
                            }
                          >
                            <Check
                              size={17}
                            />

                            {isMemorized
                              ? "Memorized"
                              : "Mark as Memorized"}
                          </button>

                          {isMemorized && (
                            <>
                              <button
                                className={`review-button ${
                                  isReviewed
                                    ? "reviewed"
                                    : ""
                                }`}
                                onClick={() =>
                                  markReviewed(
                                    selectedNumber,
                                    ayahNumber
                                  )
                                }
                              >
                                <RotateCcw
                                  size={17}
                                />

                                {isReviewed
                                  ? "Reviewed"
                                  : "Review"}
                              </button>

                              {isReviewed && (
                                <span className="review-status">
                                  ✓ Added to
                                  your revision
                                  progress
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </article>
                    );
                  }
                )}
              </div>
            )}
          </section>
        )}
    </main>
  );
}
