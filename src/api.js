import { API_URL } from "./config";

export const BRANDS = {
  yukki: {
    id: "yukki",
    label: "ЮККИ",
    badge: "Ю",
    lightBg: "bg-[#F4485E]",
    darkBg: "dark:bg-[#FB7185]",
    lightBorder: "border-[#F4485E]",
    darkBorder: "dark:border-[#FB7185]",
    lightText: "text-[#F4485E]",
    darkText: "dark:text-[#FB7185]",
    pillLight: "bg-[#F4485E]/10 text-[#F4485E] border-[#F4485E]/30",
    pillDark: "dark:bg-[#FB7185]/15 dark:text-[#FB7185] dark:border-[#FB7185]/30"
  },
  webzaim: {
    id: "webzaim",
    label: "Вебзайм",
    badge: "В",
    lightBg: "bg-[#2094C8]",
    darkBg: "dark:bg-[#38BDF8]",
    lightBorder: "border-[#2094C8]",
    darkBorder: "dark:border-[#38BDF8]",
    lightText: "text-[#2094C8]",
    darkText: "dark:text-[#38BDF8]",
    pillLight: "bg-[#2094C8]/10 text-[#2094C8] border-[#2094C8]/30",
    pillDark: "dark:bg-[#38BDF8]/15 dark:text-[#38BDF8] dark:border-[#38BDF8]/30"
  },
  common: {
    id: "common",
    label: "Общая",
    badge: "О",
    lightBg: "bg-slate-700",
    darkBg: "dark:bg-slate-600",
    lightBorder: "border-slate-300",
    darkBorder: "dark:border-slate-700",
    lightText: "text-slate-700",
    darkText: "dark:text-slate-300",
    pillLight: "bg-slate-100 text-slate-700 border-slate-300",
    pillDark: "dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
  }
};

export async function callPortalApi(payload) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload)
  });
  const json = await res.json();
  if (!json.ok) {
    throw new Error(json.error || "Ошибка сервера");
  }
  return json;
}
