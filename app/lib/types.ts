export type TodoDocument = {
  id: string;
  title: string;
  completed: boolean;
  parentId: string;
  ownerId: string;
  $createdAt: string;
  $updatedAt: string;
};

export type TodoNode = TodoDocument & {
  children: TodoNode[];
};

export type PaginationMeta = {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
};

