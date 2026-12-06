export default function PageSkeleton() {
  return (
    <div
      className="flex flex-col gap-7 py-10 motion-safe:animate-pulse"
      aria-busy="true"
      aria-label="Ładowanie"
    >
      <div className="h-10 w-64 max-w-full rounded-xl bg-subtle" />
      <div className="h-5 w-40 rounded-lg bg-subtle" />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="h-80 rounded-card bg-subtle" />
        <div className="h-80 rounded-card bg-subtle" />
      </div>
    </div>
  );
}
