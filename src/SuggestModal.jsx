import React, { useState } from "react";
import { X, Send, CheckSquare, Square, Plus, Trash2 } from "lucide-react";

const NEW_ITEM = () => ({ title: "", url: "", brands: ["common"] });
const OPTS = [["yukki","ЮККИ","bg-[#F4485E] border-[#F4485E]"],["webzaim","ВЕБЗАЙМ","bg-[#2094C8] border-[#2094C8]"],["akdm","АКДМ","bg-[#2094C8] border-[#2094C8]"],["common","Общая","bg-slate-600 border-slate-600"]];
export function SuggestModal({ open, onClose, onSubmit, sending, dark }) {
  const [items, setItems] = useState([NEW_ITEM()]);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  if (!open) return null;

  const upd = (idx, patch) => setItems(items.map((it, i) => i === idx ? { ...it, ...patch } : it));
  const toggleBrand = (idx, id) => {
    const cur = items[idx].brands;
    if (id === "common") return upd(idx, { brands: ["common"] });
    const p = cur.filter((x) => x !== "common");
    const n = p.includes(id) ? p.filter((x) => x !== id) : [...p, id];
    upd(idx, { brands: n.length ? n : ["common"] });
  };
  const resetAndClose = () => { setItems([NEW_ITEM()]); setAuthor(""); setComment(""); setDone(false); onClose(); };
  const valid = items.every((it) => it.title.trim() && it.url.trim());

  const handleSend = async (e) => {
    e.preventDefault();
    if (!valid || sending) return;
    const title = items.map((it) => it.title.trim()).join(" || ");
    const url = items.map((it) => it.url.trim()).join(" || ");
    const brand = items.map((it) => it.brands.join(",")).join(" || ");
    const ok = await onSubmit({ title, url, brand, author: author.trim(), comment: comment.trim() });
    if (ok) { setDone(true); setTimeout(resetAndClose, 1100); }
  };

  const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-slate-950 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-[#2094C8]");
  const boxCls = "p-3 rounded-xl border space-y-2.5 " + (dark ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/80 border-slate-300");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className={"w-full max-w-[460px] max-h-[88vh] overflow-y-auto rounded-2xl border p-5 " + (dark ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-300 text-slate-900")}>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base">Предложить ссылку</h2>
          <button type="button" onClick={resetAndClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:opacity-80 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        {done ? (
          <div className="py-8 text-center text-sm font-semibold text-emerald-500">Предложение отправлено!</div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3.5">
            {items.map((it, idx) => (
              <div key={idx} className={items.length > 1 ? boxCls : "space-y-3"}>
                {items.length > 1 && (
                  <div className="flex items-center justify-between text-xs font-bold opacity-75">
                    <span>Кнопка №{idx + 1}</span>
                    {idx > 0 && <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-rose-500 hover:opacity-80 flex items-center gap-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /> Убрать</button>}
                  </div>
                )}
                <div><label className="block text-xs font-semibold mb-1 opacity-80">Название кнопки *</label><input type="text" required value={it.title} onChange={(e) => upd(idx, { title: e.target.value })} placeholder="Например: Реестр выдач" className={inputCls} /></div>
                <div><label className="block text-xs font-semibold mb-1 opacity-80">Вставьте ссылку на сайт, реестр или документ *</label><input type="url" required value={it.url} onChange={(e) => upd(idx, { url: e.target.value })} placeholder="https://..." className={inputCls} /></div>
                <div>
                  <div className="text-xs font-semibold mb-1.5 opacity-80">Для какого бренда ссылка?</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {OPTS.map(([id, l, c]) => (
                      <button key={id} type="button" onClick={() => toggleBrand(idx, id)} className={"flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-xl border text-xs font-bold cursor-pointer " + (it.brands.includes(id) ? c + " text-white" : "border-slate-300 dark:border-slate-700 opacity-80")}>
                        {it.brands.includes(id) ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {items.length < 3 && (
              <button type="button" onClick={() => setItems([...items, NEW_ITEM()])} className={"w-full py-2 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer " + (dark ? "border-slate-700 text-[#38BDF8] hover:bg-slate-800/60" : "border-slate-400 text-[#2094C8] hover:bg-slate-100")}>
                <Plus className="w-4 h-4" /> Добавить ещё кнопку ({items.length}/3)
              </button>
            )}
            <div><label className="block text-xs font-semibold mb-1 opacity-80">От кого (необязательно)</label><input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Оставь имя, если будут вопросы по ссылке" className={inputCls} /></div>
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Комментарий (необязательно)</label><textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Куда лучше добавить или пояснение..." className={inputCls} /></div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={resetAndClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">Отменить</button><button type="submit" disabled={sending || !valid} className="px-4 py-2 rounded-xl bg-[#2094C8] hover:bg-[#1b7fa9] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Send className="w-3.5 h-3.5" /> <span>{sending ? "Отправка..." : "Отправить"}</span></button></div>
          </form>
        )}
      </div>
    </div>
  );
}
