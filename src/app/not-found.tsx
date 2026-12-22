import Link from "next/link";
import { TokenPair } from "@/components/token-images";

export default function NotFound() {
  return (
    <div className="mx-auto mt-10 max-w-xl">
      <div className="panel p-6 text-center sm:p-8">
        <div className="flex justify-center">
          <TokenPair size={44} />
        </div>
        <p className="label mt-5">404 · route not found</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink-50 sm:text-3xl">
          This page isn&apos;t on-chain
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-400">
          The URL doesn&apos;t match any route in this deployment. Nothing was sent
          and no wallet action is needed.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link href="/" className="btn btn-primary">
            Back to dashboard
          </Link>
          <Link href="/console" className="btn btn-ghost">
            Open console
          </Link>
        </div>
      </div>
    </div>
  );
}
