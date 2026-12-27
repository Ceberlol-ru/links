import React, { useState, useRef } from "react";

const PIPS = {
  1: [[12, 12]],
  2: [[7, 7], [17, 17]],
  3: [[7, 7], [12, 12], [17, 17]],
  4: [[7, 7], [17, 7], [7, 17], [17, 17]],
  5: [[7, 7], [17, 7], [12, 12], [7, 17], [17, 17]],
  6: [[7, 6], [17, 6], [7, 12], [17, 12], [7, 18], [17, 18]]
};

function rollBoosted() {
  const r = Math.random();
  const base = Math.floor(Math.random() * 6) + 1;
  if (r < 0.20) return [base, base, base];
  if (r < 0.45) {
    let other = Math.floor(Math.random() * 6) + 1;
    if (other === base) other = (base % 6) + 1;
    const arr = [base, base, other];
    return arr.sort(() => Math.random() - 0.5);
  }
  return [1, 2, 3].map(() => Math.floor(Math.random() * 6) + 1);
}

export function DiceWidget({ dark }) {
  const [dice, setDice] = useState(()=>[0,0,0].map(()=>Math.floor(Math.random()*6)+1));
  const [rolling, setRolling] = useState(false);
  const [badge, setBadge] = useState("");
  const timerRef = useRef(null);

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    setBadge("");
    let ticks = 0;
    const iv = setInterval(() => {
      ticks += 1;
      setDice([1, 2, 3].map(() => Math.floor(Math.random() * 6) + 1));
      if (ticks >= 6) {
        clearInterval(iv);
        const finalDice = rollBoosted();
        setDice(finalDice);
        setRolling(false);
        if (finalDice[0] === 6 && finalDice[1] === 6 && finalDice[2] === 6) setBadge("Нихуя себе");
        else if (finalDice[0] === finalDice[1] && finalDice[1] === finalDice[2]) setBadge("Хет-трик!");
        else if (finalDice[0] === finalDice[1] || finalDice[1] === finalDice[2] || finalDice[0] === finalDice[2]) setBadge("Дубль!");
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setBadge(""), 2200);
      }
    }, 65);
  };

  const posCls = [
    "-rotate-12 translate-y-1",
    "rotate-6 -translate-y-1 -ml-1.5",
    "-rotate-6 translate-y-1.5 -ml-2"
  ];
  const rollCls = [
    "rotate-45 scale-110 -translate-y-2",
    "-rotate-45 scale-110 -translate-y-3 -ml-1.5",
    "rotate-90 scale-110 -translate-y-1 -ml-2"
  ];

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-center select-none">
      {badge && (
        <div className={"mb-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border " + ((badge === "Хет-трик!" || badge === "Нихуя себе") ? "bg-[#F4485E] text-white border-[#F4485E]" : "bg-[#2094C8] text-white border-[#2094C8]")}>
          {badge}
        </div>
      )}
      <button type="button" onClick={handleRoll} title="Бросить кубики" className="flex items-center p-2 rounded-2xl cursor-pointer bg-transparent hover:scale-105 transition-transform">
        {dice.map((val, i) => (
          <svg key={i} viewBox="0 0 24 24" className={"w-8 h-8 rounded-lg border transition-transform duration-150 " + (dark ? "bg-neutral-800 border-slate-600" : "bg-white border-slate-400") + " " + (rolling ? rollCls[i] : posCls[i])}>
            {(PIPS[val] || []).map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="2.1" fill={val === 6 || val === 1 ? "#F4485E" : "#2094C8"} />
            ))}
          </svg>
        ))}
      </button>
    </div>
  );
}
