export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
  jobTitle?: string;
};

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};
