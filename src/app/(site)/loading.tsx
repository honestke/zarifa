export default function Loading() {
  return (
    <div className="container-z py-10" aria-busy="true" aria-label="Loading">
      <div className="h-10 w-2/3 max-w-lg animate-pulse rounded-xl bg-sand" />
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-[var(--radius-card)] bg-sand" />)}
      </div>
    </div>
  );
}
