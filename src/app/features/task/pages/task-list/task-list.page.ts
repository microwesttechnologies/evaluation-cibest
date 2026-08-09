import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonFab,
  IonFabButton,
  IonIcon,
  IonModal,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add } from 'ionicons/icons';

import { AuthService } from '../../../../core/services/auth.service';
import { PreferencesService } from '../../../../core/services/preferences.service';
import { ProfileService } from '../../../../core/services/profile.service';
import { RemoteConfigService } from '../../../../core/services/remote-config.service';
import { listStagger, pageEnter } from '../../../../shared/animations/ui.animations';
import { CategoryFormValue } from '../../../categories/components/category-form/category-form.component';
import { CategoryService } from '../../../categories/services/category.service';
import {
  CreateSheetComponent,
  CreateSheetTab,
} from '../../../../shared/components/create-sheet/create-sheet.component';
import { TaskCardComponent } from '../../components/task-card/task-card.component';
import { TaskFilterComponent } from '../../components/task-filter/task-filter.component';
import {
  TaskFormComponent,
  TaskFormValue,
} from '../../components/task-form/task-form.component';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

addIcons({ add });

@Component({
  selector: 'app-task-list',
  templateUrl: './task-list.page.html',
  styleUrls: ['./task-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [pageEnter, listStagger],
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
  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly remoteConfig = inject(RemoteConfigService);
  private readonly profileService = inject(ProfileService);
  private readonly preferencesService = inject(PreferencesService);
  private readonly auth = inject(AuthService);
  private readonly alertController = inject(AlertController);

  readonly selectedCategoryId = signal<string | 'all'>('all');
  readonly isCreateOpen = signal(false);
  readonly createTab = signal<CreateSheetTab>('tasks');
  readonly isEditOpen = signal(false);
  readonly editingTask = signal<Task | null>(null);

  readonly categories = this.categoryService.categories;
  readonly enableTaskFilters = this.remoteConfig.enableTaskFilters;
  readonly preferences = this.preferencesService.preferences;

  readonly greetingName = computed(() => {
    const profileName = this.profileService.profile().displayName.trim();
    return profileName || this.auth.user()?.email || 'usuario';
  });

  readonly filteredTasks = computed(() => {
    let tasks = this.taskService.getByCategory(this.selectedCategoryId());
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
      .map((categoryId) => this.categoryService.getById(categoryId)?.name)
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
      this.taskService.update(editing.id, {
        title: value.title,
        description: value.description,
        categoryIds: value.categoryIds,
        dueAt: value.dueAt ?? null,
      });
      this.closeEdit();
      return;
    }

    this.taskService.create({
      title: value.title,
      description: value.description,
      categoryIds: value.categoryIds,
      dueAt: value.dueAt,
    });
    this.closeCreate();
  }

  onSaveCategory(value: CategoryFormValue): void {
    this.categoryService.create({ name: value.name });
    this.closeCreate();
  }

  onToggleComplete(event: { id: string; completed: boolean }): void {
    this.taskService.update(event.id, { completed: event.completed });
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
          handler: () => this.taskService.delete(id),
        },
      ],
    });
    await alert.present();
  }
}
