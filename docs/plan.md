# Work plan (autonomous cloud session, 2026-12-23)

1. Pair pages: add "Aspect and score breakdown" (zodiac distance, aspect name and meaning, the exact numbers the score is built from).
2. Sign pages: add "{sign} in 2027": Sun ingress dates and the slow planets (Mars to Pluto) passing through the sign, computed from astronomical data.
3. Translate the new keys into all 9 other locales (agents), merge, build, quality check.
4. Commit to the feature branch after each step; push to main only when `check-quality` and `check-i18n` pass; verify the live deploy.
5. Not now: famous people (Wikidata times out), social posts (owner said site only).

## Status 2026-12-24 (saved)

Live on main: pair pages with aspects, rank, marriage and chemistry sections; sign year transits (incl. Venus); methodology page; 10 languages.

In progress, on branch `claude/adoring-volta-9ujtqd` only (NOT on main, English only so the quality guard fails if merged as is):
- Chinese zodiac pairs (78 pages) + compatibility chart hub: code in `src/lib/cn.ts`, `src/views/CnPair.astro`, `src/views/CnHub.astro`, routes; English block `cnPair` in `locales/en.json`.
- Still to do: (1) write unique texts `cnPairs.<a>-<b>.{love,work,tips}` into `content/en.json` (prompts used the pairs list in scratchpad `cn-pairs.json`, 3 chunks of 26); (2) translate `cnPair` block and `cnPairs` to the 9 other locales (slug keys: `cnPair.connector`, `cnPair.hub.slug`, `cnPair.slug`, `cnPair.animals.N.slug`, ASCII lowercase); (3) link hub from the Chinese zodiac tool page and footer; (4) build, `check-quality`, `check-i18n`, merge to main.
- Next families: life-path number pairs (66), sign x topic articles (72), new languages pl, nl, ko.
- Wait for Search Console export after 2026-12-30 to decide which weak pair pages to noindex.
