export default function Loading() {
  return (
    <div className="animate-pulse space-y-4" aria-label="Загрузка">
      <div className="h-8 w-48 rounded bg-stone-200" />
      <div className="h-24 rounded-xl bg-stone-200" />
      <div className="h-40 rounded-xl bg-stone-200" />
    </div>
  );
}
