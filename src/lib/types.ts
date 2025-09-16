export type PasswordCategory = "Work" | "Social" | "Finance" | "Shopping" | "Other";

export type LoginHistoryEntry = {
  date: string;
};

export type PasswordEntry = {
  id: string;
  userId: string;
  name: string;
  url: string;
  username: string;
  password?: string;
  category: PasswordCategory;
  loginHistory: LoginHistoryEntry[];
  createdAt: any;
};
