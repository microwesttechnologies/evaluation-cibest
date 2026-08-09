import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonInput,
  IonTextarea,
  IonIcon,
  IonChip,
  IonLabel,
  IonDatetime,
  IonDatetimeButton,
  IonModal,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

import { Category } from '../../../categories/models/category.model';
import { Task, formatDueAt } from '../../models/task.model';

addIcons({ closeOutline });

export type TaskFormValue = {
  title: string;
  description: string;
  categoryIds: string[];
  dueAt?: string;
};

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrls: ['./task-form.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    IonButton,
    IonInput,
    IonTextarea,
    IonIcon,
    IonChip,
    IonLabel,
    IonDatetime,
    IonDatetimeButton,
    IonModal,
  ],
})
export class TaskFormComponent {
  readonly task = input<Task | null>(null);
  readonly categories = input<Category[]>([]);
  readonly embedded = input(false);

  readonly dismiss = output<void>();
  readonly save = output<TaskFormValue>();

  readonly title = signal('');
  readonly description = signal('');
  readonly categoryIds = signal<string[]>([]);
  readonly dueIso = signal('');

  constructor() {
    effect(() => {
      const current = this.task();
      this.title.set(current?.title ?? '');
      this.description.set(current?.description ?? '');
      this.categoryIds.set([...(current?.categoryIds ?? [])]);
      this.dueIso.set(current?.dueAt ?? '');
    });
  }

  get isEdit(): boolean {
    return this.task() !== null;
  }

  get canSave(): boolean {
    return this.title().trim().length > 0 && this.dueIso().trim().length > 0;
  }

  get dueLabel(): string {
    return formatDueAt(this.dueIso() || undefined);
  }

  isCategorySelected(id: string): boolean {
    if (id === '') {
      return this.categoryIds().length === 0;
    }
    return this.categoryIds().includes(id);
  }

  toggleCategory(id: string): void {
    if (id === '') {
      this.categoryIds.set([]);
      return;
    }

    const current = this.categoryIds();
    if (current.includes(id)) {
      this.categoryIds.set(current.filter((categoryId) => categoryId !== id));
      return;
    }

    this.categoryIds.set([...current, id]);
  }

  onDueChange(event: CustomEvent): void {
    const value = event.detail.value as string | string[] | null | undefined;
    if (typeof value === 'string' && value.length > 0) {
      this.dueIso.set(value);
      return;
    }
    if (Array.isArray(value) && typeof value[0] === 'string') {
      this.dueIso.set(value[0]);
      return;
    }
    this.dueIso.set('');
  }

  onDismiss(): void {
    this.dismiss.emit();
  }

  onSave(): void {
    if (!this.canSave) {
      return;
    }

    this.save.emit({
      title: this.title().trim(),
      description: this.description().trim(),
      categoryIds: this.categoryIds(),
      dueAt: this.dueIso(),
    });
  }
}
