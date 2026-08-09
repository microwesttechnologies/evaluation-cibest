export interface Category {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export type CategoryCreateInput = {
  name: string;
};

export type CategoryUpdateInput = {
  name: string;
};

export type CategoryFormValue = {
  name: string;
};
