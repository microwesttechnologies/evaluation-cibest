export type UserProfileData = {
  displayName: string;
  phone: string;
  jobTitle: string;
};

export type RegisterInput = {
  email: string;
  password: string;
  displayName: string;
  phone?: string;
  jobTitle?: string;
};
