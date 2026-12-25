import React from "react";
import { BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban, ShieldCheck, Globe, Briefcase, Building2, Wallet, CreditCard, Calculator, Headphones, Headset, Settings, Link2, BookOpen, Calendar, CheckSquare, TrendingUp, Database, Soup, Percent, MessageSquare, Copy, Megaphone, Bot, Table, AlertTriangle, XCircle } from "lucide-react";

export const ICON_MAP = {
  BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban,
  ShieldCheck, Globe, Briefcase, Building2, Wallet,
  CreditCard, Calculator, Headphones, Headset, Settings, Link2,
  BookOpen, Calendar, CheckSquare, TrendingUp, Database,
  Soup, Percent, MessageSquare, Copy, Megaphone, Bot, Table, AlertTriangle, XCircle
};

export const ICON_NAMES = Object.keys(ICON_MAP);

export function DynamicIcon({ name, className }) {
  const IconComp = ICON_MAP[name] || Link2;
  return <IconComp className={className || "w-4 h-4"} />;
}

export function YukkiLogo({ className }) {
  const ns = "http" + "://www.w3.org/2000/svg";
  return (
    <svg xmlns={ns} viewBox="0 0 64 64" className={className || "w-9 h-9 rounded-xl shrink-0"}>
      <rect width="64" height="64" rx="14" fill="#F4485E" />
      <circle cx="32" cy="32" r="23" fill="#FFFFFF" />
      <rect x="15" y="17" width="7.5" height="30" rx="2.5" fill="#F4485E" />
      <rect x="21" y="28.5" width="9" height="7" fill="#F4485E" />
      <ellipse cx="39.5" cy="32" rx="12.5" ry="15" fill="#F4485E" />
      <ellipse cx="39.5" cy="32" rx="5.5" ry="8" fill="#FFFFFF" />
    </svg>
  );
}

export function WebzaimLogo({ className, onColor }) {
  if (onColor) {
    const ns = "http" + "://www.w3.org/2000/svg";
    return (
      <svg xmlns={ns} viewBox="0 0 64 64" className={className || "w-6 h-6 shrink-0"}>
        <path d="M16 14c4.5 0 8 3.5 8 8v20c0 4.5-3.5 8-8 8V14z" fill="#FFFFFF" />
        <path d="M16 14c4.5 0 8 3.5 8 8v9c-4.8 0-8-3-8-7.5V14z" fill="#A7F3D0" />
        <path d="M28 12h14c6 0 10 3.8 10 9 0 3.6-2.1 6.5-5.4 8 4 1.4 6.4 4.6 6.4 8.8 0 5.8-4.6 10.2-11.2 10.2H28v-6.5h13.5c3 0 5-1.7 5-4.1 0-2.4-2-4-5-4h-7.5v-6h6.8c2.7 0 4.5-1.5 4.5-3.7 0-2.2-1.8-3.7-4.5-3.7H28V12z" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <img src="webzaim.png" alt="ВЕБЗАЙМ" className={(className || "w-9 h-9 rounded-xl shrink-0") + " object-contain bg-white border border-slate-300/60 dark:border-slate-700/60"} />
  );
}
