// T258: Email template for account/action confirmations
// Returns an HTML string for confirmation emails (e.g., email verification,
// invitation acceptance confirmation, account setup).

export interface ConfirmationTemplateData {
  /** Name of the user receiving the confirmation. */
  userName: string;
  /** The action being confirmed (e.g., "email verified", "invitation accepted"). */
  actionDescription: string;
  /** Optional URL to navigate to after confirmation. */
  actionUrl?: string;
  /** Label for the CTA button. Defaults to "Open Task Manager". */
  ctaLabel?: string;
}

/**
 * Generate the HTML email body for a confirmation email.
 */
export function renderConfirmationEmail(data: ConfirmationTemplateData): string {
  const ctaLabel = data.ctaLabel || "Open Task Manager";
  const ctaBlock = data.actionUrl
    ? `<p><a class="cta" href="${escapeHtml(data.actionUrl)}">${escapeHtml(ctaLabel)}</a></p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmation</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f5f5f7; }
    .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; }
    .header { padding: 32px; background: #34C759; color: #ffffff; text-align: center; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 600; }
    .body { padding: 32px; color: #1d1d1f; line-height: 1.6; }
    .body p { margin: 0 0 16px; }
    .checkmark { font-size: 48px; text-align: center; margin-bottom: 16px; }
    .cta { display: inline-block; padding: 12px 32px; background: #34C759; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 16px 0; }
    .footer { padding: 24px 32px; font-size: 13px; color: #86868b; text-align: center; border-top: 1px solid #e5e5e7; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Confirmed</h1>
    </div>
    <div class="body">
      <div class="checkmark">&#10003;</div>
      <p>Hi <strong>${escapeHtml(data.userName)}</strong>,</p>
      <p>${escapeHtml(data.actionDescription)}</p>
      ${ctaBlock}
    </div>
    <div class="footer">
      <p>Task Manager &mdash; Collaborative Task Management</p>
    </div>
  </div>
</body>
</html>`;
}

/** Basic HTML entity escaping to prevent XSS in email templates. */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
