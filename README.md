# Sauce Demo · Playwright + TypeScript

UI test suite for [saucedemo.com](https://www.saucedemo.com) using page objects, custom fixtures and GitHub Actions on every push.

**32 tests** (plus 4 login setup steps), Chromium, about 35 s locally.

## What's covered

| Area | Tests | Happy path | Error states |
|---|---|---|---|
| Login / logout | 8 | standard login, logout ends the session | locked-out user, wrong password, empty username, empty password, dismissing the error, deep link without a session |
| Product list | 8 | catalogue contents, default A to Z, three sort orders, add/remove + badge, detail page, reset app state | |
| Cart | 4 | items from the list, survives reload, remove, continue shopping | |
| Checkout | 6 | full order end to end, totals = item total + 8% tax, cancel keeps the cart | missing first name, last name, postal code |
| Known defects | 6 | `performance_glitch_user` still logs in (slowly) | 5 deliberate bugs in `problem_user` and `error_user` |

The **known defects** tests assert the *correct* behaviour and are marked `test.fail()`. They pass while the bug exists and go red if it is ever fixed, so the annotation can't go stale silently. Each bug was confirmed by hand first.

## Design

```
pages/      Page objects. BasePage holds the header, cart badge and burger menu.
fixtures/   test.ts extends Playwright's test with page objects, a `user` option and `seedCart`.
data/       Demo accounts, product catalogue, tax rate.
tests/      auth.setup.ts plus one spec per area.
```

- **Log in once per account.** `auth.setup.ts` runs as its own project, logs each account in through the real UI and saves its session. Specs pick an account with `test.use({ user: 'problem' })`, or `user: null` to start signed out.
- **Skip the UI when it isn't under test.** `seedCart(...)` writes the cart straight to `localStorage`, so checkout tests start at checkout instead of clicking through the product list.
- **`data-test` attributes only.** `testIdAttribute` is set to `data-test`, so locators are `getByTestId('checkout')` and no CSS classes leak into specs. One exception: the product `<img>` tags have no test id.
- **Web-first assertions only.** No sleeps and no reading the DOM straight after a click (see below for why).

## Run it locally

```bash
npm ci
npx playwright install chromium
npm test                 # whole suite
npx playwright test tests/checkout.spec.ts
npm run report           # open the HTML report
```

Set `BASE_URL` to point at another deployment of the app.

## CI

`.github/workflows/playwright.yml` runs on every push and pull request: `npm ci`, a type check, the suite, and then uploads the HTML report (always) and traces and videos (on failure). In CI, Playwright retries a failed test twice, so a test that fails and then passes shows as **flaky** in the report instead of being hidden. `forbidOnly` fails the build if a `test.only` is committed.

## What broke during development, and why

1. **The site was unreachable from the dev sandbox.** The first `curl` to saucedemo.com got `CONNECT tunnel failed, response 403` from the sandbox's egress proxy. It had to be added to the allowlist before anything ran. The app also posts telemetry to `events.backtrace.io`, which stays blocked there. The tests don't depend on it.
2. **TypeScript 7 rejected the tsconfig.** `npm i -D typescript` pulled 7.0.2, and `tsc` failed with `TS5108: Option 'moduleResolution=node10' has been removed`. Switched `module` and `moduleResolution` to `nodenext`.
3. **Reading the DOM right after a click returned the previous page.** I mapped the `data-test` ids with a throwaway script that clicked through the app and dumped the ids after each step. Every dump was one page behind, because Sauce Demo is a React SPA and `click()` resolves before the client-side route change renders. That's why every spec waits on `toHaveURL` or `toHaveText` instead of reading the page after a navigation.
4. **One intermittent failure I couldn't pin down.** In a stress run (`--repeat-each=3 --workers=4`, 100 executions), *product detail page matches the list* failed once on the detail-page name assertion. My next run overwrote `test-results/` before I opened the trace, so I don't know the cause. It hasn't recurred in 500+ executions since. Lesson learned: copy the trace before re-running. CI keeps traces for failed tests and reports retries as flaky, so if it happens there, there'll be a trace to read.
5. **The seeded-bug accounts behave differently from what I expected.** I checked each one by hand before writing tests. For `problem_user`, typing a last name overwrites the *first* name field. For `error_user`, adding the Bolt T-Shirt throws `Failed to add item to the cart` and Finish throws `cesetRart is not a function`. The tests assert exactly those failures rather than guessing.
