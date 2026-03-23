export default function Loading() {
  return (
    <div className="w-full space-y-10 pb-12">
      <div className="grid grid-cols-12 gap-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="col-span-12 md:col-span-3 bg-white rounded-[2.5rem] h-48 animate-pulse shadow-sm" />
        ))}
      </div>
    </div>
  )
}
