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
  common: { id: "common", label: "ОБЩАЯ", badge: "О", defaultColor: "#334155", defaultTextColor: "#FFFFFF" }
};

export function getBrandColor(brand, customColor) {
  if (customColor && /^#[0-9A-Fa-f]{6}$/.test(customColor)) return customColor;
  return (BRANDS[brand] && BRANDS[brand].defaultColor) || "#334155";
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
