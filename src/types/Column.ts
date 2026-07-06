export type Column = {
  id: string;
  boardId: string;
  title: string;
  order: number;
  createdByUserId: string;
};

export type ColumnDocument = Omit<Column, "id">;
