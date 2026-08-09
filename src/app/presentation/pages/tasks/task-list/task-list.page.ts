import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  AlertController,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonModal,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { AuthUseCase } from '../../../../core/application/use-cases/auth/auth.use-case';
import { CategoryUseCase } from '../../../../core/application/use-cases/categories/category.use-case';
import { PreferencesUseCase } from '../../../../core/application/use-cases/preferences/preferences.use-case';
import { ProfileUseCase } from '../../../../core/application/use-cases/profile/profile.use-case';
import { RemoteConfigUseCase } from '../../../../core/application/use-cases/remote-config/remote-config.use-case';
import { TaskUseCase } from '../../../../core/application/use-cases/tasks/task.use-case';
import { CategoryFormValue } from '../../../../core/domain/models/category.model';
import { Task, TaskFormValue, TaskStatus } from '../../../../core/domain/models/task.model';
import { CreateSheetComponent } from '../../../../shared/components/create-sheet/create-sheet.component';
import { TaskCardComponent } from '../../../../shared/components/task-card/task-card.component';
import { TaskFilterComponent } from '../../../../shared/components/task-filter/task-filter.component';
import { TaskFormComponent } from '../../../../shared/components/task-form/task-form.component';
import { CreateSheetTab } from '../../../../shared/models/create-sheet.model';

addIcons({ add });

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.page.html',
  styleUrls: ['./task-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonHeader,
    IonToolbar,
    IonContent,
    IonFab,
    IonFabButton,
    IonIcon,
    IonModal,
    TaskCardComponent,
    TaskFilterComponent,
    TaskFormComponent,
    CreateSheetComponent,
  ],
})
export class TaskListPage {
  private readonly taskUseCase = inject(TaskUseCase);
  private readonly categoryUseCase = inject(CategoryUseCase);
  private readonly remoteConfig = inject(RemoteConfigUseCase);
  private readonly profileUseCase = inject(ProfileUseCase);
  private readonly preferencesUseCase = inject(PreferencesUseCase);
  private readonly auth = inject(AuthUseCase);
  private readonly alertController = inject(AlertController);

  readonly selectedCategoryId = signal<string | 'all'>('all');
  readonly isCreateOpen = signal(false);
  readonly createTab = signal<CreateSheetTab>('tasks');
  readonly isEditOpen = signal(false);
  readonly editingTask = signal<Task | null>(null);

  readonly categories = this.categoryUseCase.list;
  readonly enableTaskFilters = this.remoteConfig.enableTaskFilters;
  readonly preferences = this.preferencesUseCase.preferences;

  readonly greetingName = computed(() => {
    const profileName = this.profileUseCase.profile().displayName.trim();
    return profileName || this.auth.user()?.email || 'usuario';
  });

  readonly filteredTasks = computed(() => {
    const categoryId = this.selectedCategoryId();
    let tasks = this.taskUseCase.list();
    if (categoryId !== 'all') {
      tasks = tasks.filter((task) => task.categoryIds.includes(categoryId));
    }
    if (!this.preferences().showCompletedTasks) {
      tasks = tasks.filter((task) => !task.completed);
    }
    return tasks;
  });

  readonly listClass = computed(() =>
    this.preferences().compactList ? 'task-list compact' : 'task-list'
  );

  categoryNames(categoryIds: string[] = []): string[] {
    return categoryIds
      .map((categoryId) => this.categoryUseCase.getById(categoryId)?.name)
      .filter((name): name is string => Boolean(name));
  }

  onFilterChange(categoryId: string | 'all'): void {
    this.selectedCategoryId.set(categoryId);
  }

  openCreate(tab: CreateSheetTab = 'tasks'): void {
    this.createTab.set(tab);
    this.isCreateOpen.set(true);
  }

  closeCreate(): void {
    this.isCreateOpen.set(false);
  }

  openEdit(task: Task): void {
    this.editingTask.set(task);
    this.isEditOpen.set(true);
  }

  closeEdit(): void {
    this.isEditOpen.set(false);
    this.editingTask.set(null);
  }

  onSaveTask(value: TaskFormValue): void {
    const editing = this.editingTask();

    if (editing && this.isEditOpen()) {
      this.taskUseCase.update(editing.id, {
        title: value.title,
        description: value.description,
        categoryIds: value.categoryIds,
        dueAt: value.dueAt ?? null,
      });
      this.closeEdit();
      return;
    }

    this.taskUseCase.create({
      title: value.title,
      description: value.description,
      categoryIds: value.categoryIds,
      dueAt: value.dueAt,
    });
    this.closeCreate();
  }

  onSaveCategory(value: CategoryFormValue): void {
    this.categoryUseCase.create({ name: value.name });
    this.closeCreate();
  }

  onToggleComplete(event: { id: string; completed: boolean }): void {
    this.taskUseCase.update(event.id, { completed: event.completed });
  }

  onStatusChange(event: { id: string; status: TaskStatus }): void {
    this.taskUseCase.update(event.id, { status: event.status });
  }

  async onDelete(id: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar tarea',
      message: '¿Seguro que deseas eliminar esta tarea?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.taskUseCase.delete(id),
        },
      ],
    });
    await alert.present();
  }
}
