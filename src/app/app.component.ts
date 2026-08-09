import { Component, OnDestroy, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

import { RemoteConfigService } from './core/services/remote-config.service';
import { TaskReminderService } from './core/services/task-reminder.service';
import { TaskService } from './features/task/services/task.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent implements OnDestroy {
  private readonly remoteConfig = inject(RemoteConfigService);
  private readonly taskService = inject(TaskService);
  private readonly reminders = inject(TaskReminderService);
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
      void this.reminders.checkOverdue(this.taskService.tasks());
    }, 60_000);
  }

  private async refreshReminders(): Promise<void> {
    await this.reminders.syncAll(this.taskService.tasks());
    await this.reminders.checkOverdue(this.taskService.tasks());
  }
}
