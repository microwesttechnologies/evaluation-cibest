import { Injectable, inject } from '@angular/core';

import {
  CATEGORY_GATEWAY,
  CategoryGateway,
} from '../../../domain/gateways/category.gateway';
import {
  Category,
  CategoryCreateInput,
  CategoryUpdateInput,
} from '../../../domain/models/category.model';
import { TaskUseCase } from '../tasks/task.use-case';

@Injectable({ providedIn: 'root' })
export class CategoryUseCase {
  private readonly categories = inject<CategoryGateway>(CATEGORY_GATEWAY);
  private readonly tasks = inject(TaskUseCase);

  readonly list = this.categories.categories;

  getCategories(): Category[] {
    return this.categories.getCategories();
  }

  getById(id: string): Category | undefined {
    return this.categories.getById(id);
  }

  create(input: CategoryCreateInput): Category {
    return this.categories.create(input);
  }

  update(id: string, input: CategoryUpdateInput): Category | undefined {
    return this.categories.update(id, input);
  }

  delete(id: string): void {
    this.tasks.clearCategoryFromTasks(id);
    this.categories.delete(id);
  }
}
