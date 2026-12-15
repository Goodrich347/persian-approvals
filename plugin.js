// Persian Approvals: Persian wording + chat fonts for Hermes approval cards.
// 1) Overlays only the approval strings of the active English catalog (rest of the UI stays English).
// 2) Approval card text follows the chat font (--font-sans from font-controls), RTL-safe per line.
// 3) Shell-command cards get a plain Persian explanation above the command; the command stays as the technical log.
// DOM safety: only writes el.dataset.* and a <style>; never touches React-owned text.

const ID = 'persian-approvals'
const CARD = '[data-slot="tool-approval-card"]'
const FA = /[\u0600-\u06FF]/

const LABELS = {
  assistant: {
    approval: {
      run: 'اجرا کن',
      reject: 'رد کن',
      deny: 'رد کن',
      allow: 'اجازه بده',
      command: 'دستور (لاگ فنی)',
      commandDetails: 'جزئیات درخواست',
      moreOptions: 'گزینه های بیشتر',
      allowSession: 'برای همین جلسه اجازه بده',
      alwaysAllowMenu: 'همیشه اجازه بده…',
      jumpToApproval: 'منتظر تایید تو',
      alwaysTitle: 'همیشه اجازه بدهم؟',
      alwaysDescription:
        'الگوی «{0}» به فهرست مجاز دائمی اضافه می شود (~/.hermes/config.yaml). از این به بعد Hermes برای دستورهای مشابه دیگر نمی پرسد، نه در این جلسه و نه بعدا.',
      alwaysAllow: 'همیشه اجازه بده',
      sendFailed: 'جوابت فرستاده نشد',
      reconnect: 'اتصال دوباره',
      denyReason: 'دلیل رد کردن',
      denyReasonPlaceholder: 'اگر خواستی به Hermes بگو چرا (اختیاری)'
    }
  }
}

