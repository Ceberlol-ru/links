import React from "react";
import { Copy, Check, EyeOff } from "lucide-react";
import { BRANDS, getBrandColor, getTextColor, getBrandBadgeStyle, getSubBarColor } from "./api";
import { DynamicIcon } from "./icons";

export function LinkCard({ lnk, adminControls, copiedUrl, onCopy, dark }) {
  const mode = lnk.mode || "single";
  const s1 = { bs: lnk.brands || [lnk.brand || "yukki"], c: lnk.color, t: lnk.tone, tc: lnk.textColor, u: lnk.url };
  const s2 = { bs: lnk.secondBrands || [lnk.secondBrand || "webzaim"], c: lnk.secondColor, t: lnk.secondTone, tc: lnk.secondTextColor, u: lnk.secondUrl || lnk.url };
  const s3 = { bs: lnk.thirdBrands || [lnk.thirdBrand || "akdm"], c: lnk.thirdColor, t: lnk.thirdTone, tc: lnk.thirdTextColor, u: lnk.thirdUrl || lnk.url };
  const segs = mode === "triple" ? [s1, s2, s3] : (mode === "double" ? [s1, s2] : [s1]);
  const multi = segs.length > 1;

  return (
    <div className={"flex items-center gap-2 " + (lnk.hidden ? "opacity-60" : "")}>
      <div className="flex-1 min-w-0 flex items-stretch gap-2">
        {segs.map((seg, i) => {
          const bg = getBrandColor(seg.bs[0], seg.c, seg.t);
          const fg = getTextColor(seg.bs[0], seg.tc, bg);
          const subBg = getSubBarColor(bg, dark);
          const isFirst = i === 0; const isLast = i === segs.length - 1;
          const clip = !multi ? undefined : (isFirst ? "polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%)" : (isLast ? "polygon(14px 0, 100% 0, 100% 100%, 0 100%)" : "polygon(14px 0, 100% 0, calc(100% - 14px) 100%, 0 100%)"));
          const roundTop = !multi ? "rounded-xl" : (isFirst ? "rounded-l-xl pr-5" : (isLast ? "rounded-r-xl pl-5" : "px-5"));
          const roundBot = !multi ? "rounded-b-xl" : (isFirst ? "rounded-bl-xl pr-5" : (isLast ? "rounded-br-xl pl-5" : "px-5"));
          return (
            <div key={i} style={!isFirst ? { marginLeft: "-8px" } : undefined} className="relative flex-1 min-w-0 group select-none">
              <div style={{ backgroundColor: subBg, clipPath: clip }} className={"pointer-events-none h-5 -mt-2 pt-2 border-x border-b border-black/15 " + roundBot} />
              <a href={seg.u} target="_blank" rel="noopener noreferrer" style={{ backgroundColor: bg, color: fg, clipPath: clip }} className={"relative z-10 -mt-5 flex items-center gap-2.5 py-2.5 px-3 border border-black/15 transition-all duration-150 group-hover:-translate-y-1 group-hover:brightness-110 " + roundTop}>
                <div style={{ backgroundColor: fg + "22", color: fg }} className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"><DynamicIcon name={lnk.icon} className="w-4 h-4" /></div>
                <div className="flex-1 min-w-0 text-center">
                  <div className="flex items-center justify-center gap-1"><span className="font-semibold text-xs sm:text-sm truncate">{lnk.title}</span>{isLast && lnk.hidden && <EyeOff className="w-3.5 h-3.5 opacity-80 shrink-0" />}</div>
                  {lnk.subtitle && <p style={{ color: fg }} className="text-[11px] opacity-85 truncate">{lnk.subtitle}</p>}
                </div>
                <button type="button" onClick={(e) => onCopy(e, seg.u)} title="Скопировать ссылку" style={{ color: fg, backgroundColor: fg + "18" }} className="p-1.5 rounded-lg hover:opacity-100 opacity-75 shrink-0 cursor-pointer">{copiedUrl === seg.u ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}</button>
              </a>
              <div className="pointer-events-none relative z-20 -mt-2 flex items-center justify-around px-4">
                {seg.bs.map((bId) => {
                  const br = BRANDS[bId] || BRANDS.common;
                  return <span key={bId} style={getBrandBadgeStyle(bId)} className="text-[8.5px] font-extrabold tracking-wider px-2.5 py-0.5 rounded-full border border-black/15 leading-none">{br.label}</span>;
                })}
              </div>
            </div>
          );
        })}
      </div>
      {adminControls}
    </div>
  );
}
