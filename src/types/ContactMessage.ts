export type ContactMessage = {
  id: string;
  userId: string;
  userName: string;
  message: string;
  sendAt: Date;
};

export type ContactMessageDocument = {
  userId: string;
  userName: string;
  message: string;
  sendAt: object;
};
