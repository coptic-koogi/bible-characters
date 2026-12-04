"use client";

import { useEffect, useState, type CSSProperties } from "react";

import { BASE_PATH } from "@/lib/landing/asset";

const ANDROID_ID = "com.coptickoogi.shakhsyat_elketab_elmokadaas";
const PLAY_URL = `https://play.google.com/store/apps/details?id=${ANDROID_ID}`;

/**
 * Deep-link landing for paths the static export has no page for — most
 * importantly the shareable character links the app copies
 * (`https://<user>.github.io/<repo>/character/<id>`).
 *
 * v11.6.1: the app no longer claims an https app-link domain (the old host
 * did not resolve at all), so this page is the reliable bridge:
 *  - Android: resolve through the package-scoped VIEW intent (custom scheme)
 *    once, with `S.browser_fallback_url` back to this page (marked so it never
 *    loops). The visible buttons stay usable either way.
 *  - iOS/other: the "Open in app" button uses the same custom scheme; a store
 *    link covers users who do not have the app yet.
 */
export default function NotFound() {
  const [characterId, setCharacterId] = useState<string | null>(null);

  useEffect(() => {
    const path = window.location.pathname.replace(/\/+$/, "");
    const match = path.match(/\/character\/([A-Za-z0-9_]+)$/);
    if (!match) return;

    const id = match[1];
    setCharacterId(id);

    const params = new URLSearchParams(window.location.search);
    if (params.get("opened") === "0") return; // already tried; show buttons

    if (/android/i.test(window.navigator.userAgent)) {
      const fallback = `${window.location.origin}${window.location.pathname}?opened=0`;
      window.location.href =
        `intent://character/${id}#Intent;scheme=biblecharacters;` +
        `package=${ANDROID_ID};` +
        `S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
    }
  }, []);

  const primaryButton: React.CSSProperties = {
    display: "inline-block",
    padding: "0.65rem 1.4rem",
    borderRadius: "0.75rem",
    background: "#8E2F2A",
    color: "#fff",
    fontWeight: 600,
  };

  const secondaryButton: React.CSSProperties = {
    ...primaryButton,
    background: "transparent",
    color: "inherit",
    border: "1px solid rgba(255,255,255,0.35)",
  };

  return (
    <main
      dir="rtl"
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        padding: "2rem",
        textAlign: "center",
      }}
    >
      <h1 style={{ fontSize: "1.5rem", fontWeight: 700 }}>
        {characterId ? "افتح الشخصية داخل التطبيق" : "هذه الصفحة غير موجودة"}
      </h1>
      <p style={{ opacity: 0.7, maxWidth: "34rem" }}>
        {characterId
          ? "إن كان تطبيق «شخصيات الكتاب المقدس» مثبتاً على جهازك فاضغط «افتح في التطبيق». وإن لم يكن مثبتاً يمكنك تثبيته من Google Play ثم العودة إلى هذا الرابط."
          : "إن كنت وصلت إلى هنا من رابط مشاركة شخصية، تأكد من اكتمال الرابط أو تابع التصفح من الصفحة الرئيسية."}
      </p>

      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {characterId && (
          <a
            href={`biblecharacters://character/${characterId}`}
            style={primaryButton}
          >
            افتح في التطبيق
          </a>
        )}
        <a
          href={PLAY_URL}
          style={characterId ? secondaryButton : primaryButton}
        >
          {characterId ? "تثبيت التطبيق" : "Google Play"}
        </a>
        {!characterId && (
          <a href={`${BASE_PATH}/`} style={secondaryButton}>
            الصفحة الرئيسية
          </a>
        )}
      </div>
    </main>
  );
}
