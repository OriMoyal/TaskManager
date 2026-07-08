export type UserRole = "user" | "admin";

export type User = {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  blocked: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
};

export type UserDocument = {
  email: string;
  displayName: string;
  role: UserRole;
  blocked?: boolean;
  firstName?: string;
  lastName?: string;
  phone?: string;
  address?: string;
};
