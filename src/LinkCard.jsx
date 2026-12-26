import React, { useState, useEffect } from "react";
import { Copy, Check, EyeOff, ArrowLeft } from "lucide-react";
import { BRANDS, getBrandColor, getTextColor, getBrandBadgeStyle, getSubBarColor } from "./api";
import { DynamicIcon } from "./icons";

export function LinkCard({ lnk, adminControls, copiedUrl, onCopy, dark, isFirstCard }) {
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
          const bg = getBrandColor(seg.bs[0], seg.c, seg.t); const fg = getTextColor(seg.bs[0], seg.tc, bg); const subBg = getSubBarColor(bg, dark);
          const isFirst = i === 0; const isLast = i === segs.length - 1;
          const clip = !multi ? undefined : (isFirst ? "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" : (isLast ? "polygon(14px 0, 100% 0, 100% 100%, 0 100%)" : "polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)"));
          const roundTop = !multi ? "rounded-xl" : (isFirst ? "rounded-l-xl pr-5" : (isLast ? "rounded-r-xl pl-5" : "px-5"));
          const roundBot = !multi ? "rounded-b-xl" : (isFirst ? "rounded-bl-xl pr-5" : (isLast ? "rounded-br-xl pl-5" : "px-5"));
          return (
            <div key={i} style={{ marginLeft: !isFirst ? "-8px" : undefined, clipPath: clip }} className="relative flex-1 min-w-0 flex flex-col group select-none">
              <a href={seg.u} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: bg, color: fg }} className={"relative z-10 flex items-center gap-2 py-2 px-3 border border-black/15 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:brightness-110 " + roundTop}>
                <div style={{ backgroundColor: fg + "22", color: fg }} className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-3.5 h-3.5" /></div>
                <div className="flex-1 min-w-0 text-center"><div className="flex items-center justify-center gap-1"><span className="font-semibold text-xs sm:text-sm truncate">{lnk.title}</span>{isLast && lnk.hidden && <EyeOff className="w-3.5 h-3.5 opacity-80 shrink-0" />}</div>{lnk.subtitle && <p style={{ color: fg }} className="text-[10.5px] opacity-85 truncate leading-tight">{lnk.subtitle}</p>}</div>
                <button type="button" onClick={(e) => onCopy(e, seg.u)} title="Скопировать ссылку" style={{ color: fg, backgroundColor: fg + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === seg.u ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
              </a>
              <div style={{ backgroundColor: subBg }} className={"pointer-events-none relative z-0 -mt-2.5 pt-3 pb-1 px-3 border-x border-b border-black/15 flex items-center justify-evenly gap-1 " + roundBot}>
                {seg.bs.map((bId) => { const br = BRANDS[bId] || BRANDS.common; return <span key={bId} style={getBrandBadgeStyle(bId)} className="text-[8px] font-extrabold tracking-wider px-2 py-[1.5px] rounded-full border border-black/15 leading-none">{br.label}</span>; })}
              </div>
            </div>
          );
        })}
      </div>{adminControls}
      {isFirstCard && !adminControls && (
        <div className={"pointer-events-none hidden lg:flex items-center gap-1.5 absolute left-full ml-3 top-2.5 whitespace-nowrap px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-all duration-500 " + (showTip ? "opacity-100 translate-x-0 " : "opacity-0 -translate-x-2 ") + (dark ? "bg-slate-900 border-slate-700 text-slate-300" : "bg-white border-slate-300 text-slate-700")}>
          <ArrowLeft className="w-3.5 h-3.5 text-[#2094C8] shrink-0" /> <span>Нажмите, чтобы скопировать ссылку</span>
        </div>
      )}
    </div>
  );
}
