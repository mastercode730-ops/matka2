import React, { useState, useEffect, useCallback } from "react";
import {
  WHATSAPP_URL,
  WHATSAPP_NUMBER,
  SITE_NAME,
  SITE_DOMAIN,
} from "./constants";
import { fetchTodayResults, fetchMonthlyChart, fetchAnnouncement } from "./api";
import InformationalContent from "./components/InformationalContent";
import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsConditions from "./components/TermsConditions";
import Disclaimer from "./components/Disclaimer";
import {
  BlogHomePreview,
  BlogListPage,
  BlogArticlePage,
} from "./components/BlogSection";
import { findBlogByPath } from "./data/blogs";
import { applyPageSEO } from "./utils/seo";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const REFRESH_MS = 15_000;

const resolveRoute = (pathname) => {
  const p = (pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
  if (p === "/privacy" || p === "/privacy-policy") return "/privacy";
  if (p === "/terms" || p === "/terms-and-conditions" || p === "/terms-conditions") return "/terms";
  if (p === "/disclaimer") return "/disclaimer";
  if (p === "/blog" || p === "/blogs" || p === "/articles") return "/blog";
  const matchedBlog = findBlogByPath(p);
  if (matchedBlog) return matchedBlog.path;
  return "/";
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== "undefined") {
      return resolveRoute(window.location.pathname);
    }
    return "/";
  });
  const [lang, setLang] = useState("hi");
  const [games, setGames] = useState([]);
  const [todayDate, setTodayDate] = useState("");
  const [yesterdayDate, setYDate] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [chartMonth, setChartMonth] = useState(() =>
    String(new Date().getMonth() + 1).padStart(2, "0"),
  );
  const [chartYear, setChartYear] = useState(() =>
    String(new Date().getFullYear()),
  );
  const [chartData, setChartData] = useState(null);
  const [announcement, setAnnouncement] = useState(null);

  const activeBlogPost = findBlogByPath(currentPath);
  const isBlogView = currentPath === "/blog" || Boolean(activeBlogPost);

  useEffect(() => {
    applyPageSEO({ route: currentPath, blogPost: activeBlogPost });
  }, [currentPath, activeBlogPost]);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(resolveRoute(window.location.pathname));
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigateTo = (path) => {
    const target = resolveRoute(path);
    try {
      window.history.pushState({}, "", target);
    } catch (e) {}
    setCurrentPath(target);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const loadResults = useCallback(async () => {
    try {
      setSyncing(true);
      const json = await fetchTodayResults();
      const annJson = await fetchAnnouncement();
      if (annJson && annJson.success) setAnnouncement(annJson);
      if (json && json.success && Array.isArray(json.data)) {
        setGames(json.data);
        if (json.today_date) setTodayDate(json.today_date);
        if (json.yesterday_date) setYDate(json.yesterday_date);
      }
    } catch (e) {
      console.warn("[Matka2] API failed:", e.message);
    } finally {
      setTimeout(() => setSyncing(false), 800);
    }
  }, []);

  useEffect(() => {
    loadResults();
    const id = setInterval(loadResults, REFRESH_MS);
    return () => clearInterval(id);
  }, [loadResults]);

  const loadChart = useCallback(async (month, year) => {
    try {
      const json = await fetchMonthlyChart(month, year);
      if (json && json.success && json.rows) {
        const sortedRows = [...json.rows].sort((a, b) => Number(a.day) - Number(b.day));
        setChartData({ ...json, rows: sortedRows });
      }
    } catch (e) {
      console.warn("[Matka2] Chart API failed:", e.message);
    }
  }, []);

  useEffect(() => {
    loadChart(chartMonth, chartYear);
  }, [loadChart, chartMonth, chartYear]);

  const filtered = searchQ
    ? games.filter(
        (g) =>
          g.name.toLowerCase().includes(searchQ.toLowerCase()) ||
          g.code.toLowerCase().includes(searchQ.toLowerCase()),
      )
    : games;

  const spotlightGame =
    games.find((g) => g.is_highlight && g.is_main) || games[0];

  const goToMonth = (month, year) => {
    setChartMonth(month);
    setChartYear(year);
  };

  const mIdx = parseInt(chartMonth, 10) - 1;
  const prevMIdx = mIdx === 0 ? 11 : mIdx - 1;
  const prevYear = mIdx === 0 ? parseInt(chartYear) - 1 : parseInt(chartYear);
  const nextMIdx = mIdx === 11 ? 0 : mIdx + 1;
  const nextYear = mIdx === 11 ? parseInt(chartYear) + 1 : parseInt(chartYear);
  const todayDay = todayDate ? todayDate.split("-")[2] : "";

  const fmtHindiDate = (d) => {
    if (!d) return "—";
    return new Date(d).toLocaleDateString("hi-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const SpinnerIcon = () => (
    <span className="wait-spinner" title="लाइव रिजल्ट का इंतज़ार">
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="9.5" />
        <line className="clock-hand" x1="12" y1="12" x2="12" y2="6.5" />
      </svg>
    </span>
  );

  return (
    <div id="wrapper">
      {/* ── BREAKING RESULT FLASH BAR ── */}
      {!isBlogView && spotlightGame && (
        <div className="lrs">
          <span className="lrs-tag">
            <i className="lrs-dot" />
            अभी आया रिजल्ट
          </span>
          <span className="lrs-game">{spotlightGame.name}</span>
          <span className="lrs-time">({spotlightGame.draw_time})</span>
          <span className="lrs-arrow">&#10148;</span>
          <span className="lrs-num">
            {!spotlightGame.today_number ||
            spotlightGame.today_number === "XX" ||
            spotlightGame.today_number === "--"
              ? "??"
              : spotlightGame.today_number}
          </span>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wa-up"
            style={{ padding: "3px 12px", fontSize: "11px", marginLeft: 8 }}
          >
            💬 WhatsApp
          </a>
        </div>
      )}

      {/* ── HEADER ── */}
      <header className="header-up">
        {currentPath === "/" ? (
          <h1
            style={{ cursor: "pointer" }}
            onClick={() => navigateTo("/")}
            title="होम पेज पर जाएं"
          >
            {SITE_NAME}
          </h1>
        ) : (
          <div
            className="site-brand-title"
            style={{ cursor: "pointer" }}
            onClick={() => navigateTo("/")}
            title="होम पेज पर जाएं"
          >
            {SITE_NAME}
          </div>
        )}
        <div className="sub">
          {fmtHindiDate(todayDate || new Date())} &bull; {SITE_DOMAIN}
        </div>
        <div
          style={{
            marginTop: 10,
            display: "flex",
            justifyContent: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              navigateTo("/blog");
            }}
            className="btn-wa-up"
            style={{
              background: isBlogView ? "var(--gold)" : "rgba(255,204,0,0.14)",
              color: isBlogView ? "#000" : "var(--gold)",
            }}
          >
            📰 Editorial / Blog
          </a>
          {!isBlogView && (
            <>
              <a
                href="https://www.Gabbar247.vip"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa-up"
                style={{ background: "var(--gold)", color: "#000" }}
              >
                👤 Login / Register
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-wa-up"
              >
                💬 खाईवाल WhatsApp बुकिंग
              </a>
            </>
          )}
        </div>
      </header>

      {/* ── LIVE ANNOUNCEMENT / ADVERTISEMENT BANNER ── */}
      {!isBlogView && announcement && announcement.active && announcement.text && (() => {
        const cleanNotice = announcement.text.replace(/downlaod/gi, "download");
        const hasUrl = /https?:\/\/[^\s]+/.test(cleanNotice);
        return (
          <div className="adv-banner" role="alert">
            <div className="adv-banner-inner">
              <span className="adv-badge">📢 SPECIAL NOTICE</span>
              {hasUrl ? (
                <span
                  className="adv-text"
                  dangerouslySetInnerHTML={{
                    __html: cleanNotice.replace(
                      /(https?:\/\/[^\s]+)/g,
                      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>',
                    ),
                  }}
                />
              ) : (
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="adv-text"
                  style={{ color: "inherit", textDecoration: "underline", fontWeight: 700 }}
                >
                  {cleanNotice} →
                </a>
              )}
            </div>
          </div>
        );
      })()}

      {/* ── CONDITIONAL ROUTING: BLOG, LEGAL PAGES OR LANDING PAGE ── */}
      {activeBlogPost ? (
        <BlogArticlePage post={activeBlogPost} onNavigate={navigateTo} />
      ) : currentPath === "/blog" ? (
        <BlogListPage onNavigate={navigateTo} />
      ) : currentPath === "/privacy" ? (
        <PrivacyPolicy onNavigate={navigateTo} />
      ) : currentPath === "/terms" ? (
        <TermsConditions onNavigate={navigateTo} />
      ) : currentPath === "/disclaimer" ? (
        <Disclaimer onNavigate={navigateTo} />
      ) : (
        <div className="wrap">
          {/* ── WHATSAPP BANNER ── */}
          <div className="wa-up-banner">
          <div>
            <div className="wa-up-title">
              👑 सीधा खाईवाल दरबार &bull; UP BAZAR SATTA FAST RESULTS
            </div>
            <div className="wa-up-sub">
              सिंगल जोड़ी और हरूफ प्राप्त करने के लिए WhatsApp करें:{" "}
              {WHATSAPP_NUMBER}
            </div>
          </div>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-wa-up"
          >
            📲 WhatsApp चैट
          </a>
        </div>

        {/* ── SPOTLIGHT LIVE DRAW CARD ── */}
        {spotlightGame && (
          <div className="spotlight-card">
            <span className="spotlight-chip">
              &#9210; लाइव रिजल्ट (LIVE DRAW)
            </span>
            <div className="spotlight-name">{spotlightGame.name}</div>
            <div className="spotlight-number">
              {!spotlightGame.today_number ||
              spotlightGame.today_number === "XX" ||
              spotlightGame.today_number === "--" ? (
                <SpinnerIcon />
              ) : (
                spotlightGame.today_number
              )}
            </div>
            <div style={{ color: "var(--dim)", fontSize: "14px" }}>
              समय: <b style={{ color: "#fff" }}>{spotlightGame.draw_time}</b>{" "}
              &nbsp;|&nbsp; कल का नंबर:{" "}
              <b style={{ color: "var(--gold)" }}>
                {spotlightGame.yesterday_number || "—"}
              </b>
            </div>
          </div>
        )}

        {/* ── SEARCH BAR ── */}
        <div style={{ margin: "20px 0 10px" }}>
          <input
            type="text"
            style={{
              width: "100%",
              padding: "12px 18px",
              border: "2px solid var(--gold)",
              borderRadius: "12px",
              fontSize: "15px",
              background: "rgba(0,0,0,0.6)",
              color: "#fff",
              outline: "none",
            }}
            placeholder="🔍 गेम सर्च करें (Gali, Desawar, Faridabad, Ghaziabad...)"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
          />
        </div>

        {/* ── RESULTS GRID ── */}
        <div
          style={{
            margin: "28px 0 12px",
            fontSize: "20px",
            fontWeight: 800,
            color: "var(--gold)",
          }}
        >
          ⚡ सभी सट्टा बाज़ार परिणाम (ALL LIVE RESULTS)
        </div>

        <div className="results-grid-up">
          {filtered.map((g) => {
            const isPending =
              !g.today_number ||
              g.today_number === "XX" ||
              g.today_number === "--";

            return (
              <div key={g.code} className="card-up">
                <div>
                  <div className="card-up-name">{g.name}</div>
                  <div className="card-up-time">
                    ⏰ {g.draw_time} &nbsp;|&nbsp; कल:{" "}
                    {g.yesterday_number || "—"}
                  </div>
                </div>
                <div className={`card-up-badge ${isPending ? "pending" : ""}`}>
                  {isPending ? <SpinnerIcon /> : g.today_number}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── MONTHLY ARCHIVE TABLE ── */}
        <div
          style={{
            margin: "40px 0 12px",
            fontSize: "20px",
            fontWeight: 800,
            color: "var(--gold)",
          }}
        >
          📊 मासिक रिकॉर्ड चार्ट &mdash;{" "}
          {chartData
            ? `${MONTH_NAMES[parseInt(chartData.month, 10) - 1]?.toUpperCase()} ${chartData.year}`
            : "ARCHIVE"}
        </div>

        <div className="archive-card-up">
          <table className="table-up" aria-label="Monthly Archive Chart">
            <thead>
              <tr>
                <th style={{ width: 60 }}>तारीख</th>
                <th>DESAWAR</th>
                <th>FARIDABAD</th>
                <th>GAZIYABAD</th>
                <th>GALI</th>
              </tr>
            </thead>
            <tbody>
              {chartData?.rows?.map((r) => {
                const isToday = r.day === todayDay;
                const hasNum = (val) => val && val !== "XX" && val !== "--";
                return (
                  <tr key={r.day} className={isToday ? "today-row" : ""}>
                    <td>
                      <b>{r.day}</b>
                    </td>
                    <td className={hasNum(r.DS) ? "has-num" : ""}>
                      {r.DS === "XX" && isToday ? <SpinnerIcon /> : r.DS || "—"}
                    </td>
                    <td className={hasNum(r.FB) ? "has-num" : ""}>
                      {r.FB === "XX" && isToday ? <SpinnerIcon /> : r.FB || "—"}
                    </td>
                    <td className={hasNum(r.GB) ? "has-num" : ""}>
                      {r.GB === "XX" && isToday ? <SpinnerIcon /> : r.GB || "—"}
                    </td>
                    <td className={hasNum(r.GL) ? "has-num" : ""}>
                      {r.GL === "XX" && isToday ? <SpinnerIcon /> : r.GL || "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="up-nav-btns">
            <button
              className="up-btn"
              onClick={() =>
                goToMonth(
                  String(prevMIdx + 1).padStart(2, "0"),
                  String(prevYear),
                )
              }
            >
              ← {MONTH_NAMES[prevMIdx]?.substring(0, 3)} {prevYear}
            </button>
            <button
              className="up-btn"
              onClick={() =>
                goToMonth(
                  String(nextMIdx + 1).padStart(2, "0"),
                  String(nextYear),
                )
              }
            >
              {MONTH_NAMES[nextMIdx]?.substring(0, 3)} {nextYear} →
            </button>
          </div>
        </div>

        {/* ── LATEST EDITORIAL / BLOG ARTICLES ── */}
        <BlogHomePreview onNavigate={navigateTo} />

        {/* ── INFORMATIONAL GUIDE & RECORD CONTENT SECTION (HINDI / ENGLISH TOGGLE) ── */}
        <InformationalContent lang={lang} setLang={setLang} />

        {/* ── FOOTER ── */}
        <footer className="footer-up">
          <p style={{ color: "var(--dim)", marginBottom: 12 }}>
            {SITE_NAME} &bull; {SITE_DOMAIN} &bull; ALL RIGHTS RESERVED 2026
          </p>
          <div style={{ marginBottom: 16 }}>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-wa-up"
            >
              💬 24x7 WhatsApp हेल्पलाइन: {WHATSAPP_NUMBER}
            </a>
          </div>

          {/* ── LEGAL LINKS ── */}
          <div className="footer-legal-links">
            <a
              href="/blog"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/blog");
              }}
              className="footer-legal-link-btn"
            >
              Editorial / Blog
            </a>
            <span className="sep">•</span>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/privacy");
              }}
              className="footer-legal-link-btn"
            >
              Privacy Policy
            </a>
            <span className="sep">•</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/terms");
              }}
              className="footer-legal-link-btn"
            >
              Terms &amp; Conditions
            </a>
            <span className="sep">•</span>
            <a
              href="/disclaimer"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("/disclaimer");
              }}
              className="footer-legal-link-btn"
            >
              Disclaimer
            </a>
            <span className="sep">•</span>
            <a href="/sitemap.xml" className="footer-legal-link-btn">
              Sitemap
            </a>
          </div>

          <div>
            <select
              value={chartMonth}
              onChange={(e) => setChartMonth(e.target.value)}
              aria-label="Select month"
            >
              {MONTH_NAMES.map((m, i) => (
                <option key={m} value={String(i + 1).padStart(2, "0")}>
                  {m}
                </option>
              ))}
            </select>
            <select
              value={chartYear}
              onChange={(e) => setChartYear(e.target.value)}
              aria-label="Select year"
            >
              {[2026, 2025, 2024, 2023, 2022].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
        </footer>
      </div>
      )}

      {/* FLOATING WHATSAPP BUTTON */}
      {!isBlogView && (
        <div className="floating-wa">
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="up-fab-wa"
          >
            💬 WhatsApp
          </a>
        </div>
      )}

      {/* FAB */}
      {!isBlogView && (
        <div className="floating-bar">
          <button className="up-fab" onClick={() => window.location.reload()}>
            ↺ ताज़ा करें
          </button>
        </div>
      )}
    </div>
  );
}
