import { InjectionToken, Signal } from '@angular/core';

import {
  Category,
  CategoryCreateInput,
  CategoryUpdateInput,
} from '../models/category.model';

export abstract class CategoryGateway {
  abstract readonly categories: Signal<Category[]>;

  abstract getCategories(): Category[];
  abstract getById(id: string): Category | undefined;
  abstract create(input: CategoryCreateInput): Category;
  abstract update(
    id: string,
    input: CategoryUpdateInput
  ): Category | undefined;
  abstract delete(id: string): void;
}

export const CATEGORY_GATEWAY = new InjectionToken<CategoryGateway>(
  'CATEGORY_GATEWAY'
);
