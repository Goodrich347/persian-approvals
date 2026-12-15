# Persian Approvals

A Hermes desktop plugin that makes approval prompts readable for Persian speakers.

- **Persian labels** on approval cards only (Run, Reject, Always allow, deny reason, ...). The rest of the app stays English. Uses the official `ctx.i18n.registerAppLocale` overlay on the `en` catalog.
- **Chat font for Persian text** inside the card: Latin text stays monospace, Persian characters fall back to the chat font (`--font-sans`, e.g. set by a font plugin), each line picks its own direction. Larger text and a taller card.

Display-only: it never changes which actions need approval or what the buttons do. No DOM reads, no observers; one stylesheet plus the label overlay. If Hermes changes the card markup, the card falls back to its default look.

## Install

From the Hermes plugin catalog, or:

```bash
hermes plugins install Goodrich347/persian-approvals
hermes plugins enable persian-approvals
```

## Full build (not in the catalog)

The [`full`](https://github.com/Goodrich347/persian-approvals/tree/full) branch also adds a plain Persian explanation above risky shell commands (recursive delete, `sudo`, `git push`, installs, gateway restart, curl-pipe-to-shell, ~20 more), keeping the command below as the technical log. It has to watch the app's DOM to do that, which the catalog does not allow, so it is a manual install: copy its `plugin.js` to `~/.hermes/desktop-plugins/persian-approvals/plugin.js`.

MIT License.
