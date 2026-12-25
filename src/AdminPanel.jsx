import React, { useState, useEffect } from "react";
import { Plus, Trash2, ArrowUp, ArrowDown, Save, X, KeyRound, FolderPlus, Edit2, Check, Columns2, Eye, EyeOff } from "lucide-react";
import { BRANDS, COLOR_PRESETS, TEXT_COLOR_PRESETS, getBrandColor, getTextColor } from "./api";
import { ICON_NAMES, DynamicIcon } from "./icons";

const EMPTY_FORM = { mode: "single", hidden: false, groupId: "", brand: "yukki", color: "#F4485E", textColor: "#FFFFFF", title: "", subtitle: "", url: "https://", icon: "BarChart3", secondBrand: "webzaim", secondColor: "#2094C8", secondTextColor: "#FFFFFF", secondUrl: "https://" };

export function AdminPanel({ data, userPassword, onSave, onClose, saving, dark, externalEditLink, onClearExternalEdit }) {
  const [groups, setGroups] = useState(data.groups || []);
  const [links, setLinks] = useState(data.links || []);
  const [newUserPass, setNewUserPass] = useState(userPassword || "");
  const [newGroupTitle, setNewGroupTitle] = useState("");
  const [editingLinkId, setEditingLinkId] = useState(null);
  const [linkForm, setLinkForm] = useState(EMPTY_FORM);

  useEffect(() => { if (externalEditLink) { startEditLink(externalEditLink); if (onClearExternalEdit) onClearExternalEdit(); } }, [externalEditLink]);

  const cardCls = dark ? "bg-slate-900 border-slate-800" : "bg-white border-slate-300";
  const inputCls = "w-full px-3 py-2 rounded-lg border text-sm outline-none " + (dark ? "bg-slate-950 border-slate-800 text-white focus:border-[#38BDF8]" : "bg-slate-50 border-slate-300 text-slate-900 focus:border-[#2094C8]");

  const addGroup = () => { const t = newGroupTitle.trim(); if (!t) return; setGroups([...groups, { id: "grp_" + Date.now(), title: t }]); setNewGroupTitle(""); };
  const moveItem = (arr, idx, dir) => { const next = idx + dir; if (next < 0 || next >= arr.length) return arr; const c = arr.slice(); const t = c[idx]; c[idx] = c[next]; c[next] = t; return c; };
  const removeGroup = (id) => { setGroups(groups.filter((g) => g.id !== id)); setLinks(links.filter((l) => l.groupId !== id)); };
  const startNewLink = (groupId) => { setEditingLinkId("NEW"); setLinkForm({ ...EMPTY_FORM, groupId: groupId || (groups[0] && groups[0].id) || "" }); };
  const startEditLink = (lnk) => {
    const c1 = getBrandColor(lnk.brand, lnk.color); const b2 = lnk.secondBrand || "webzaim"; const c2 = getBrandColor(b2, lnk.secondColor);
    setEditingLinkId(lnk.id);
    setLinkForm({ ...EMPTY_FORM, ...lnk, mode: lnk.mode || "single", hidden: Boolean(lnk.hidden), color: c1, textColor: getTextColor(lnk.brand, lnk.textColor, c1), secondBrand: b2, secondColor: c2, secondTextColor: getTextColor(b2, lnk.secondTextColor, c2), secondUrl: lnk.secondUrl || "https://" });
  };
  const toggleHidden = (id) => { setLinks(links.map((l) => l.id === id ? { ...l, hidden: !l.hidden } : l)); };
  const saveLinkForm = () => {
    if (!linkForm.title.trim() || !linkForm.url.trim()) return;
    const clean = { ...linkForm, title: linkForm.title.trim(), subtitle: (linkForm.subtitle || "").trim(), url: linkForm.url.trim(), secondUrl: (linkForm.secondUrl || "").trim() };
    if (editingLinkId === "NEW") setLinks([...links, { ...clean, id: "lnk_" + Date.now() }]); else setLinks(links.map((l) => l.id === editingLinkId ? clean : l));
    setEditingLinkId(null);
  };

  return (
    <div className={"rounded-2xl border p-4 mb-6 " + cardCls}>
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="font-bold text-base">Режим администратора</div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onSave({ groups, links }, newUserPass.trim())} disabled={saving} className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer"><Save className="w-3.5 h-3.5" /><span>{saving ? "Сохранение..." : "Сохранить"}</span></button>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg border border-slate-300 dark:border-slate-700 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      </div>
      <div className="mb-5"><label className="flex items-center gap-1.5 text-xs font-semibold mb-1.5 opacity-80"><KeyRound className="w-3.5 h-3.5" /> Пароль входа для руководителей</label><input type="text" value={newUserPass} onChange={(e) => setNewUserPass(e.target.value)} className={inputCls} /></div>
      <div className="mb-5">
        <div className="text-xs font-semibold mb-2 opacity-80">Разделы (группы)</div>
        <div className="space-y-1.5 mb-2">{groups.map((g, idx) => (<div key={g.id} className={"flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-sm " + (dark ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-300")}><input type="text" value={g.title} onChange={(e) => setGroups(groups.map((x) => x.id === g.id ? { ...x, title: e.target.value } : x))} className="flex-1 bg-transparent outline-none text-sm font-medium" /><button type="button" onClick={() => setGroups(moveItem(groups, idx, -1))} className="p-1 opacity-70"><ArrowUp className="w-3.5 h-3.5" /></button><button type="button" onClick={() => setGroups(moveItem(groups, idx, 1))} className="p-1 opacity-70"><ArrowDown className="w-3.5 h-3.5" /></button><button type="button" onClick={() => removeGroup(g.id)} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button></div>))}</div>
        <div className="flex gap-2"><input type="text" value={newGroupTitle} onChange={(e) => setNewGroupTitle(e.target.value)} placeholder="Новый раздел..." className={inputCls} /><button type="button" onClick={addGroup} className="px-3 py-2 rounded-lg bg-[#2094C8] text-white text-xs font-medium flex items-center gap-1 shrink-0 cursor-pointer"><FolderPlus className="w-3.5 h-3.5" /> Добавить</button></div>
      </div>
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold opacity-80">Кнопки-ссылки ({links.length})</span>
          {groups.length > 0 && <button type="button" onClick={() => startNewLink(groups[0].id)} className="px-2.5 py-1 rounded-lg bg-[#F4485E] text-white text-xs font-medium flex items-center gap-1 cursor-pointer"><Plus className="w-3.5 h-3.5" /> Новая ссылка</button>}
        </div>
        {editingLinkId && (
          <div className={"p-3 rounded-xl border mb-3 space-y-2.5 " + (dark ? "bg-slate-950 border-slate-700" : "bg-slate-50 border-slate-300")}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold">{editingLinkId === "NEW" ? "Добавление ссылки" : "Редактирование ссылки"}</span>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => setLinkForm({ ...linkForm, hidden: !linkForm.hidden })} className={"px-2 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer " + (linkForm.hidden ? "bg-amber-500 text-white border-amber-500" : "border-slate-300 dark:border-slate-700 opacity-80")}>{linkForm.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />} {linkForm.hidden ? "Скрыта" : "Видна"}</button>
                <button type="button" onClick={() => setLinkForm({ ...linkForm, mode: linkForm.mode === "double" ? "single" : "double" })} className={"px-2 py-1 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer " + (linkForm.mode === "double" ? "bg-[#2094C8] text-white border-[#2094C8]" : "border-slate-300 dark:border-slate-700 opacity-80")}>
                  <Columns2 className="w-3.5 h-3.5" /> Двойная
                </button>
              </div>
            </div>
            <select value={linkForm.groupId} onChange={(e) => setLinkForm({ ...linkForm, groupId: e.target.value })} className={inputCls}>{groups.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}</select>
            <input type="text" value={linkForm.title} onChange={(e) => setLinkForm({ ...linkForm, title: e.target.value })} placeholder="Заголовок кнопки" className={inputCls} />
            <input type="text" value={linkForm.subtitle} onChange={(e) => setLinkForm({ ...linkForm, subtitle: e.target.value })} placeholder="Подзаголовок / описание" className={inputCls} />
            <div className={"p-2.5 rounded-lg border space-y-2 " + (dark ? "border-slate-800 bg-slate-900/60" : "border-slate-300 bg-white")}>
              <div className="text-[11px] font-bold opacity-75">{linkForm.mode === "double" ? "Левая кнопка" : "Бренд, цвет кнопки и текста"}</div>
              <div className="grid grid-cols-3 gap-1.5">{Object.values(BRANDS).map((b) => (<button key={b.id} type="button" onClick={() => setLinkForm({ ...linkForm, brand: b.id, color: b.defaultColor, textColor: b.defaultTextColor })} style={linkForm.brand === b.id ? { backgroundColor: linkForm.color, color: linkForm.textColor } : {}} className={"py-1.5 px-2 rounded-lg border text-xs font-bold cursor-pointer " + (linkForm.brand === b.id ? "border-transparent" : "opacity-70 border-slate-300 dark:border-slate-700")}>{b.label}</button>))}</div>
              <div className="text-[10px] font-semibold opacity-70">Цвет фона кнопки:</div>
              <div className="flex items-center gap-1.5 flex-wrap">{COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, color: c.hex, textColor: c.hex === "#FFFFFF" ? "#0F172A" : "#FFFFFF" })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.color === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.color} onChange={(e) => setLinkForm({ ...linkForm, color: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.color} onChange={(e) => setLinkForm({ ...linkForm, color: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-slate-700" /></div>
              <div className="text-[10px] font-semibold opacity-70">Цвет текста:</div>
              <div className="flex items-center gap-1.5 flex-wrap">{TEXT_COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, textColor: c.hex })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.textColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.textColor} onChange={(e) => setLinkForm({ ...linkForm, textColor: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.textColor} onChange={(e) => setLinkForm({ ...linkForm, textColor: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-slate-700" /></div>
              <input type="url" value={linkForm.url} onChange={(e) => setLinkForm({ ...linkForm, url: e.target.value })} placeholder="URL ссылки (https://...)" className={inputCls} />
            </div>
            {linkForm.mode === "double" && (
              <div className={"mt-3 p-2.5 rounded-lg border-2 space-y-2 " + (dark ? "border-slate-800 bg-slate-900/60" : "border-slate-300 bg-white")}>
                <div className="text-[11px] font-bold opacity-75">Правая кнопка (2-й бренд)</div>
                <div className="grid grid-cols-3 gap-1.5">{Object.values(BRANDS).map((b) => (<button key={b.id} type="button" onClick={() => setLinkForm({ ...linkForm, secondBrand: b.id, secondColor: b.defaultColor, secondTextColor: b.defaultTextColor })} style={linkForm.secondBrand === b.id ? { backgroundColor: linkForm.secondColor, color: linkForm.secondTextColor } : {}} className={"py-1.5 px-2 rounded-lg border text-xs font-bold cursor-pointer " + (linkForm.secondBrand === b.id ? "border-transparent" : "opacity-70 border-slate-300 dark:border-slate-700")}>{b.label}</button>))}</div>
                <div className="text-[10px] font-semibold opacity-70">Цвет фона правой кнопки:</div>
                <div className="flex items-center gap-1.5 flex-wrap">{COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, secondColor: c.hex, secondTextColor: c.hex === "#FFFFFF" ? "#0F172A" : "#FFFFFF" })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.secondColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.secondColor} onChange={(e) => setLinkForm({ ...linkForm, secondColor: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.secondColor} onChange={(e) => setLinkForm({ ...linkForm, secondColor: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-slate-700" /></div>
                <div className="text-[10px] font-semibold opacity-70">Цвет текста правой кнопки:</div>
                <div className="flex items-center gap-1.5 flex-wrap">{TEXT_COLOR_PRESETS.map((c) => (<button key={c.hex} type="button" onClick={() => setLinkForm({ ...linkForm, secondTextColor: c.hex })} title={c.name} style={{ backgroundColor: c.hex }} className={"w-6 h-6 rounded-md cursor-pointer border " + (linkForm.secondTextColor === c.hex ? "ring-2 ring-[#2094C8] border-slate-400" : "border-slate-300")} />))}<input type="color" value={linkForm.secondTextColor} onChange={(e) => setLinkForm({ ...linkForm, secondTextColor: e.target.value })} className="w-7 h-6 rounded cursor-pointer bg-transparent border-0" /><input type="text" value={linkForm.secondTextColor} onChange={(e) => setLinkForm({ ...linkForm, secondTextColor: e.target.value })} className="w-20 px-1.5 py-1 rounded border text-xs font-mono bg-transparent border-slate-300 dark:border-slate-700" /></div>
                <input type="url" value={linkForm.secondUrl} onChange={(e) => setLinkForm({ ...linkForm, secondUrl: e.target.value })} placeholder="URL второй кнопки (https://...)" className={inputCls} />
              </div>
            )}
            <div className="flex flex-wrap gap-1.5 pt-1">{ICON_NAMES.map((ic) => (<button key={ic} type="button" onClick={() => setLinkForm({ ...linkForm, icon: ic })} className={"p-1.5 rounded-lg border cursor-pointer " + (linkForm.icon === ic ? "border-[#2094C8] bg-[#2094C8]/15 text-[#2094C8]" : "border-slate-300 dark:border-slate-800 opacity-70")}><DynamicIcon name={ic} className="w-4 h-4" /></button>))}</div>
            <div className="flex justify-end gap-2 pt-1"><button type="button" onClick={() => setEditingLinkId(null)} className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs">Отмена</button><button type="button" onClick={saveLinkForm} className="px-3 py-1.5 rounded-lg bg-[#2094C8] text-white text-xs font-medium flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Применить</button></div>
          </div>
        )}
        <div className="space-y-1.5">{links.map((lnk, idx) => { const b = BRANDS[lnk.brand] || BRANDS.common; const c1 = getBrandColor(lnk.brand, lnk.color); return (<div key={lnk.id} className={"flex items-center gap-2 px-2.5 py-2 rounded-lg border text-xs " + (lnk.hidden ? "opacity-55 " : "") + (dark ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-300")}><span style={{ backgroundColor: c1 }} className="w-5 h-5 rounded flex items-center justify-center text-white font-bold shrink-0">{b.badge}</span><div className="flex-1 min-w-0"><div className="font-semibold truncate">{lnk.title} {lnk.hidden ? "(Скрыта)" : ""}</div><div className="opacity-60 truncate">{lnk.url}</div></div><button type="button" onClick={() => toggleHidden(lnk.id)} title={lnk.hidden ? "Показать" : "Скрыть"} className="p-1 opacity-75 hover:opacity-100">{lnk.hidden ? <EyeOff className="w-3.5 h-3.5 text-amber-500" /> : <Eye className="w-3.5 h-3.5" />}</button><button type="button" onClick={() => setLinks(moveItem(links, idx, -1))} className="p-1 opacity-70"><ArrowUp className="w-3.5 h-3.5" /></button><button type="button" onClick={() => setLinks(moveItem(links, idx, 1))} className="p-1 opacity-70"><ArrowDown className="w-3.5 h-3.5" /></button><button type="button" onClick={() => startEditLink(lnk)} className="p-1 text-[#2094C8]"><Edit2 className="w-3.5 h-3.5" /></button><button type="button" onClick={() => setLinks(links.filter((x) => x.id !== lnk.id))} className="p-1 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button></div>); })}</div>
      </div>
    </div>
  );
}
