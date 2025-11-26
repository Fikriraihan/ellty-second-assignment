import { Divide, Minus, Plus, X } from "lucide-react";

export const OperationIcon = ({ type }: { type: string }) => {
  const props = { size: 14, className: "inline" };
  switch (type) {
    case "+":
      return <Plus {...props} />;
    case "-":
      return <Minus {...props} />;
    case "*":
      return <X {...props} />;
    case "/":
      return <Divide {...props} />;
    default:
      return null;
  }
};
