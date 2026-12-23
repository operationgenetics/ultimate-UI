/** Shared route-loading skeleton (PPR streaming fallback). */
export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-10 w-64 max-w-full" />
      <div className="skeleton h-4 w-96 max-w-full" />
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div className="skeleton h-48" />
        <div className="skeleton h-48" />
        <div className="skeleton h-48" />
        <div className="skeleton h-48" />
      </div>
    </div>
  );
}
