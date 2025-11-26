import { Send } from "lucide-react";
import { OperationNode } from "./Node";
import { useState } from "react";
import { api } from "../api/client";

export const TreeView = ({
  tree,
  currentUser,
  onUpdate,
}: {
  tree: NumberTree;
  currentUser: User | null;
  onUpdate: () => void;
}) => {
  const [showForm, setShowForm] = useState(false);
  const [opType, setOpType] = useState<"+" | "-" | "*" | "/">("+");
  const [rightOp, setRightOp] = useState("");

  const handleSubmit = async () => {
    const num = parseFloat(rightOp);
    if (isNaN(num)) return;

    await api.addOperation(tree.id, null, opType, num);
    setShowForm(false);
    setRightOp("");
    onUpdate();
  };

  return (
    <div className="border rounded-lg p-4 bg-white shadow-sm mb-4">
      <div className="bg-green-50 p-4 rounded inline-block">
        <div className="font-mono text-lg font-bold">{tree.startingNumber}</div>
        <div className="text-sm text-gray-600 mt-1">
          Started by {tree.username}
        </div>
        {currentUser && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-sm text-blue-600 hover:text-blue-800 mt-2"
          >
            + Add operation
          </button>
        )}
      </div>

      {showForm && (
        <div className="mt-3 bg-gray-50 p-3 rounded border inline-block">
          <div className="flex gap-2 items-center">
            <select
              value={opType}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              onChange={(e) => setOpType(e.target.value as any)}
              className="border rounded px-2 py-1"
            >
              <option value="+">+</option>
              <option value="-">-</option>
              <option value="*">×</option>
              <option value="/">/</option>
            </select>
            <input
              type="number"
              step="any"
              value={rightOp}
              onChange={(e) => setRightOp(e.target.value)}
              placeholder="Number"
              className="border rounded px-2 py-1 w-24"
            />
            <button
              onClick={handleSubmit}
              className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {tree.operations.map((op) => (
        <OperationNode
          key={op.id}
          operation={op}
          treeId={tree.id}
          currentUser={currentUser}
          onAddOperation={onUpdate}
        />
      ))}
    </div>
  );
};
