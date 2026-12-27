import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Copy, Check, EyeOff, ArrowLeft } from "lucide-react";
import { getBrandColor, getTextColor } from "./api";
import { DynamicIcon } from "./icons";

const B_ORDER = ["yukki", "webzaim", "akdm", "common"];
const B_HEX = { yukki: "#F4485E", webzaim: "#29A8E0", akdm: "#1A78A8", common: "#94A3B8" };
const B_LBL = { yukki: "ЮККИ", webzaim: "ВЕБЗАЙМ", akdm: "АКДМ", common: "Все бренды" };
export const LinkCard = React.memo(function LinkCard({ lnk, adminControls, copiedUrl, onCopy, dark, isFirstCard, brandFilter, onSelectBrand, onTrackClick }) {
  const [showTip, setShowTip] = useState(false);
  const [showBrandTip, setShowBrandTip] = useState(false);
  const [tip, setTip] = useState(null);
  useEffect(() => {
    if (!isFirstCard) return;
    const d = new Date().toDateString();
    const timers = [];
    if (localStorage.getItem("exec_copy_tip_day") !== d) {
      localStorage.setItem("exec_copy_tip_day", d);
      timers.push(setTimeout(() => setShowTip(true), 400), setTimeout(() => setShowTip(false), 4800));
    }
    if (!sessionStorage.getItem("exec_brand_tip_seen") || localStorage.getItem("exec_brand_tip_day") !== d) {
      sessionStorage.setItem("exec_brand_tip_seen", "1");
      localStorage.setItem("exec_brand_tip_day", d);
      timers.push(setTimeout(() => setShowBrandTip(true), 6000), setTimeout(() => setShowBrandTip(false), 16000));
    }
    return () => timers.forEach(clearTimeout);
  }, [isFirstCard]);

  const mode = lnk.mode || "single";
  const s1 = { bs: Array.isArray(lnk.brands) && lnk.brands.length ? lnk.brands : [lnk.brand || "yukki"], c: lnk.color, t: lnk.tone, tc: lnk.textColor, u: lnk.url };
  const s2 = { bs: Array.isArray(lnk.secondBrands) && lnk.secondBrands.length ? lnk.secondBrands : [lnk.secondBrand || "webzaim"], c: lnk.secondColor, t: lnk.secondTone, tc: lnk.secondTextColor, u: lnk.secondUrl || lnk.url };
  const s3 = { bs: Array.isArray(lnk.thirdBrands) && lnk.thirdBrands.length ? lnk.thirdBrands : [lnk.thirdBrand || "akdm"], c: lnk.thirdColor, t: lnk.thirdTone, tc: lnk.thirdTextColor, u: lnk.thirdUrl || lnk.url };
  const segs = mode === "triple" ? [s1, s2, s3] : (mode === "double" ? [s1, s2] : [s1]);
  const multi = segs.length > 1;
  return (
    <div className={"relative flex items-center gap-2 " + (lnk.hidden ? "opacity-60" : "")}>
      <div className="flex-1 min-w-0 flex items-stretch gap-2">
        {segs.map((seg, i) => {
          const bg = getBrandColor(seg.bs[0], seg.c, seg.t); const fg = getTextColor(seg.bs[0], seg.tc, bg);
          const isFirst = i === 0; const isLast = i === segs.length - 1;
          const sortedBs = B_ORDER.filter((id) => seg.bs.includes(id));
          const dots = (sortedBs.length ? sortedBs : ["common"]).slice(0, 4);
          const clip = !multi ? undefined : (isFirst ? "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" : (isLast ? "polygon(14px 0, 100% 0, 100% 100%, 0 100%)" : "polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)"));
          const roundBtn = !multi ? "rounded-lg" : (isFirst ? "rounded-l-lg pr-3" : (isLast ? "rounded-r-lg pl-3.5" : "pl-3.5 pr-3"));
          const depth = dark ? "border border-white/10 border-b-2 border-b-black/45" : "border border-slate-900/15 border-b-[3px] border-b-slate-900/25";
          const linkPad = multi ? "gap-1.5 pl-2 pr-2" : "gap-2.5 pl-2.5 pr-3.5";
          const titleSz = "text-base sm:text-[17px]";
          return (
            <div key={i} style={{ marginLeft: !isFirst ? "-8px" : undefined }} className="relative flex-1 min-w-0 group select-none transition-transform duration-150 hover:-translate-y-0.5">
              <div className="absolute top-[5px] left-0 z-30 flex flex-col gap-[3px]">
                {dots.map((bId, idx) => {
                  const slantShift = isFirst ? -5 : (6 - idx * 3.2);
                  const active = brandFilter === bId;
                  return <button key={bId} type="button" onMouseEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); setTip({ text: B_LBL[bId], x: r.left + r.width / 2, y: r.top }); }} onMouseLeave={() => setTip(null)} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setTip(null); if (onSelectBrand) onSelectBrand(bId === "common" ? "all" : bId); }} style={{ background: `radial-gradient(circle, ${B_HEX[bId]}F2 55%, ${B_HEX[bId]}88 100%)`, transform: `translateX(${slantShift}px)`, boxShadow: `0 0 4px ${B_HEX[bId]}99` }} className={"w-[10px] h-[10px] rounded-full opacity-90 hover:opacity-100 hover:scale-125 transition-transform cursor-pointer " + (active ? "ring-2 ring-white scale-110" : "")} />;
                })}
              </div>
              <div style={{ clipPath: clip }} className="relative z-10 flex-1 min-w-0">
                <a href={seg.u} onClick={() => onTrackClick && onTrackClick(lnk.id)} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: bg, color: fg }} className={"h-[58px] flex items-center " + linkPad + " transition-all duration-150 group-hover:brightness-105 " + depth + " " + roundBtn}>
                  <div style={{ backgroundColor: fg + "22", color: fg }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-4 h-4" /></div>
                  <div className="flex-1 min-w-0 text-center"><div className="flex items-center justify-center gap-1"><span className={"font-semibold truncate leading-tight " + titleSz}>{lnk.title}</span>{isLast && lnk.hidden && <EyeOff className="w-3.5 h-3.5 opacity-80 shrink-0" />}</div>{lnk.subtitle && <p style={{ color: fg }} className="text-[13px] opacity-85 truncate leading-snug mt-0.5">{lnk.subtitle}</p>}</div>
                  <button type="button" onClick={(e) => { onCopy(e, seg.u); onTrackClick && onTrackClick(lnk.id); }} title="Скопировать ссылку" style={{ color: fg, backgroundColor: fg + "0D" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-55 shrink-0 cursor-pointer">{copiedUrl === seg.u ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                </a>
              </div>
            </div>
          );
        })}
      </div>{adminControls}
      {tip && createPortal(<div style={{ left: tip.x, top: tip.y - 6 }} className={"pointer-events-none fixed -translate-x-1/2 -translate-y-full z-[9999] px-2 py-0.5 rounded-md text-[11px] font-bold whitespace-nowrap border " + (dark ? "bg-neutral-800 border-neutral-600 text-slate-100" : "bg-white border-slate-300 text-neutral-800")}>{tip.text}</div>, document.body)}
      {isFirstCard && !adminControls && (
        <div className={"pointer-events-none hidden xl:flex items-center gap-1.5 absolute right-full mr-3.5 top-3 whitespace-nowrap px-3 py-1.5 rounded-xl border text-xs font-medium transition-all duration-500 " + (showBrandTip ? "opacity-100 translate-x-0 " : "opacity-0 translate-x-2 ") + (dark ? "bg-neutral-800 border-neutral-600 text-slate-300" : "bg-white border-slate-300 text-neutral-700")}>
          <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#F4485E]" /><span className="w-2.5 h-2.5 rounded-full bg-[#29A8E0]" /><span className="w-2.5 h-2.5 rounded-full bg-[#1A78A8]" /><span className="w-2.5 h-2.5 rounded-full bg-[#94A3B8]" /></span>
          <span>указывают, какому бренду принадлежит ссылка</span>
        </div>
      )}
      {isFirstCard && !adminControls && (
        <div className={"pointer-events-none hidden lg:flex items-center gap-1.5 absolute left-full ml-3 top-3 whitespace-nowrap px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all duration-500 " + (showTip ? "opacity-100 translate-x-0 " : "opacity-0 -translate-x-2 ") + (dark ? "bg-neutral-800 border-neutral-600 text-slate-300" : "bg-white border-slate-300 text-neutral-700")}>
          <ArrowLeft className="w-3.5 h-3.5 text-[#2094C8] shrink-0" /> <span>Нажмите, чтобы скопировать ссылку</span>
        </div>
      )}
    </div>
  );
});