// [regex, Persian explanation]. First matches win; at most two lines are shown.
const RULES = [
  [/\b(dd\s+if=|mkfs|diskutil\s+(erase|partition|zero))/i, '💽 کار مستقیم روی دیسک. اشتباهش می تواند کل اطلاعات یک درایو را پاک کند.'],
  [/\b(shutdown|reboot|halt)\b/i, '⏻ کامپیوتر را خاموش یا ریستارت می کند.'],
  [/(curl|wget)[^|\n]*\|\s*(sudo\s+)?(sh|bash|zsh|python3?|node)\b/i, '🌐 یک اسکریپت را از اینترنت دانلود می کند و بدون بررسی همان لحظه اجرا می کند.'],
  [/\bhermes\s+gateway\s+(restart|stop)\b/i, '🔄 موتور Hermes را ریستارت یا متوقف می کند. چت ها و تلگرام چند ثانیه قطع می شوند.'],
  [/\brm\s+(-[a-zA-Z]*[rR][a-zA-Z]*|--recursive)\b/, '🗑️ یک پوشه و همه ی محتوایش را پاک می کند. به سطل زباله نمی رود و برگشت ندارد.'],
  [/\b(find\b[^\n]*-delete|xargs\s+(-\S+\s+)*rm)\b/i, '🗑️ چند فایل را با هم پاک می کند.'],
  [/(^|[\s;&|])rm\s/, '🗑️ فایل پاک می کند. به سطل زباله نمی رود.'],
  [/\bsudo\b/, '🔑 با دسترسی مدیر سیستم اجرا می شود و می تواند هر جای سیستم را تغییر بدهد.'],
  [/\bgit\s+push\b/i, '⬆️ تغییرها را به گیت هاب یا سرور می فرستد (منتشر می کند).'],
  [/\bgit\s+(reset\s+--hard|clean\s+-\S*f|checkout\s+--\s|restore\b|stash\s+drop|branch\s+-D)/i, '↩️ تغییرهای ذخیره نشده ی گیت را دور می ریزد.'],
  [/\bgit\s+(commit|tag|rebase|merge)\b/i, '📌 تاریخچه ی گیت را تغییر می دهد (commit / tag / merge).'],
  [/\b(curl|wget|http)\b[^\n]*(-X\s*(POST|PUT|PATCH|DELETE)|--data|\s-d\s|\s-F\s|--form|--upload-file|\s-T\s)/i, '📤 داده را به یک سرور بیرونی می فرستد.'],
  [/\b(scp|rsync)\b/i, '🔁 فایل ها را بین این کامپیوتر و یک جای دیگر کپی می کند.'],
  [/\bssh\s+\S/i, '🖥️ روی یک کامپیوتر دیگر دستور اجرا می کند.'],
  [/(\.ssh\/|id_rsa|id_ed25519|\.env\b|\.aws\/|credentials|security\s+(find|dump)|keychain)/i, '🔐 با کلیدها، رمزها یا فایل های محرمانه سر و کار دارد.'],
  [/\b(kill|pkill|killall)\b/i, '⛔ یک برنامه یا پروسه را به زور می بندد.'],
  [/\b(launchctl|systemctl)\b/i, '⚙️ سرویس های پس زمینه ی سیستم را تغییر می دهد.'],
  [/\b(defaults\s+write|tccutil|csrutil|spctl|pmset|networksetup)\b/i, '🛠️ تنظیمات سیستمی یا امنیتی مک را عوض می کند.'],
  [/\bcrontab\b/i, '⏰ یک کار زمان بندی شده را اضافه یا عوض می کند.'],
  [/\bchmod\b|\bchown\b/i, '🔓 دسترسی یا مالک فایل ها را تغییر می دهد.'],
  [/\bdocker\s+(rm|rmi|stop|kill|system\s+prune|volume\s+rm|compose\s+down)\b/i, '🐳 کانتینر یا داده ی docker را متوقف یا پاک می کند.'],
  [/\b(brew|pip3?|npm|pnpm|yarn|uv|gem|cargo)\s+(install|uninstall|remove|add|i|upgrade)\b/i, '📦 برنامه یا بسته نصب، حذف یا آپدیت می کند (حجم و فضای دیسک می گیرد).'],
  [/>\s*\/(etc|usr|System|Library|private)\//, '🛠️ روی فایل های سیستمی می نویسد.'],
  [/\b(python3?|node|ruby|perl|bash|sh|zsh)\s+(-[a-zA-Z]*[ce]\b)|osascript\b/i, '🧩 یک تکه کد را مستقیم اجرا می کند. Hermes محتوایش را از قبل بررسی نکرده.'],
  [/(^|[\s;&|])mv\s/, '📁 فایل را جابجا یا تغییر نام می دهد. اگر هم نامش وجود داشته باشد رونویسی می شود.'],
  [/\b(open|xdg-open)\s+(-a\s+)?\S/i, '🪟 یک برنامه یا فایل را روی کامپیوترت باز می کند.']
]
const FALLBACK = '⚠️ Hermes این کار را حساس تشخیص داده. قبل از اجرا یک نگاه به دستور زیر بینداز.'

function explain(text) {
  const out = []
  for (const [re, fa] of RULES) {
    const icon = fa.split(' ')[0]
    if (re.test(text) && !out.some(x => x.split(' ')[0] === icon)) out.push(fa)
    if (out.length === 2) break
  }
  return (out.length ? out : [FALLBACK]).join('\n')
}

const CSS = `
${CARD} pre[data-pa-kind] {
  max-height: 20rem !important;
  font-size: 13px !important;
  line-height: 1.75 !important;
}
${CARD} pre[data-pa-kind="desc"] {
  font-family: var(--font-sans, "Space Grotesk", "Abar Mid", system-ui, sans-serif) !important;
  unicode-bidi: plaintext !important;
  text-align: start !important;
}
${CARD} pre[data-pa-kind="cmd"] {
  direction: ltr !important;
  text-align: left !important;
}
${CARD} pre[data-pa-hint]::before {
  content: attr(data-pa-hint) "\\A🧾 لاگ فنی:";
  display: block;
  white-space: pre-wrap;
  direction: rtl;
  unicode-bidi: plaintext;
  text-align: right;
  font-family: var(--font-sans, "Abar Mid", system-ui, sans-serif);
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--ui-text-primary, inherit);
  padding-bottom: 6px;
  margin-bottom: 6px;
  border-bottom: 1px solid var(--ui-stroke-tertiary, rgba(127,127,127,.25));
}
${CARD} [data-slot="tool-approval-actions"] button {
  font-family: var(--font-sans, "Abar Mid", system-ui, sans-serif);
}
`

function decorate() {
  for (const pre of document.querySelectorAll(CARD + ' pre')) {
    const text = pre.textContent || ''
    if (pre.dataset.paSrc === text) continue
    pre.dataset.paSrc = text
    if (FA.test(text)) {
      pre.dataset.paKind = 'desc'
      delete pre.dataset.paHint
    } else {
      pre.dataset.paKind = 'cmd'
      pre.dataset.paHint = explain(text)
    }
  }
}

export default {
  id: ID,
  name: 'Persian Approvals',
  version: '1.0.0',
  register(ctx) {
    try {
      ctx.i18n.registerAppLocale('en', { translations: LABELS })
    } catch (e) {
      console.warn('[persian-approvals] locale overlay failed', e)
    }
    const style = document.createElement('style')
    style.id = 'hermes-' + ID
    style.textContent = CSS
    document.head.appendChild(style)
    decorate()
    const mo = new MutationObserver(() => decorate())
    mo.observe(document.body, { childList: true, subtree: true, characterData: true })
    ctx.onDispose?.(() => {
      mo.disconnect()
      style.remove()
    })
  }
}
