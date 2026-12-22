import { Suspense } from "react";
import { FunctionConsole } from "@/components/function-console";
import { PageHeader } from "@/components/ui";
import { TokenPair } from "@/components/token-images";

export default function ConsolePage() {
  return (
    <div>
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            <TokenPair size={38} linked />
            Contract console
          </span>
        }
        subtitle="Every recovered function and selector on every deployment — view calls and gas-simulated writes, signed by your wallet."
      />
      <Suspense fallback={<div className="skeleton h-64 w-full" />}>
        <FunctionConsole initialContract="obs" />
      </Suspense>
    </div>
  );
}
