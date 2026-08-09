import { Injectable, inject, signal } from '@angular/core';

import { STORAGE_KEYS } from '../../../core/config/storage-keys';
import { StorageService } from '../../../core/services/storage.service';
import { TaskService } from '../../task/services/task.service';
import {
  Category,
  CategoryCreateInput,
  CategoryUpdateInput,
} from '../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly storage = inject(StorageService);
  private readonly taskService = inject(TaskService);
  private readonly categoriesSignal = signal<Category[]>(this.loadCategories());

  readonly categories = this.categoriesSignal.asReadonly();

  getCategories(): Category[] {
    return this.categoriesSignal();
  }

  getById(id: string): Category | undefined {
    return this.categoriesSignal().find((category) => category.id === id);
  }

  create(input: CategoryCreateInput): Category {
    const now = new Date().toISOString();
    const category: Category = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      createdAt: now,
      updatedAt: now,
    };

    this.persist([...this.categoriesSignal(), category]);
    return category;
  }

  update(id: string, input: CategoryUpdateInput): Category | undefined {
    const categories = this.categoriesSignal();
    const index = categories.findIndex((category) => category.id === id);
    if (index === -1) {
      return undefined;
    }

    const updated: Category = {
      ...categories[index],
      name: input.name.trim(),
      updatedAt: new Date().toISOString(),
    };

    const next = [...categories];
    next[index] = updated;
    this.persist(next);
    return updated;
  }

  delete(id: string): void {
    this.taskService.clearCategoryFromTasks(id);
    this.persist(this.categoriesSignal().filter((category) => category.id !== id));
  }

  private loadCategories(): Category[] {
    return this.storage.get<Category[]>(STORAGE_KEYS.categories) ?? [];
  }

  private persist(categories: Category[]): void {
    this.categoriesSignal.set(categories);
    this.storage.set(STORAGE_KEYS.categories, categories);
  }
}
