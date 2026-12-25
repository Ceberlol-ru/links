import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Search, Sun, Moon, LogOut, Copy, Check, Shield, X, Edit2, Eye, EyeOff, ArrowUp, ArrowDown, Trash2, Plus } from "lucide-react";
import { BRANDS, getBrandColor, getTextColor, getBrandBadgeStyle, callPortalApi } from "./api";
import { DynamicIcon, YukkiLogo, WebzaimLogo } from "./icons";
import { LoginScreen } from "./LoginScreen";
import { AdminPanel } from "./AdminPanel";
import { SuggestModal } from "./SuggestModal";
import { DiceWidget } from "./DiceWidget";

const SESSION_KEY = "exec_portal_session_v2";

export default function App() {
  const [dark, setDark] = useState(() => localStorage.getItem("exec_theme") === "dark");
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [adminOpen, setAdminOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState("");
  const copyCardUrl = (e, url) => { e.preventDefault(); e.stopPropagation(); if (!url) return; navigator.clipboard.writeText(url); setCopiedUrl(url); setTimeout(() => setCopiedUrl((cur) => cur === url ? "" : cur), 1600); };
  const [externalEditLink, setExternalEditLink] = useState(null);
  const [saving, setSaving] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestSending, setSuggestSending] = useState(false);

  useEffect(() => { localStorage.setItem("exec_theme", dark ? "dark" : "light"); document.documentElement.classList.toggle("dark", dark); }, [dark]);

  useEffect(() => {
    if (!session) return;
    let codes = [];
    const target = ["KeyA", "KeyD", "KeyM", "KeyI", "KeyN", "KeyN"];
    const onKey = (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (!e.code) return;
      codes = codes.concat(e.code).slice(-6);
      if (codes.length === 6 && codes.every((c, i) => c === target[i])) { codes = []; setAdminOpen(true); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session]);

  const handleLogin = useCallback(async (password) => {
    setLoading(true); setError("");
    try {
      const res = await callPortalApi({ action: "login", password });
      const next = { data: res.data, userPassword: res.userPassword || password, suggestions: res.suggestions || [] };
      setSession(next); localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch (err) { setError(err.message || "Похоже ты не ноунейм - закрой вкладку"); } finally { setLoading(false); }
  }, []);

  const handleSaveData = async (nextData, nextUserPass) => {
    setSaving(true);
    try {
      await callPortalApi({ action: "save", authPassword: session.userPassword, data: nextData, newUserPassword: nextUserPass });
      const updated = { ...session, data: nextData, userPassword: nextUserPass || session.userPassword };
      setSession(updated); localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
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
    const nextLinks = (session.data.links || []).filter((x) => x.id !== lnk.id);
    handleSaveData({ ...session.data, links: nextLinks }, session.userPassword);
  };

  const handleSuggestSubmit = async (suggestion) => {
    setSuggestSending(true);
    try {
      const res = await callPortalApi({ action: "suggest", authPassword: session.userPassword, suggestion });
      const updated = { ...session, suggestions: res.suggestions || [] };
      setSession(updated); localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
      return true;
    } catch (err) { alert(err.message || "Ошибка отправки"); return false; } finally { setSuggestSending(false); }
  };

  const handleDeleteSuggestion = async (id) => {
    try {
      const res = await callPortalApi({ action: "delete_suggestion", authPassword: session.userPassword, id });
      const updated = { ...session, suggestions: res.suggestions || [] };
      setSession(updated); localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    } catch (err) { alert(err.message || "Ошибка удаления"); }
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
        if (l.hidden && (!adminOpen || previewMode)) return false;
        if (brandFilter !== "all") { const m = l.mode || "single"; const arr = [l.brand, m !== "single" ? (l.secondBrand || "webzaim") : null, m === "triple" ? (l.thirdBrand || "akdm") : null]; if (!arr.includes(brandFilter) && !arr.includes("common")) return false; }
        if (!q) return true;
        return l.title.toLowerCase().includes(q) || (l.subtitle || "").toLowerCase().includes(q);
      });
      return { ...g, items };
    }).filter((g) => g.items.length > 0);
  }, [session, query, brandFilter, adminOpen, previewMode]);

  if (!session) {
    return <LoginScreen onLogin={handleLogin} loading={loading} error={error} dark={dark} toggleDark={() => setDark(!dark)} />;
  }

  return (
    <div className={"min-h-screen py-6 px-4 " + (dark ? "bg-slate-950 text-slate-100" : "bg-slate-200/80 text-slate-900")}>
      <div className="max-w-[680px] mx-auto">
        <header className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <YukkiLogo className="w-8 h-8 rounded-lg" />
              <WebzaimLogo className="w-8 h-8 rounded-lg" />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight">Ссылки для руководителей</h1>
              <p className={"text-[11px] font-semibold " + (dark ? "text-slate-400" : "text-slate-600")}>ЮККИ • ВЕБЗАЙМ</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setSuggestOpen(true)} className={"h-[34px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer " + (dark ? "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800" : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50")}><Plus className="w-3.5 h-3.5 text-[#2094C8]" /> Добавить ссылку</button>
            {adminOpen && <button type="button" onClick={() => setPreviewMode(!previewMode)} className={"h-[34px] px-2.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer " + (previewMode ? "bg-amber-500 text-white border-amber-500" : (dark ? "bg-slate-900 border-slate-700 text-slate-200" : "bg-white border-slate-300 text-slate-700"))}><Eye className="w-3.5 h-3.5" /> {previewMode ? "В админку" : "Предпросмотр"}</button>}
            {adminOpen && <button type="button" onClick={() => { setAdminOpen(false); setPreviewMode(false); }} title="Закрыть админку" className="p-2 rounded-lg border bg-[#2094C8] text-white border-[#2094C8] cursor-pointer"><Shield className="w-4 h-4" /></button>}
            <button type="button" onClick={() => setDark(!dark)} className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-slate-900 border-slate-800 text-slate-200" : "bg-white border-slate-300 text-slate-700")}>{dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}</button>
            <button type="button" onClick={() => { localStorage.removeItem(SESSION_KEY); setSession(null); setAdminOpen(false); setPreviewMode(false); }} title="Выйти" className={"p-2 rounded-lg border cursor-pointer " + (dark ? "bg-slate-900 border-slate-800 text-slate-400 hover:text-rose-400" : "bg-white border-slate-300 text-slate-500 hover:text-rose-600")}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </header>

        {adminOpen && !previewMode && <AdminPanel data={session.data} userPassword={session.userPassword} onSave={handleSaveData} onClose={() => setAdminOpen(false)} saving={saving} dark={dark} externalEditLink={externalEditLink} onClearExternalEdit={() => setExternalEditLink(null)} suggestions={session.suggestions || []} onDeleteSuggestion={handleDeleteSuggestion} />}

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-5">
          <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Быстрый поиск по разделам и ссылкам..." className={"w-full pl-10 pr-9 py-2 rounded-xl border text-sm outline-none " + (dark ? "bg-slate-900 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-white border-slate-300 text-slate-900 focus:border-[#2094C8]")} />
          {query && <button type="button" onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"><X className="w-4 h-4" /></button>}
          </div>
          <div className={"flex items-center p-1 rounded-xl border shrink-0 " + (dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-300")}>
            {[{ id: "all", label: "Все" }, { id: "yukki", label: "ЮККИ" }, { id: "webzaim", label: "ВЕБЗАЙМ" }, { id: "akdm", label: "АКДМ" }].map((f) => (
              <button key={f.id} type="button" onClick={() => setBrandFilter(f.id)} className={"px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer " + (brandFilter === f.id ? (f.id === "yukki" ? "bg-[#F4485E] text-white" : "bg-[#2094C8] text-white") : "opacity-70 hover:opacity-100")}>{f.label}</button>
            ))}
          </div>
        </div>
        <main className="space-y-5">
          {filteredGroups.map((grp) => (
            <section key={grp.id}>
              <h2 className={"text-xs font-bold uppercase tracking-wider mb-3.5 px-1 " + (dark ? "text-slate-400" : "text-slate-600")}>{grp.title}</h2>
              <div className="space-y-3.5">
                {grp.items.map((lnk) => {
                  const b1 = BRANDS[lnk.brand] || BRANDS.common; const c1 = getBrandColor(lnk.brand, lnk.color, lnk.tone); const t1 = getTextColor(lnk.brand, lnk.textColor, c1);
                  const ctrlBtnCls = dark ? "p-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-slate-200 hover:bg-slate-800 cursor-pointer" : "p-1.5 rounded-lg bg-white/95 border border-slate-300 text-slate-800 hover:bg-slate-100 cursor-pointer";
                  const adminControls = adminOpen && !previewMode && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={(e) => moveCardInGroup(e, lnk, -1)} title="Вверх" className={ctrlBtnCls}><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => moveCardInGroup(e, lnk, 1)} title="Вниз" className={ctrlBtnCls}><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={(e) => toggleCardHidden(e, lnk)} title={lnk.hidden ? "Показать" : "Скрыть"} className={ctrlBtnCls}>{lnk.hidden ? <EyeOff className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5" />}</button>
                      <button type="button" onClick={(e) => openCardEdit(e, lnk)} title="Редактировать" className={ctrlBtnCls}><Edit2 className="w-3.5 h-3.5 text-[#2094C8]" /></button>
                      <button type="button" onClick={(e) => deleteCard(e, lnk)} title="Удалить" className={ctrlBtnCls}><Trash2 className="w-3.5 h-3.5 text-rose-500" /></button>
                    </div>
                  );
                  if (lnk.mode === "triple") {
                    const b2 = BRANDS[lnk.secondBrand || "webzaim"] || BRANDS.webzaim; const c2 = getBrandColor(lnk.secondBrand || "webzaim", lnk.secondColor, lnk.secondTone); const t2 = getTextColor(lnk.secondBrand || "webzaim", lnk.secondTextColor, c2);
                    const b3 = BRANDS[lnk.thirdBrand || "akdm"] || BRANDS.akdm; const c3 = getBrandColor(lnk.thirdBrand || "akdm", lnk.thirdColor, lnk.thirdTone); const t3 = getTextColor(lnk.thirdBrand || "akdm", lnk.thirdTextColor, c3);
                    return (
                      <div key={lnk.id} className={"flex items-center gap-2 pt-1.5 " + (lnk.hidden ? "opacity-60" : "")}>
                        <div className="flex-1 min-w-0 flex items-stretch gap-2">
                          <div className="relative flex-1 min-w-0 transition-transform duration-150 hover:-translate-y-0.5 group">
                            <span style={getBrandBadgeStyle(lnk.brand)} className="pointer-events-none absolute -top-2.5 right-4 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b1.label}</span>
                            <a href={lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c1, color: t1, clipPath: "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" }} className="h-full flex items-center gap-2 py-2.5 px-3 pr-5 rounded-l-xl border border-black/15 transition-[filter] duration-150 group-hover:brightness-115">
                              <div style={{ backgroundColor: t1 + "22", color: t1 }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-3.5 h-3.5" /></div>
                              <div className="flex-1 min-w-0 text-center"><div className="font-semibold text-xs truncate">{lnk.title}</div>{lnk.subtitle && <p style={{ color: t1 }} className="text-[11px] opacity-85 truncate">{lnk.subtitle}</p>}</div>
                              <button type="button" onClick={(e) => copyCardUrl(e, lnk.url)} title="Скопировать ссылку" style={{ color: t1, backgroundColor: t1 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === lnk.url ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                            </a>
                          </div>
                          <div className="relative flex-1 min-w-0 transition-transform duration-150 hover:-translate-y-0.5 group" style={{ marginLeft: "-8px" }}>
                            <span style={getBrandBadgeStyle(lnk.secondBrand || "webzaim")} className="pointer-events-none absolute -top-2.5 right-4 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b2.label}</span>
                            <a href={lnk.secondUrl || lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c2, color: t2, clipPath: "polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" }} className="h-full flex items-center gap-2 py-2.5 px-5 border-y border-black/15 transition-[filter] duration-150 group-hover:brightness-115">
                              <div style={{ backgroundColor: t2 + "22", color: t2 }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-3.5 h-3.5" /></div>
                              <div className="flex-1 min-w-0 text-center"><div className="font-semibold text-xs truncate">{lnk.title}</div>{lnk.subtitle && <p style={{ color: t2 }} className="text-[11px] opacity-85 truncate">{lnk.subtitle}</p>}</div>
                              <button type="button" onClick={(e) => copyCardUrl(e, lnk.secondUrl || lnk.url)} title="Скопировать ссылку" style={{ color: t2, backgroundColor: t2 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === (lnk.secondUrl || lnk.url) ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                            </a>
                          </div>
                          <div className="relative flex-1 min-w-0 transition-transform duration-150 hover:-translate-y-0.5 group" style={{ marginLeft: "-8px" }}>
                            <span style={getBrandBadgeStyle(lnk.thirdBrand || "akdm")} className="pointer-events-none absolute -top-2.5 right-3 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b3.label}</span>
                            <a href={lnk.thirdUrl || lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c3, color: t3, clipPath: "polygon(14px 0, 100% 0, 100% 100%, 0 100%)" }} className="h-full flex items-center gap-2 py-2.5 pl-5 pr-3 rounded-r-xl border border-black/15 transition-[filter] duration-150 group-hover:brightness-115">
                              <div style={{ backgroundColor: t3 + "22", color: t3 }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-3.5 h-3.5" /></div>
                              <div className="flex-1 min-w-0 text-center"><div className="font-semibold text-xs truncate">{lnk.title}</div>{lnk.subtitle && <p style={{ color: t3 }} className="text-[11px] opacity-85 truncate">{lnk.subtitle}</p>}</div>
                              <button type="button" onClick={(e) => copyCardUrl(e, lnk.thirdUrl || lnk.url)} title="Скопировать ссылку" style={{ color: t3, backgroundColor: t3 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === (lnk.thirdUrl || lnk.url) ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                            </a>
                          </div>
                        </div>
                        {adminControls}
                      </div>
                    );
                  }
                  if (lnk.mode === "double") {
                    const b2 = BRANDS[lnk.secondBrand || "webzaim"] || BRANDS.webzaim; const c2 = getBrandColor(lnk.secondBrand || "webzaim", lnk.secondColor, lnk.secondTone); const t2 = getTextColor(lnk.secondBrand || "webzaim", lnk.secondTextColor, c2);
                    return (
                      <div key={lnk.id} className={"flex items-center gap-2 pt-1.5 " + (lnk.hidden ? "opacity-60" : "")}>
                        <div className="flex-1 min-w-0 flex items-stretch gap-2">
                          <div className="relative flex-1 min-w-0 transition-transform duration-150 hover:-translate-y-0.5 group">
                            <span style={getBrandBadgeStyle(lnk.brand)} className="pointer-events-none absolute -top-2.5 right-5 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b1.label}</span>
                            <a href={lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c1, color: t1, clipPath: "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" }} className="h-full flex items-center gap-2 py-2.5 px-3.5 pr-6 rounded-l-xl border border-black/15 transition-[filter] duration-150 group-hover:brightness-115">
                              <div style={{ backgroundColor: t1 + "22", color: t1 }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-4 h-4" /></div>
                              <div className="flex-1 min-w-0 text-center"><div className="font-semibold text-sm truncate">{lnk.title}</div>{lnk.subtitle && <p style={{ color: t1 }} className="text-xs opacity-85 truncate">{lnk.subtitle}</p>}</div>
                              <button type="button" onClick={(e) => copyCardUrl(e, lnk.url)} title="Скопировать ссылку" style={{ color: t1, backgroundColor: t1 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === lnk.url ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                            </a>
                          </div>
                          <div className="relative flex-1 min-w-0 transition-transform duration-150 hover:-translate-y-0.5 group" style={{ marginLeft: "-8px" }}>
                            <span style={getBrandBadgeStyle(lnk.secondBrand || "webzaim")} className="pointer-events-none absolute -top-2.5 right-3 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b2.label}</span>
                            <a href={lnk.secondUrl || lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c2, color: t2, clipPath: "polygon(14px 0, 100% 0, 100% 100%, 0 100%)" }} className="h-full flex items-center gap-2 py-2.5 px-3.5 pl-6 rounded-r-xl border border-black/15 transition-[filter] duration-150 group-hover:brightness-115">
                              <div style={{ backgroundColor: t2 + "22", color: t2 }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-4 h-4" /></div>
                              <div className="flex-1 min-w-0 text-center"><div className="font-semibold text-sm truncate">{lnk.title}</div>{lnk.subtitle && <p style={{ color: t2 }} className="text-xs opacity-85 truncate">{lnk.subtitle}</p>}</div>
                              <button type="button" onClick={(e) => copyCardUrl(e, lnk.secondUrl || lnk.url)} title="Скопировать ссылку" style={{ color: t2, backgroundColor: t2 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === (lnk.secondUrl || lnk.url) ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                            </a>
                          </div>
                        </div>
                        {adminControls}
                      </div>
                    );
                  }
                  const hCls = "transition-all duration-150 hover:brightness-115 hover:-translate-y-0.5";
                  return (
                    <div key={lnk.id} className={"flex items-center gap-2 pt-1.5 " + (lnk.hidden ? "opacity-60" : "")}>
                      <a href={lnk.url} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: c1, color: t1 }} className={"relative flex-1 min-w-0 group flex items-center gap-3 py-2.5 px-3.5 rounded-xl border border-black/15 " + hCls}>
                        <span style={getBrandBadgeStyle(lnk.brand)} className="pointer-events-none absolute -top-2.5 right-3 z-10 text-[9px] font-extrabold px-2 py-0.5 rounded-full leading-none ring-2 ring-slate-950">{b1.label}</span>
                        <div style={{ backgroundColor: t1 + "22", color: t1 }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-4 h-4" /></div>
                        <div className="flex-1 min-w-0 text-center">
                          <div className="flex items-center justify-center gap-1.5"><span className="font-semibold text-sm truncate">{lnk.title}</span>{lnk.hidden && <EyeOff className="w-3.5 h-3.5 opacity-80 shrink-0" />}</div>
                          {lnk.subtitle && <p style={{ color: t1 }} className="text-xs opacity-85 line-clamp-1">{lnk.subtitle}</p>}
                        </div>
                        <div className="w-8 flex items-center justify-end shrink-0"><button type="button" onClick={(e) => copyCardUrl(e, lnk.url)} title="Скопировать ссылку" style={{ color: t1, backgroundColor: t1 + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 cursor-pointer">{copiedUrl === lnk.url ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button></div>
                      </a>
                      {adminControls}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
          {filteredGroups.length === 0 && <div className="text-center py-10 text-sm opacity-60">Ничего не найдено</div>}
        </main>
      </div>
      <div className={"fixed bottom-3 left-4 z-20 text-[11px] select-none " + (dark ? "text-slate-400" : "text-slate-600")}>Создал и редактирует: Григорьев Сергей</div>
      <SuggestModal open={suggestOpen} onClose={() => setSuggestOpen(false)} onSubmit={handleSuggestSubmit} sending={suggestSending} dark={dark} />
      {copiedUrl && <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1.5 border border-emerald-400/40"><Check className="w-3.5 h-3.5" /> Ссылка скопирована</div>}
      <DiceWidget dark={dark} />
    </div>
  );
}
