export function DashboardTile({
  title,
  icon,
  onClick,
  iconBg = '#D7F0FA',
}: {
  title: string;
  icon: string;
  onClick: () => void;
  iconBg?: string;
}) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-2">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-full text-2xl"
        style={{ backgroundColor: iconBg }}
      >
        {icon}
      </div>
      <span className="text-center text-xs font-medium text-[#4C4C4C]">{title}</span>
    </button>
  );
}
