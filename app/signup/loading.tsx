export default function Loading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8faf9]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#b3cdbd] border-t-[#0f5238] rounded-full animate-spin" />
        <p className="text-sm font-bold text-[#707973] uppercase tracking-widest">Loading...</p>
      </div>
    </div>
  )
}
