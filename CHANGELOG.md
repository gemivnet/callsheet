# callsheet

## 1.13.2

### Patch Changes

- ad300f8: Update the Actual Budget client to 27.1, matching current Actual servers.
- 3157fac: The dashboard's Memory page shows again instead of going blank, and Today's Brief goes by the household's date, so it no longer reads "Not generated" in the evening.
- fcb92ce: A run that fails while saving or rendering is recorded and sends the failure alert, and the scheduler no longer starts the whole run again every fifteen minutes. A brief that fails before the model is called also sends the alert. Stray errors from the budget library no longer stop the Docker container. A config with a syntax error says so, with the line, instead of "Config not found".
- e1a834a: The aviation weather connector asks the forecast office that serves your first US station for its discussion, instead of the airport itself, which most airports answer with nothing. An empty discussion is now listed as unavailable rather than left out silently.
- d726e3f: The market connector's weekly change compares with the close seven days earlier. It used to span four trading days, so a large move on the first day of the week went missing or a small week crossed the threshold. When no symbol can be fetched the connector reports a failure instead of "nothing newsworthy".
- f5774aa: One account's expired token or outage no longer hides the rest of the household: Gmail, Todoist and Google Calendar return what they could read, name the account they could not, and count it toward the "two mornings running" alert. On busy days every email conversation is checked for who wrote last, where the check used to stop after 40.
- f5774aa: A budget category with more refunds than purchases is no longer reported as spending, and free time is right on the two days a year the clocks change.

## 1.13.1

### Patch Changes

- 🐛 A menu link opened in a new tab shows its own page, the name in the bar goes to the Dashboard without a reload, and a delete question takes the keyboard focus.

## 1.13.0

### Minor Changes

- 34bbe42: The dashboard moves to Stylesheet 2.0: one look that follows the device's light or dark setting, with fewer boxes. A top menu bar replaces the sidebar. The generate button sits in the page header, the status figures share one card, usage leads with the month's total cost, and the setup wizard names its steps. The printed brief is unchanged.

### Patch Changes

- b8bfc84: Calendar, budget and task fixes. An event running past midnight no longer clashes with itself, and the lookahead includes its last day. Actual Budget spending leaves out off-budget accounts and counts each part of a split transaction in its own category. Captures are no longer added twice when the task is due more than a week out or when Todoist times out, and the weekly focus numbers include yesterday. Auto-closed tasks are reported in the next brief even after skipped days.
- b8bfc84: Missing data is no longer presented as fact. Aviation weather only says there are no hazard advisories when every product loaded and every field's position is known. A person whose calendar failed to load is no longer offered free time. A Todoist account with no token is named as missing, and yesterday's focus picks are not scored as undone when completed tasks could not be fetched. A connector that keeps failing for one of its accounts now raises the "two mornings running" alert, and a calendar that loads on the second attempt is no longer reported as failed.
- b8bfc84: Scheduling fixes. The scheduler uses the config's `timezone` from the start, instead of the container's zone; a `CRON_SCHEDULE` that was shifted to make up for the container's zone needs to go back to local time. An evening run caught up after midnight is produced once, not every fifteen minutes. Vacation dates typed without leading zeros work, a single range without the list dash is accepted, and an entry that can never apply is logged.

## 1.12.0

### Minor Changes

- b7a893f: Restyle the web dashboard with the Stylesheet design system (gemivnet/stylesheet). It now follows the device's light or dark setting, the menu folds on narrow screens, and line icons replace the emoji. Connector status checks show icons instead of raw terminal color codes, and a config that fails to save is no longer shown in green. The printed page is unchanged.

## 1.11.3

### Patch Changes

- 48346e1: The remaining date labels now follow the household's day instead of the UTC one. A brief generated in the evening west of Greenwich (or before the morning run far enough east of it) called tomorrow's trash and recycling pickups "today", dated the sun and moon facts a day ahead, printed tomorrow's date in the PDF footer beside the local time, and on the last evening of a month compared next month's budget against this month's day count. Pickups, sun and moon, the footer and the budget month and transaction window now use the configured timezone, as the calendar, tasks and filenames already did.

## 1.11.2

### Patch Changes

- Update the Actual Budget API client to 26.12.0 to match the server version.

## 1.11.1

### Patch Changes

- ce18bf8: Published Docker images now carry `org.opencontainers.image.revision` (the source commit) and `org.opencontainers.image.created` labels, so the deployed commit can be read straight from the image.

## 1.11.0

### Minor Changes

- b54dd94: Weather connector: optional `source_url` points it at a local weather service that merges several sources. It is tried first with a short timeout; any failure or empty answer falls back to the direct NWS calls, so the setting can only add a source. A hub that could not check alerts is reported as "alerts unavailable", never as "no alerts".

### Patch Changes

- f7c1196: The usage endpoints now reject a `month` that is not `YYYY-MM` before it reaches a file path, the OAuth failure page is served as plain text, and the connector self-test no longer prints any part of the Anthropic key.

## 1.10.2

### Patch Changes

- 3f9b1f1: The queued-print alert now keeps up to 240 characters of the printer's status line instead of 120, so the reason the printer gives for holding a job is no longer cut off.

## 1.10.1

### Patch Changes

- b0a1196: Updated the Actual Budget client to 26.11 so it stays in step with current Actual servers.

## 1.10.0

### Minor Changes

- 8cb7e53: The brief is now written by Claude Fable 5.1 by default (`claude-fable-5-1`), and the housekeeping passes (living context, memory, fact check and auto-close) run on Claude Opus 5.5 instead of Haiku 5.5. Every request on a model that supports it, housekeeping included, now opts into the server-side refusal fallback, so a pass a safety classifier declines is retried instead of skipped. A busy household's monthly cost rises to roughly $55, about half of it housekeeping. The README, setup guide and example config now show current costs for all three brief models.

### Patch Changes

- 6acc4a1: Builds with TypeScript 6. TypeScript 6 no longer loads every installed `@types` package by default, so the compiler config now names `node` explicitly. Pull requests now run the full build as well as lint and tests, so a change that breaks the compile is caught before it reaches main, and the test-report step moves to dorny/test-reporter 3 (Node 24 runtime). Verified with the production build, the CLI loading from `dist/`, lint, format and all 839 tests.

## 1.9.1

### Patch Changes

- a3a4e62: The PDF is now named with the household's date, like the brief's JSON. It used the UTC date, which turns over in the evening west of Greenwich, so an evening re-run saved the day's PDF under tomorrow's name and the dashboard kept showing the older page.

