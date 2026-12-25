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
      <path d="M15 16c4.2 0 7.5 3.3 7.5 7.5v17c0 4.2-3.3 7.5-7.5 7.5V16z" fill="#0077D9" />
      <path d="M15 16c4.2 0 7.5 3.3 7.5 7.5V31c-4.5 0-7.5-2.8-7.5-7V16z" fill="#00D2A8" />
      <path d="M26 11h15.5c5.8 0 9.5 3.5 9.5 8.5 0 2.7-1.2 5-3.4 7.3L42 32.5l-5.2-5 6.4-6.5c.8-.8 1.1-1.5 1.1-2.2 0-1.3-1-2.1-2.8-2.1H26V11z" fill="#0077D9" />
      <path d="M36.8 27.5L42 32.5l6.8 7.2c1.7 1.8 2.5 3.8 2.5 6 0 4.8-3.8 8.3-9.8 8.3H26v-5.8h15.2c1.9 0 3-.8 3-2.2 0-.8-.4-1.6-1.3-2.5L32 32.2l4.8-4.7z" fill="#00D2A8" />
      <path d="M26 48.2h15.2c2.2 0 3.6-1 3.9-2.7l5.8 2.2c-1.1 3.8-4.6 6.3-9.7 6.3H26v-5.8z" fill="#0077D9" />
    </svg>
  );
}
