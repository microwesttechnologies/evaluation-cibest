import { TaskEmailTemplateInput } from '../../domain/models/task-reminder.model';

function esc(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function buildTaskReminderEmailHtml(input: TaskEmailTemplateInput): string {
  const title = esc(input.title);
  const due = esc(input.dueLabel);
  const detalle = input.description?.trim() ? esc(input.description.trim()) : '';
  const aviso =
    input.kind === 'halfHour' ? 'Vence en 30 minutos' : 'Tarea vencida';

  return `
<div style="font-family:Arial,sans-serif;color:#222;max-width:520px">
  <h2 style="margin:0 0 8px">Manager Task</h2>
  <p style="margin:0 0 12px;color:#666">${aviso}</p>
  <p><b>Tarea:</b> ${title}</p>
  <p><b>Fecha límite:</b> ${due}</p>
  ${detalle ? `<p><b>Detalle:</b> ${detalle}</p>` : ''}
  <p style="color:#666;font-size:13px">Abrí la app para actualizarla.</p>
</div>`;
}

export function buildTaskReminderEmailText(input: TaskEmailTemplateInput): string {
  const lines = [
    input.kind === 'halfHour'
      ? `Tu tarea "${input.title}" vence en 30 minutos.`
      : `Tu tarea "${input.title}" ya venció.`,
    `Fecha límite: ${input.dueLabel}.`,
  ];
  if (input.description?.trim()) {
    lines.push(`Detalle: ${input.description.trim()}`);
  }
  lines.push('Abrí Manager Task para revisarla.');
  return lines.join('\n');
}
