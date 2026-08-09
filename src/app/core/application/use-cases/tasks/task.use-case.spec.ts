import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { TASK_GATEWAY, TaskGateway } from '../../../domain/gateways/task.gateway';
import { Task } from '../../../domain/models/task.model';
import { SyncTaskRemindersUseCase } from '../reminders/sync-task-reminders.use-case';
import { TaskUseCase } from './task.use-case';

describe('TaskUseCase', () => {
  let useCase: TaskUseCase;
  let tasks: jasmine.SpyObj<TaskGateway>;
  let reminders: jasmine.SpyObj<SyncTaskRemindersUseCase>;

  const sampleTask: Task = {
    id: 'task-1',
    title: 'Demo',
    status: 'pending',
    completed: false,
    categoryIds: [],
    dueAt: '2026-08-10T12:00:00.000Z',
    createdAt: '2026-08-01T00:00:00.000Z',
    updatedAt: '2026-08-01T00:00:00.000Z',
  };

  beforeEach(() => {
    tasks = jasmine.createSpyObj<TaskGateway>(
      'TaskGateway',
      [
        'getTasks',
        'getTaskById',
        'getByCategory',
        'create',
        'update',
        'toggleComplete',
        'delete',
        'clearCategoryFromTasks',
      ],
      {
        tasks: signal<Task[]>([]).asReadonly(),
      }
    );

    reminders = jasmine.createSpyObj<SyncTaskRemindersUseCase>(
      'SyncTaskRemindersUseCase',
      ['syncTask', 'cancelTask', 'syncAll', 'checkOverdue']
    );
    reminders.syncTask.and.resolveTo();
    reminders.cancelTask.and.resolveTo();

    TestBed.configureTestingModule({
      providers: [
        TaskUseCase,
        { provide: TASK_GATEWAY, useValue: tasks },
        { provide: SyncTaskRemindersUseCase, useValue: reminders },
      ],
    });

    useCase = TestBed.inject(TaskUseCase);
  });

  it('create persiste y dispara syncTask del recordatorio', () => {
    tasks.create.and.returnValue(sampleTask);

    const created = useCase.create({ title: 'Demo', dueAt: sampleTask.dueAt });

    expect(created).toEqual(sampleTask);
    expect(tasks.create).toHaveBeenCalled();
    expect(reminders.syncTask).toHaveBeenCalledWith(sampleTask);
  });

  it('update no sincroniza si la tarea no existe', () => {
    tasks.update.and.returnValue(undefined);
    expect(useCase.update('missing', { title: 'X' })).toBeUndefined();
    expect(reminders.syncTask).not.toHaveBeenCalled();
  });

  it('delete cancela recordatorios antes de borrar', () => {
    useCase.delete(sampleTask.id);
    expect(reminders.cancelTask).toHaveBeenCalledBefore(tasks.delete as jasmine.Spy);
    expect(tasks.delete).toHaveBeenCalledWith(sampleTask.id);
  });
});
