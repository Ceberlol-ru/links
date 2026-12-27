import { TAPLINK_YUKKI, TAPLINK_WEBZAIM } from "./config";
import { LinkCard } from "./LinkCard";
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Sun, Moon, LogOut, Check, X, Edit2, Eye, EyeOff, ArrowUp, ArrowDown, Trash2, Plus, RefreshCw } from "lucide-react";
import { callPortalApi } from "./api";
import { YukkiLogo, WebzaimLogo } from "./icons";
import { LoginScreen } from "./LoginScreen";
import { AdminPanel } from "./AdminPanel";
import { SuggestModal } from "./SuggestModal";
import { DiceWidget } from "./DiceWidget";
import { StatsModal } from "./StatsModal";

const SESSION_KEY = "exec_portal_session_v2";
const getUid = () => { let u = localStorage.getItem("exec_portal_uid"); if (!u) { u = "u_" + Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem("exec_portal_uid", u); } return u; };
export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("exec_theme") === "dark");
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [adminOpen, setAdminOpen] = useState(false);
  const [confirmDelCardId, setConfirmDelCardId] = useState("");
  const [copiedUrl, setCopiedUrl] = useState("");
  const [syncToast, setSyncToast] = useState(false);
  const [externalEditLink, setExternalEditLink] = useState(null);
  const [saving, setSaving] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [suggestSending, setSuggestSending] = useState(false);

  const copyCardUrl = (e, url) => { e.preventDefault(); e.stopPropagation(); if (!url) return; navigator.clipboard.writeText(url); setCopiedUrl(url); setTimeout(() => setCopiedUrl((cur) => cur === url ? "" : cur), 1600); };
  useEffect(() => { localStorage.setItem("exec_theme", dark ? "dark" : "light"); document.documentElement.classList.toggle("dark", dark); }, [dark]);
  useEffect(() => {
    if (!session) return;
    let buf = ""; let lastT = 0;
    const map = { KeyA:"a", KeyD:"d", KeyM:"m", KeyI:"i", KeyN:"n", a:"a", d:"d", m:"m", i:"i", n:"n", ф:"a", в:"d", ь:"m", ш:"i", т:"n" };
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const ch = map[e.code] || map[(e.key || "").toLowerCase()];
      if (!ch) return;
      const now = Date.now();
      buf = (now - lastT > 2000 ? "" : buf) + ch;
      lastT = now;
      if (buf.endsWith("admin")) { buf = ""; setAdminOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  useEffect(() => {
    if (!session?.userPassword) return;
    const sync = () => {
      if (document.hidden) return;
      callPortalApi({ action: "login", password: session.userPassword, uid: getUid() }).then((r) => {
        setSession((prev) => {
          if (!prev) return null;
          const oldL = JSON.stringify(prev?.data?.links || []);
          const newL = JSON.stringify(r.data?.links || []);
          if (oldL !== newL) { setSyncToast(true); setTimeout(() => setSyncToast(false), 5800); }
          const n = { data: r.data, userPassword: r.userPassword || prev.userPassword, suggestions: r.suggestions || [], stats: r.stats || {} };
          localStorage.setItem(SESSION_KEY, JSON.stringify(n));
          return n;
        });
      }).catch((e) => { if ((e.message || "").includes("ноунейм")) { localStorage.removeItem(SESSION_KEY); setSession(null); } });
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [session?.userPassword]);

  const handleLogin = useCallback(async (password) => {
    setLoading(true); setError("");
    try {
      const res = await callPortalApi({ action: "login", password, uid: getUid() });
      const next = { data: res.data, userPassword: res.userPassword || password, suggestions: res.suggestions || [], stats: res.stats || {} };
      setSession(next); localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch { setError("Похоже ты ноунейм - закрой вкладку"); } finally { setLoading(false); }
  }, []);

  const handleSaveData = async (nextData, nextUserPass) => {
    setSaving(true);
    try {
      await callPortalApi({ action: "save", authPassword: session.userPassword, data: nextData, newUserPassword: nextUserPass });
      setSession((prev) => { const u = { ...prev, data: nextData, userPassword: nextUserPass || prev.userPassword }; localStorage.setItem(SESSION_KEY, JSON.stringify(u)); return u; });
    } catch (err) { alert(err.message || "Ошибка сохранения"); } finally { setSaving(false); }
  };
  const moveCardInGroup = (e, lnk, dir) => {
    e.preventDefault(); e.stopPropagation();
    const all = (session.data.links || []).slice();
    const sameGroupIdxs = [];
    all.forEach((item, idx) => { if (item.groupId === lnk.groupId) sameGroupIdxs.push(idx); });
    const pos = sameGroupIdxs.indexOf(all.findIndex((x) => x.id === lnk.id));
    const targetPos = pos + dir;
    if (pos === -1 || targetPos < 0 || targetPos >= sameGroupIdxs.length) return;
    const i1 = sameGroupIdxs[pos]; const i2 = sameGroupIdxs[targetPos];
    const tmp = all[i1]; all[i1] = all[i2]; all[i2] = tmp;
    handleSaveData({ ...session.data, links: all }, session.userPassword);
  };

  const toggleCardHidden = (e, lnk) => {
    e.preventDefault(); e.stopPropagation();
    const nextLinks = (session.data.links || []).map((x) => x.id === lnk.id ? { ...x, hidden: !x.hidden } : x);
    handleSaveData({ ...session.data, links: nextLinks }, session.userPassword);
  };

  const deleteCard = (e, lnk) => {
    e.preventDefault(); e.stopPropagation();
    if (confirmDelCardId !== lnk.id) {
      setConfirmDelCardId(lnk.id);
      setTimeout(() => setConfirmDelCardId((c) => c === lnk.id ? "" : c), 3000);
      return;
    }
    setConfirmDelCardId("");
    const nextLinks = (session.data.links || []).filter((x) => x.id !== lnk.id);
    handleSaveData({ ...session.data, links: nextLinks }, session.userPassword);
  };

  const handleSuggestSubmit = async (suggestion) => {
    setSuggestSending(true);
    try {
      const res = await callPortalApi({ action: "suggest", authPassword: session.userPassword, suggestion });
      setSession((prev) => { const u = { ...prev, suggestions: res.suggestions || [] }; localStorage.setItem(SESSION_KEY, JSON.stringify(u)); return u; });
      return true;
    } catch (err) { alert(err.message || "Ошибка отправки"); return false; } finally { setSuggestSending(false); }
  };

  const handleDeleteSuggestion = async (id) => {
    try {
      const res = await callPortalApi({ action: "delete_suggestion", authPassword: session.userPassword, id });
      setSession((prev) => { const u = { ...prev, suggestions: res.suggestions || [] }; localStorage.setItem(SESSION_KEY, JSON.stringify(u)); return u; });
    } catch (err) { alert(err.message || "Ошибка удаления"); }
  };

  const handleResetStats = async (mode) => {
    try {
      const r = await callPortalApi({ action: "reset_stats", authPassword: session.userPassword, mode });
      setSession((prev) => { const u = { ...prev, stats: r.stats || {} }; localStorage.setItem(SESSION_KEY, JSON.stringify(u)); return u; });
    } catch (e) { alert(e.message || "Ошибка"); }
  };

  const trackClick = (linkId) => {
    if (!session?.userPassword || !linkId) return;
    callPortalApi({ action: "track", authPassword: session.userPassword, type: "click", linkId }).then((r) => { if (r.stats) setSession((p) => p ? { ...p, stats: r.stats } : p); }).catch(() => {});
  };

  const openCardEdit = (e, lnk) => { e.preventDefault(); e.stopPropagation(); setAdminOpen(true); setExternalEditLink(lnk); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const filteredGroups = useMemo(() => {
    if (!session || !session.data) return [];
    const q = query.trim().toLowerCase();
    const groups = session.data.groups || [];
    const links = session.data.links || [];
    return groups.map((g) => {
      const items = links.filter((l) => {
        if (l.groupId !== g.id) return false;
        if (l.hidden && !adminOpen) return false;
        if (brandFilter !== "all") {
          const m = l.mode || "single";
          const b1Arr = Array.isArray(l.brands) ? l.brands : [l.brand];
          const b2Arr = m !== "single" ? (Array.isArray(l.secondBrands) ? l.secondBrands : [l.secondBrand || "webzaim"]) : [];
          const b3Arr = m === "triple" ? (Array.isArray(l.thirdBrands) ? l.thirdBrands : [l.thirdBrand || "akdm"]) : [];
          const arr = b1Arr.concat(b2Arr, b3Arr);
          if (!arr.includes(brandFilter) && !arr.includes("common")) return false;
        }
        if (!q) return true;
        return l.title.toLowerCase().includes(q) || (l.subtitle || "").toLowerCase().includes(q);
      });
      return { ...g, items };
    }).filter((g) => g.items.length > 0);
  }, [session, query, brandFilter, adminOpen]);

  useEffect(() => {
    const q = query.trim();
    if (!session?.userPassword || q.length < 2) return;
    const t = setTimeout(() => { callPortalApi({ action: "track", authPassword: session.userPassword, type: "search", query: q, empty: filteredGroups.length === 0 }).then((r) => { if (r.stats) setSession((p) => p ? { ...p, stats: r.stats } : p); }).catch(() => {}); }, 1200);
    return () => clearTimeout(t);
  }, [query]);

  if (!session) return <LoginScreen onLogin={handleLogin} loading={loading} error={error} dark={dark} toggleDark={() => setDark(!dark)} />;
  return (
    <div className={"min-h-screen py-6 px-4 " + (dark ? "bg-neutral-900 text-slate-100" : "bg-slate-200/80 text-neutral-800")}>
      <div className="max-w-[680px] mx-auto">
        <header className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5"><YukkiLogo className="w-8 h-8 rounded-lg" /><WebzaimLogo className="w-8 h-8 rounded-lg" /></div>
            <div><h1 className="text-base font-bold leading-tight">Ссылки для руководителей</h1><p className={"text-[11px] font-semibold " + (dark ? "text-slate-400" : "text-slate-600")}>ЮККИ • ВЕБЗАЙМ</p></div>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setSuggestOpen(true)} className={"h-[34px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-200 hover:bg-neutral-700" : "bg-white border-slate-300 text-neutral-600 hover:bg-slate-50")}><Plus className="w-3.5 h-3.5 text-[#2094C8]" /> Добавить ссылку</button>
            <button type="button" onClick={() => setDark(!dark)} className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-200" : "bg-white border-slate-300 text-neutral-600")}>{dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}</button>
            <button type="button" onClick={() => { localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem("exec_brand_tip_seen"); setSession(null); setAdminOpen(false); }} title="Выйти" className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-neutral-800 border-neutral-700 text-slate-400 hover:text-rose-400" : "bg-white border-slate-300 text-slate-500 hover:text-rose-600")}><LogOut className="w-4 h-4" /></button>
          </div>
        </header>

        {adminOpen && <AdminPanel data={session.data} userPassword={session.userPassword} onSave={handleSaveData} onClose={() => setAdminOpen(false)} saving={saving} dark={dark} externalEditLink={externalEditLink} onClearExternalEdit={() => setExternalEditLink(null)} suggestions={session.suggestions || []} onDeleteSuggestion={handleDeleteSuggestion} onOpenStats={() => setStatsOpen(true)} />}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Быстрый поиск по разделам и ссылкам..." className={"w-full pl-10 pr-9 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-neutral-800 border-neutral-700 text-white focus:border-[#38BDF8]" : "bg-white border-slate-300 text-neutral-800 focus:border-[#2094C8]")} />
            {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>}
          </div>
          <div className={"flex items-center p-1 rounded-xl border shrink-0 " + (dark ? "bg-neutral-800 border-neutral-700" : "bg-white border-slate-300")}>
            {[{ id: "all", label: "Все" }, { id: "yukki", label: "ЮККИ" }, { id: "webzaim", label: "ВЕБЗАЙМ" }, { id: "akdm", label: "АКДМ" }].map((f) => (
              <button key={f.id} type="button" onClick={() => setBrandFilter(f.id)} className={"px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer " + (brandFilter === f.id ? (f.id === "yukki" ? "bg-[#F4485E] text-white" : f.id === "akdm" ? "bg-[#1A78A8] text-white" : f.id === "all" ? "bg-[#64748B] text-white" : "bg-[#2094C8] text-white") : "opacity-70 hover:opacity-100")}>{f.label}</button>
            ))}
          </div>
        </div>

        <main className="space-y-5">
          {filteredGroups.map((grp, gIdx) => (
            <section key={grp.id}>
              <h2 className={"text-xs font-bold uppercase tracking-wider mb-2.5 px-1 " + (dark ? "text-slate-400" : "text-slate-600")}>{grp.title}</h2>
              <div className="space-y-2.5">
                {grp.items.map((lnk, lIdx) => {
                  const cCls = dark ? "p-1.5 rounded-lg bg-neutral-800/90 border border-neutral-600 text-slate-200 hover:bg-neutral-700 cursor-pointer" : "p-1.5 rounded-lg bg-white/95 border border-slate-300 text-neutral-700 hover:bg-slate-100 cursor-pointer";
                  const ctrls = adminOpen && (
                    <div className="flex items-center gap-1 shrink-0 lg:absolute lg:left-full lg:ml-3 lg:top-1/2 lg:-translate-y-1/2">
                      <button type="button" onClick={(e) => moveCardInGroup(e, lnk, -1)} className={cCls}><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => moveCardInGroup(e, lnk, 1)} className={cCls}><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => toggleCardHidden(e, lnk)} className={cCls}>{lnk.hidden ? <EyeOff className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5" />}</button>
                      <button type="button" onClick={(e) => openCardEdit(e, lnk)} className={cCls}><Edit2 className="w-3.5 h-3.5 text-[#2094C8]" /></button>
                      <button type="button" onClick={(e) => deleteCard(e, lnk)} className={confirmDelCardId === lnk.id ? "p-1.5 rounded-lg bg-rose-600 text-white cursor-pointer" : cCls}>{confirmDelCardId === lnk.id ? <span className="px-1 text-[10px] font-bold">Точно?</span> : <Trash2 className="w-3.5 h-3.5 text-rose-500" />}</button>
                    </div>
                  );
                  return <LinkCard brandFilter={brandFilter} onSelectBrand={(b) => setBrandFilter(brandFilter === b ? "all" : b)} onTrackClick={trackClick} key={lnk.id} lnk={lnk} adminControls={ctrls} copiedUrl={copiedUrl} onCopy={copyCardUrl} dark={dark} isFirstCard={gIdx === 0 && lIdx === 0} />;
                })}
              </div>
            </section>
          ))}
          {filteredGroups.length === 0 && <div className="text-center py-10 text-sm opacity-60">Ничего не найдено</div>}
        </main>
      </div>
      <div className={"fixed bottom-3 left-4 z-20 text-[11px] select-none " + (dark ? "text-slate-400" : "text-slate-600")}>Создал и редактирует: Григорьев Сергей</div>
      <StatsModal open={statsOpen} onClose={() => setStatsOpen(false)} stats={session.stats} links={session.data?.links || []} onResetStats={handleResetStats} dark={dark} />
      <SuggestModal open={suggestOpen} onClose={() => setSuggestOpen(false)} onSubmit={handleSuggestSubmit} sending={suggestSending} dark={dark} />
      {copiedUrl && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 border border-emerald-400/40"><Check className="w-3.5 h-3.5" /> Ссылка скопирована</div>}
      <div className={"pointer-events-none fixed top-4 right-4 z-50 px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all duration-300 " + (syncToast ? "opacity-100 translate-y-0 " : "opacity-0 -translate-y-2 ") + (dark ? "bg-neutral-800 border-neutral-600 text-slate-100" : "bg-white border-slate-300 text-neutral-700")}><RefreshCw className="w-3.5 h-3.5 text-[#2094C8] shrink-0" /><span>Обновил страницу. Появились новые ссылки.</span></div>
      <div className="fixed right-0 top-24 z-30 flex flex-col gap-2"><a href={TAPLINK_YUKKI} target="_blank" rel="noopener noreferrer" title="Перейти в Taplink ЮККИ" style={{ backgroundColor: "#F4485E" }} className="group flex items-center gap-1.5 pl-2 pr-2 py-1.5 rounded-l-xl text-white translate-x-7 hover:translate-x-0 transition-transform duration-150"><YukkiLogo className="w-6 h-6 rounded-md shrink-0 border border-white/40" /><span className="hidden sm:inline text-xs font-bold">Taplink</span></a><a href={TAPLINK_WEBZAIM} target="_blank" rel="noopener noreferrer" title="Перейти в Taplink ВЕБЗАЙМ" style={{ backgroundColor: "#2094C8" }} className="group flex items-center gap-1.5 pl-2 pr-2 py-1.5 rounded-l-xl text-white translate-x-7 hover:translate-x-0 transition-transform duration-150"><WebzaimLogo className="w-6 h-6 rounded-md shrink-0" /><span className="hidden sm:inline text-xs font-bold">Taplink</span></a></div>
      <DiceWidget dark={dark} />
    </div>
  );
}
