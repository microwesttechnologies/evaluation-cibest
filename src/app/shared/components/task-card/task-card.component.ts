import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
} from '@angular/core';
import {
  ActionSheetController,
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCheckbox,
  IonChip,
  IonIcon,
  IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, timeOutline, trashOutline } from 'ionicons/icons';

import {
  TASK_STATUSES,
  Task,
  TaskStatus,
  formatDueAt,
  getSemaphoreLabel,
  getTaskSemaphore,
  getTaskStatusLabel,
} from '../../../core/domain/models/task.model';

addIcons({ createOutline, timeOutline, trashOutline });

@Component({
  selector: 'app-task-card',
  templateUrl: './task-card.component.html',
  styleUrls: ['./task-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonCheckbox,
    IonButton,
    IonIcon,
    IonChip,
    IonLabel,
  ],
})
export class TaskCardComponent {
  private readonly actionSheetCtrl = inject(ActionSheetController);
  private statusSheetOpen = false;

  task = input.required<Task>();
  categoryNames = input<string[]>([]);

  completedChange = output<{ id: string; completed: boolean }>();
  statusChange = output<{ id: string; status: TaskStatus }>();
  edit = output<Task>();
  remove = output<string>();

  semaphore() {
    return getTaskSemaphore(this.task());
  }

  semaphoreLabel() {
    return getSemaphoreLabel(this.semaphore());
  }

  workflowStatus(): TaskStatus {
    return this.task().status ?? 'pending';
  }

  workflowLabel() {
    return getTaskStatusLabel(this.workflowStatus());
  }

  dueText() {
    return formatDueAt(this.task().dueAt);
  }

  async onOpenStatusPicker(ev?: Event): Promise<void> {
    ev?.preventDefault();
    ev?.stopPropagation();

    if (this.statusSheetOpen) {
      return;
    }

    this.statusSheetOpen = true;
    const current = this.workflowStatus();

    try {
      const sheet = await this.actionSheetCtrl.create({
        header: 'Cambiar estado',
        buttons: [
          ...TASK_STATUSES.map((status) => ({
            text:
              status === current
                ? `${getTaskStatusLabel(status)} ✓`
                : getTaskStatusLabel(status),
            handler: () => {
              if (status !== current) {
                this.statusChange.emit({ id: this.task().id, status });
              }
            },
          })),
          { text: 'Cancelar', role: 'cancel' },
        ],
      });

      await sheet.present();
      await sheet.onDidDismiss();
    } finally {
      this.statusSheetOpen = false;
    }
  }

  onToggle(event: CustomEvent<{ checked: boolean }>) {
    this.completedChange.emit({
      id: this.task().id,
      completed: event.detail.checked,
    });
  }

  onCheckboxClick(ev: Event) {
    ev.stopPropagation();
  }

  onEdit(ev: Event) {
    ev.stopPropagation();
    this.edit.emit(this.task());
  }

  onDelete(ev: Event) {
    ev.stopPropagation();
    this.remove.emit(this.task().id);
  }
}
