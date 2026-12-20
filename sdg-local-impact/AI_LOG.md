# AI_LOG.md – How I used AI

> ✏️ **TO DO:** this log must be honest and in your own words. Edit it so it describes what **you** really did.
> The entries below are true for how this starter was made; add your own prompts as you work on it.

Tool used: Claude (Anthropic).

## 5 most important prompts and what I did with each answer

| # | Prompt (short) | What I did with the answer |
|---|---|---|
| 1 | "Read my assignment PDF and suggest a unique SDG topic that solves a daily problem, then build the site." | Got the SafaPaani idea (SDG 6, drinking water jars and tankers) and a starter project. I checked every requirement in the PDF against the code. |
| 2 | ___ (example: "Explain how `reduce` builds the summary object, line by line") | ___ |
| 3 | ___ (example: "Why does fetch fail when I double-click index.html?") | ___ |
| 4 | ___ (example: "How do I convert a tanker price to price per 20 litres?") | ___ |
| 5 | ___ (example: "What do cache-control and etag mean in my DevTools?") | ___ |

## Where the AI was wrong or unhelpful

1. **Sample data.** The AI filled `data.json` with sample records. These are not real and would get zero marks.
   I found this because the page shows a "SAMPLE RECORDS" banner and the assignment says data must be collected by me.
   I replaced every record with places I visited or phoned (see `sources.md`).
2. **Phone layout bug.** In the first version, the dark mode button dropped below the navigation on a 360 px phone,
   because `order: 3` was put on the `<ul>` instead of on the `<nav>`, which is the real flex item. Found by testing at 360 px.
3. ___ (add one you found yourself)

## A feature I wrote or rewrote myself

___ (example: I added a "Delivers only" checkbox filter. I added `delivery` to `state`, a new `.filter()` line in
`getVisibleRecords()`, and an event listener in `bindControls()`.)
