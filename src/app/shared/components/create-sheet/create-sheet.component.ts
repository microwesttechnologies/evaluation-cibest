import {
  ChangeDetectionStrategy,
  Component,
  effect,
  input,
  output,
  signal,
} from '@angular/core';
import {
  IonButton,
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { closeOutline } from 'ionicons/icons';

import { panelSwap } from '../../animations/ui.animations';
import { Category } from '../../../features/categories/models/category.model';
import {
  CategoryFormComponent,
  CategoryFormValue,
} from '../../../features/categories/components/category-form/category-form.component';
import {
  TaskFormComponent,
  TaskFormValue,
} from '../../../features/task/components/task-form/task-form.component';

addIcons({ closeOutline });

export type CreateSheetTab = 'tasks' | 'categories';

@Component({
  selector: 'app-create-sheet',
  templateUrl: './create-sheet.component.html',
  styleUrls: ['./create-sheet.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [panelSwap],
  imports: [
    IonButton,
    IonIcon,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    TaskFormComponent,
    CategoryFormComponent,
  ],
})
export class CreateSheetComponent {
  readonly categories = input<Category[]>([]);
  readonly initialTab = input<CreateSheetTab>('tasks');

  readonly dismiss = output<void>();
  readonly saveTask = output<TaskFormValue>();
  readonly saveCategory = output<CategoryFormValue>();

  readonly activeTab = signal<CreateSheetTab>('tasks');

  constructor() {
    effect(() => {
      this.activeTab.set(this.initialTab());
    });
  }

  onTabChange(event: CustomEvent): void {
    const value = event.detail.value as CreateSheetTab;
    if (value === 'tasks' || value === 'categories') {
      this.activeTab.set(value);
    }
  }

  onDismiss(): void {
    this.dismiss.emit();
  }

  onSaveTask(value: TaskFormValue): void {
    this.saveTask.emit(value);
  }

  onSaveCategory(value: CategoryFormValue): void {
    this.saveCategory.emit(value);
  }
}
