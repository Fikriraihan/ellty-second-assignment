interface Operation {
  id: string;
  type: "+" | "-" | "*" | "/";
  rightOperand: number;
  result: number;
  parentId: string | null;
  userId: string;
  username: string;
  children: Operation[];
}

interface NumberTree {
  id: string;
  startingNumber: number;
  userId: string;
  username: string;
  operations: Operation[];
}

interface User {
  id: string;
  username: string;
}
