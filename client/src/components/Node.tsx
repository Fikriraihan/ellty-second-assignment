import { useState } from "react";
import { OperationIcon } from "../helper/operation";
import { Send } from "lucide-react";
import { api } from "../api/client";

export const OperationNode = ({
  operation,
  treeId,
  currentUser,
  onAddOperation,
}: {
  operation: Operation;
  treeId: string;
  currentUser: User | null;
  onAddOperation: () => void;
}) => {
  const [showForm, setShowForm] = useState(false);
  const [opType, setOpType] = useState<"+" | "-" | "*" | "/">("+");
  const [rightOp, setRightOp] = useState("");

  const handleSubmit = async () => {
    const num = parseFloat(rightOp);
    if (isNaN(num)) return;

    await api.addOperation(treeId, operation.id, opType, num);
    setShowForm(false);
    setRightOp("");
    onAddOperation();
  };

  return (
    <div className="ml-6 mt-2 border-l-2 border-gray-300 pl-4">
      <div className="bg-blue-50 p-3 rounded inline-block">
        <div className="font-mono text-sm">
          <OperationIcon type={operation.type} />
          {operation.rightOperand} ={" "}
          <strong>{operation.result.toFixed(2)}</strong>
        </div>
        <div className="text-xs text-gray-600 mt-1">
          by {operation.username}
        </div>
        {currentUser && (
          <button
            onClick={() => setShowForm(!showForm)}
            className="text-xs text-blue-600 hover:text-blue-800 mt-1"
          >
            + Add operation
          </button>
        )}
      </div>

      {showForm && (
        <div className="mt-2 bg-white p-2 rounded border">
          <div className="flex gap-2 items-center">
            <select
              value={opType}
              onChange={(e) => setOpType(e.target.value as any)}
              className="border rounded px-2 py-1 text-sm"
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
              className="border rounded px-2 py-1 text-sm w-24"
            />
            <button
              onClick={handleSubmit}
              className="bg-blue-500 text-white px-3 py-1 rounded text-sm hover:bg-blue-600"
            >
              <Send size={14} />
            </button>
          </div>
        </div>
      )}

      {operation.children.map((child) => (
        <OperationNode
          key={child.id}
          operation={child}
          treeId={treeId}
          currentUser={currentUser}
          onAddOperation={onAddOperation}
        />
      ))}
    </div>
  );
};
