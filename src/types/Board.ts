export type Board = {
  id: string;
  title: string;
  createdByUserId: string;
};

export type BoardDocument = Omit<Board, "id">;
