export default function Card({ title, value, icon: Icon }) {
  return (
    <div className="card ios-press h-full">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-slate-500 md:text-sm">{title}</p>
        <div className="rounded-xl bg-[#007AFF]/10 p-2 text-[#007AFF] md:bg-indigo-50 md:text-indigo-600">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums md:mt-3 md:text-3xl md:text-slate-800">
        {value}
      </p>
    </div>
  );
}
