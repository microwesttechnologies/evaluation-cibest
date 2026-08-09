export type UserPreferences = {
  pushEnabled: boolean;
  emailAlertsEnabled: boolean;
  dueRemindersEnabled: boolean;
  showCompletedTasks: boolean;
  compactList: boolean;
};

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  pushEnabled: true,
  emailAlertsEnabled: true,
  dueRemindersEnabled: true,
  showCompletedTasks: true,
  compactList: false,
};
