import { Component, OnDestroy, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

import { RemoteConfigUseCase } from './core/application/use-cases/remote-config/remote-config.use-case';
import { SyncTaskRemindersUseCase } from './core/application/use-cases/reminders/sync-task-reminders.use-case';
import { TaskUseCase } from './core/application/use-cases/tasks/task.use-case';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnDestroy {
  private readonly remoteConfig = inject(RemoteConfigUseCase);
  private readonly taskUseCase = inject(TaskUseCase);
  private readonly reminders = inject(SyncTaskRemindersUseCase);
  private overdueTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    void this.remoteConfig.init();
    void this.bootstrapReminders();
    document.addEventListener('resume', () => {
      void this.refreshReminders();
    });
  }

  ngOnDestroy(): void {
    if (this.overdueTimer) {
      clearInterval(this.overdueTimer);
    }
  }

  private async bootstrapReminders(): Promise<void> {
    await this.refreshReminders();
    this.overdueTimer = setInterval(() => {
      void this.reminders.checkOverdue(this.taskUseCase.list());
    }, 60_000);
  }

  private async refreshReminders(): Promise<void> {
    await this.reminders.syncAll(this.taskUseCase.list());
    await this.reminders.checkOverdue(this.taskUseCase.list());
  }
}
