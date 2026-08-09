import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCheckbox,
  IonButton,
  IonIcon,
  IonChip,
  IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { createOutline, timeOutline, trashOutline } from 'ionicons/icons';

import {
  Task,
  formatDueAt,
  getSemaphoreLabel,
  getTaskSemaphore,
} from '../../models/task.model';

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
  readonly task = input.required<Task>();
  readonly categoryNames = input<string[]>([]);

  readonly completedChange = output<{ id: string; completed: boolean }>();
  readonly edit = output<Task>();
  readonly remove = output<string>();

  readonly semaphore = computed(() => getTaskSemaphore(this.task()));
  readonly semaphoreLabel = computed(() => getSemaphoreLabel(this.semaphore()));
  readonly dueLabel = computed(() => formatDueAt(this.task().dueAt));
  readonly hasCategories = computed(() => this.categoryNames().length > 0);

  onToggle(event: CustomEvent<{ checked: boolean }>): void {
    this.completedChange.emit({
      id: this.task().id,
      completed: event.detail.checked,
    });
  }

  onEdit(event: Event): void {
    event.stopPropagation();
    this.edit.emit(this.task());
  }

  onDelete(event: Event): void {
    event.stopPropagation();
    this.remove.emit(this.task().id);
  }
}
