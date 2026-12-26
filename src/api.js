import { API_URL } from "./config";

export const COLOR_PRESETS = [
  { name: "ЮККИ", hex: "#F4485E" },
  { name: "ВЕБЗАЙМ", hex: "#2094C8" },
  { name: "Изумруд", hex: "#10B981" },
  { name: "Индиго", hex: "#4F46E5" },
  { name: "Фиолет", hex: "#7C3AED" },
  { name: "Янтарь", hex: "#D97706" },
  { name: "Графит", hex: "#334155" },
  { name: "Белый", hex: "#FFFFFF" }
];

export const TEXT_COLOR_PRESETS = [
  { name: "Белый", hex: "#FFFFFF" },
  { name: "Тёмный", hex: "#0F172A" },
  { name: "ЮККИ", hex: "#F4485E" },
  { name: "ВЕБЗАЙМ", hex: "#2094C8" }
];

export const BRANDS = {
  yukki: { id: "yukki", label: "ЮККИ", badge: "Ю", defaultColor: "#F4485E", defaultTextColor: "#FFFFFF" },
  webzaim: { id: "webzaim", label: "ВЕБЗАЙМ", badge: "В", defaultColor: "#2094C8", defaultTextColor: "#FFFFFF" },
  akdm: { id: "akdm", label: "АКДМ", badge: "А", defaultColor: "#2094C8", defaultTextColor: "#FFFFFF" },
  common: { id: "common", label: "ОБЩИЙ", badge: "О", defaultColor: "#334155", defaultTextColor: "#FFFFFF" }
};

export function getBrandBadgeStyle(b){return b==="yukki"?{backgroundColor:"transparent",color:"#F4485E",borderColor:"#F4485E"}:(b==="webzaim"||b==="akdm"?{backgroundColor:"transparent",color:"#38BDF8",borderColor:"#38BDF8"}:{backgroundColor:"transparent",color:"#94A3B8",borderColor:"#94A3B8"})}

export function getSubBarColor(hex, dark) {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#334155";
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const target = dark ? 22 : 235;
  const ratio = 0.42;
  const mix = (ch) => Math.round(ch * ratio + target * (1 - ratio));
  const toH = (n) => n.toString(16).padStart(2, "0");
  return "#" + toH(mix(r)) + toH(mix(g)) + toH(mix(b));
}

export function applyTone(hex, tone) {
  const clean = /^#[0-9A-Fa-f]{6}$/.test(hex) ? hex : "#334155";
  const t = typeof tone === "number" ? Math.max(20, Math.min(100, tone)) : 100;
  if (t === 100) return clean;
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  const mix = (ch) => Math.round(ch * (t / 100) + 30 * (1 - t / 100));
  const toHex = (n) => n.toString(16).padStart(2, "0");
  return "#" + toHex(mix(r)) + toHex(mix(g)) + toHex(mix(b));
}

export function getBrandColor(brand, customColor, tone) {
  const base = (customColor && /^#[0-9A-Fa-f]{6}$/.test(customColor)) ? customColor : ((BRANDS[brand] && BRANDS[brand].defaultColor) || "#334155");
  return applyTone(base, tone);
}

export function getTextColor(brand, customTextColor, bgColor) {
  if (customTextColor && /^#[0-9A-Fa-f]{6}$/.test(customTextColor)) return customTextColor;
  if (bgColor && bgColor.toUpperCase() === "#FFFFFF") return "#0F172A";
  return (BRANDS[brand] && BRANDS[brand].defaultTextColor) || "#FFFFFF";
}

export async function callPortalApi(payload) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Ошибка сервера");
  return json;
}
