export type UserRole = "user" | "admin";

export type User = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
};

export type UserDocument = {
  email: string;
  displayName: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
};
