export default function Card({ title, value, icon: Icon }) {
  return (
    <div className="card ios-press h-full">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13px] font-medium text-slate-500 dark:text-slate-400 md:text-sm">{title}</p>
        <div className="rounded-xl bg-[#007AFF]/10 p-2 text-[#007AFF] dark:bg-indigo-500/15 dark:text-indigo-400 md:bg-indigo-50 md:text-indigo-600 md:dark:bg-indigo-500/15 md:dark:text-indigo-400">
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white tabular-nums md:mt-3 md:text-3xl md:text-slate-800 md:dark:text-white">
        {value}
      </p>
    </div>
  );
}
