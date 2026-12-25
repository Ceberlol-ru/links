import { API_URL } from "./config";

export const COLOR_PRESETS = [
  { name: "ЮККИ", hex: "#F4485E" },
  { name: "Вебзайм", hex: "#2094C8" },
  { name: "Изумруд", hex: "#10B981" },
  { name: "Индиго", hex: "#6366F1" },
  { name: "Фиолет", hex: "#8B5CF6" },
  { name: "Янтарь", hex: "#F59E0B" },
  { name: "Графит", hex: "#475569" }
];

export const BRANDS = {
  yukki: { id: "yukki", label: "ЮККИ", badge: "Ю", defaultColor: "#F4485E" },
  webzaim: { id: "webzaim", label: "Вебзайм", badge: "В", defaultColor: "#2094C8" },
  common: { id: "common", label: "Общая", badge: "О", defaultColor: "#475569" }
};

export function getBrandColor(brand, customColor) {
  if (customColor && /^#[0-9A-Fa-f]{6}$/.test(customColor)) return customColor;
  return (BRANDS[brand] && BRANDS[brand].defaultColor) || "#475569";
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
