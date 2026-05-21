import type { Metadata } from "next";
import { headers } from "next/headers";
import { getTranslations } from "next-intl/server";
import UserFallback, { type ProfileTexts } from "./UserFallback";

const SUPPORTED = ["it", "en"] as const;
type Locale = (typeof SUPPORTED)[number];

function pickLocale(acceptLanguage: string): Locale {
  const primary = acceptLanguage
    .toLowerCase()
    .split(",")[0]
    ?.split(";")[0]
    ?.trim()
    ?.split("-")[0];
  return primary === "it" ? "it" : "en";
}

async function detectLocale(): Promise<Locale> {
  const accept = (await headers()).get("accept-language") ?? "";
  return pickLocale(accept);
}

export async function generateMetadata(): Promise<Metadata> {
  const locale = await detectLocale();
  const t = await getTranslations({ locale, namespace: "profile" });
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    robots: { index: false, follow: false },
  };
}

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  // params is awaited but userId is only needed for the deep link,
  // which the OS handles before this page loads on mobile.
  await params;
  const locale = await detectLocale();
  const t = await getTranslations({ locale, namespace: "profile" });

  const texts: ProfileTexts = {
    eyebrow: t("eyebrow"),
    title: t("title"),
    body: t("body"),
    iosDownload: t("iosDownload"),
    androidDownload: t("androidDownload"),
  };

  return <UserFallback texts={texts} />;
}
