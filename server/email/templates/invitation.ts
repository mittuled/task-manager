// T258: Email template for project sharing invitations
// Returns an HTML string for the invitation email sent when
// a user is invited to collaborate on a project.

export interface InvitationTemplateData {
  /** Name of the user sending the invitation. */
  inviterName: string;
  /** Email of the user sending the invitation. */
  inviterEmail: string;
  /** Name of the project being shared. */
  projectName: string;
  /** Role being granted (e.g., "Editor", "Viewer"). */
  role: string;
  /** URL to accept the invitation. */
  acceptUrl: string;
}

/**
 * Generate the HTML email body for a project invitation.
 */
export function renderInvitationEmail(data: InvitationTemplateData): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>You're invited to collaborate</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 0; background-color: #f5f5f7; }
    .container { max-width: 560px; margin: 40px auto; background: #ffffff; border-radius: 12px; overflow: hidden; }
    .header { padding: 32px; background: #007AFF; color: #ffffff; text-align: center; }
    .header h1 { margin: 0; font-size: 22px; font-weight: 600; }
    .body { padding: 32px; color: #1d1d1f; line-height: 1.6; }
    .body p { margin: 0 0 16px; }
    .project-name { font-weight: 600; color: #007AFF; }
    .role-badge { display: inline-block; padding: 4px 12px; background: #e8f0fe; color: #007AFF; border-radius: 6px; font-size: 14px; font-weight: 500; }
    .cta { display: inline-block; padding: 12px 32px; background: #007AFF; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 16px 0; }
    .footer { padding: 24px 32px; font-size: 13px; color: #86868b; text-align: center; border-top: 1px solid #e5e5e7; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Project Invitation</h1>
    </div>
    <div class="body">
      <p><strong>${escapeHtml(data.inviterName)}</strong> (${escapeHtml(data.inviterEmail)}) has invited you to collaborate on:</p>
      <p><span class="project-name">${escapeHtml(data.projectName)}</span></p>
      <p>Your role: <span class="role-badge">${escapeHtml(data.role)}</span></p>
      <p><a class="cta" href="${escapeHtml(data.acceptUrl)}">Accept Invitation</a></p>
      <p>If you weren't expecting this invitation, you can safely ignore this email.</p>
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
