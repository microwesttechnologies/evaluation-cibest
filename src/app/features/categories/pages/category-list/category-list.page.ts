import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonNote,
  IonIcon,
  IonFab,
  IonFabButton,
  IonModal,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  AlertController,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, createOutline, trashOutline } from 'ionicons/icons';

import { listStagger, pageEnter } from '../../../../shared/animations/ui.animations';
import {
  CategoryFormComponent,
  CategoryFormValue,
} from '../../components/category-form/category-form.component';
import { Category } from '../../models/category.model';
import { CategoryService } from '../../services/category.service';
import {
  CreateSheetComponent,
  CreateSheetTab,
} from '../../../../shared/components/create-sheet/create-sheet.component';
import { TaskFormValue } from '../../../task/components/task-form/task-form.component';
import { TaskService } from '../../../task/services/task.service';

addIcons({ add, createOutline, trashOutline });

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.page.html',
  styleUrls: ['./category-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  animations: [pageEnter, listStagger],
  imports: [
    IonHeader,
    IonToolbar,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonNote,
    IonIcon,
    IonFab,
    IonFabButton,
    IonModal,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    CategoryFormComponent,
    CreateSheetComponent,
  ],
})
export class CategoryListPage {
  private readonly categoryService = inject(CategoryService);
  private readonly taskService = inject(TaskService);
  private readonly alertController = inject(AlertController);

  readonly categories = this.categoryService.categories;
  readonly isCreateOpen = signal(false);
  readonly createTab = signal<CreateSheetTab>('categories');
  readonly isEditOpen = signal(false);
  readonly editingCategory = signal<Category | null>(null);

  openCreate(tab: CreateSheetTab = 'categories'): void {
    this.createTab.set(tab);
    this.isCreateOpen.set(true);
  }

  closeCreate(): void {
    this.isCreateOpen.set(false);
  }

  openEdit(category: Category): void {
    this.editingCategory.set(category);
    this.isEditOpen.set(true);
  }

  closeEdit(): void {
    this.isEditOpen.set(false);
    this.editingCategory.set(null);
  }

  onSaveCategory(value: CategoryFormValue): void {
    const editing = this.editingCategory();

    if (editing && this.isEditOpen()) {
      this.categoryService.update(editing.id, { name: value.name });
      this.closeEdit();
      return;
    }

    this.categoryService.create({ name: value.name });
    this.closeCreate();
  }

  onSaveTask(value: TaskFormValue): void {
    this.taskService.create({
      title: value.title,
      description: value.description,
      categoryIds: value.categoryIds,
      dueAt: value.dueAt,
    });
    this.closeCreate();
  }

  async onDelete(category: Category): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Eliminar categoría',
      message: `Se eliminará "${category.name}" y se quitará de las tareas asociadas.`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: () => this.categoryService.delete(category.id),
        },
      ],
    });
    await alert.present();
  }
}
