import React from "react";
import { BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban, ShieldCheck, Globe, Briefcase, Building2, Wallet, CreditCard, Calculator, Headphones, Settings, Link2, BookOpen, Calendar, CheckSquare, TrendingUp, Database } from "lucide-react";

export const ICON_MAP = {
  BarChart3, PieChart, Users, FileSpreadsheet, FolderKanban,
  ShieldCheck, Globe, Briefcase, Building2, Wallet,
  CreditCard, Calculator, Headphones, Settings, Link2,
  BookOpen, Calendar, CheckSquare, TrendingUp, Database
};

export const ICON_NAMES = Object.keys(ICON_MAP);

export function DynamicIcon({ name, className }) {
  const IconComp = ICON_MAP[name] || Link2;
  return <IconComp className={className || "w-5 h-5"} />;
}
