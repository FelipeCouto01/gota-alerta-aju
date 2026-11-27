<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public alert selection in the browser-safe `src/lib/alerts.ts` before dashboard transformations so lists share ordering, deduplication and state filtering without altering stored telemetry.
- Keep neighborhood search shared by both lists in the index route, with list expansion local to each keyed section; this resets visible counts when the search changes without changing stored readings.
- Keep current per-neighborhood state (latest reading per bairro, urgency-ordered, unlimited) for risks and dashboard via `?por_bairro=1` + `ultimaLeituraPorBairro`; the news feed stays the bounded 20-reading history.
