export type ReminderKind = 'day' | 'halfHour' | 'fifteen' | 'overdue';

export type TaskEmailKind = 'halfHour' | 'overdue';

export type TaskEmailTemplateInput = {
  kind: TaskEmailKind;
  title: string;
  dueLabel: string;
  description?: string;
};