## 1.9.0

### Minor Changes

- 8769013: Health appointments reach the brief as "Private appointment". A calendar event whose title names a clinician, a credential, a specialty, a procedure or a place of care, or whose location is a clinic or hospital, loses its title, place and notes before the writer sees it and carries `health: true`, so the printed page shows "Appointment" with the person and the time. The writer had been told never to print those details and still did. Visits to the vet are left alone, and the new `private_patterns` calendar option covers practices the built-in vocabulary cannot recognise.

### Patch Changes

- 3c45906: Free time for tasks is now counted from the moment the brief is written. A brief regenerated in the afternoon used to offer stretches starting at 8 AM, so the task coach scheduled focus work in hours that had already passed. A 4 AM run is unaffected.

## 1.8.2

### Patch Changes

- be6b6f9: A preview (`--preview` or the dashboard's generate) no longer closes Todoist tasks or rewrites the language phrase history. Auto-close ran on previews too, so regenerating a brief to look at it could close tasks, and the preview's phrase replaced the one the morning's brief had printed, letting that phrase come back later. Both now happen only on real runs, like the task coach and the living context.
- 4601d24: The next day's brief now diffs against the page that actually printed. A dashboard preview or re-run replaces the day's brief file, and the following morning used to compare itself with that later version, so items the household never saw on paper counted as already said. The morning's copy is now also kept on the first day after upgrading, when no scheduled run has been recorded yet; previously that day's re-run overwrote the printed brief with no copy.

## 1.8.1

### Patch Changes

- eab88c0: A household context note whose dates have all passed no longer reads as entirely false. The writer is told that any plan or deadline in it is over and must never be counted down to, while facts in the note that do not depend on those dates may still hold, so one finished plan no longer discards the rest of the note.

## 1.8.0

### Minor Changes

- c321506: New `detail` option for the homelab connector. The default, `household`, keeps the overnight report to items that touch daily life; `detail: full` asks for a short summary of the overnight work and gives open infrastructure items a place in Tasks, for households that want their homelab on the page.
- f3389a5: New living context (`living_context.enabled: true`) keeps the household context current from the data. Each real run, a cheap model compares the context with the morning's data and proposes changes — a fact the data establishes, retiring a learned fact that is no longer true, or flagging a `context` entry the data contradicts. Every proposal must quote its source, the quote is verified against the data, and at most three facts change per run. Learned facts are given to the writer as recent changes, expire on their own, and are stored in `output/context/living.json`; `config.yaml` is never edited. Changes are printed under Housekeeping on the day they happen, flagged entries stay on the weekly Housekeeping list until edited, and `living_context.ignore` vetoes anything learned wrongly.

## 1.7.0

### Minor Changes

- 7a499d8: The calendar connector now works out who an event is for, how long it lasts, and what clashes, so the brief stops guessing:

  - An event whose title starts with a household member's name ("Name: Practice") is attributed to that member, with `onCalendarOf` naming whose calendar holds it. Events of a member with no calendar of their own used to be credited to whichever parent's calendar carried them. The household roster now reaches every connector, along with the household timezone.
  - Multi-day all-day events carry `lastDay`, `spanLabel` and, while running, `dayOfSpan`. Google's end date is exclusive, and passing it through had briefs announcing that a Friday-to-Sunday trip ran through Monday.
  - Timed events carry `endTimeLabel`, and the payload gains `conflicts` (overlapping events for the same person, from their times) and `free_time_today` (each person's open stretches, between `day_start_hour` and `day_end_hour`, default 8 and 21).
  - New `exclude_patterns` option drops reference-only events (matched against title and description) before anything else sees them.

- 7ff3fa2: The scheduler now produces a brief late instead of skipping the day. When node-cron reports a missed execution (a paused host, a blocked event loop), when the container starts after the scheduled time, or when a 15-minute watchdog finds no scheduled run recorded for today, it runs a catch-up within a configurable window (`CATCHUP_HOURS`, default 6; `0` disables). Catch-up is idempotent: a scheduled run records itself in `output/status.json`, and vacation days are respected.

  New `GET /api/status` reports whether the household actually got its brief: `503` when the last scheduled run produced an error page or failed to print, or when a due run never happened (90 minutes after the scheduled time); `200` with `degraded` when a print job sat in the queue. Point an uptime monitor at it. `/api/health` remains a liveness check.

- b5022ef: Household context now knows when it has gone out of date. A `context` entry can be written as `{ text, until }` and is left out after its `until` date. For plain prose entries, callsheet reads the dates they mention (ISO dates, "May 7, 2026", ranges like "May 7-25, 2026", and "June 2026"): when every one has passed, the entry is still given to the writer but marked as history, so it stops counting down to finished plans, and a note is logged. On the weekly review day the brief also prints a short Housekeeping section listing the context entries to update or remove in config.yaml.
- 4609357: The pre-print review no longer makes briefs worse. The free-text self-critique and the model "repair" pass that applied its claims verbatim are gone: an audit of six months of output found under half of the critique's findings were real (many concluded in their own words that the brief was correct) and the repair pass applied them anyway — moving times, stretching date spans, and deleting the language line. In their place:

  - Executive Brief items that merely restate one task, email or event are removed deterministically, in code.
  - A fact check on Haiku 5.5 must return the exact words from the brief, the exact data that contradicts them, and the replacement. Both quotes are verified before anything changes, and the correction is applied as an exact string replacement in the one field that holds it. The language-practice line is never touched.
  - What the review did is written to `feedback/review_DATE.json` for people to read. Review findings are no longer fed into the next morning's prompt; the "recurring problems" banner never changed the writer's behaviour.

  New optional `feedback_notes` in config passes the household's own notes to the writer (same purpose as `feedback.md`, which a container deployment never saw). `--review DATE` now checks a brief against that day's saved data rather than against fresh data.

- 5664610: Gmail now tells the brief who spoke last in each conversation. Every email carries its `threadId`, the number of messages in the thread, and `lastFromUs` — true when the household sent the latest message, so the brief stops printing "reply to…" tasks for emails already answered (and "still hasn't replied" about a reply in the same data). Messages the household sent are marked `sent`, and recipients (`to`) are included.

  Each email also carries its local date, time and a relative day in the household timezone, since the raw Date headers mix offsets. Snippets and subjects have HTML entities decoded, and one-time codes are redacted before anything reaches the model, the saved data or the page. When a query matches more mail than `max_messages`, the account is flagged `truncated` and the brief is told the window was cut off; the default limit rises from 25 to 40.

- 5f91c15: A brief that is written but never printed is now a failed run, and says so. Printing retries a failed `lp` submission, then watches the CUPS job until it completes; a job that cannot be submitted sends a `CRIT` alert to `notify_webhook`, and one that sits in the queue for five minutes sends a `WARN`. Print errors no longer abort the run as "Generation failed", and a dead CUPS socket is reported as one instead of as the misleading "printer or class does not exist".

  Every run is recorded in `output/status.json` (date, trigger, whether the brief was written, how printing went, connector issues), and `GET /api/health` now includes the last run while staying a pure liveness check. New optional `heartbeat_url` is fetched after each good scheduled run, for a dead-man's switch such as healthchecks.io. The dashboard's generate endpoint and the PDF path now use the household timezone for "today".

- dba2836: The writer's instructions are rewritten around what six months of briefs got wrong. The Executive Brief is 0–4 items that must each add something not printed elsewhere (it was a quota of 4–8, filled with restated schedules, routine weather and market lines); Tasks, Email Highlights and Upcoming have hard caps; items the writer would call "no action needed" are left out. A failed or stale source is named once and no conclusions are drawn from it — the old rule to "skip silently" let a stopped bank import read as a week of no spending. Memory and the previous brief are context, never evidence; household context is treated as possibly out of date, with no countdowns to past dates; outcomes ("passed", "booked", "paid") need a source that says so.

  New rules cover the fields the connectors now provide: who an event is for (and never inferring attendance from whose calendar it is on), multi-day spans, computed conflicts, thread state (no "reply to…" when the household spoke last), Todoist priority labels (p1 is the most urgent; never "priority 1"), and units. A short "what never goes on paper" section keeps one-time codes, account and confirmation numbers, addresses, phone numbers, meeting links and clinician details off the printed page. Connector problems are a single line at the end of the Executive Brief, and internal warnings stay off the page.

- a0d5bfc: Two connectors no longer order items onto the page. The market connector told the brief to "ALWAYS" call out any symbol near its 52-week high, which put the same line in the Executive Brief for days at a time and overrode the household's own threshold. It now flags `newlyNear52wHigh` / `newlyNear52wLow` (reached since the previous close), reports `priceAsOf` so a Friday move is not re-reported on Monday, and uses one configurable threshold, `move_threshold_pct` (default 3%), for when a weekly move is worth mentioning — when nothing qualifies, the brief is told to leave markets out. The homelab connector no longer insists that overnight work be reported "in at least one line"; routine upkeep is not news, and only items that touch daily life (food safety, locks, leaks, internet, cameras, power) belong in the Executive Brief or Tasks.
- 9dcd05f: The brief is now written by Claude Sonnet 5.5 by default (`claude-sonnet-5-5`), and the housekeeping passes — memory, self-critique and auto-close — run on Claude Haiku 5.5, which costs about a tenth of what Haiku 4.5 did. Those passes now have room to think before answering (a larger output budget at low effort) so their JSON is not truncated. On models that support it, the brief request opts into Anthropic's server-side refusal fallback (`fallbacks: "default"`).

  Usage costs are corrected: Sonnet 5 had been priced at $3/$15 per million tokens instead of $2/$10, overstating every month since the switch by half. Usage summaries and the dashboard now re-price stored entries from their token counts, so the correction applies to past months too. Adds pricing for the 5.5 generation and Fable 5.1. Upgrades `@anthropic-ai/sdk` to 0.133.0.

- cadbbfa: New task coach (`task_coach.enabled: true`) turns the brief's task list into a plan for the day. Alongside the brief, the writer now returns a structured plan, which code checks against the real Todoist data, carries out, and prints:

  - **Today's Focus** — up to three tasks per person (`focus_per_person`), each with a time slot from that person's free time and a short reason, printed right after the Executive Brief with yesterday's score ("Yesterday: 2 of 3 focus tasks done"). Undated, non-recurring focus picks are set to due today in Todoist so they show on phones (`schedule_focus`).
  - **Stuck — Decide Today** — tasks that are not moving (long overdue, rescheduled again and again, sitting in an inbox for weeks, picked as a focus repeatedly) each get one recommendation: schedule, first step, hand off, or drop. A task decided on is not asked about again for a week.
  - **Added to Todoist** — actions found in email or the calendar that were not tasks yet (bills, forms, RSVPs, replies someone is waiting on) are added to the person's Todoist inbox under a label (`capture_label`, default `callsheet`), with the due date the source states. Captures are de-duplicated against open tasks and never re-added once made, even if deleted (`max_captures`, `capture`).
  - **Capture** — up to two short prompts that jog memory for tasks nobody has written down.

  The coach never deletes, closes or rewrites a task. It writes to Todoist only on real runs, never on dashboard previews, and keeps its records (a ledger and each day's focus picks) under `output/tasks/`. On the weekly review day the writer also gets the week's coach numbers. The brief itself is now requested with a JSON schema (structured output), so its response always parses.

- f4067a3: The Todoist connector now hands the brief the facts about each task that it used to get wrong when left to work them out:

  - `priority` is the label the app shows (`p1` most urgent … `p4` no priority). The raw API number counts the other way, and briefs had been printing the lowest-priority tasks as "priority 1".
  - `daysOverdue`, `ageDays` (days since created), `postponedCount` (times rescheduled), `dueWeekday`, `dueTime`, `labels` and `deadline`, all in the household timezone. "Today" was computed in UTC, and a task due today at a set time was filed under upcoming.
  - A per-person `summary` of counts to quote instead of tallying lists.
  - A task in a shared project is listed once — under its assignee when it has one, with `sharedWith` naming the others — instead of once per account, which had doubled backlog counts.
  - `recently_completed` records who finished each task, and a failure to fetch it is reported rather than reading as "nothing done".

  New `collapse_projects` option: tasks in the named projects (for example one that an automation fills) are summarised as a count, with any p1 item still shown, instead of crowding the household's own tasks off the page.

### Patch Changes

- ce46313: Upgrades `@actual-app/api` to 26.10.0 to match the Actual Budget sync server, which had moved ahead of the client again. Client and server must stay on the same version; the last time they drifted, the budget connector failed for nine days.
- 3c7153a: Auto-close can now actually close a task. It used to send the model the first 8,000 characters of the day's data, which is part of the calendar, so it never saw a Todoist task alongside an email or transaction that could prove it done and never closed anything. It now builds its input from the open tasks plus the day's emails and budget transactions, asks for structured output, and verifies every recommendation in code before acting: the task must exist and must not be recurring, and the quoted evidence must appear verbatim in the email or transaction cited. At most three tasks are closed per run, and each closure records the evidence that justified it.
- 6ac2b96: Aviation weather now classifies flight categories correctly. The connector read API fields that do not exist (`fltcat`, `ceil`), so every METAR came through with no category ("Current: unknown") and every TAF was judged on visibility alone — a low overcast with good visibility was reported as VFR. Ceilings are now taken from the `clouds` array (lowest broken/overcast layer, or vertical visibility), visibility strings such as `"10+"`, `"6+"` and `"1 1/2"` are parsed, the FAA thresholds are applied (they were one category too lenient), and an unknown element is never treated as VFR. TEMPO/PROB/BECMG groups inherit the prevailing elements they do not restate, and low-level wind shear is decoded.

  The PIREP search is anchored on the first ICAO station, since the endpoint rejects FAA-only identifiers with HTTP 400 and PIREPs had silently read as "0 recent" for weeks. Products that fail to fetch are listed as unavailable in the payload, and fields with no METAR or TAF of their own are named so the brief does not borrow another station's weather without saying so.

- 1edcfb9: The budget connector no longer counts transfers between the household's own accounts as spending or income (both legs used to count, producing totals like a six-figure "week of spending" and a credit-line draw reported as income), and it now says how fresh its data is: the summary carries the latest transaction date, the days since it, and a `stale` flag, and when the newest transaction is more than three days old the brief is told the bank import has probably stopped rather than reporting "$0 spent" as fact. A category spent exactly to its budget is no longer flagged as over budget, and the brief sees the 60 most recent transactions instead of 30.
- 143208f: The language phrase no longer comes back on a cycle. Themes rotate every eighteen days while the anti-repeat window was thirty, so a theme's first phrase had aged out by the time the theme came round again, and the same phrase was taught again 36 to 90 days later. The writer now sees the last 90 days of phrases (`history_days`) plus every phrase ever taught on today's theme; the history file keeps a year, each entry records its theme, and a phrase that repeats an earlier one is noted in the log.
- 06b3cc4: Upgrades commander to 15, dotenv to 18, js-yaml to 5 and suncalc to 2. js-yaml 5 and suncalc 2 no longer have a default export and now ship their own types, so they are imported as namespaces and the separate `@types` packages are dropped. Verified by building the production output and loading the CLI, server, core and sun/moon modules from it, and by round-tripping the household config through the new YAML parser.
- a30b2b8: Memory between briefs is now date-bounded and dated. It used to load the seven newest memory files however old they were, so after a vacation or a run of failed saves the writer was shown notes from weeks earlier as "recent"; it now loads only the last seven calendar days and skips today's own file on a re-run. Each remembered fact carries an `until` date (requested through structured output) and is dropped after it, and memory is no longer extracted from the language, market, weather or garbage sources — the language connector's data describes a theme, and the extractor had been inventing a phrase from it that never appeared in the brief. Memory files are kept for 60 days for later reading instead of being pruned to seven.
- 39c9a89: Run hygiene:

  - A connector that fails on two scheduled mornings running now sends one `WARN` to `notify_webhook` (failure streaks are tracked in `output/status.json`). A connector once failed for nine days with nothing but a line in each brief.
  - Warnings raised after a brief was written (memory, review, auto-close, task coach) no longer leak into the next morning's "issues during this run" in a long-running container; each run's own warnings are recorded in its status entry instead.
  - A manual or dashboard re-run no longer erases the morning's printed brief: the printed `callsheet_DATE` JSON and PDF, and the data behind them, are kept as `*.printed.*` before being overwritten.
  - The dashboard's generate button now takes the same lock as scheduled runs, so a click during the morning run returns 409 instead of starting a second run on the same files.

- ac65c8b: Routine dependency updates: express 5.3, eslint 10.12, prettier 3.9.10, typescript-eslint 8.71, jest-junit 17 and lint-staged 17. `@types/node` now tracks the Node 24 runtime the image is built on.
- 3f50350: Weather alerts now report when the hazard ends (`ends`) as well as when the alert message expires (`messageExpires`), and the brief is told the difference. The connector used to pass only the message's expiry, which briefs read as the end of the hazard — lifting a heat warning hours early and placing a morning activity "clear of the window" inside it. Alert times are formatted in the household timezone, a failed alert fetch is flagged rather than reading as "no alerts", and the description notes that forecast winds are in mph while aviation weather uses knots.

## 1.6.2

### Patch Changes

- 543fb0f: Fix the budget connector failing against a newer sync server, and make connector failures
  readable.

  The pinned client had fallen a minor version behind the server it talks to, and the mismatch
  surfaced only as a failed fetch listing database migrations the client did not recognise.

  The reason it went unnoticed for nine days is the more useful half: the connector test renderer
  interpolated the caught value straight into a template literal, so any non-`Error` throw
  printed as `[object Object]` with no message. Every other error path already routed through
  `formatUnknownError`; this one did not. It does now, and a non-`Error` throw no longer prints
  an empty stack line either.

## 1.6.1

### Patch Changes

- b9dcb9c: Make the homelab connector insist that overnight work is reported.

  The instruction it gave read "if something was fixed overnight, one line is enough", which a
  summariser reasonably treats as a ceiling rather than a floor — so a night with five repairs
  could be summarised as nothing at all. The point of surfacing a maintenance job in a brief is
  to tell the reader what was handled on their behalf, and silence there is indistinguishable
  from an idle night.

  The wording is now conditional on `action_taken`: when work was done it asks for at least one
  line, and when nothing changed it says so explicitly so the brief cannot imply otherwise.

## 1.6.0

### Minor Changes

- a2a98cb: Add a `homelab` connector for reporting overnight infrastructure status.

  It reads a JSON status document written by an external maintenance job and surfaces it only
  when there is something worth surfacing — a quiet night costs the brief nothing. Two
  properties make it useful rather than noisy: it treats a document that has stopped being
  updated as the interesting case, because a monitoring job that silently dies looks exactly
  like a clean night; and it maps severity onto `priorityHint` so routine status cannot crowd
  out the rest of the page.

  Deliberately generic: the path, label and staleness threshold all come from config, and no
  host, service or network detail lives in the connector itself.

## 1.5.3

### Patch Changes

- 01e75ee: Apply the self-critique to the brief being printed, and speak up when generation fails.

  Six months of output said the feedback loop was not converging. `critiqueBrief` already ran
  before `renderPdf`, so the system diagnosed today's brief, wrote the diagnosis down for
  tomorrow, logged "issue(s) logged for future improvement", and printed the flawed brief
  anyway. Across 111 critiques and 574 issues, **Duplication was 257 of them — 45%** — and the
  rate never moved from ~5 issues per brief between March and September, despite the feedback
  prompt correctly naming it as recurring on 7 of the last 7 days. The shape was consistent:
  171 of those 257 were the Executive Brief restating a section that already owned the topic.
  Warning the next writer does not fix the artifact in hand.

  `repairBrief` now runs between the critique and the render, on the two categories with an
  objective answer — Duplication and Factual accuracy. An item is either in two sections or it
  is not; a stated fact either matches the payload or it does not. Verbosity and grouping stay
  with the writer, because a second pass on a judgement call is as likely to damage a good
  brief as improve it. The repair fails closed: unparseable JSON, or a result with no sections,
  keeps the original. Repaired issues are recorded on the critique entry so tomorrow's prompt
  keeps counting the category — the writer still made the mistake — without citing specific
  examples the reader never saw.

  Failure is no longer silent. Between 2026-06-25 and 07-10 every brief was a GENERATION FAILED
  page because an Anthropic account had no credit; sixteen mornings printed, nothing raised.
  `notify_webhook` is an optional URL posted to as `{title, message}` on failure, in one short
  ASCII line so it survives an SMS gateway intact. It never throws — the alarm must not break
  the run it was watching.

  Two things made that outage harder to read than it should have been, both fixed. The error
  brief hardcoded `failed after ${MAX_RETRIES + 1} attempts`, so a non-retryable 400 that broke
  after a single attempt was reported as four — it looked like API flakiness rather than a
  billing wall. It now reports the real count and says plainly when an error is terminal.

  And `categorizeIssue` matched category prefixes exactly, so the variants the critique model
  actually emits — `Stale item` singular (22 issues), `Missing event`, `Date mismatch` — were
  dropped: 37 of 574 issues never counted toward the recurring-pattern threshold. Matching is
  now case- and plural-insensitive with a synonym map.

## 1.5.2

### Patch Changes

- ba65a52: Fix the Actual Budget connector after a server upgrade left the client behind.

  The sync server had moved several releases ahead of the `@actual-app/api`
  package, so the downloaded budget carried database migrations the client did
  not recognise and every run failed with "Database is out of sync with
  migrations". The connector has been silently absent from the brief for weeks.
  Pinning the client to the server's release line restores it.

- b9e3c30: Bind the headed-mode dashboard to loopback instead of all interfaces.

  The dashboard has no authentication on any route, and its `:date` handlers read and
  delete files under the output and credential directories. On `0.0.0.0` that surface was
  reachable from any host on the LAN. It is served through a reverse proxy, so this changes
  nothing for normal use.

- fd3b645: Repair the two Jest suites that could not load, and move off EOL Node.

  `test/core.test.ts` mocked `node:child_process` with only `execSync`, so it broke the
  moment `printPdf` switched to `execFileSync`. The mock and its assertions now use the
  argv form, plus a new case asserting that a printer name full of shell metacharacters
  arrives as one literal argument.

  `test/server.test.ts` mocked `../src/core.js` without `DEFAULT_MODEL`, which
  `src/server.ts` imports. An ESM module mock has to supply every binding the importer
  names or the import throws and the suite never runs. This one predates the change above.

  Both suites were silently not running: 21 of 23 passing looked healthy while 194 tests
  never executed. Now 23/23 and 568/568, with coverage at 96.73/85.36/96.67/97.96 against
  the 95/84/95/95 gate.

  Also moves the Dockerfile, CI and `engines.node` from Node 20, which is EOL and no
  longer receives CVE fixes, to Node 24.

- 2ec85ba: Fix the Docker image producing an error brief instead of a real one, and harden two
  input paths.
  - `build` now copies `src/prompts` into `dist/`. `tsc` emits only `.js`, so the built
    image had no system prompt and `loadPrompt` threw outside the try block, rendering a
    generation-failure brief on every scheduled run. The local dev path reads from `src/`
    and was unaffected, which is why it went unnoticed.
  - The `:date` routes validated nothing before interpolating the parameter into a
    filename. A percent-encoded traversal reached the handler and resolved outside the
    output directory; these routes are all date-keyed, so they now reject anything that
    is not `YYYY-MM-DD`. (The unencoded form never reached the handler — the URL layer
    normalises it first.)
  - `printPdf` used `execSync` with the printer name interpolated into a shell string.
    The dashboard can rewrite config unauthenticated, making that a command-injection
    sink. It now uses `execFileSync`, which spawns no shell.

- 6d3588f: Three fixes, all found by the repo's own rules rather than by a failure.

  Two committed strings broke the PII policy in this file's own CLAUDE.md. One named the
  specific language the user is learning; the other named a real vendor, twice, and was not
  a comment at all but prompt text sent to the model on every run. Both are now
  structural placeholders that teach the model the same thing.

  OAuth token files were written with the default 0644 into a directory created 0755.
  These hold Google refresh tokens for mail and calendar and sit where the dashboard can
  reach them; they are now 0600 in a 0700 directory. The existing test pinned the old call
  shape and failed, which is the test working as intended — its assertion now documents the
  modes as part of the contract.

  `actual_budget` replaced `console.log`/`warn`/`info` with no-ops process-wide before
  opening the `try` whose `finally` restores them, so a throw from `mkdirSync` or
  `api.init` silenced logging for the rest of the run. The `try` now opens before the swap.

- f4f2aa1: Vacation ranges were unenforceable on the deployment that actually ships briefs.

  `isOnVacation` was only consulted by `runGeneration` in the scheduler, which is reached
  solely through `entrypoint.ts` — the containerised `MODE=headed_docker` path. A host cron
  calling `yarn print` goes through `cli.ts`, which called `runPipeline` directly and never
  looked at the config. Setting a `vacation` range on that setup was a silent no-op: the
  brief printed every morning regardless, with nothing in the log to say why.

  The CLI now performs the same check before generating, so the config field means the same
  thing on both paths. `--force` generates anyway, which preserves the on-demand escape
  hatch the old docs promised via a flag rather than via the accident of which entrypoint
  you happened to use. `todayInTz` is exported so the skip message names the date it judged
  on — a skipped run should be legible in a cron log, not silent.

  The docs said "Manual runs still work", which was true as a description of the code and
  misleading as a description of the behaviour anyone would want. Corrected in both
  `SETUP_GUIDE.md` and `config.example.yaml`.

## 1.5.1

### Patch Changes

- 9f7d6d3: Bound how long the brief model reasons before writing.

  Left unset, effort defaults to full depth, and on a full day's payload the
  model spent an entire token budget thinking and returned no brief at all. The
  judgement calls in a brief are modest — what to include, how to phrase it — and
  the facts now arrive pre-computed, so it does not need to deliberate at that
  length.

- a60866c: Cite the count when the data provides one.

  The rule forbidding hand-counted figures was read as a preference for vague
  ones, so a brief said "logged multiple flight lessons" where the aggregate said
  three. The point was never to avoid numbers, only to avoid invented ones.

- 650977e: Run memory extraction on the cheap model.

  It was using whichever model writes the brief, and since it is sent the same
  full payload, it cost roughly as much per day as the brief itself. Summarising
  data that has already been read is what the small model is for.

- 9978acb: Default the brief to Sonnet.

  It is the better fit for a job that runs unattended every morning: the accuracy
  work moved counting and identifiers out of the model's hands, so the extra
  reasoning of a larger model buys less here than it costs. Opus remains a
  one-line change in config.

## 1.5.0

### Minor Changes

- 5ba2fbf: Read airports off the calendar instead of a list that goes stale.

  Aviation weather was fetched for whatever stations were configured once and
  never revisited, so the brief reported conditions for fields the household no
  longer flew from while the calendar plainly said where the flying was
  happening. The calendar connector now runs first when aviation weather is
  enabled, and any airport named in today's or the coming week's events is added
  to the weather request. Configured stations are still honoured — they're the
  home fields — and the behaviour can be turned off with `derive_stations:
false`.

  Identifiers are read literally from event text; `airport_aliases` maps place
  names to stations for fields whose events never spell out the identifier, and
  `activity_pattern` narrows the scan to events that actually imply flying.

  The hardcoded fallback that pointed the area forecast at one specific region
  when no ICAO station was configured is gone — the forecast is skipped instead.
  Validation now warns when a station looks like an IATA code, which returns no
  data rather than an error.

- b1fda2e: Make the brief accountable for the facts it states.

  A new `household` config section lists everyone the brief is about, including
  people who have no calendar, inbox or task list of their own. Previously the
  only people the brief knew were the ones with connector accounts, so a member
  without any was invisible and their events read as belonging to whoever's
  calendar carried them.

  The brief's date is now computed rather than written by the model, which had
  been pairing the right weekday with the next day's date on roughly one brief in
  six. A new top-level `timezone` setting anchors that date, the output
  filenames, the connector query windows and the scheduler to one zone, instead
  of filenames following UTC while the visible dates followed somewhere else.

  The prompt gains two rules: counts must be read from the structured
  per-person aggregates rather than tallied by hand, and airport or station
  identifiers must be copied from the payload rather than recalled. The
  self-critique gains a factual-accuracy category so a brief that reads well but
  states a wrong number is caught. Memory extraction no longer truncates
  mid-array — its output limit was too small, so most days' insights failed to
  parse and were silently dropped — and it no longer records counts, which go
  stale the day after they are written.

- aacbc77: Calendar events now carry per-person attribution and pre-computed counts.

  Each event lists the household member(s) whose calendar it came from, and an
  event appearing on two calendars is merged into one shared event that keeps
  both names rather than being deduplicated down to one person. The connector
  also emits an `aggregates` block with per-person totals for the recent, today
  and upcoming windows, plus optional per-category tallies driven by a new
  `event_categories` config option, so the brief cites counts instead of
  computing them.

  Alongside that: results are paginated (previously capped at one page, silently
  dropping events on busy calendars), per-calendar fetch failures are surfaced in
  the payload instead of only logged, query windows are bounded in the configured
  timezone rather than the process one, and `lookback_days` now defaults to 7 so
  past events are available on every run rather than only on the weekly review
  day.

### Patch Changes

- 25bdbc6: Give the brief enough token budget for models that reason before answering.

  Current models spend part of the response budget thinking, so the previous
  ceiling was consumed before the brief itself was written and every run ended
  in a truncated response.

- 1f51c34: Let the self-critique see the whole payload before it calls something wrong.

  The reviewer was shown a small slice of the day's data, so it reported
  anything past the cut as unsupported — and those false findings fed straight
  into the next day's prompt as faults to correct. It now receives the full
  payload, and is told that the recent and upcoming windows describe different
  periods, which was the other source of spurious findings.

- 987cb9b: Bump dev dependencies (eslint, prettier, jest, ts-jest, esbuild, @changesets/cli) and remove three redundant type assertions that the updated typescript-eslint now flags as unnecessary. Type-only change with no runtime effect.
- ea615ff: Refresh the model lineup and fix the usage pricing table.

  The shipped default was a model that has since been retired, and the setup
  script, web wizard and setup guide all still offered it. They now offer the
  current Sonnet and Opus.

  The pricing table priced Opus at three times its actual rate and had no entry
  for any current model, so an unrecognised model was silently billed at Sonnet
  rates. Rates are corrected, current models are listed, and an unlisted model is
  now estimated from its family with a note in the log rather than assumed.

- bf462b0: Upgrade the Anthropic SDK and stop mishandling unusual responses.

  The SDK was around eighteen months behind. Reading the response text assumed
  the first content block is always text and ignored `stop_reason` entirely, so
  a truncated or declined response surfaced as a JSON parse error — or, for the
  brief itself, as a generic "generation failed" page that said nothing about
  what actually went wrong. Text is now collected from all text blocks, and
  truncation and refusals are reported as themselves.

  The brief's output limit is also raised, since the previous ceiling was close
  enough to a long day's output to truncate it.

## 1.4.0

### Minor Changes

- 7754fce: Docker scheduled briefs can now print. The scheduler prints to the configured printer by default (set `PRINT_BRIEF=false` for UI-only deployments), the image bundles `cups-client` so `lp` can reach a CUPS server via `CUPS_SERVER`, and the build installs the toolchain needed to compile native modules (`better-sqlite3`) on alpine.

### Patch Changes

- 56dd858: Upgrade `@actual-app/api` to 26.5.2 so the budget connector stays in sync with newer Actual Budget server migrations (older client versions refuse to sync against an upgraded server).

## 1.3.0

### Minor Changes

- c6d7dca: Add vacation mode. Configure one or more `vacation` ranges in `config.yaml` (each with `start` / `end` as YYYY-MM-DD, inclusive on both ends, evaluated in your configured timezone) and the cron-driven scheduler will skip generation entirely on any date that falls inside a range. Manual CLI runs are unaffected, so on-demand briefs still work while you're away.

### Patch Changes

- 0eeaa2a: Fix CI test hang on Linux runners. The language connector test that exercised the `recordBriefPhrase` error path pointed `output_dir` at `/proc/invalid/...`; on macOS that errored fast, but on the GitHub Actions Ubuntu runner `mkdirSync({recursive:true})` against a `/proc` sub-path hung the worker indefinitely (the test job timed out at 47 minutes). Switch the failing path to a sub-path of a regular file so `mkdirSync` fails synchronously with `ENOTDIR` on every OS.

## 1.2.0

### Minor Changes

- 19f3d38: Add `garbage_recycling` connector. Pure config-driven (no API), supports both weekly schedules (`weekly: thursday`) and biweekly schedules anchored to a known pickup date (`biweekly: { day: tuesday, anchor: "2026-04-21" }`). Surfaces today's and tomorrow's pickups so the brief can flag "bins out tonight" without you having to remember the alternating recycling week.
- 5695ddb: aviation_weather: expand to full preflight briefing.

  The connector used to return only METAR + TAF. It now fetches — in parallel,
  with graceful per-endpoint degradation — station info, PIREPs, SIGMETs,
  AIRMETs, G-AIRMETs (SIERRA/TANGO/ZULU), CWAs, and the local NWS Area
  Forecast Discussion, plus a computed density altitude report per station.

  Hazard polygons (SIGMET/AIRMET/G-AIRMET/CWA) are filtered to anything that
  contains or lies within 100 nm of a configured station, so the prompt
  payload stays tight. G-AIRMET forecast hours for the same hazard/product
  over the same stations are collapsed into a single report with a
  `forecastHours: [0, 3, 6, 9, 12]` array instead of five near-duplicates.

  New optional config fields: `wfo` (override the Area Forecast Discussion
  office), `pirep_radius_nm`, `pirep_age_hours`.

- e5387ee: Two improvements to fight recurring brief quality issues surfaced in a week of production critiques:
  - **Feedback loop surfaces RECURRING problems, not just raw examples.** `buildFeedbackContext` now classifies self-critique issues by category (Duplication, Verbosity, Missing data, Poor grouping, Stale items) and counts distinct days each category appears on. Any category hitting 3+ of the last 7 critique days gets a prominent "RECURRING quality problems" section with a specific remedy — not just a list of past gripes. Recent specific examples are still shown as anchors.
  - **System prompt: anti-conflation guardrail.** Added an explicit rule that shared sender, service, or vendor is NOT a semantic link. Prevents merging unrelated items from the same sender into one bullet when the underlying threads aren't actually connected.

- 3212e7b: ✨ Add language connector with 30-day phrase history so the brief's word-of-the-day never repeats

  The language word-of-the-day used to live in `extras:` and relied on the 7-day shared memory bucket for anti-repeat — which didn't work because phrases were never persisted as structured data. The new `language` connector:
  - Keeps its own phrase history file (`<output_dir>/language_history.json`) with a configurable retention window (default 30 days).
  - Feeds the full past-phrase list to the brief writer so it can dodge repeats deterministically.
  - Provides a rotating theme cue and level guidance, plus instructions to mine today's connector data for contextual vocab.
  - Parses the emitted phrase out of the brief after generation and appends it to history.

  Rendered as the last item in the Executive Brief section — not its own section — matching the original extras-based UX.

  Configure via `connectors.language` with `target_language`, `label_prefix`, `level`, and `history_days`.

- 3679545: Run connector fetches in parallel with per-connector deadlines. Previously each connector ran sequentially, so the daily brief took as long as the sum of all connector latencies (~10–30s). Now they run via `Promise.allSettled` and total fetch time is ~max instead of ~sum (typically 3–6× faster). Each fetch is wrapped in a configurable deadline (`connector_timeout_ms`, default 60s) so a single hanging connector can no longer stall the brief — it gets surfaced as an issue and the rest still complete. Result ordering is preserved.
- 6fa4443: Make connectors resilient to flaky upstreams and surface 52-week price
  extremes automatically.
  - Add `src/retry.ts`: shared exponential-backoff + jitter helper with a
    strict retriable-vs-terminal error taxonomy (5xx/408/429/aborts/timeouts/
    network errors retry; other 4xx don't). Replaces the silent
    `try { await fetch(...) } catch { return null }` pattern that used to drop
    whole connector payloads on a single upstream hiccup.
  - Wire the helper into `aviation_weather`, `todoist`, `weather`,
    `market`, and `actual_budget` with tuned retry budgets per API.
  - `market` now pulls a 1-year daily close series and emits
    `high52w` / `low52w` / `pctFromHigh52w` / `pctFromLow52w` plus boolean
    `atNear52wHigh` and `atNear52wLow` flags (within 0.5% of the trailing
    peak or trough). Connector description updated to tell the brief writer
    to always surface those flags — so an ATH can't be missed for a modest
    weekly change.
  - `actual_budget` init and sync calls retry on transient failures and
    stringify non-Error rejections (`{reason: 'x'}`) via `JSON.stringify`
    so brief errors no longer read "[object Object]".
  - `core.ts` gains `formatUnknownError` for the same purpose at the
    connector-issue boundary.

- 6109b83: Add a `sun_moon` connector that reports sunrise, sunset, solar noon, civil
  dawn/dusk, daylight hours, and moon phase/illumination/rise/set for a
  configured lat/lon. Pure local computation via `suncalc` — no API calls,
  never fails. Useful for VFR night currency boundary (end of civil twilight +
  1h), household-side sun timing (walks, golf), and moon-phase awareness for
  night flying or stargazing.
- 2ab8835: Add Week in Review mode. Configure `weekly_review_day` (a day name like
  `saturday` or a number 0-6) and on that day the brief is replaced by a
  retrospective covering the trailing 7 days, generated from a separate
  `src/prompts/weekly.md` system prompt with sections for The Week,
  Accomplishments, By the Numbers, Open Items, Notable, and Looking Ahead.
  The Google Calendar connector now supports `lookback_days` for fetching
  past events, and is automatically bumped to a 7-day lookback on review
  days so the retrospective has data to draw on.

### Patch Changes

- Fix Jest hang on CI by closing the `startServer` listener in its test and dropping the `forceExit` workaround. `startServer` now returns the underlying `http.Server` so callers (and tests) can shut it down cleanly.
- ab69530: Boost test coverage from 70% to 80%+ with new core.ts and runPipeline tests
- f5c43ce: Upgrade default brief model to Claude Opus 4.7 and register its pricing ($15 input / $75 output per M tokens) alongside the older Opus 4.x IDs in the usage tracker so cost accounting stays accurate across model rollovers.
- 37669ae: 🐛 Pre-compute weekday/date/time labels for calendar events so the brief writer can't mis-derive them

  Calendar events now carry `date` (YYYY-MM-DD), `dayOfWeek` (e.g. "Monday"), `timeLabel` ("7:30 AM" or null for all-day), and `whenLabel` ("today", "tomorrow", "Monday (in 4 days)") fields resolved in the configured timezone. The connector also emits the timezone and today's date alongside the events. This closes a prior bug where the LLM was labeling events with the wrong weekday (off by one) when deriving weekdays from raw ISO strings.

- a6b981b: Enforce 95% test coverage threshold and boost coverage to 99%+ lines across all files
- 4aec9f9: Forbid compound topic mashing in Executive Brief items. Each bullet now covers exactly one subject — no more cramming unrelated facts into one bullet just because they share a person, source, or rough timeframe.
- 0a12fcd: Fix actual_budget connector ENOENT on volatile /tmp: mkdir -p the cache dir before init, so the connector keeps working after the OS clears /tmp
- 8a2a2b7: Fix two cron crash vectors: actual-budget background task race condition and unhandled API errors in pipeline
- 62694f0: Two parser reliability fixes observed in the past week of production briefs:
  - `stripJsonCodeFences` now tolerates leading/trailing commentary around the fenced block. Previously the anchored regex failed whenever Haiku added a trailing sentence after ` ```json\n[]\n``` `, which silently broke auto-close task detection every day.
  - `aviation_weather` treats a 200 with an empty body as a legitimate nothing-to-report response (common for quiet PIREP/CWA windows) rather than logging `Unexpected end of JSON input`. Truly unparseable bodies still log a distinct warning.

- a7c0953: Fix prettier formatting in core.ts
- e540617: Fix a TypeScript narrowing error in the garbage_recycling validate path so a
  schedule object with neither `weekly` nor `biweekly` reports a clean
  "missing 'weekly' or 'biweekly'" check instead of failing to compile.
- 259986d: Tighten two system prompt rules: clarify that the "one topic per item" rule allows multiple actions on the _same_ subject (e.g. "garage the car, salt the steps" is one snow-prep topic), and add concrete examples to the dollar-amount hallucination guard so order numbers, tracking IDs, and confirmation codes are clearly distinguished from real money.
- d71273b: Extract `stripJsonCodeFences` helper in core.ts. Replaces 4 copy-pasted regex sites that strip Markdown code fences from Claude responses, with a single tested utility.
- 5953f28: 🐛 Strengthen system prompt so the brief writer uses pre-computed calendar fields

  A prior change pre-computed `dayOfWeek` / `date` / `whenLabel` on each calendar event, but the brief writer was still occasionally deriving the weekday from raw ISO strings and getting it wrong. The system prompt now explicitly tells it to use those fields verbatim and never derive weekdays itself. Also teaches it how to surface the `language` connector's phrase inside the Executive Brief.

- 4aec9f9: Add hallucination guard: forbid extracting dollar amounts from email free-text. Order numbers, tracking IDs, and confirmation codes are no longer mistaken for paid amounts.
- 24c313c: Scrub personal data from tracked files. Replaces real names, vendor names, and trip destinations in prompt examples, README, config example, mock brief, and test fixtures with generic placeholders.
- 4aec9f9: Email Highlights now skips resolved/no-action threads. "Thanks, fixed it" follow-ups no longer take up space in the brief.
- a4d9087: Fix cron reliability: catch async crashes from @actual-app/api, add retry with backoff for Claude API calls, and generate error briefs when all retries fail
- 61524d5: Week in Review: switch from full-brief replacement to a small supplemental blurb.

  Previously, on `weekly_review_day` the entire daily brief was replaced with a
  dedicated Week in Review retrospective. That turned out to be way too much —
  a 7-day retrospective crowding out the actually useful daily content.

  Now the daily brief runs as usual and is prepended with a compact Week in
  Review section (2–4 sentences, ~60 words) as the first section of the brief.
  The dedicated weekly prompt file has been removed. The calendar lookback is
  still auto-bumped to 7 days on review days so the blurb has past events to
  reference.

- 2946efe: Actual Budget connector now emits `weekOverWeekByCategory` for trend-based spending insights, and the system prompt steers Claude away from raw "X% over budget" framing toward week-over-week anomalies and unusually large transactions.

## 1.1.0

### Minor Changes

- a52115b: Add Docker entrypoint with MODE switching: headless_local (CLI), headless_docker (scheduler), headed_docker (scheduler + Next.js).
- da4e169: Add node-cron scheduler for Docker headless mode with generation mutex and configurable cron schedule.
- 77119bf: Add configuration setup wizard for first-time dashboard users
- d8b3e1a: Add API usage tracking: logs token counts, model, and cost for every Anthropic API call to output/usage/.
- e830fdf: Add web dashboard: Express API server with React SPA frontend. Includes pages for briefs, connectors, memory, config, usage, and logs.
- dcb26a3: Add connector detail page with OAuth flow and status checks from dashboard
- 4fec0b7: Update Dockerfile for three deployment modes and add docker-compose files

### Patch Changes

- 4a607e0: Add unit tests for server, scheduler, usage, and entrypoint modules
- 32788e4: Fix Express 5 wildcard route and update core tests for refactored API
- f80b172: Refactor: extract reusable runPipeline() from CLI, replace process.exit() with thrown errors in core.ts for server compatibility.
- f748f68: Unify CI and Release into single CI/CD pipeline — release only runs after lint and tests pass. Add automated release script.

## 1.0.0

### Major Changes

- Initial 1.0.0 release. Full CI/CD pipeline with GitHub Actions, Jest test suite (135+ tests), Docker builds with GHCR publishing, Codecov coverage reporting, and changesets for versioning.
