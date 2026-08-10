import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { RemoteConfigUseCase } from './core/application/use-cases/remote-config/remote-config.use-case';
import { SyncTaskRemindersUseCase } from './core/application/use-cases/reminders/sync-task-reminders.use-case';
import { TaskUseCase } from './core/application/use-cases/tasks/task.use-case';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  it('arranca con stubs de Remote Config y recordatorios', async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [
        provideRouter([]),
        {
          provide: RemoteConfigUseCase,
          useValue: {
            filterCategories: signal(true).asReadonly(),
            loaded: signal(true).asReadonly(),
            source: signal('remote').asReadonly(),
            lastError: signal(null).asReadonly(),
            init: () => Promise.resolve(),
            refresh: () => Promise.resolve(),
          },
        },
        {
          provide: TaskUseCase,
          useValue: {
            list: signal([]).asReadonly(),
          },
        },
        {
          provide: SyncTaskRemindersUseCase,
          useValue: {
            syncAll: () => Promise.resolve(),
            checkOverdue: () => Promise.resolve(),
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
    fixture.destroy();
  });
});
