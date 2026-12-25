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
      <path d="M15 15c3.8 0 6.8 3 6.8 6.8v20.4c0 3.8-3 6.8-6.8 6.8V15z" fill="#0077D9" />
      <path d="M15 15c3.8 0 6.8 3 6.8 6.8V32c-4.2 0-6.8-2.8-6.8-6.8V15z" fill="#00D2A8" />
      <path d="M23 11h16c6.5 0 11 4 11 9.5 0 3.8-2.3 6.8-5.8 8.4 4.2 1.5 6.8 4.8 6.8 9.2 0 6-4.8 10.9-11.8 10.9H23v-6.8h15.5c3.2 0 5.4-1.9 5.4-4.5 0-2.6-2.2-4.4-5.4-4.4h-7.8v-6.2h7c2.9 0 4.9-1.6 4.9-4 0-2.4-2-4-4.9-4H23V11z" fill="#0077D9" />
      <path d="M30.7 27.1h8.8c2.2 0 4 .7 5.2 1.8l-5.8 13.3h-8.2l5.2-11.5h-5.2v-3.6z" fill="#00D2A8" />
      <path d="M38.9 42.2h6.8c2.8 0 4.6 1.5 5.1 3.7-1.9 2-4.8 3.1-8.3 3.1h-6.2l2.6-6.8z" fill="#06B6D4" />
    </svg>
  );
}
