"use client";

import { useEffect, useState } from "react";
import { APP_STORE_URL, PLAY_STORE_URL } from "../../lib/storeLinks";

type Platform = "ios" | "android" | "desktop";

export type ProfileTexts = {
  eyebrow: string;
  title: string;
  body: string;
  iosDownload: string;
  androidDownload: string;
};

function detectPlatform(ua: string): Platform {
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  if (/macintosh/i.test(ua) && typeof navigator !== "undefined" && navigator.maxTouchPoints > 1) {
    return "ios";
  }
  return "desktop";
}

export default function UserFallback({
  userId,
  texts,
}: {
  userId: string;
  texts: ProfileTexts;
}) {
  const [platform, setPlatform] = useState<Platform>("desktop");

  useEffect(() => {
    setPlatform(detectPlatform(navigator.userAgent));
    // Best-effort: users with the app installed but Universal Link didn't fire
    // (e.g. link opened from WhatsApp, certain browsers). Universal Links are
    // intercepted by the OS before this page loads, so this only runs when they
    // weren't — try the custom scheme as a fallback.
    if (/^[0-9a-f-]{36}$/i.test(userId)) {
      const timer = window.setTimeout(() => {
        window.location.href = `space://user/${userId}`;
      }, 100);
      return () => window.clearTimeout(timer);
    }
  }, [userId]);

  const showIos = platform === "ios" || platform === "desktop";
  const showAndroid = platform === "android" || platform === "desktop";

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center">
      <div className="hero-ambient" aria-hidden />

      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-col items-center">
        <p className="mb-4 text-xs font-medium uppercase tracking-[0.4em] text-accent">
          {texts.eyebrow}
        </p>
        <h1 className="display text-[clamp(2.25rem,7vw,4rem)] font-semibold text-text-primary">
          {texts.title}{" "}
          <span
            className="signature-fill"
            style={{ fontFamily: "var(--font-conthrax)" }}
          >
            SPACE
          </span>
        </h1>
        <p className="mt-6 max-w-md text-base text-text-secondary sm:text-lg">
          {texts.body}
        </p>

        <div className="mt-12 flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
          {showIos && (
            <a
              href={APP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-primary cta-primary-lg w-full justify-center sm:w-auto"
            >
              {texts.iosDownload}
              <ArrowIcon />
            </a>
          )}
          {showAndroid && (
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cta-primary cta-primary-lg w-full justify-center sm:w-auto"
            >
              {texts.androidDownload}
              <ArrowIcon />
            </a>
          )}
        </div>
      </div>
    </main>
  );
}

function ArrowIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3 7h8m0 0L7.5 3.5M11 7l-3.5 3.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
