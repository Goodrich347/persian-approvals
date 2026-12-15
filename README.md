# Persian Approvals

A Hermes desktop plugin that makes approval prompts readable for Persian speakers.

- **Persian labels** on approval cards only (Run, Reject, Always allow, ...). The rest of the app stays in its own language. Uses the official `ctx.i18n.registerAppLocale` overlay.
- **Plain Persian explanation** above risky shell commands (recursive delete, `sudo`, `git push`, package installs, gateway restart, curl-pipe-to-shell, and ~20 more), with the command kept below as the technical log. Unknown commands get a generic Persian warning.
- **Chat font + RTL** for Persian approval text (follows `--font-sans`, e.g. from a font plugin), larger text and a taller card. Commands stay monospace and LTR.

Display-only: it never changes which actions need approval or what the buttons do. It writes only `data-*` attributes and a stylesheet, so it cannot break React-rendered chat. If Hermes changes the card markup, the plugin simply stops applying and the card falls back to English.

## Install

```bash
mkdir -p ~/.hermes/desktop-plugins/persian-approvals
cp plugin.js ~/.hermes/desktop-plugins/persian-approvals/
```

The app hot-reloads desktop plugins within seconds (or ⌘K → Reload desktop plugins).

## Notes

- Explanations are inferred from the command text by regex, not from Hermes' internal pattern reason.
- The label overlay targets the `en` catalog (the default UI language).

MIT License.
