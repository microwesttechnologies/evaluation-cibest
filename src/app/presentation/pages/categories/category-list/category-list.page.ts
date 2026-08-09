import {
  ChangeDetectionStrategy,
  Component,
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
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonModal,
  IonNote,
  IonToolbar,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { add, createOutline, trashOutline } from 'ionicons/icons';

import { CategoryUseCase } from '../../../../core/application/use-cases/categories/category.use-case';
import { TaskUseCase } from '../../../../core/application/use-cases/tasks/task.use-case';
import {
  Category,
  CategoryFormValue,
} from '../../../../core/domain/models/category.model';
import { TaskFormValue } from '../../../../core/domain/models/task.model';
import { CategoryFormComponent } from '../../../../shared/components/category-form/category-form.component';
import { CreateSheetComponent } from '../../../../shared/components/create-sheet/create-sheet.component';
import { CreateSheetTab } from '../../../../shared/models/create-sheet.model';

addIcons({ add, createOutline, trashOutline });

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.page.html',
  styleUrls: ['./category-list.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
  private readonly categoryUseCase = inject(CategoryUseCase);
  private readonly taskUseCase = inject(TaskUseCase);
  private readonly alertController = inject(AlertController);

  readonly categories = this.categoryUseCase.list;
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
      this.categoryUseCase.update(editing.id, { name: value.name });
      this.closeEdit();
      return;
    }

    this.categoryUseCase.create({ name: value.name });
    this.closeCreate();
  }

  onSaveTask(value: TaskFormValue): void {
    this.taskUseCase.create({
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
          handler: () => this.categoryUseCase.delete(category.id),
        },
      ],
    });
    await alert.present();
  }
}
