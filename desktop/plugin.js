// Persian Approvals (catalog build): Persian labels + chat font for Hermes approval cards.
// Labels: official ctx.i18n.registerAppLocale overlay on the 'en' catalog (only approval keys).
// Font: one stylesheet. Latin falls back to a monospace face without Arabic glyphs, so Persian
// characters fall through to the chat font (--font-sans); each line picks its own direction.
// Display-only: no DOM reads or writes, no observers, approval behaviour untouched.

const ID = 'persian-approvals'
const CARD = '[data-slot="tool-approval-card"]'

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

const CSS = `
${CARD} pre {
  max-height: 20rem !important;
  font-size: 13px !important;
  line-height: 1.75 !important;
  font-family: ui-monospace, "SF Mono", Menlo, Consolas, var(--font-sans, "Abar Mid", system-ui, sans-serif) !important;
  unicode-bidi: plaintext !important;
  text-align: start !important;
}
${CARD} [data-slot="tool-approval-actions"] button {
  font-family: var(--font-sans, "Abar Mid", system-ui, sans-serif);
}
`

export default {
  id: ID,
  name: 'Persian Approvals',
  version: '1.1.0',
  register(ctx) {
    ctx.i18n.registerAppLocale('en', { translations: LABELS })
    const style = document.createElement('style')
    style.id = 'hermes-' + ID
    style.textContent = CSS
    document.head.appendChild(style)
    ctx.onDispose?.(() => style.remove())
  }
}
