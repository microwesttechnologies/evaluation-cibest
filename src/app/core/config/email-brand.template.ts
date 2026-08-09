/** Colores alineados con theme/variables.scss y auth-screen.scss */
export const EMAIL_BRAND = {
  primary: '#1a6fb5',
  deep: '#0f4c81',
  ink: '#0a3358',
  sky: '#7eb6e8',
  mist: '#d7ebfb',
  panel: '#f8fbff',
  bg: '#f4f7fb',
  text: '#17324d',
  muted: '#5b738c',
  danger: '#d94a4a',
  warning: '#e2a100',
  white: '#ffffff',
} as const;

export type TaskEmailTemplateKind = 'halfHour' | 'overdue';

export type TaskEmailTemplateInput = {
  kind: TaskEmailTemplateKind;
  title: string;
  dueLabel: string;
  description?: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEmail(options: {
  badge: string;
  badgeBg: string;
  headline: string;
  bodyHtml: string;
  accentBar?: string;
}): string {
  const { primary, deep, ink, mist, panel, bg, text, muted, white } = EMAIL_BRAND;
  const accent = options.accentBar ?? primary;

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Manager Task</title>
</head>
<body style="margin:0;padding:0;background:${bg};font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${bg};padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${white};border-radius:16px;overflow:hidden;box-shadow:0 8px 28px rgba(15,76,129,0.12);">
          <tr>
            <td style="height:6px;background:linear-gradient(90deg,${ink} 0%,${deep} 42%,${primary} 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td style="background:linear-gradient(165deg,${ink} 0%,${deep} 48%,${primary} 100%);padding:28px 28px 24px;">
              <p style="margin:0 0 10px;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:${mist};">
                Manager Task
              </p>
              <span style="display:inline-block;padding:6px 12px;border-radius:999px;background:${options.badgeBg};color:${white};font-size:12px;font-weight:700;letter-spacing:0.02em;">
                ${escapeHtml(options.badge)}
              </span>
              <h1 style="margin:14px 0 0;font-size:22px;line-height:1.3;font-weight:700;color:${white};">
                ${escapeHtml(options.headline)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;background:${panel};border-left:4px solid ${accent};">
              ${options.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:18px 28px 26px;background:${white};border-top:1px solid ${mist};">
              <p style="margin:0;font-size:13px;line-height:1.5;color:${muted};">
                Abre <strong style="color:${deep};">Manager Task</strong> en tu celular para completar o actualizar la tarea.
              </p>
              <p style="margin:14px 0 0;font-size:12px;color:${muted};">
                — Equipo Manager Task
              </p>
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0;font-size:11px;color:${muted};">
          Este aviso se envió según tus preferencias de alertas por correo.
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildTaskReminderEmailHtml(input: TaskEmailTemplateInput): string {
  const { primary, deep, text, muted, mist, danger, warning, white } = EMAIL_BRAND;
  const title = escapeHtml(input.title);
  const dueLabel = escapeHtml(input.dueLabel);
  const description = input.description?.trim()
    ? escapeHtml(input.description.trim())
    : '';

  const isHalfHour = input.kind === 'halfHour';
  const badge = isHalfHour ? 'Vence en 30 min' : 'Tarea vencida';
  const badgeBg = isHalfHour ? warning : danger;
  const accent = isHalfHour ? warning : danger;
  const headline = isHalfHour
    ? 'Tu tarea está por vencer'
    : 'Tu tarea ya venció';

  const lead = isHalfHour
    ? `Quedan <strong style="color:${deep};">30 minutos</strong> para la fecha límite de <strong style="color:${deep};">"${title}"</strong>.`
    : `La tarea <strong style="color:${deep};">"${title}"</strong> superó su fecha límite.`;

  const descriptionBlock = description
    ? `<tr>
         <td style="padding:10px 14px;font-size:13px;color:${muted};border-top:1px solid ${mist};">
           <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:${primary};margin-bottom:4px;">Detalle</span>
           ${description}
         </td>
       </tr>`
    : '';

  const bodyHtml = `
    <p style="margin:0 0 18px;font-size:15px;line-height:1.55;color:${text};">
      Hola,
    </p>
    <p style="margin:0 0 20px;font-size:15px;line-height:1.55;color:${text};">
      ${lead}
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${white};border:1px solid ${mist};border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:14px 14px 10px;font-size:13px;color:${muted};">
          <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:${primary};margin-bottom:4px;">Tarea</span>
          <span style="font-size:16px;font-weight:700;color:${deep};">${title}</span>
        </td>
      </tr>
      <tr>
        <td style="padding:10px 14px;font-size:13px;color:${muted};border-top:1px solid ${mist};">
          <span style="display:block;font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:${primary};margin-bottom:4px;">Fecha límite</span>
          <span style="font-size:15px;font-weight:600;color:${text};">${dueLabel}</span>
        </td>
      </tr>
      ${descriptionBlock}
    </table>
  `;

  return wrapEmail({
    badge,
    badgeBg,
    headline,
    bodyHtml,
    accentBar: accent,
  });
}

export function buildTaskReminderEmailText(input: TaskEmailTemplateInput): string {
  const intro =
    input.kind === 'halfHour'
      ? `Tu tarea "${input.title}" vence en 30 minutos.`
      : `Tu tarea "${input.title}" venció.`;

  return [
    'Hola,',
    '',
    intro,
    `Fecha límite: ${input.dueLabel}.`,
    input.description?.trim() ? `Detalle: ${input.description.trim()}` : '',
    '',
    'Ábrela en Manager Task para completarla o actualizar la fecha.',
    '',
    '— Manager Task',
  ]
    .filter((line) => line !== '')
    .join('\n');
}
