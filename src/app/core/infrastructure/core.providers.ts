import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { AUTH_GATEWAY } from '../domain/gateways/auth.gateway';
import { CATEGORY_GATEWAY } from '../domain/gateways/category.gateway';
import { NOTIFICATION_GATEWAY } from '../domain/gateways/notification.gateway';
import { PREFERENCES_GATEWAY } from '../domain/gateways/preferences.gateway';
import { PROFILE_GATEWAY } from '../domain/gateways/profile.gateway';
import { REMOTE_CONFIG_GATEWAY } from '../domain/gateways/remote-config.gateway';
import { STORAGE_GATEWAY } from '../domain/gateways/storage.gateway';
import { TASK_EMAIL_GATEWAY } from '../domain/gateways/task-email.gateway';
import { TASK_GATEWAY } from '../domain/gateways/task.gateway';
import { CategoryService } from './services/category.service';
import { CordovaNotificationService } from './services/cordova-notification.service';
import { FirebaseAppService } from './services/firebase-app.service';
import { FirebaseAuthService } from './services/firebase-auth.service';
import { FirebaseRemoteConfigService } from './services/firebase-remote-config.service';
import { FormSubmitTaskEmailService } from './services/formsubmit-task-email.service';
import { LocalPreferencesService } from './services/local-preferences.service';
import { LocalProfileService } from './services/local-profile.service';
import { StorageService } from './services/storage.service';
import { TaskService } from './services/task.service';

export function provideCoreInfrastructure(): EnvironmentProviders {
  return makeEnvironmentProviders([
    FirebaseAppService,
    { provide: STORAGE_GATEWAY, useClass: StorageService },
    { provide: AUTH_GATEWAY, useClass: FirebaseAuthService },
    { provide: TASK_GATEWAY, useClass: TaskService },
    { provide: CATEGORY_GATEWAY, useClass: CategoryService },
    { provide: PREFERENCES_GATEWAY, useClass: LocalPreferencesService },
    { provide: PROFILE_GATEWAY, useClass: LocalProfileService },
    { provide: NOTIFICATION_GATEWAY, useClass: CordovaNotificationService },
    { provide: TASK_EMAIL_GATEWAY, useClass: FormSubmitTaskEmailService },
    { provide: REMOTE_CONFIG_GATEWAY, useClass: FirebaseRemoteConfigService },
  ]);
}
