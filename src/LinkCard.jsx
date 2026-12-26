import React, { useState, useEffect } from "react";
import { Copy, Check, EyeOff, ArrowLeft } from "lucide-react";
import { getBrandColor, getTextColor } from "./api";
import { DynamicIcon } from "./icons";

const B_ORDER = ["yukki", "webzaim", "akdm", "common"];
const B_HEX = { yukki: "#F4485E", webzaim: "#29A8E0", akdm: "#1A78A8", common: "#94A3B8" };
const B_LBL = { yukki: "ЮККИ", webzaim: "ВЕБЗАЙМ", akdm: "АКДМ", common: "Все бренды" };
export function LinkCard({ lnk, adminControls, copiedUrl, onCopy, dark, isFirstCard, brandFilter, onSelectBrand }) {
  const [showTip, setShowTip] = useState(false);
  useEffect(() => {
    if (!isFirstCard) return;
    const t1 = setTimeout(() => setShowTip(true), 400);
    const t2 = setTimeout(() => setShowTip(false), 4800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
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
          const roundBtn = !multi ? "rounded-lg" : (isFirst ? "rounded-l-lg pr-5" : (isLast ? "rounded-r-lg pl-6" : "pl-6 pr-5"));
          const depth = dark ? "border border-white/10 border-b-2 border-b-black/45" : "border border-slate-900/15 border-b-[3px] border-b-slate-900/25";
          return (
            <div key={i} style={{ marginLeft: !isFirst ? "-8px" : undefined }} className="relative flex-1 min-w-0 group select-none transition-transform duration-150 hover:-translate-y-0.5">
              <div className="absolute top-[5px] left-0 z-50 flex flex-col gap-[3px]">
                {dots.map((bId, idx) => {
                  const slantShift = isFirst ? -5 : (6 - idx * 3.2);
                  const active = brandFilter === bId;
                  return (
                    <div key={bId} style={{ transform: `translateX(${slantShift}px)` }} className="relative group/dot">
                      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (onSelectBrand) onSelectBrand(bId === "common" ? "all" : bId); }} style={{ background: `radial-gradient(circle, ${B_HEX[bId]}F2 55%, ${B_HEX[bId]}88 100%)`, boxShadow: `0 0 4px ${B_HEX[bId]}99` }} className={"w-[10px] h-[10px] rounded-full opacity-90 hover:opacity-100 hover:scale-125 transition-transform cursor-pointer block " + (active ? "ring-2 ring-white scale-110" : "")} />
                      <span className={"pointer-events-none opacity-0 group-hover/dot:opacity-100 transition-opacity duration-75 absolute " + (isFirst?"right-full mr-1.5 top-1/2 -translate-y-1/2 ":"bottom-full mb-1.5 left-1/2 -translate-x-1/2 ")+ "px-1.5 py-0.5 rounded text-[10px] font-bold whitespace-nowrap border " + (dark ? "bg-slate-900 border-slate-700 text-slate-100" : "bg-white border-slate-300 text-slate-800")}>{B_LBL[bId]}</span>
                    </div>
                  );
                })}
              </div>
              <div style={{ clipPath: clip }} className="relative z-10 flex-1 min-w-0">
                <a href={seg.u} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: bg, color: fg }} className={"h-[52px] flex items-center gap-2.5 px-3.5 transition-all duration-150 group-hover:brightness-105 " + depth + " " + roundBtn}>
                  <div style={{ backgroundColor: fg + "22", color: fg }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-3.5 h-3.5" /></div>
                  <div className="flex-1 min-w-0 text-center"><div className="flex items-center justify-center gap-1"><span className="font-semibold text-[15px] sm:text-base truncate leading-tight">{lnk.title}</span>{isLast && lnk.hidden && <EyeOff className="w-3.5 h-3.5 opacity-80 shrink-0" />}</div>{lnk.subtitle && <p style={{ color: fg }} className="text-xs opacity-85 truncate leading-none mt-0.5">{lnk.subtitle}</p>}</div>
                  <button type="button" onClick={(e) => onCopy(e, seg.u)} title="Скопировать ссылку" style={{ color: fg, backgroundColor: fg + "0D" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-55 shrink-0 cursor-pointer">{copiedUrl === seg.u ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
                </a>
              </div>
            </div>
          );
        })}
      </div>{adminControls}
      {isFirstCard && !adminControls && (
        <div className={"pointer-events-none hidden lg:flex items-center gap-1.5 absolute left-full ml-3 top-3 whitespace-nowrap px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all duration-500 " + (showTip ? "opacity-100 translate-x-0 " : "opacity-0 -translate-x-2 ") + (dark ? "bg-slate-900 border-slate-700 text-slate-300" : "bg-white border-slate-300 text-slate-700")}>
          <ArrowLeft className="w-3.5 h-3.5 text-[#2094C8] shrink-0" /> <span>Нажмите, чтобы скопировать ссылку</span>
        </div>
      )}
    </div>
  );
}
