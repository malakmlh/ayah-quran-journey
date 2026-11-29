import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Headphones,
  Info,
  Loader2,
  Play,
  Sparkles,
} from "lucide-react";

import { getSurah, getTafsir } from "../api";
import "../reader.css";

const TRANSLATIONS = [
  {
    id: "sahih_international",
    name: "English — Sahih International",
  },
  {
    id: "pickthall",
    name: "English — Pickthall",
  },
  {
    id: "yusuf_ali",
    name: "English — Yusuf Ali",
  },
  {
    id: "urdu",
    name: "Urdu",
  },
  {
    id: "turkish",
    name: "Turkish",
  },
];

const TAFSIRS = [
  {
    id: "ibn_kathir",
    name: "Ibn Kathir",
    language: "English",
  },
  {
    id: "ibn_kathir_ar",
    name: "Ibn Kathir",
    language: "Arabic",
  },
  {
    id: "muyassar",
    name: "Al-Muyassar",
    language: "Arabic",
  },
  {
    id: "maarif",
    name: "Ma'arif al-Qur'an",
    language: "English",
  },
];

function SurahReader() {
  const { number } = useParams();
  const navigate = useNavigate();

  const [surah, setSurah] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedTranslation, setSelectedTranslation] = useState(
    "sahih_international"
  );

  const [selectedTafsir, setSelectedTafsir] = useState("ibn_kathir");

  const [tafsirCache, setTafsirCache] = useState({});
  const [tafsirLoading, setTafsirLoading] = useState({});
  const [tafsirErrors, setTafsirErrors] = useState({});
  const [expandedTafsir, setExpandedTafsir] = useState({});

  useEffect(() => {
    let active = true;

    async function loadSurah() {
      try {
        setLoading(true);
        setError("");

        const response = await getSurah(number);

        if (!response?.success || !response?.data?.surah) {
          throw new Error("Unable to load this Surah.");
        }

        if (active) {
          setSurah(response.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSurah();

    return () => {
      active = false;
    };
  }, [number]);

  useEffect(() => {
    setExpandedTafsir({});
  }, [selectedTafsir]);

  async function handleTafsir(ayahNumber, verseKey, force = false) {
    const tafsirKey = `${selectedTafsir}:${verseKey}`;

    if (expandedTafsir[tafsirKey] && !force) {
      setExpandedTafsir((previous) => ({
        ...previous,
        [tafsirKey]: false,
      }));

      return;
    }

    setExpandedTafsir((previous) => ({
      ...previous,
      [tafsirKey]: true,
    }));

    if (tafsirCache[tafsirKey] && !force) {
      return;
    }

    try {
      setTafsirLoading((previous) => ({
        ...previous,
        [tafsirKey]: true,
      }));

      setTafsirErrors((previous) => ({
        ...previous,
        [tafsirKey]: "",
      }));

      const response = await getTafsir(
        selectedTafsir,
        number,
        ayahNumber
      );

      const tafsirText = response?.data?.tafsir?.text;

      if (!response?.success || !tafsirText) {
        throw new Error("Tafsir text is not available.");
      }

      setTafsirCache((previous) => ({
        ...previous,
        [tafsirKey]: {
          name: response.data.tafsir.name,
          language: response.data.tafsir.language,
          text: tafsirText,
        },
      }));
    } catch (err) {
      console.error("TAFSIR ERROR:", err);

      setTafsirErrors((previous) => ({
        ...previous,
        [tafsirKey]:
          err.message || "Unable to load Tafsir.",
      }));
    } finally {
      setTafsirLoading((previous) => ({
        ...previous,
        [tafsirKey]: false,
      }));
    }
  }

  if (loading) {
    return (
      <main className="reader-page reader-loading">
        <div className="reader-loader">
          <div className="reader-loader-icon">
            <BookOpen size={28} />
          </div>

          <h2>Opening the Quran</h2>
          <p>Preparing your reading experience...</p>

          <Loader2 className="reader-spinner" size={24} />
        </div>
      </main>
    );
  }

  if (error || !surah) {
    return (
      <main className="reader-page">
        <div className="reader-error-page">
          <div className="reader-error-icon">
            <Info size={28} />
          </div>

          <h2>Unable to load Surah</h2>

          <p>
            {error || "Surah not found."}
          </p>

          <button
            className="reader-primary-button"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={18} />
            Back to Quran
          </button>
        </div>
      </main>
    );
  }

  const info = surah.surah;
  const verses = surah.verses || [];

  return (
    <main className="reader-page">

      {/* TOP NAVIGATION */}

      <nav className="reader-navbar">

        <button
          className="reader-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          <span>Quran</span>
        </button>

        <div className="reader-brand">
          <div className="reader-brand-mark">
            <Sparkles size={17} />
          </div>

          <span>AYAH</span>
        </div>

        <div className="reader-nav-label">
          Quran Reader
        </div>

      </nav>


      {/* HERO */}

      <section className="reader-hero">

        <div className="reader-hero-glow glow-one"></div>
        <div className="reader-hero-glow glow-two"></div>

        <div className="reader-hero-content">

          <div className="reader-surah-number">
            {String(info.number).padStart(2, "0")}
          </div>

          <div className="reader-hero-text">

            <div className="reader-eyebrow">
              <BookOpen size={15} />
              QURAN READER
            </div>

            <h1>{info.name_arabic}</h1>

            <h2>{info.name_english}</h2>

            <p className="reader-meaning">
              {info.name_translation}
            </p>

            <div className="reader-meta">

              <span>
                {info.revelation_place}
              </span>

              <span className="meta-dot">•</span>

              <span>
                {surah.total_verses} verses
              </span>

              <span className="meta-dot">•</span>

              <span>
                Surah {info.number}
              </span>

            </div>

          </div>

        </div>

        <div className="hero-arabic-decoration">
          ۞
        </div>

      </section>


      {/* SETTINGS */}

      <section className="reader-controls">

        <div className="reader-control-card">

          <div className="control-icon">
            <BookOpen size={19} />
          </div>

          <div className="control-info">
            <span>Translation</span>
            <strong>
              {TRANSLATIONS.find(
                (item) =>
                  item.id === selectedTranslation
              )?.name}
            </strong>
          </div>

          <div className="select-wrapper">

            <select
              value={selectedTranslation}
              onChange={(event) =>
                setSelectedTranslation(
                  event.target.value
                )
              }
            >
              {TRANSLATIONS.map((translation) => (
                <option
                  key={translation.id}
                  value={translation.id}
                >
                  {translation.name}
                </option>
              ))}
            </select>

            <ChevronDown size={17} />
          </div>

        </div>


        <div className="reader-control-card">

          <div className="control-icon tafsir-icon">
            <Sparkles size={19} />
          </div>

          <div className="control-info">
            <span>Tafsir</span>
            <strong>
              {TAFSIRS.find(
                (item) =>
                  item.id === selectedTafsir
              )?.name}
            </strong>
          </div>

          <div className="select-wrapper">

            <select
              value={selectedTafsir}
              onChange={(event) =>
                setSelectedTafsir(
                  event.target.value
                )
              }
            >
              {TAFSIRS.map((tafsir) => (
                <option
                  key={tafsir.id}
                  value={tafsir.id}
                >
                  {tafsir.name} — {tafsir.language}
                </option>
              ))}
            </select>

            <ChevronDown size={17} />
          </div>

        </div>

      </section>


      {/* READING AREA */}

      <section className="reader-content">

        <div className="reader-section-heading">

          <div>
            <span>RECITATION</span>
            <h3>Read & Reflect</h3>
          </div>

          <div className="verse-count">
            {verses.length} Ayahs
          </div>

        </div>


        <div className="verses-list">

          {verses.map((ayah, index) => {

            const translation =
              ayah.translations?.[
                selectedTranslation
              ];

            const ayahNumber =
              ayah.ayah ?? index + 1;

            const verseKey =
              ayah.verse_key ??
              `${number}:${ayahNumber}`;

            const tafsirKey =
              `${selectedTafsir}:${verseKey}`;

            const isTafsirOpen =
              expandedTafsir[tafsirKey];

            return (
              <article
                className={`verse-card ${
                  isTafsirOpen
                    ? "verse-card-open"
                    : ""
                }`}
                key={verseKey}
              >

                {/* CARD HEADER */}

                <div className="verse-card-top">

                  <div className="verse-number">
                    {ayahNumber}
                  </div>

                  <span className="verse-key">
                    {verseKey}
                  </span>

                </div>


                {/* ARABIC */}

                <p
                  className="arabic-verse"
                  dir="rtl"
                >
                  {ayah.arabic}
                </p>


                {/* TRANSLITERATION */}

                {ayah.transliteration && (
                  <p className="verse-transliteration">
                    {ayah.transliteration}
                  </p>
                )}


                {/* TRANSLATION */}

                <div className="translation-block">

                  <span className="translation-label">
                    TRANSLATION
                  </span>

                  <p className="verse-translation">
                    {translation ||
                      "Translation not available for this verse."}
                  </p>

                </div>


                {/* AUDIO */}

                {ayah.audio?.ayah_audio && (
                  <div className="verse-audio">

                    <div className="audio-heading">

                      <div className="audio-icon">
                        <Headphones size={17} />
                      </div>

                      <div>
                        <strong>
                          Listen to Ayah
                        </strong>

                        <span>
                          Quran recitation
                        </span>
                      </div>

                    </div>

                    <audio
                      controls
                      preload="none"
                      src={
                        ayah.audio.ayah_audio
                      }
                    >
                      Your browser does not
                      support audio.
                    </audio>

                  </div>
                )}


                {/* ACTIONS */}

                <div className="verse-actions">

                  <button
                    type="button"
                    className={`tafsir-button ${
                      isTafsirOpen
                        ? "active"
                        : ""
                    }`}
                    onClick={() =>
                      handleTafsir(
                        ayahNumber,
                        verseKey
                      )
                    }
                  >

                    <Sparkles size={16} />

                    {isTafsirOpen
                      ? "Hide Tafsir"
                      : "Read Tafsir"}

                  </button>

                </div>


                {/* TAFSIR */}

                {isTafsirOpen && (
                  <div className="tafsir-container">

                    {tafsirLoading[tafsirKey] && (
                      <div className="tafsir-loading">
                        <Loader2
                          size={20}
                          className="reader-spinner"
                        />

                        <span>
                          Loading Tafsir...
                        </span>
                      </div>
                    )}


                    {tafsirErrors[tafsirKey] && (
                      <div className="tafsir-error">

                        <p>
                          {tafsirErrors[
                            tafsirKey
                          ]}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            handleTafsir(
                              ayahNumber,
                              verseKey,
                              true
                            )
                          }
                        >
                          Try again
                        </button>

                      </div>
                    )}


                    {tafsirCache[tafsirKey] && (
                      <div className="tafsir-content">

                        <div className="tafsir-title">

                          <div className="tafsir-title-icon">
                            <BookOpen size={18} />
                          </div>

                          <div>
                            <h3>
                              {
                                tafsirCache[
                                  tafsirKey
                                ].name
                              }
                            </h3>

                            <span>
                              {
                                tafsirCache[
                                  tafsirKey
                                ].language
                              }
                            </span>
                          </div>

                        </div>

                        <p className="tafsir-text">
                          {
                            tafsirCache[
                              tafsirKey
                            ].text
                          }
                        </p>

                      </div>
                    )}

                  </div>
                )}

              </article>
            );
          })}

        </div>


        {verses.length === 0 && (
          <div className="empty-verses">
            <BookOpen size={32} />
            <p>No verses found for this Surah.</p>
          </div>
        )}

      </section>


      {/* FOOTER */}

      <footer className="reader-footer">

        <div className="footer-symbol">
          ۞
        </div>

        <strong>AYAH</strong>

        <span>
          Your Quran Journey
        </span>

      </footer>

    </main>
  );
}

export default SurahReader;