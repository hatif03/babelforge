---
name: babelforge-i18n-rtl
description: Resolve any language named in a Babelforge prompt to locale files and correct RTL/LTR layout, via a metadata table — never hardcoded to a single language pair.
---

# Multi-language & RTL resolution

Babelforge must generate correct locale files and layout direction for whatever language(s) the user's prompt names — not just Arabic/English. This is a P0 requirement (see `Babelforge-PRD.md` §07).

## The pattern

One metadata table, one source of truth:

```ts
// lib/i18n/languages.ts
export const LANGUAGES = {
  en: { name: "English", rtl: false },
  ar: { name: "Arabic",  rtl: true  },
  fr: { name: "French",  rtl: false },
  he: { name: "Hebrew",  rtl: true  },
  ur: { name: "Urdu",    rtl: true  },
  // add a row here — nothing else changes
} as const;
```

- Adding a language is **one row**. No code elsewhere references a specific language code.
- A language's `rtl` flag drives `I18nManager.forceRTL()` / layout mirroring — never a per-screen `if (lang === "ar")` check.
- Locale strings live in one JSON file per language code, keyed identically across languages (a missing key in one file is a build-time error, not a silent English fallback).

## When scaffolding a new app

1. Parse the prompt for named languages; map each to a row in `LANGUAGES` (add the row if it's new but recognized — ISO 639-1 code + RTL status is public knowledge, not a guess).
2. Generate one locale file per language with the same key set.
3. Wire `useTranslation()`/`I18nManager` so RTL languages get mirrored layout automatically — test at least one RTL and one LTR language before calling a screen done.

## What NOT to do

- Don't hardcode "ar" or "Arabic" anywhere outside `languages.ts` — that's the bug this skill exists to prevent.
- Don't ship a screen that only renders correctly LTR and call RTL "future work" — RTL correctness is P0, not P1.
