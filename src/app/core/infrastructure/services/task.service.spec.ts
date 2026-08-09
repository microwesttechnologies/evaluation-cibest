import { TestBed } from '@angular/core/testing';

import { STORAGE_GATEWAY, StorageGateway } from '../../domain/gateways/storage.gateway';
import { STORAGE_KEYS } from '../config/storage-keys';
import { CategoryService } from './category.service';
import { TaskService } from './task.service';

class MemoryStorage extends StorageGateway {
  private readonly store = new Map<string, unknown>();

  get<T>(key: string): T | null {
    if (!this.store.has(key)) {
      return null;
    }
    return this.store.get(key) as T;
  }

  set<T>(key: string, value: T): void {
    this.store.set(key, value);
  }

  remove(key: string): void {
    this.store.delete(key);
  }
}

describe('TaskService', () => {
  let service: TaskService;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({
      providers: [
        TaskService,
        { provide: STORAGE_GATEWAY, useValue: storage },
      ],
    });
    service = TestBed.inject(TaskService);
  });

  it('create persiste la tarea en storage', () => {
    const task = service.create({
      title: '  Nueva  ',
      description: ' detalle ',
      categoryIds: ['cat-1'],
      status: 'in_execution',
      dueAt: '2026-08-10T12:00:00.000Z',
    });

    expect(task.title).toBe('Nueva');
    expect(task.description).toBe('detalle');
    expect(task.status).toBe('in_execution');
    expect(task.completed).toBe(false);
    expect(service.getTasks()).toEqual([task]);
    expect(storage.get(STORAGE_KEYS.tasks)).toEqual([task]);
  });

  it('update modifica campos y vuelve a persistir', () => {
    const created = service.create({ title: 'Original' });
    const updated = service.update(created.id, {
      title: 'Editada',
      status: 'closed',
      dueAt: null,
      categoryIds: [],
    });

    expect(updated?.title).toBe('Editada');
    expect(updated?.status).toBe('closed');
    expect(updated?.completed).toBe(true);
    expect(updated?.dueAt).toBeUndefined();
    expect(storage.get(STORAGE_KEYS.tasks)).toEqual([updated]);
  });

  it('delete elimina la tarea del almacenamiento', () => {
    const a = service.create({ title: 'A' });
    const b = service.create({ title: 'B' });
    service.delete(a.id);

    expect(service.getTasks().map((t) => t.id)).toEqual([b.id]);
    expect(storage.get(STORAGE_KEYS.tasks)).toEqual([b]);
  });

  it('toggleComplete invierte completed y sincroniza status', () => {
    const created = service.create({ title: 'Toggle' });
    expect(created.completed).toBe(false);
    expect(created.status).toBe('pending');

    const closed = service.toggleComplete(created.id);
    expect(closed?.completed).toBe(true);
    expect(closed?.status).toBe('closed');

    const reopened = service.toggleComplete(created.id);
    expect(reopened?.completed).toBe(false);
    expect(reopened?.status).toBe('pending');
  });

  it('clearCategoryFromTasks quita la categoría de todas las tareas', () => {
    const withCat = service.create({
      title: 'Con cat',
      categoryIds: ['c1', 'c2'],
    });
    service.create({ title: 'Sin cat', categoryIds: ['c2'] });

    service.clearCategoryFromTasks('c1');

    const stored = storage.get<Array<{ id: string; categoryIds: string[] }>>(
      STORAGE_KEYS.tasks
    )!;
    expect(stored.find((t) => t.id === withCat.id)?.categoryIds).toEqual(['c2']);
    expect(stored.every((t) => !t.categoryIds.includes('c1'))).toBe(true);
  });

  it('carga tareas legacy con categoryId único', () => {
    storage.set(STORAGE_KEYS.tasks, [
      {
        id: 'legacy-1',
        title: 'Vieja',
        completed: false,
        categoryId: 'solo-una',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
      },
    ]);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        TaskService,
        { provide: STORAGE_GATEWAY, useValue: storage },
      ],
    });

    expect(TestBed.inject(TaskService).getTaskById('legacy-1')?.categoryIds).toEqual([
      'solo-una',
    ]);
  });
});

describe('CategoryService', () => {
  let service: CategoryService;
  let storage: MemoryStorage;

  beforeEach(() => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({
      providers: [
        CategoryService,
        { provide: STORAGE_GATEWAY, useValue: storage },
      ],
    });
    service = TestBed.inject(CategoryService);
  });

  it('create persiste la categoría', () => {
    const category = service.create({ name: '  Trabajo  ' });
    expect(category.name).toBe('Trabajo');
    expect(storage.get(STORAGE_KEYS.categories)).toEqual([category]);
  });

  it('delete elimina solo la categoría', () => {
    const a = service.create({ name: 'A' });
    const b = service.create({ name: 'B' });
    service.delete(a.id);
    expect(service.getCategories()).toEqual([b]);
  });
});
