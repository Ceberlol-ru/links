import React from "react";
import { BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban, ShieldCheck, Globe, Briefcase, Building2, Wallet, CreditCard, Calculator, Headphones, Headset, Settings, Link2, BookOpen, Calendar, CheckSquare, TrendingUp, Database, Soup, Percent, MessageSquare, Smartphone, Copy, Megaphone, Bot, Table, AlertTriangle, XCircle, Flag, RefreshCw, Download, PhoneIncoming, PhoneOff, FileCode, ListOrdered, Armchair, HeartHandshake, Sparkles, Coffee } from "lucide-react";

export const ICON_MAP = {
  BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban,
  ShieldCheck, Globe, Briefcase, Building2, Wallet,
  CreditCard, Calculator, Headphones, Headset, Settings, Link2,
  BookOpen, Calendar, CheckSquare, TrendingUp, Database,
  Soup, Percent, MessageSquare, Smartphone, Copy, Megaphone, Bot, Table,
  AlertTriangle, XCircle, Flag, RefreshCw, Download, PhoneIncoming, PhoneOff, FileCode, ListOrdered,
  Armchair, HeartHandshake, Sparkles, Coffee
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

export function WebzaimLogo({ className }) {
  return (
    <img src="webzaim.png" alt="ВЕБЗАЙМ" className={(className || "w-9 h-9 rounded-xl shrink-0") + " object-contain bg-white border border-slate-300/60 dark:border-neutral-600/60"} />
  );
}
