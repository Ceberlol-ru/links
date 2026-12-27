import { TAPLINK_YUKKI, TAPLINK_WEBZAIM } from "./config";
import React, { useState, useEffect, useRef } from "react";
import { Lock, Sun, Moon, AlertCircle, Undo2 } from "lucide-react";
import { YukkiLogo, WebzaimLogo } from "./icons";

export function LoginScreen({ onLogin, loading, error, dark, toggleDark }) {
  const [pass, setPass] = useState("");
  const lastTried = useRef("");

  useEffect(() => {
    const val = pass.trim();
    if (val.length < 4 || loading || val === lastTried.current) return;
    const t = setTimeout(() => { lastTried.current = val; onLogin(val); }, 150);
    return () => clearTimeout(t);
  }, [pass, loading, onLogin]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const val = pass.trim();
    if (!val || loading) return;
    lastTried.current = val;
    onLogin(val);
  };

  return (
    <div className={"min-h-screen flex flex-col items-center justify-center px-4 pb-10 " + (dark ? "bg-neutral-900 text-slate-100" : "bg-slate-200/80 text-neutral-800")}>
      <div className="w-full max-w-[400px]">
        <div className="flex justify-end mb-3">
          <button type="button" onClick={toggleDark} className={"p-2 rounded-lg border text-sm flex items-center gap-1.5 cursor-pointer " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-200 hover:bg-neutral-700" : "bg-white border-slate-300 text-neutral-600 hover:bg-slate-50")}>
            {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>
        </div>
        <div className={"rounded-2xl border p-6 " + (dark ? "bg-neutral-800 border-neutral-700" : "bg-white border-slate-300")}>
          <div className="flex items-center justify-center gap-2.5 mb-5">
            <YukkiLogo className="w-10 h-10 rounded-xl" />
            <WebzaimLogo className="w-10 h-10 rounded-xl" />
          </div>
          <h1 className="text-xl font-bold text-center mb-1">Ссылки для руководителей</h1>
          <p className={"text-xs font-semibold text-center mb-6 " + (dark ? "text-slate-400" : "text-slate-500")}>ЮККИ • ВЕБЗАЙМ</p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={"block text-xs font-medium mb-1.5 " + (dark ? "text-slate-300" : "text-neutral-600")}>Пароль доступа</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" autoComplete="off" style={{ WebkitTextSecurity: "disc" }} value={pass} onChange={(e) => { setPass(e.target.value); if (e.target.value.trim() !== lastTried.current) lastTried.current = ""; }} placeholder="Введите пароль" autoFocus className={"w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none " + (dark ? "bg-neutral-900 border-neutral-700 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-neutral-800 focus:border-[#2094C8]")} />
              </div>
            </div>
            {loading && <p className="text-xs text-center opacity-70">Проверка пароля...</p>}
            {error && (
              <div className="flex items-center gap-2 text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </form>
        </div>
        <div className="mt-3 space-y-2">
          <a href={TAPLINK_YUKKI} style={{ backgroundColor: "#F4485E" }} className="group flex items-center gap-2.5 py-1.5 px-3 rounded-xl text-white transition-all duration-150 hover:brightness-115 hover:-translate-y-0.5">
            <YukkiLogo className="w-6 h-6 rounded-md shrink-0 border border-white/40" />
            <span className="flex-1 text-center text-xs font-semibold">Вернуться в Taplink ЮККИ</span>
            <div className="w-6 flex items-center justify-end shrink-0"><Undo2 className="w-3.5 h-3.5 opacity-0 group-hover:opacity-75 transition-opacity" /></div>
          </a>
          <a href={TAPLINK_WEBZAIM} style={{ backgroundColor: "#2094C8" }} className="group flex items-center gap-2.5 py-1.5 px-3 rounded-xl text-white transition-all duration-150 hover:brightness-115 hover:-translate-y-0.5">
            <WebzaimLogo className="w-6 h-6 rounded-md shrink-0" />
            <span className="flex-1 text-center text-xs font-semibold">Вернуться в Taplink ВЕБЗАЙМ</span>
            <div className="w-6 flex items-center justify-end shrink-0"><Undo2 className="w-3.5 h-3.5 opacity-0 group-hover:opacity-75 transition-opacity" /></div>
          </a>
        </div>
      </div>
      <div className={"fixed bottom-3 left-4 text-[11px] select-none " + (dark ? "text-slate-500" : "text-slate-500")}>Создал и редактирует: Григорьев Сергей</div>
    </div>
  );
}
