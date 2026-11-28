export default function MetricTile({ label, value, sub, accent }) {
  const tone =
    accent === "warning"
      ? "text-amber-600"
      : accent === "danger"
      ? "text-red-600"
      : "text-blue-700";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col justify-between min-w-0">
      <div className="text-[11px] font-medium text-slate-500 truncate">{label}</div>
      <div className={`text-[15px] xl:text-base font-extrabold font-mono leading-tight mt-1 ${tone}`}>
        {value}
      </div>
      {sub && <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">{sub}</div>}
    </div>
  );
}
