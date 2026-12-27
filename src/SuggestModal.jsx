import React, { useState, useEffect } from "react";
import { X, Send, CheckSquare, Square, Plus, Trash2 } from "lucide-react";

const NEW_PART = () => ({ url: "", brands: ["common"] });
const OPTS = [["yukki","ЮККИ","bg-[#F4485E] border-[#F4485E]"],["webzaim","ВЕБЗАЙМ","bg-[#2094C8] border-[#2094C8]"],["akdm","АКДМ","bg-[#2094C8] border-[#2094C8]"],["common","Общая","bg-slate-600 border-slate-600"]];
export function SuggestModal({ open, onClose, onSubmit, sending, dark }) {
  const [title, setTitle] = useState("");
  const [parts, setParts] = useState([NEW_PART()]);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);
  const [hovered, setHovered] = useState(false);

  const resetAndClose = () => { setTitle(""); setParts([NEW_PART()]); setAuthor(""); setComment(""); setDone(false); setHovered(false); onClose(); };
  useEffect(() => { if (!done || hovered) return; const t = setTimeout(resetAndClose, 6000); return () => clearTimeout(t); }, [done, hovered]);

  if (!open) return null;

  const upd = (idx, patch) => setParts(parts.map((it, i) => i === idx ? { ...it, ...patch } : it));
  const toggleBrand = (idx, id) => {
    const cur = parts[idx].brands;
    if (id === "common") return upd(idx, { brands: ["common"] });
    const p = cur.filter((x) => x !== "common");
    const n = p.includes(id) ? p.filter((x) => x !== id) : [...p, id];
    upd(idx, { brands: n.length ? n : ["common"] });
  };
  const valid = title.trim() && parts.every((it) => it.url.trim());
  const handleSend = async (e) => {
    e.preventDefault();
    if (!valid || sending) return;
    const url = parts.map((it) => it.url.trim()).join(" || ");
    const brand = parts.map((it) => it.brands.join(",")).join(" || ");
    const ok = await onSubmit({ title: title.trim(), url, brand, author: author.trim(), comment: comment.trim() });
    if (ok) setDone(true);
  };

  const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-neutral-900 border-neutral-700 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-neutral-800 focus:border-[#2094C8]");
  const boxCls = "p-3 rounded-xl border space-y-2.5 " + (dark ? "bg-neutral-900/60 border-neutral-700" : "bg-slate-50/80 border-slate-300");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} className={"w-full max-w-[460px] max-h-[88vh] overflow-y-auto rounded-2xl border p-5 " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-100" : "bg-white border-slate-300 text-neutral-800")}>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-neutral-700">
          <h2 className="font-bold text-base">Предложить ссылку</h2>
          <button type="button" onClick={resetAndClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-neutral-600 hover:opacity-80 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        {done ? (
          <div className="py-7 text-center space-y-1.5"><div className="text-sm font-bold text-emerald-500">Предложение ссылки отправлено</div><div className="text-xs opacity-75">Ссылка будет добавлена после рассмотрения</div></div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3.5">
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Название кнопки *</label><input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Реестр выдач" className={inputCls} /></div>
            {parts.map((it, idx) => (
              <div key={idx} className={parts.length > 1 ? boxCls : "space-y-3"}>
                {parts.length > 1 && (<div className="flex items-center justify-between text-xs font-bold opacity-75"><span>Ссылка №{idx + 1}</span>{idx > 0 && <button type="button" onClick={() => setParts(parts.filter((_, i) => i !== idx))} className="text-rose-500 hover:opacity-80 flex items-center gap-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Убрать</button>}</div>)}
                <div><label className="block text-xs font-semibold mb-1 opacity-80">Вставьте ссылку на сайт, реестр или документ *</label><input type="url" required value={it.url} onChange={(e) => upd(idx, { url: e.target.value })} placeholder="https://..." className={inputCls} /></div>
                <div><div className="text-xs font-semibold mb-1.5 opacity-80">Для какого бренда ссылка?</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">{OPTS.map(([id, l, c]) => (<button key={id} type="button" onClick={() => toggleBrand(idx, id)} className={"flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl border text-xs font-bold cursor-pointer " + (it.brands.includes(id) ? c + " text-white" : "border-slate-300 dark:border-neutral-600 opacity-80")}>{it.brands.includes(id) ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} {l}</button>))}</div></div>
              </div>
            ))}
            {parts.length < 3 && (<button type="button" onClick={() => setParts([...parts, NEW_PART()])} className={"w-full py-2 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer " + (dark ? "border-neutral-600 text-[#38BDF8] hover:bg-neutral-700/60" : "border-slate-400 text-[#2094C8] hover:bg-slate-100")}><Plus className="w-4 h-4" /> Добавить ещё ссылку ({parts.length}/3)</button>)}
            <div><label className="block text-xs font-semibold mb-1 opacity-80">От кого (необязательно)</label><input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Оставь имя, если будут вопросы по ссылке" className={inputCls} /></div>
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Комментарий (необязательно)</label><textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Куда лучше добавить или пояснение..." className={inputCls} /></div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={resetAndClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-neutral-600 text-xs font-medium cursor-pointer">Отменить</button><button type="submit" disabled={sending || !valid} className="px-4 py-2 rounded-xl bg-[#2094C8] hover:bg-[#1b7fa9] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Send className="w-3.5 h-3.5" /> <span>{sending ? "Отправка..." : "Отправить"}</span></button></div>
          </form>
        )}
        <div className="mt-3 pt-2 text-right text-[10px] opacity-55 select-none">Создал и редактирует: Григорьев Сергей</div>
      </div>
    </div>
  );
}
