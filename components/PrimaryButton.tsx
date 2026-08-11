export function PrimaryButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-xl bg-[#3EB9EF] py-3 text-sm font-semibold text-white disabled:opacity-40"
    >
      {children}
    </button>
  );
}
