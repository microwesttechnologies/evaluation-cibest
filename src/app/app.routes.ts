import { Routes } from '@angular/router';

import { authGuard, publicGuard } from './presentation/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'tabs/tasks',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [publicGuard],
    loadComponent: () =>
      import('./presentation/pages/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    canActivate: [publicGuard],
    loadComponent: () =>
      import('./presentation/pages/auth/register/register.page').then(
        (m) => m.RegisterPage
      ),
  },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./presentation/pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'tasks',
        loadComponent: () =>
          import('./presentation/pages/tasks/task-list/task-list.page').then(
            (m) => m.TaskListPage
          ),
      },
      {
        path: 'categories',
        loadComponent: () =>
          import(
            './presentation/pages/categories/category-list/category-list.page'
          ).then((m) => m.CategoryListPage),
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./presentation/pages/profile/profile.page').then(
            (m) => m.ProfilePage
          ),
      },
      {
        path: '',
        redirectTo: 'tasks',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'tabs/tasks',
  },
];
