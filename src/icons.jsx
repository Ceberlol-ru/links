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

export function WebzaimLogo({ className }) {
  const ns = "http" + "://www.w3.org/2000/svg";
  return (
    <svg xmlns={ns} viewBox="0 0 64 64" className={className || "w-9 h-9 rounded-xl shrink-0"}>
      <rect width="64" height="64" rx="14" fill="#FFFFFF" />
      <path d="M15 16h5c2.5 0 4.5 2 4.5 4.5v23c0 2.5-2 4.5-4.5 4.5h-5V16z" fill="#0284C7" />
      <path d="M15 16h5c2.5 0 4.5 2 4.5 4.5v10c-4.5 0-8-3-9.5-7V16z" fill="#10B981" />
      <path d="M26 12h15c6 0 10 3.8 10 8.8 0 3.5-2.2 6.3-5.5 7.7 4 1.3 6.5 4.5 6.5 8.7 0 5.6-4.5 9.8-11 9.8H26v-6.5h14c2.8 0 4.8-1.6 4.8-4 0-2.3-1.9-3.9-4.8-3.9h-8v-6h7.2c2.5 0 4.3-1.4 4.3-3.6 0-2.1-1.8-3.5-4.3-3.5H26V12z" fill="#0284C7" />
      <path d="M33 27h9.5l-4.5 13.5H29.5z" fill="#10B981" />
    </svg>
  );
}
