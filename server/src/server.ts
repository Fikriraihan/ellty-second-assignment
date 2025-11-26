import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";

dotenv.config({ override: true });

const app = express();
app.use(cors());
app.use(express.json());
const PORT = process.env.PORT || 5555;

app.use(express.static(path.join(__dirname, "../../client/dist")));

let users = [{ id: "1", username: "demo", password: "demo" }];
let trees: any[] = [];
let sessions = new Map();
let operationIdCounter = 0;

function findOperation(operations: any[], id: string): any {
  for (const op of operations) {
    if (op.id === id) return op;
    if (op.children) {
      const found = findOperation(op.children, id);
      if (found) return found;
    }
  }
  return null;
}

function buildOperationTree(operations: any[]): any[] {
  const opMap = new Map<string, any>();
  const roots: any[] = [];

  operations.forEach((op) => {
    opMap.set(op.id, { ...op, children: [] });
  });

  opMap.forEach((op) => {
    if (op.parentId === null) {
      roots.push(op);
    } else {
      const parent = opMap.get(op.parentId);
      if (parent) {
        parent.children.push(op);
      }
    }
  });

  return roots;
}

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  const user = users.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  const token = Math.random().toString(36);
  sessions.set(token, user);
  res.json({ token, user: { id: user.id, username: user.username } });
});

app.post("/api/auth/register", (req, res) => {
  const { username, password } = req.body;

  if (users.find((u) => u.username === username)) {
    return res.status(400).json({ error: "Username already exists" });
  }

  const user = { id: Date.now().toString(), username, password };
  users.push(user);

  const token = Math.random().toString(36);
  sessions.set(token, user);
  res.json({ token, user: { id: user.id, username: user.username } });
});

app.get("/api/trees", (req, res) => {
  const treesWithStructure = trees.map((tree) => ({
    ...tree,
    operations: buildOperationTree(tree.operations),
  }));
  res.json(treesWithStructure);
});

app.post("/api/trees", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const user = sessions.get(token);

  if (!user) return res.status(401).json({ error: "Not authenticated" });

  const tree = {
    id: Date.now().toString(),
    startingNumber: req.body.startingNumber,
    userId: user.id,
    username: user.username,
    operations: [],
  };

  trees.push(tree);
  res.json(tree);
});

app.post("/api/trees/:id/operations", (req, res) => {
  const token = req.headers.authorization?.replace("Bearer ", "");
  const user = sessions.get(token);

  if (!user) return res.status(401).json({ error: "Not authenticated" });

  const tree = trees.find((t) => t.id === req.params.id);
  if (!tree) {
    return res.status(404).json({ error: "Tree not found" });
  }

  const { parentId, type, rightOperand } = req.body;

  let leftOperand: number;
  if (parentId === null) {
    leftOperand = tree.startingNumber;
  } else {
    const parent = findOperation(tree.operations, parentId);
    if (!parent) {
      return res.status(404).json({ error: "Parent operation not found" });
    }
    leftOperand = parent.result;
  }

  let result: number;
  switch (type) {
    case "+":
      result = leftOperand + rightOperand;
      break;
    case "-":
      result = leftOperand - rightOperand;
      break;
    case "*":
      result = leftOperand * rightOperand;
      break;
    case "/":
      result = rightOperand !== 0 ? leftOperand / rightOperand : NaN;
      break;
    default:
      return res.status(400).json({ error: "Invalid operation type" });
  }

  const operation = {
    id: `op-${operationIdCounter++}`,
    type,
    rightOperand,
    result,
    parentId,
    userId: user.id,
    username: user.username,
    children: [],
  };

  tree.operations.push(operation);
  res.json(operation);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
