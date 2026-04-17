export function SkeletonCard() {
  return (
    <div className="aspect-[4/5] rounded-[2.5rem] overflow-hidden bg-white/5 animate-pulse border border-white/5 flex flex-col justify-end p-8 space-y-4">
      <div className="w-24 h-6 rounded-full bg-white/10" />
      <div className="w-3/4 h-10 rounded-lg bg-white/10" />
      <div className="w-full h-[1px] bg-white/10" />
      <div className="flex justify-between items-end">
        <div className="w-20 h-8 rounded bg-white/10" />
        <div className="w-20 h-6 rounded bg-white/10" />
      </div>
    </div>
  );
}
