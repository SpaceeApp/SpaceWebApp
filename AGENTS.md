# Regole per agenti AI — SpaceWebApp

## Next.js 16 — non è il Next.js che conosci

Questa versione ha breaking changes rispetto a 15. Prima di scrivere codice leggi la guida pertinente in `node_modules/next/dist/docs/`. Rispetta i deprecation notice.

### `params` e `searchParams` sono Promise (breaking)

In Next.js 16 l'accesso sincrono è rimosso. Devi sempre awaittare:

```tsx
// layout.tsx / page.tsx
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
}
```

### Turbopack è il default

`next dev` e `next build` usano Turbopack. Non aggiungere configurazioni webpack — se aggiungi `webpack` in `next.config.ts` la build fallisce.

---

## Tailwind v4

**Non esiste `tailwind.config.ts`.** Il tema è definito interamente nel blocco `@theme {}` di [app/globals.css](app/globals.css) tramite custom properties CSS (`--color-*`, `--font-*`, ecc.). Per aggiungere o modificare token, modifica quel blocco — non creare file di configurazione.

Il tema dark è gestito via `data-theme="dark"` sull'elemento `<html>`, non via classe `.dark`.

---

## next-intl v4

### Import corretti

| Cosa | Import da |
|------|-----------|
| `Link`, `useRouter`, `redirect`, `usePathname` | `../../i18n/navigation` (o `@/i18n/navigation`) |
| `getTranslations`, `setRequestLocale` | `next-intl/server` |
| `NextIntlClientProvider`, `hasLocale` | `next-intl` |

Non importare `Link` da `next/link` o `useRouter` da `next/navigation` — usa sempre i wrapper locale-aware di `i18n/navigation`.

### Locales del progetto

- Locales: `["it", "en"]` — default `it`
- URL italiani: `/`, `/privacy`, `/schedule` (nessun prefisso)
- URL inglesi: `/en`, `/en/privacy`, `/en/schedule`
- `localeDetection: false` — nessun redirect automatico da Accept-Language

### Aggiungere traduzioni

1. Aggiungere la chiave in `messages/it.json` **e** `messages/en.json` — tenerle sempre in sincronia.
2. Usare `getTranslations({ locale, namespace: "..." })` nelle Server Component.
3. Usare `useTranslations("...")` nelle Client Component.

---

## Struttura routing

```
app/
  layout.tsx              Root layout (no locale, imposta data-theme)
  globals.css             Tailwind v4 @theme, palette light/dark
  join/[token]/
    page.tsx              Server: rileva locale, passa testi a JoinFallback
    JoinFallback.tsx      Client: bottone "Apri in SPACE" + link store
  user/[userId]/
    page.tsx              Server: rileva locale, passa testi a UserFallback
    UserFallback.tsx      Client: bottone "Apri in SPACE" + link store
  [locale]/
    layout.tsx            Locale layout: NextIntlClientProvider, FloatingControls
    page.tsx              Home page
    pitch/page.tsx        Pitch deck
    schedule/page.tsx     Schedule
    (legal)/
      layout.tsx          Chrome legale condiviso
      privacy/page.tsx    Privacy policy (legge _content/{locale}.md)
      terms/page.tsx      Termini & condizioni
      cookie/page.tsx     Cookie policy
  components/             Componenti condivisi (Server o Client)
```

---

## Pagine deep link fallback (`/join/*` e `/user/*`)

Queste pagine sono **fuori** da `[locale]/` perché i loro URL sono fissi (pinned da iOS Universal Links / Android App Links in `apple-app-site-association` e `assetlinks.json`).

### Comportamento atteso

1. Se l'app è installata: l'OS intercetta il link HTTPS **prima** che la pagina si carichi — la pagina non viene mai renderizzata.
2. Se l'app non è installata (o il link arriva da un contesto che non supporta Universal Links): la pagina viene mostrata, e l'utente sceglie esplicitamente se aprire l'app (via deep link `space://`) o scaricarla dallo store.

### Regola fondamentale: nessun auto-redirect con `space://`

**Non usare `setTimeout` o redirect automatici verso `space://`.** Motivi:

- Su iOS 14.5+, `window.location.href` impostato al di fuori di un gesto utente (es. da un `setTimeout`) è bloccato silenziosamente nei WKWebView-based in-app browsers (WhatsApp, Telegram, Instagram, ecc.).
- Quando l'app non è installata, Safari mostra un alert di errore "Safari cannot open the page" se `space://` viene lanciato automaticamente.

Il custom scheme `space://` deve essere attivato **solo** dall'`onClick` diretto di un bottone — mai da `useEffect`, `setTimeout`, o codice che gira senza gesto utente.

### Pattern corretto

```tsx
const deepLinkRef = useRef("");

useEffect(() => {
  setPlatform(detectPlatform(navigator.userAgent));
  if (isValidId(id)) deepLinkRef.current = `space://<path>/${id}`;
}, [id]);

const handleOpenInApp = () => {
  if (deepLinkRef.current) window.location.href = deepLinkRef.current;
};
```

### Localizzazione nelle pagine fuori da `[locale]/`

Queste pagine non hanno accesso al locale next-intl — rilevano la lingua dal header `Accept-Language` nel Server Component e caricano le stringhe con `getTranslations({ locale, namespace: "..." })` prima di passarle al Client Component come prop.

### Aggiungere una pagina legale

1. Creare `app/[locale]/(legal)/<nome>/page.tsx` che legge `_content/{locale}.md`
2. Creare `app/[locale]/(legal)/<nome>/_content/it.md` e `en.md`

---

## Prima di scrivere codice

Leggi la documentazione in `node_modules/next/dist/docs/` e `node_modules/next-intl/` per qualsiasi API che non sei certo sia rimasta invariata.
