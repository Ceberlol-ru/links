import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Sun, Moon, LogOut, ExternalLink, Shield, X } from "lucide-react";
import { BRANDS, callPortalApi } from "./api";
import { DynamicIcon } from "./icons";
import { LoginScreen } from "./LoginScreen";
import { AdminPanel } from "./AdminPanel";

const SESSION_KEY = "exec_portal_session_v2";

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("exec_theme") === "dark");
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; }
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    localStorage.setItem("exec_theme", dark ? "dark" : "light");
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    if (!session) return;
    let codes = [];
    const target = ["KeyA", "KeyD", "KeyM", "KeyI", "KeyN", "KeyN"];
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!e.code) return;
      codes = codes.concat(e.code).slice(-6);
      if (codes.length === 6 && codes.every((c, i) => c === target[i])) {
        codes = [];
        setAdminOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  const handleLogin = useCallback(async (password) => {
    setLoading(true); setError("");
    try {
      const res = await callPortalApi({ action: "login", password });
      const next = { data: res.data, userPassword: res.userPassword || password };
      setSession(next);
      localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch (err) {
      setError(err.message || "Похоже ты не ноунейм - закрой вкладку");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSaveData = async (nextData, nextUserPass) => {
    setSaving(true);
    try {
      await callPortalApi({ action: "save", authPassword: session.userPassword, data: nextData, newUserPassword: nextUserPass });
      const updated = { ...session, data: nextData, userPassword: nextUserPass || session.userPassword };
      setSession(updated);
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      setAdminOpen(false);
    } catch (err) {
      alert(err.message || "Ошибка сохранения");
    } finally {
      setSaving(false);
    }
  };
  const filteredGroups = useMemo(() => {
    if (!session || !session.data) return [];
    const q = query.trim().toLowerCase();
    const groups = session.data.groups || [];
    const links = session.data.links || [];
    return groups.map((g) => {
      const items = links.filter((l) => l.groupId === g.id && (!q || l.title.toLowerCase().includes(q) || (l.subtitle || "").toLowerCase().includes(q)));
      return { ...g, items };
    }).filter((g) => g.items.length > 0);
  }, [session, query]);

  if (!session) {
    return <LoginScreen onLogin={handleLogin} loading={loading} error={error} dark={dark} toggleDark={() => setDark(!dark)} />;
  }

  return (
    <div className={"min-h-screen py-6 px-4 " + (dark ? "bg-slate-950 text-slate-100" : "bg-slate-100 text-slate-900")}>
      <div className="max-w-[560px] mx-auto">
        <header className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center -space-x-1.5">
              <span className="w-8 h-8 rounded-lg bg-[#F4485E] text-white font-bold text-sm flex items-center justify-center">Ю</span>
              <span className="w-8 h-8 rounded-lg bg-[#2094C8] text-white font-bold text-sm flex items-center justify-center">В</span>
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">Ссылки для руководителей</h1>
              <p className={"text-[11px] " + (dark ? "text-slate-400" : "text-slate-500")}>ЮККИ • Вебзайм</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {adminOpen && (
              <button type="button" onClick={() => setAdminOpen(false)} title="Закрыть админку" className="p-2 rounded-lg border bg-[#2094C8] text-white border-[#2094C8] cursor-pointer">
                <Shield className="w-4 h-4" />
              </button>
            )}
            <button type="button" onClick={() => setDark(!dark)} className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-200 text-slate-700")}>
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
            <button type="button" onClick={() => { localStorage.removeItem(SESSION_KEY); setSession(null); setAdminOpen(false); }} title="Выйти" className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400" : "bg-white border-slate-200 text-slate-500 hover:text-rose-600")}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>
        {adminOpen && (
          <AdminPanel data={session.data} userPassword={session.userPassword} onSave={handleSaveData} onClose={() => setAdminOpen(false)} saving={saving} dark={dark} />
        )}

        <div className="relative mb-6">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Быстрый поиск по разделам и ссылкам..." className={"w-full pl-10 pr-9 py-2.5 rounded-xl border text-sm outline-none " + (dark ? "bg-slate-900 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-white border-slate-200 text-slate-900 focus:border-[#2094C8]")} />
          {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>}
        </div>

        <main className="space-y-6">
          {filteredGroups.map((grp) => (
            <section key={grp.id}>
              <h2 className={"text-xs font-bold uppercase tracking-wider mb-2.5 px-1 " + (dark ? "text-slate-400" : "text-slate-500")}>{grp.title}</h2>
              <div className="space-y-2.5">
                {grp.items.map((lnk) => {
                  const b = BRANDS[lnk.brand] || BRANDS.common;
                  return (
                    <a key={lnk.id} href={lnk.url} target="_blank" rel="noopener noreferrer" className={"group flex items-center gap-3.5 p-3.5 rounded-2xl border transition-colors " + (dark ? "bg-slate-900 border-slate-800 hover:border-slate-700" : "bg-white border-slate-200 hover:border-slate-300")}>
                      <div className={"w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 " + b.lightBg + " " + b.darkBg}>
                        <DynamicIcon name={lnk.icon} className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm truncate">{lnk.title}</span>
                          {lnk.brand !== "common" && (
                            <span className={"text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 " + b.pillLight + " " + b.pillDark}>{b.label}</span>
                          )}
                        </div>
                        {lnk.subtitle && <p className={"text-xs mt-0.5 line-clamp-2 " + (dark ? "text-slate-400" : "text-slate-500")}>{lnk.subtitle}</p>}
                      </div>
                      <ExternalLink className="w-4 h-4 opacity-40 group-hover:opacity-90 shrink-0" />
                    </a>
                  );
                })}
              </div>
            </section>
          ))}
          {filteredGroups.length === 0 && (
            <div className="text-center py-10 text-sm opacity-60">Ничего не найдено</div>
          )}
        </main>
      </div>
    </div>
  );
}
