# SPACE — sito

Sito di SPACE, l'app per cartelle di foto condivise con amici e famiglia:
landing page, pagine legali, e le pagine che fanno da ponte verso l'app (link
di invito, profili, conferma email). Next.js 16 (App Router, Turbopack) ·
React 19.2 · Tailwind v4 · next-intl v4.

**Produzione: [spaceeapp.com](https://spaceeapp.com).** Vercel pubblica in
Production ogni push su `main`: una modifica qui è online in pochi minuti, pagine
legali comprese.

## Avvio

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # la stessa build che fa Vercel
npm run lint
```

## Struttura

```
app/
  layout.tsx                    Root layout + script no-FOUC per data-theme
  globals.css                   Tailwind v4 @theme, palette light/dark
  join/[token]/
    page.tsx                    Server component: legge token + locale, passa testi a JoinFallback
    JoinFallback.tsx            Client: bottone "Apri in SPACE" + link store (iOS/Android)
  user/[userId]/
    page.tsx                    Server component: legge userId + locale, passa testi a UserFallback
    UserFallback.tsx            Client: bottone "Apri in SPACE" + link store (iOS/Android)
  lib/
    storeLinks.ts               Link App Store / Play Store: l'unico posto dove cambiarli
  [locale]/
    layout.tsx                  Locale layout: NextIntlClientProvider, FloatingControls
    page.tsx                    Home (Nav, Hero, ScrollStage, Features, CTA, Footer)
    welcome/                    Conferma email e reset password: riapre l'app (space://auth/callback)
    pitch/page.tsx              Pitch deck
    schedule/page.tsx           Schedule + ScheduleDeck
    (legal)/
      layout.tsx                Chrome condiviso per le pagine legali
      privacy/
        _content/{it,en}.md     Testo della privacy policy
        page.tsx                Pagina che carica il .md nella locale corrente
      terms/                    Stessa struttura di privacy/
      cookie/                   Stessa struttura di privacy/
      support/                  Stessa struttura di privacy/ (contatti di supporto)
  components/
    FloatingControls.tsx        Switcher lingua + tema (client)
    HtmlLangSync.tsx            Sincronizza lang sull'<html> lato client
    LiquidGlass.tsx             Vetro liquido in stile Apple (backdrop + SVG)
    NavMobileMenu.tsx           Menu di navigazione mobile
    PressableLink.tsx           Anchor che cattura il pointer (fix click nav-pill)
    ScheduleDeck.tsx            Deck delle slide per la pagina schedule
public/
  .well-known/
    apple-app-site-association  Universal Links iOS (vedi sotto)
    assetlinks.json             App Links Android (vedi sotto)
i18n/
  routing.ts                    Definizione locales, defaultLocale, localePrefix
  request.ts                    Carica i messaggi per locale
  navigation.ts                 Link/useRouter/redirect locale-aware
messages/
  it.json                       Stringhe italiane (locale default)
  en.json                       Stringhe inglesi
middleware.ts                   Prefisso di lingua (next-intl), tranne /join e /user
next.config.ts                  MDX + header dei file .well-known
mdx-components.tsx              Stili delle pagine legali
```

## Dominio e collegamento con l'app

`spaceeapp.com` è anche il dominio dei link che l'app condivide, e l'app ci
rimanda in più punti. Cosa dipende da cosa:

- **Link di invito e profili** — l'app condivide `https://spaceeapp.com/join/<token>`
  e `https://spaceeapp.com/user/<id>`. Se l'app è installata, il sistema la apre
  direttamente; altrimenti si apre la pagina qui, con "Apri in SPACE" e i link agli
  store. Per questo `/join` e `/user` sono esclusi dal middleware della lingua:
  devono rispondere al loro percorso esatto, senza `/en` davanti.
- **iOS** (`public/.well-known/apple-app-site-association`): `appID`
  `7X5MC54KVL.com.spaceapp1.space`, percorsi `/join/*` e `/user/*`. Corrisponde a
  `associatedDomains: ["applinks:spaceeapp.com"]` nell'`app.json` dell'app.
- **Android** (`public/.well-known/assetlinks.json`): pacchetto `com.spaceapp1.space`
  e impronta SHA-256 della chiave con cui Google Play firma l'app (Play Console →
  Integrità dell'app → Chiave di firma dell'app). Se l'impronta non corrisponde, i
  link si aprono nel browser invece che nell'app, senza errori.
- Entrambi i file devono essere serviti come `application/json`, senza estensione
  e senza redirect: lo fa `next.config.ts`. iOS rifiuta in silenzio qualunque
  altro content type.
- **Conferma email e reset password** — Supabase rimanda a
  `https://spaceeapp.com/welcome` (`AUTH_CALLBACK_URL` nell'app), che riapre l'app
  con `space://auth/callback` e i token ricevuti.
- **Pagine legali** — l'app apre `spaceeapp.com/privacy`, `/terms` e `/cookie`
  (in inglese `/en/…`). Descrivono cosa fa l'app: quando l'app cambia cosa raccoglie
  o a chi lo manda (fornitori, statistiche d'uso), vanno aggiornate insieme, in
  entrambe le lingue, con la data in testa.
- `media.spaceeapp.com` non è questo progetto: è il Worker Cloudflare che serve le
  foto dell'app (`cloudflare/media-worker/` nel repository dell'app).

## i18n

Locales supportati: **italiano** (default, URL senza prefisso) e **inglese** (`/en/…`).

Per aggiungere o modificare testi: edita `messages/it.json` e `messages/en.json` in sincronia.
Per aggiungere un locale: aggiorna `i18n/routing.ts` e crea il file in `messages/`.

## Temi

Le variabili CSS in [app/globals.css](app/globals.css) definiscono le palette
light (default) e dark (`:root[data-theme="dark"]`). Lo script inline in
[app/layout.tsx](app/layout.tsx) imposta `data-theme` prima del paint leggendo
`localStorage.theme`, con fallback su `prefers-color-scheme`.

**Non esiste `tailwind.config.ts`** — il tema Tailwind v4 è interamente nel
blocco `@theme {}` di globals.css.

Per forzare un tema da console:

```js
localStorage.setItem('theme', 'dark') // o 'light'
document.documentElement.setAttribute('data-theme', 'dark')
```

## Pagine legali (MDX)

Le pagine legali caricano file `.md` da `_content/{locale}.md` e li renderizzano
via `@next/mdx`. Gli stili (h1/h2/p/ul/…) sono in [mdx-components.tsx](mdx-components.tsx).

Per aggiungere una pagina legale:
1. Creare `app/[locale]/(legal)/<nome>/page.tsx`
2. Creare `app/[locale]/(legal)/<nome>/_content/it.md` e `en.md`

## Note per agenti AI

Vedi [AGENTS.md](AGENTS.md) — contiene regole specifiche su Next.js 16,
Tailwind v4, e next-intl v4 che differiscono dal comportamento atteso dal
training data dei modelli.
