# Candy Math Kingdoms

A Candy Crush-style match-3 for Grade 4 students in the Philippines. Term 1 is **World 1: Number Kingdom**. Term 2 is **World 2: Fraction Forest**. Power-ups stay locked until the player answers a question from that level's topic.

Play it at **[https://jimc0108.github.io/candy-math-kingdoms/](https://jimc0108.github.io/candy-math-kingdoms/)**.

Progress, outfits, and the on-device Star Board stay in the browser's `localStorage`. The game does not call a paid API. An optional shared leaderboard uses [Supabase's free plan](#optional-supabase-leaderboard).

## Play

Open the link above, or open `index.html` (the same file as `game.html`) in a browser. Both files have the CSS, font, art, and JavaScript inlined, so they do not need a build step.

The split source lives in [`src/`](src/). `src/index.html` loads `src/css` and `src/js`. Those scripts are ES modules, so serve the `src` folder with any static file server instead of opening the file directly:

```bash
python3 -m http.server 8742 --directory src
```

Then open [http://127.0.0.1:8742](http://127.0.0.1:8742).

## How a round works

1. Sign in with a first name and a 4-digit PIN. Each name on the device gets its own explorer. A new explorer types the PIN twice.
2. Match 3 candies. The goal and the move limit get harder as the path climbs.
3. A locked bomb, line clear, color bomb, shuffle, or extra-moves tile appears at random. Tap it and answer the question before the timer ends.
4. A correct answer fires the power-up. A wrong answer or a timeout removes it and shows the correct answer with a short explanation.
5. Timers are 20 seconds (easy), 40 seconds (medium), and 75 seconds (hard).
6. A win pays gems and, the first time, a random chibi item. Gems buy hair, hats, outfits, accessories, pets, and backgrounds.
7. Fructara opens after 8 stars in Sugarnova, or after you clear 2 Sugarnova kingdoms. Clear every Sugarnova kingdom to earn a badge.

Review quests practice one topic at a time and keep a mastery percent. Ranks run Math Explorer, Number Knight, Fraction Hero, then Math Champion.

## Question bank

Questions are original and follow the Grade 4 Revised K to 10 three-term budget (DepEd), Term 1 and Term 2: angles, triangles, quadrilaterals, perimeter, numbers to 1,000,000, the four operations, MDAS, unit conversions, time, fractions, factors, and multiples.

| World | Levels |
| --- | --- |
| Number Kingdom | Angles, triangles, quadrilaterals, perimeter, number names, place value, compare and round, add and subtract, multiply and estimate, divide, word problems |
| Fraction Forest | MDAS and number sentences, metric conversions, time, fraction types, similar fractions, dissimilar fractions, equivalent fractions, factors and multiples |

## Optional Supabase leaderboard

Without a config, the Star Board lists players on this device only. To share scores across devices, use Supabase's free plan. It does not ask for a credit card.

1. Create a free project at [supabase.com](https://supabase.com).
2. In **Authentication → Providers**, turn on **Anonymous sign-ins**.
3. Open the SQL editor and run [`src/supabase/leaderboard.sql`](src/supabase/leaderboard.sql).
4. In **Project Settings → API**, copy the project URL and the `anon` public key.
5. Paste them into the `CANDY_MATH_CONFIG` block near the top of `index.html` and the same block in `game.html` (the two files are copies). Leave both strings empty to keep scores on the device.
6. For the split source only, paste the same values into [`src/js/leaderboard.config.js`](src/js/leaderboard.config.js). The published site reads the block in `index.html`, not that module.

The anon key is meant to be public. Row Level Security only lets a signed-in player insert or update the row whose `user_id` is their own anonymous user. Anyone can read the board. The board stores a display name, rank title, stars, gems, and a week id. It does not store the PIN.

### Free-tier limits

- Supabase free: one project is enough for a class. The database pauses after about 7 days without traffic. Free quotas are 500 MB of database and 5 GB of egress. Anonymous users count toward the monthly active-user allowance (50,000 on the free plan).
- GitHub Pages on a public repository is free and does not need a credit card. This repo deploys with GitHub Actions (see below).
- Fredoka is used under the SIL Open Font License ([`src/fonts/OFL.txt`](src/fonts/OFL.txt)). No font is loaded from a paid or remote service.
- A determined player can raise their own score. The table rejects stars above 200 and gems above 100,000. That is enough for a classroom game, not a contest with prizes.

## Publishing

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) deploys this repository root on every push to `main`. The workflow uses `actions/configure-pages` (with `enablement: true`), `actions/upload-pages-artifact`, and `actions/deploy-pages`. `.nojekyll` is included so GitHub does not run Jekyll on the site.

`enablement: true` asks GitHub to turn Pages on. The default Actions token cannot create a Pages site, so a new repository still needs one click: **Settings → Pages → Build and deployment → Source: GitHub Actions**. After that, merging to `main` publishes [https://jimc0108.github.io/candy-math-kingdoms/](https://jimc0108.github.io/candy-math-kingdoms/).
