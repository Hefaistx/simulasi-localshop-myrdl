export function AppHeader({
  name,
  role,
  title,
  subtitle,
}: {
  name: string;
  role: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-b-[32px] bg-[#3EB9EF] px-5 pb-16 pt-10">
      <div className="mb-6 flex items-center gap-3">
        <div className="h-12 w-12 flex-none rounded-full border-2 border-white/60 bg-white/90" />
        <div>
          <p className="text-sm font-bold uppercase text-white">{name}</p>
          <p className="text-xs text-white/80">{role}</p>
        </div>
      </div>
      <h1 className="text-xl font-bold text-white">{title}</h1>
      <p className="mt-1 text-xs text-white/80">{subtitle}</p>
    </div>
  );
}
