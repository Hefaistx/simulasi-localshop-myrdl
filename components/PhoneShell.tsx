export function PhoneShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex h-[760px] w-full max-w-[390px] flex-col overflow-hidden rounded-[40px] bg-[#F6F6F6] shadow-2xl ring-8 ring-[#1B2A47]">
      <div className="flex items-center justify-between bg-[#1B2A47] px-5 py-2 text-xs font-semibold text-white">
        <span>09:41</span>
        <span>MyRDL</span>
      </div>
      {children}
    </div>
  );
}
