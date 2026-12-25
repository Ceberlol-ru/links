import React, { useState } from "react";
import { X, Send, CheckSquare, Square } from "lucide-react";

export function SuggestModal({ open, onClose, onSubmit, sending, dark }) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [yukki, setYukki] = useState(false);
  const [webzaim, setWebzaim] = useState(false);
  const [common, setCommon] = useState(true);
  const [author, setAuthor] = useState("");
  const [comment, setComment] = useState("");
  const [done, setDone] = useState(false);

  if (!open) return null;

  const toggleYukki = () => {
    const nextY = !yukki;
    if (nextY && webzaim) { setYukki(false); setWebzaim(false); setCommon(true); }
    else { setYukki(nextY); setCommon(!nextY && !webzaim); }
  };

  const toggleWebzaim = () => {
    const nextW = !webzaim;
    if (nextW && yukki) { setYukki(false); setWebzaim(false); setCommon(true); }
    else { setWebzaim(nextW); setCommon(!nextW && !yukki); }
  };

  const toggleCommon = () => {
    setYukki(false); setWebzaim(false); setCommon(true);
  };

  const resetAndClose = () => {
    setTitle(""); setUrl(""); setYukki(false); setWebzaim(false); setCommon(true); setAuthor(""); setComment(""); setDone(false);
    onClose();
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!title.trim() || !url.trim() || sending) return;
    const brand = yukki ? "yukki" : (webzaim ? "webzaim" : "common");
    const ok = await onSubmit({ title: title.trim(), url: url.trim(), brand, author: author.trim(), comment: comment.trim() });
    if (ok) {
      setDone(true);
      setTimeout(() => resetAndClose(), 1100);
    }
  };

  const inputCls = "w-full px-3 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-slate-950 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-[#2094C8]");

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
            <div>
              <label className="block text-xs font-semibold mb-1 opacity-80">Название кнопки *</label>
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Например: Реестр выдач" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 opacity-80">Вставьте ссылку на сайт, реестр или документ *</label>
              <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." className={inputCls} />
            </div>
            <div>
              <div className="text-xs font-semibold mb-1.5 opacity-80">Для какого бренда ссылка?</div>
              <div className="grid grid-cols-3 gap-2">
                <button type="button" onClick={toggleYukki} className={"flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer " + (yukki ? "bg-[#F4485E] text-white border-[#F4485E]" : "border-slate-300 dark:border-slate-700 opacity-80")}>
                  {yukki ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} ЮККИ
                </button>
                <button type="button" onClick={toggleWebzaim} className={"flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer " + (webzaim ? "bg-[#2094C8] text-white border-[#2094C8]" : "border-slate-300 dark:border-slate-700 opacity-80")}>
                  {webzaim ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} ВЕБЗАЙМ
                </button>
                <button type="button" onClick={toggleCommon} className={"flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-xs font-bold cursor-pointer " + (common ? "bg-slate-600 text-white border-slate-600" : "border-slate-300 dark:border-slate-700 opacity-80")}>
                  {common ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} Общая
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 opacity-80">От кого (необязательно)</label>
              <input type="text" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Оставь имя, если появится вопрос по предложенной ссылке" className={inputCls} />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1 opacity-80">Комментарий (необязательно)</label>
              <textarea rows="2" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Куда лучше добавить или пояснение..." className={inputCls} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={resetAndClose} className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium cursor-pointer">Отменить</button>
              <button type="submit" disabled={sending || !title.trim() || !url.trim()} className="px-4 py-2 rounded-xl bg-[#2094C8] hover:bg-[#1b7fa9] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer">
                <Send className="w-3.5 h-3.5" /> <span>{sending ? "Отправка..." : "Отправить"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
