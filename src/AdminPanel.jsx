import React, { useState, useEffect } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Save, X, KeyRound, FolderPlus, Check, CheckSquare, Square, Columns2, Eye, EyeOff, Inbox, ArrowUpRight, Copy, ChevronDown, ChevronRight, BarChart3 } from "lucide-react";
import { BRANDS, COLOR_PRESETS, TEXT_COLOR_PRESETS, getBrandColor, getTextColor } from "./api";
import { ICON_NAMES, DynamicIcon } from "./icons";

const EMPTY_FORM = {
  mode: "single", hidden: false, groupId: "", brand: "yukki", color: "#F4485E", tone: 85, textColor: "#FFFFFF",
  title: "", subtitle: "", url: "", icon: "BarChart3",
  secondBrand: "webzaim", secondBrands: ["webzaim"], secondColor: "#2094C8", secondTone: 85, secondTextColor: "#FFFFFF", secondUrl: "", thirdBrand: "akdm", thirdBrands: ["akdm"], thirdColor: "#334155", thirdTone: 85, thirdTextColor: "#FFFFFF", thirdUrl: ""
};

export function AdminPanel({ data, userPassword, onSave, onClose, saving, dark, externalEditLink, onClearExternalEdit, suggestions = [], onDeleteSuggestion, onOpenStats }) {
  const [groups, setGroups] = useState(data.groups || []);
  const [newUserPass, setNewUserPass] = useState(userPassword || "");
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [editingLinkId, setEditingLinkId] = useState(null);
  const [sugOpen, setSugOpen] = useState(false);
  const [histOpen, setHistOpen] = useState(false);
  const [pendingSug, setPendingSug] = useState(null);
  const [groupsOpen, setGroupsOpen] = useState(false);
  const [passOpen, setPassOpen] = useState(false);
  const [copiedId, setCopiedId] = useState("");
  const [confirmDelId, setConfirmDelId] = useState("");
  const copySugUrl = (id, url) => { navigator.clipboard.writeText(url); setCopiedId(id); setTimeout(() => setCopiedId(""), 1500); };
  const [linkForm, setLinkForm] = useState(EMPTY_FORM);

  useEffect(() => { setGroups(data.groups || []); }, [data.groups]);

  useEffect(() => {
    if (externalEditLink) {
      startEditLink(externalEditLink);
      if (onClearExternalEdit) onClearExternalEdit();
    }
  }, [externalEditLink]);

  const cardCls = dark ? "bg-neutral-800 border-neutral-700" : "bg-white border-slate-300";
  const inputCls = "w-full px-3 py-2 rounded-lg border text-sm outline-none " + (dark ? "bg-neutral-900 border-neutral-700 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-neutral-800 focus:border-[#2094C8]");

  const addGroup = () => { const t = newGroupTitle.trim(); if (!t) return; setGroups([...groups, { id: "grp_" + Date.now(), title: t }]); setNewGroupTitle(""); };
  const moveItem = (arr, idx, dir) => { const next = idx + dir; if (next < 0 || next >= arr.length) return arr; const c = arr.slice(); const t = c[idx]; c[idx] = c[next]; c[next] = t; return c; };
  const removeGroup = (id) => { setGroups(groups.filter((g) => g.id !== id)); };
  const startNewLink = (groupId) => { setPendingSug(null); setEditingLinkId("NEW"); setLinkForm({ ...EMPTY_FORM, groupId: groupId || (groups[0] && groups[0].id) || "" }); };
  const startEditLink = (lnk) => {
    const c1 = getBrandColor(lnk.brand, lnk.color, 100); const b2 = lnk.secondBrand || "webzaim"; const c2 = getBrandColor(b2, lnk.secondColor, 100); const b3 = lnk.thirdBrand || "akdm"; const c3 = getBrandColor(b3, lnk.thirdColor, 100);
    setEditingLinkId(lnk.id);
    setLinkForm({
      ...EMPTY_FORM, ...lnk,
      mode: lnk.mode || "single", hidden: Boolean(lnk.hidden),
      brands: Array.isArray(lnk.brands) ? lnk.brands : [lnk.brand || "yukki"], color: c1, tone: typeof lnk.tone === "number" ? lnk.tone : 85, textColor: getTextColor(lnk.brand, lnk.textColor, c1),
      secondBrand: b2, secondBrands: Array.isArray(lnk.secondBrands) ? lnk.secondBrands : [b2], secondColor: c2, secondTone: typeof lnk.secondTone === "number" ? lnk.secondTone : 85, secondTextColor: getTextColor(b2, lnk.secondTextColor, c2),
      secondUrl: lnk.secondUrl || "", thirdBrands: Array.isArray(lnk.thirdBrands) ? lnk.thirdBrands : [b3], thirdUrl: lnk.thirdUrl || ""
    });
  };

  const applySuggestion = (s) => {
    const cleanTitle = (s.title || "").split(" || ")[0].trim();
    const urls = (s.url || "").split(" || ").map((x) => x.trim()).filter(Boolean);
    const bParts = (s.brand || "common").split(" || ");
    const b1 = (bParts[0] || "common").split(",").filter(Boolean);
    const b2 = (bParts[1] || "webzaim").split(",").filter(Boolean);
    const b3 = (bParts[2] || "akdm").split(",").filter(Boolean);
    const mode = urls.length >= 3 ? "triple" : (urls.length === 2 ? "double" : "single");
    setPendingSug(s); setEditingLinkId("NEW");
    setLinkForm({ ...EMPTY_FORM, mode, groupId: (groups[0] && groups[0].id) || "", brand: (BRANDS[b1[0]] || BRANDS.common).id, brands: b1, title: cleanTitle, subtitle: "", url: urls[0] || "", secondBrand: (BRANDS[b2[0]] || BRANDS.webzaim).id, secondBrands: b2, secondUrl: urls[1] || "", thirdBrand: (BRANDS[b3[0]] || BRANDS.akdm).id, thirdBrands: b3, thirdUrl: urls[2] || "" });
    setSugOpen(false);
  };
  const toggleBrandArr = (field, fallbackField, id) => {
    const cur = Array.isArray(linkForm[field]) ? linkForm[field] : [linkForm[fallbackField] || "yukki"];
    const next = cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : cur.concat(id);
    setLinkForm({ ...linkForm, [field]: next, [fallbackField]: next[0] });
  };
  const saveLinkForm = async () => {
    if (saving || !linkForm.title.trim() || !linkForm.url.trim()) return;
    const clean = { ...linkForm, title: linkForm.title.trim(), subtitle: (linkForm.subtitle || "").trim(), url: linkForm.url.trim(), secondUrl: (linkForm.secondUrl || "").trim(), thirdUrl: (linkForm.thirdUrl || "").trim() };
    const curLinks = data.links || [];
    const nextLinks = editingLinkId === "NEW" ? [...curLinks, { ...clean, id: "lnk_" + Date.now() }] : curLinks.map((l) => l.id === editingLinkId ? clean : l);
    const hist=data.acceptedSuggestions||[];const nextHist=pendingSug?[{id:"acc_"+Date.now(),title:clean.title,author:pendingSug.author||"",url:pendingSug.url||"",acceptedAt:new Date().toLocaleString("ru-RU",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})},...hist].slice(0,30):hist;const delId=pendingSug?.id;setPendingSug(null);setEditingLinkId(null);await onSave({groups,links:nextLinks,acceptedSuggestions:nextHist},newUserPass.trim());if(delId&&onDeleteSuggestion)await onDeleteSuggestion(delId);
  };
  return (
    <div className={"rounded-2xl border p-4 mb-6 " + cardCls}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-neutral-700">
        <div className="font-bold text-base">Режим администратора</div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onSave({ groups, links: (data.links || []).filter(l => groups.some(g => g.id === l.groupId)), acceptedSuggestions: data.acceptedSuggestions || [] }, newUserPass.trim())} disabled={saving} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"><Save className="w-3.5 h-3.5" /><span>{saving ? "Сохранение..." : "Сохранить"}</span></button>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-neutral-600 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="mb-3 pb-2 border-b border-slate-200 dark:border-neutral-700">
        <button type="button" onClick={() => setPassOpen(!passOpen)} className="w-full flex items-center justify-between text-xs font-semibold py-1 opacity-85 hover:opacity-100 cursor-pointer"><span className="flex items-center gap-1.5">{passOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />} <KeyRound className="w-3.5 h-3.5" /> Пароль входа для руководителей</span><span className="text-[11px] opacity-60">{passOpen ? "Скрыть" : "Показать"}</span></button>
        {passOpen && <div className="mt-2"><input type="text" value={newUserPass} onChange={(e) => setNewUserPass(e.target.value)} className={inputCls} /></div>}
      </div>
      <div className="mb-4">
        <button type="button" onClick={() => setGroupsOpen(!groupsOpen)} className="w-full flex items-center justify-between text-xs font-semibold py-1 opacity-85 hover:opacity-100 cursor-pointer"><span className="flex items-center gap-1.5">{groupsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />} Разделы (группы) ({groups.length})</span><span className="text-[11px] opacity-60">{groupsOpen ? "Свернуть" : "Развернуть"}</span></button>
        {groupsOpen && <div className="mt-2"><div className="space-y-1.5 mb-2">{groups.map((g, idx) => (<div key={g.id} className={"flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-sm " + (dark ? "bg-neutral-900 border-neutral-700" : "bg-slate-50 border-slate-300")}><input type="text" value={g.title} onChange={(e) => setGroups(groups.map((x) => x.id === g.id ? { ...x, title: e.target.value } : x))} className="flex-1 bg-transparent outline-none text-sm font-medium" /><button type="button" onClick={() => setGroups(moveItem(groups, idx, -1))} className="p-1 opacity-70"><ArrowUp className="w-3.5 h-3.5" /></button><button type="button" onClick={() => setGroups(moveItem(groups, idx, 1))} className="p-1 opacity-70"><ArrowDown className="w-3.5 h-3.5" /></button><button type="button" onClick={() => removeGroup(g.id)} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button></div>))}</div>
        <div className="flex gap-2"><input type="text" value={newGroupTitle} onChange={(e) => setNewGroupTitle(e.target.value)} placeholder="Новый раздел..." className={inputCls} /><button type="button" onClick={addGroup} className="px-3 py-2 rounded-lg bg-[#2094C8] text-white text-xs font-medium flex items-center gap-1 shrink-0 cursor-pointer"><FolderPlus className="w-3.5 h-3.5" /> Добавить</button></div></div>}
      </div>
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-neutral-700"><div className="flex items-center gap-2">
        <button type="button" onClick={() => setSugOpen(!sugOpen)} className={"relative px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer " + (sugOpen ? "bg-[#2094C8] text-white border-[#2094C8]" : (dark ? "border-neutral-600 bg-neutral-900" : "border-slate-300 bg-slate-50"))}>
          <Inbox className="w-3.5 h-3.5" /> Предложения
          {suggestions.length > 0 && <span className="px-1.5 py-0.5 rounded-full bg-[#F4485E] text-white text-[10px] font-extrabold leading-none">{suggestions.length}</span>}
        </button><button type="button" onClick={onOpenStats} className={"px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 cursor-pointer "+(dark?"border-neutral-600 bg-neutral-900 hover:bg-neutral-700":"border-slate-300 bg-slate-50 hover:bg-slate-100")}><BarChart3 className="w-3.5 h-3.5 text-[#2094C8]"/> Статистика</button></div>{groups.length > 0 && <button type="button" onClick={() => startNewLink(groups[0].id)} className="px-3 py-1.5 rounded-lg bg-[#F4485E] text-white text-xs font-medium flex items-center gap-1 cursor-pointer shrink-0"><Plus className="w-3.5 h-3.5" /> Новая ссылка</button>}
      </div>
      {sugOpen && (
        <div className={"mt-3 p-3 rounded-xl border space-y-2 max-h-[360px] overflow-y-auto " + (dark ? "bg-neutral-900 border-neutral-600" : "bg-slate-50 border-slate-300")}>
          <div className="text-xs font-bold">Поступившие предложения ({suggestions.length})</div>
          {suggestions.length === 0 ? <div className="text-xs opacity-60 py-2">Новых предложений пока нет</div> : suggestions.map((s) => {
            const urls=(s.url||"").split(" || ").filter(Boolean);const bParts=(s.brand||"common").split(" || ");const modeLbl=urls.length>=3?"Тройная":(urls.length===2?"Двойная":"");return(<div key={s.id} className={"p-3 rounded-xl border text-xs space-y-2 "+(dark?"bg-neutral-800 border-neutral-700":"bg-white border-slate-200")}><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-1.5 min-w-0 flex-wrap"><span className="font-bold text-sm truncate">{(s.title||"").split(" || ")[0]}</span>{modeLbl&&<span className="px-1.5 py-0.5 rounded bg-[#2094C8]/15 text-[#2094C8] text-[10px] font-bold">{modeLbl}</span>}{s.author&&<span className="font-semibold text-[#F4485E] dark:text-[#FB7185]">• {s.author}</span>}</div><span className="text-[10px] opacity-50 shrink-0">{s.createdAt}</span></div><div className="space-y-1.5">{urls.map((u,i)=>{const bIds=(bParts[i]||bParts[0]||"common").split(",").filter(Boolean);const lbl=bIds.map(x=>(BRANDS[x]||BRANDS.common).label).join(", ");const isY=bIds.includes("yukki")&&bIds.length===1;const isC=bIds.includes("common");return(<div key={i} className="flex items-center gap-1.5 min-w-0"><span className={"px-1.5 py-0.5 rounded text-[10px] font-bold text-white shrink-0 "+(isY?"bg-[#F4485E]":(isC?"bg-slate-600":"bg-[#2094C8]"))}>{lbl}</span><a href={u} target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 font-medium hover:underline truncate flex items-center gap-1 flex-1 min-w-0">{u} <ArrowUpRight className="w-3 h-3 shrink-0"/></a><button type="button" onClick={()=>copySugUrl(s.id+"_"+i,u)} title="Скопировать ссылку" className={"p-1 rounded border shrink-0 cursor-pointer "+(copiedId===s.id+"_"+i?"border-emerald-500 text-emerald-500":"border-slate-300 dark:border-neutral-600 opacity-75 hover:opacity-100")}>{copiedId===s.id+"_"+i?<Check className="w-3 h-3"/>:<Copy className="w-3 h-3"/>}</button></div>);})}</div>{s.comment&&<div className={"px-2.5 py-1.5 rounded-lg text-[11px] opacity-85 "+(dark?"bg-neutral-900":"bg-slate-100")}>💬 {s.comment}</div>}<div className="flex justify-end gap-1.5 pt-0.5"><button type="button" onClick={()=>applySuggestion(s)} className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">В форму</button><button type="button" onClick={()=>{if(confirmDelId===s.id){setConfirmDelId("");onDeleteSuggestion&&onDeleteSuggestion(s.id);}else{setConfirmDelId(s.id);setTimeout(()=>setConfirmDelId(cur=>cur===s.id?"":cur),3000);}}} className={"px-2.5 py-1 rounded-lg font-semibold cursor-pointer "+(confirmDelId===s.id?"bg-rose-600 text-white":"bg-rose-500/15 text-rose-500 hover:bg-rose-500/25")}>{confirmDelId===s.id?"Точно удалить?":"Удалить"}</button></div></div>);})}<div className="pt-2 border-t border-slate-200 dark:border-neutral-700"><button type="button" onClick={()=>setHistOpen(!histOpen)} className="w-full flex items-center justify-between text-[11px] font-bold opacity-75 hover:opacity-100 cursor-pointer"><span>История принятых ({(data.acceptedSuggestions||[]).length})</span><span>{histOpen?"Скрыть":"Показать"}</span></button>{histOpen&&<div className="mt-2 space-y-1.5">{(data.acceptedSuggestions||[]).length===0?<div className="text-[11px] opacity-55">История пуста</div>:(data.acceptedSuggestions||[]).map(h=><div key={h.id} className={"px-2.5 py-1.5 rounded-lg border text-[11px] flex items-center justify-between gap-2 "+(dark?"bg-neutral-800 border-neutral-700":"bg-white border-slate-200")}><div className="min-w-0 truncate"><span className="font-bold">{h.title}</span>{h.author&&<span className="opacity-70"> • {h.author}</span>}</div><span className="text-[10px] opacity-50 shrink-0">{h.acceptedAt}</span></div>)}</div>}</div></div>)}
      {editingLinkId && (
        <div className={"mt-3 p-3 rounded-xl border space-y-2.5 " + (dark ? "bg-neutral-900 border-neutral-600" : "bg-slate-50 border-slate-300")}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold">{editingLinkId === "NEW" ? "Добавление ссылки" : "Редактирование ссылки"}</span>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => setLinkForm({ ...linkForm, hidden: !linkForm.hidden })} className={"px-2 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer " + (linkForm.hidden ? "bg-amber-500 text-white border-amber-500" : "border-slate-300 dark:border-neutral-600 opacity-80")}>{linkForm.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} {linkForm.hidden ? "Скрыта" : "Видна"}</button>
              <button type="button" onClick={() => setLinkForm({ ...linkForm, mode: linkForm.mode === "single" ? "double" : (linkForm.mode === "double" ? "triple" : "single") })} className={"px-2 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer " + (linkForm.mode === "double" ? "bg-[#2094C8] text-white border-[#2094C8]" : "border-slate-300 dark:border-neutral-600 opacity-80")}><Columns2 className="w-3.5 h-3.5" /> {linkForm.mode === "triple" ? "Тройная (3)" : (linkForm.mode === "double" ? "Двойная (2)" : "Одинарная (1)")}</button>
            </div>
          </div>
          <select value={linkForm.groupId} onChange={(e) => setLinkForm({ ...linkForm, groupId: e.target.value })} className={inputCls}>{groups.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
          <input type="text" value={linkForm.title} onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })} placeholder="Заголовок кнопки" className={inputCls} />
          <input type="text" value={linkForm.subtitle} onChange={(e) => setLinkForm({ ...linkForm, subtitle: e.target.value })} placeholder="Подзаголовок / описание" className={inputCls} />
          <div className={"p-2.5 rounded-lg border space-y-2 " + (dark ? "border-neutral-700 bg-neutral-800/60" : "border-slate-300 bg-white")}>
            <div className="text-[11px] font-bold opacity-75">{linkForm.mode === "double" ? "Левая кнопка" : "Бренд, цвет кнопки и текста"}</div>
            <div className="grid grid-cols-4 gap-1.5">{Object.values(BRANDS).map((b) => (<button key={b.id} type="button" onClick={() => toggleBrandArr("brands", "brand", b.id)} className={"py-1.5 px-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer " + ((linkForm.brands || [linkForm.brand]).includes(b.id) ? "bg-[#2094C8] text-white border-transparent" : "opacity-75 border-slate-300 dark:border-neutral-600")}>{(linkForm.brands || [linkForm.brand]).includes(b.id) ? <CheckSquare className="w-3 h-3 shrink-0" /> : <Square className="w-3 h-3 shrink-0" />}{b.label}</button>))}</div>
            <div className="flex items-center gap-1.5 flex-wrap">{COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, color: c.hex, textColor: c.hex === "#FFFFFF" ? "#0F172A" : "#FFFFFF" })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.color === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.color} onChange={(e) => setLinkForm({ ...linkForm, color: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.color} onChange={(e) => setLinkForm({ ...linkForm, color: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-neutral-600" /></div>
            <div className="flex items-center gap-2 text-[11px]"><span className="opacity-70 shrink-0">Яркость тона ({linkForm.tone}%):</span><input type="range" min="35" max="100" value={linkForm.tone} onChange={(e) => setLinkForm({ ...linkForm, tone: Number(e.target.value) })} className="flex-1 accent-[#2094C8]" /></div>
            <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[10px] opacity-70 mr-1">Текст:</span>{TEXT_COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, textColor: c.hex })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-5 h-5 rounded cursor-pointer border " + (linkForm.textColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.textColor} onChange={(e) => setLinkForm({ ...linkForm, textColor: e.target.value })} className="w-6 h-5 rounded cursor-pointer bg-transparent border-0" /></div>
            <input type="url" value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })} placeholder="URL ссылки (https://...)" className={inputCls} />
          </div>
          {(linkForm.mode === "double" || linkForm.mode === "triple") && (
            <div className={"mt-3 p-2.5 rounded-lg border-2 space-y-2 " + (dark ? "border-neutral-700 bg-neutral-800/60" : "border-slate-300 bg-white")}>
              <div className="text-[11px] font-bold opacity-75">Правая кнопка (2-й бренд)</div>
              <div className="grid grid-cols-4 gap-1.5">{Object.values(BRANDS).map((b) => (<button key={b.id} type="button" onClick={() => toggleBrandArr("secondBrands", "secondBrand", b.id)} className={"py-1.5 px-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer " + ((linkForm.secondBrands || [linkForm.secondBrand]).includes(b.id) ? "bg-[#2094C8] text-white border-transparent" : "opacity-75 border-slate-300 dark:border-neutral-600")}>{(linkForm.secondBrands || [linkForm.secondBrand]).includes(b.id) ? <CheckSquare className="w-3 h-3 shrink-0" /> : <Square className="w-3 h-3 shrink-0" />}{b.label}</button>))}</div>
              <div className="flex items-center gap-1.5 flex-wrap">{COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, secondColor: c.hex, secondTextColor: c.hex === "#FFFFFF" ? "#0F172A" : "#FFFFFF" })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.secondColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.secondColor} onChange={(e) => setLinkForm({ ...linkForm, secondColor: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.secondColor} onChange={(e) => setLinkForm({ ...linkForm, secondColor: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-neutral-600" /></div>
              <div className="flex items-center gap-2 text-[11px]"><span className="opacity-70 shrink-0">Яркость тона ({linkForm.secondTone}%):</span><input type="range" min="35" max="100" value={linkForm.secondTone} onChange={(e) => setLinkForm({ ...linkForm, secondTone: Number(e.target.value) })} className="flex-1 accent-[#2094C8]" /></div>
              <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[10px] opacity-70 mr-1">Текст:</span>{TEXT_COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, secondTextColor: c.hex })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-5 h-5 rounded cursor-pointer border " + (linkForm.secondTextColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.secondTextColor} onChange={(e) => setLinkForm({ ...linkForm, secondTextColor: e.target.value })} className="w-6 h-5 rounded cursor-pointer bg-transparent border-0" /></div>
              <input type="url" value={linkForm.secondUrl} onChange={(e) => setLinkForm({ ...linkForm, secondUrl: e.target.value })} placeholder="URL второй кнопки (https://...)" className={inputCls} />
            </div>
          )}
          {linkForm.mode === "triple" && (
            <div className={"mt-3 p-2.5 rounded-lg border-2 space-y-2 " + (dark ? "border-neutral-700 bg-neutral-800/60" : "border-slate-300 bg-white")}>
              <div className="text-[11px] font-bold opacity-75">3-я кнопка (правая)</div>
              <div className="grid grid-cols-4 gap-1.5">{Object.values(BRANDS).map((b) => (<button key={b.id} type="button" onClick={() => toggleBrandArr("thirdBrands", "thirdBrand", b.id)} className={"py-1.5 px-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer " + ((linkForm.thirdBrands || [linkForm.thirdBrand]).includes(b.id) ? "bg-[#2094C8] text-white border-transparent" : "opacity-75 border-slate-300 dark:border-neutral-600")}>{(linkForm.thirdBrands || [linkForm.thirdBrand]).includes(b.id) ? <CheckSquare className="w-3 h-3 shrink-0" /> : <Square className="w-3 h-3 shrink-0" />}{b.label}</button>))}</div>
              <div className="flex items-center gap-1.5 flex-wrap">{COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, thirdColor: c.hex, thirdTextColor: c.hex === "#FFFFFF" ? "#0F172A" : "#FFFFFF" })} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.thirdColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.thirdColor} onChange={(e) => setLinkForm({ ...linkForm, thirdColor: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.thirdColor} onChange={(e) => setLinkForm({ ...linkForm, thirdColor: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-neutral-600" /></div>
              <div className="flex items-center gap-2 text-[11px]"><span className="opacity-70 shrink-0">Яркость тона ({linkForm.thirdTone}%):</span><input type="range" min="35" max="100" value={linkForm.thirdTone} onChange={(e) => setLinkForm({ ...linkForm, thirdTone: Number(e.target.value) })} className="flex-1 accent-[#2094C8]" /></div>
              <div className="flex items-center gap-1.5 flex-wrap"><span className="text-[10px] opacity-70 mr-1">Текст:</span>{TEXT_COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, thirdTextColor: c.hex })} style={{ backgroundColor: c.hex }} className={"w-5 h-5 rounded cursor-pointer border " + (linkForm.thirdTextColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.thirdTextColor} onChange={(e) => setLinkForm({ ...linkForm, thirdTextColor: e.target.value })} className="w-6 h-5 rounded cursor-pointer bg-transparent border-0" /></div>
              <input type="url" value={linkForm.thirdUrl} onChange={(e) => setLinkForm({ ...linkForm, thirdUrl: e.target.value })} placeholder="URL 3-й кнопки (https://...)" className={inputCls} />
            </div>
          )}
          <div className="flex flex-wrap gap-1.5 pt-1">{ICON_NAMES.map((ic) => (<button key={ic} type="button" onClick={() => setLinkForm({ ...linkForm, icon: ic })} className={"p-1.5 rounded-lg border cursor-pointer " + (linkForm.icon === ic ? "border-[#2094C8] bg-[#2094C8]/15 text-[#2094C8]" : "border-slate-300 dark:border-neutral-700 opacity-70")}><DynamicIcon name={ic} className="w-4 h-4" /></button>))}</div>
          <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={() => setEditingLinkId(null)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-neutral-600 text-xs">Отмена</button><button type="button" onClick={saveLinkForm} disabled={saving} className="px-3 py-1.5 rounded-lg bg-[#2094C8] text-white text-xs font-medium flex items-center gap-1 cursor-pointer"><Check className="w-3.5 h-3.5" /> Применить</button></div>
        </div>
      )}
    </div>
  );
}
