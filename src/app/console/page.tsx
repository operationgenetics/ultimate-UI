import { Suspense } from "react";
import { FunctionConsole } from "@/components/function-console";

export default function ConsolePage() {
  return (
    <Suspense fallback={<div className="skeleton h-64 w-full" />}>
      <FunctionConsole initialContract="obs" />
    </Suspense>
  );
}
