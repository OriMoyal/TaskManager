export type Column = {
  id: string;
  title: string;
  order: number;
  userId: string;
};

export type ColumnDocument = Omit<Column, "id">;
