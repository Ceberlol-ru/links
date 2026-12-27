import React from "react";
import { X, BarChart3, Users, ShieldAlert, MousePointerClick, Search, RotateCcw } from "lucide-react";

export function StatsModal({ open, onClose, stats = {}, links = [], onResetStats, dark }) {
  if (!open) return null;
  const linkMap = {};
  links.forEach((l) => { linkMap[l.id] = l.title; });
  const topClicks = Object.entries(stats.clicks || {}).map(([id, cnt]) => ({ id, title: linkMap[id] || "Удалённая ссылка", count: Number(cnt || 0) })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
  const topSearches = Object.entries(stats.searches || {}).map(([q, info]) => ({ q, count: Number(info?.count || 0), empty: Boolean(info?.empty) })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 8);
  const boxCls = dark ? "bg-neutral-900 border-neutral-700" : "bg-slate-50 border-slate-300";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className={"w-full max-w-[500px] max-h-[85vh] overflow-y-auto rounded-2xl border p-5 space-y-4 " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-100" : "bg-white border-slate-300 text-neutral-800")}>
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-neutral-700">
          <div className="flex items-center gap-2 font-bold text-base"><BarChart3 className="w-4 h-4 text-[#2094C8]" /> Статистика портала</div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-neutral-600 hover:opacity-80 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className={"px-3 py-2.5 rounded-xl border flex items-center justify-between " + boxCls}>
            <div><div className="text-[11px] opacity-70">Уникальных (сегодня / 7 дн.)</div><div className="text-base font-extrabold text-[#2094C8]">{stats.todayUnique ?? 0} <span className="text-xs font-semibold opacity-60">/ {stats.unique7d ?? 0}</span></div></div>
            <Users className="w-4 h-4 text-[#2094C8] opacity-80" />
          </div>
          <div className={"px-3 py-2.5 rounded-xl border flex items-center justify-between " + boxCls}>
            <div><div className="text-[11px] opacity-70">Неверных паролей</div><div className="text-base font-extrabold text-[#F4485E]">{stats.wrongPass ?? 0}</div></div>
            <div className="flex items-center gap-1.5">{(stats.wrongPass ?? 0) > 0 && <button type="button" onClick={() => onResetStats("wrongPass")} title="Сбросить" className="p-1 rounded border border-slate-300 dark:border-neutral-600 opacity-70 hover:opacity-100 cursor-pointer"><RotateCcw className="w-3 h-3" /></button>}<ShieldAlert className="w-4 h-4 text-[#F4485E] opacity-80" /></div>
          </div>
        </div>
        <div className={"p-3 rounded-xl border space-y-2 " + boxCls}>
          <div className="flex items-center justify-between text-xs font-bold"><span className="flex items-center gap-1.5"><MousePointerClick className="w-3.5 h-3.5 text-emerald-500" /> Топ-5 популярных ссылок</span>{topClicks.length > 0 && <button type="button" onClick={() => onResetStats("clicks")} className="text-[11px] font-normal opacity-60 hover:opacity-100 cursor-pointer">Очистить</button>}</div>
          {topClicks.length === 0 ? <div className="text-xs opacity-60 py-1">Пока нет данных о переходах</div> : <div className="space-y-1.5">{topClicks.map((item, idx) => (<div key={item.id} className="flex items-center justify-between gap-2 text-xs"><span className="truncate"><span className="opacity-50 font-mono mr-1.5">{idx + 1}.</span>{item.title}</span><span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold shrink-0">{item.count}</span></div>))}</div>}
        </div>
        <div className={"p-3 rounded-xl border space-y-2 " + boxCls}>
          <div className="flex items-center justify-between text-xs font-bold"><span className="flex items-center gap-1.5"><Search className="w-3.5 h-3.5 text-amber-500" /> Популярные поисковые запросы</span>{topSearches.length > 0 && <button type="button" onClick={() => onResetStats("searches")} className="text-[11px] font-normal opacity-60 hover:opacity-100 cursor-pointer">Очистить</button>}</div>
          {topSearches.length === 0 ? <div className="text-xs opacity-60 py-1">Поисковых запросов пока не было</div> : <div className="space-y-1.5">{topSearches.map((s) => (<div key={s.q} className="flex items-center justify-between gap-2 text-xs"><div className="flex items-center gap-1.5 min-w-0"><span className="truncate">«{s.q}»</span>{s.empty && <span className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-500 text-[10px] font-semibold shrink-0">Ничего не найдено</span>}</div><span className="px-2 py-0.5 rounded-md bg-slate-500/15 font-bold shrink-0">{s.count}</span></div>))}</div>}
        </div>
      </div>
    </div>
  );
}
