export function DashboardTile({
  title,
  icon,
  onClick,
}: {
  title: string;
  icon: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mb-3 flex w-[30%] flex-col items-center gap-2 rounded-2xl bg-white p-3 shadow-sm"
    >
      <span className="text-2xl">{icon}</span>
      <span className="text-xs font-medium text-[#4C4C4C]">{title}</span>
    </button>
  );
}
