import React, { useState } from "react";
import { X, Send, CheckSquare, Square } from "lucide-react";

export function SuggestModal({ open, onClose, onSubmit, sending, dark }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [brands, setBrands] = useState(["common"]);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  if (!open) return null;
  const toggle = (id) => {
    if (id === "common") return setBrands(["common"]);
    const p = brands.filter((x) => x !== "common");
    const n = p.includes(id) ? p.filter((x) => x !== id) : [...p, id];
    setBrands(n.length ? n : ["common"]);
  };

  const resetAndClose = () => {
    setTitle(""); setUrl(""); setBrands(["common"]); setAuthor(""); setComment(""); setDone(false);
    onClose();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim() || sending) return;
    const ok = await onSubmit({ title: title.trim(), url: url.trim(), brand: brands[0] || "common", brands, author: author.trim(), comment: comment.trim() });
    if (ok) { setDone(true); setTimeout(resetAndClose, 1100); }
  };
  const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-slate-950 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-[#2094C8]");
  const opts = [["yukki","ЮККИ","bg-[#F4485E] border-[#F4485E]"],["webzaim","ВЕБЗАЙМ","bg-[#2094C8] border-[#2094C8]"],["akdm","АКДМ","bg-[#2094C8] border-[#2094C8]"],["common","Общая","bg-slate-600 border-slate-600"]];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className={"w-full max-w-[440px] rounded-2xl border p-5 " + (dark ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-300 text-slate-900")}>
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-bold text-base">Предложить ссылку</h2>
          <button type="button" onClick={resetAndClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:opacity-80 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
        {done ? (
          <div className="py-8 text-center text-sm font-semibold text-emerald-500">Предложение отправлено!</div>
        ) : (
          <form onSubmit={handleSend} className="space-y-3.5">
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Название кнопки *</label><input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Реестр выдач" className={inputCls} /></div>
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Вставьте ссылку на сайт, реестр или документ *</label><input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className={inputCls} /></div>
            <div><div className="text-xs font-semibold mb-1.5 opacity-80">Для какого бренда ссылка?</div><div className="grid grid-cols-2 sm:grid-cols-4 gap-2">{opts.map(([id,l,c])=>(<button key={id} type="button" onClick={()=>toggle(id)} className={"flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl border text-xs font-bold cursor-pointer "+(brands.includes(id)?c+" text-white":"border-slate-300 dark:border-slate-700 opacity-80")}>{brands.includes(id)?<CheckSquare className="w-3.5 h-3.5"/>:<Square className="w-3.5 h-3.5"/>} {l}</button>))}</div></div>
            <div><label className="block text-xs font-semibold mb-1 opacity-80">От кого (необязательно)</label><input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Оставь имя, если будут вопросы по ссылке" className={inputCls} /></div>
            <div><label className="block text-xs font-semibold mb-1 opacity-80">Комментарий (необязательно)</label><textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Куда лучше добавить или пояснение..." className={inputCls} /></div>
            <div className="flex justify-end gap-2 pt-2"><button type="button" onClick={resetAndClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">Отменить</button><button type="submit" disabled={sending || !title.trim() || !url.trim()} className="px-4 py-2 rounded-xl bg-[#2094C8] hover:bg-[#1b7fa9] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"><Send className="w-3.5 h-3.5" /> <span>{sending ? "Отправка..." : "Отправить"}</span></button></div>
          </form>
        )}
      </div>
    </div>
  );
}
