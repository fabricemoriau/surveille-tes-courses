/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Radio, RefreshCw, TrendingDown, TrendingUp, Zap, Store, Sparkles, ArrowRight } from "lucide-react";
import { formatEuro } from "../utils/format";
import { showToast } from "../utils/toast";

export interface LivePriceUpdate {
  id: string;
  productName: string;
  store: string;
  oldPrice: number;
  newPrice: number;
  timeAgo: string;
  type: "drop" | "increase" | "promo";
}

const INITIAL_LIVE_UPDATES: LivePriceUpdate[] = [
  {
    id: "l1",
    productName: "Lait Demi-Écrémé 1L",
    store: "E.Leclerc",
    oldPrice: 1.15,
    newPrice: 1.05,
    timeAgo: "Il y a 2 min",
    type: "drop"
  },
  {
    id: "l2",
    productName: "Lessive Liquide Alpine 2L",
    store: "Carrefour",
    oldPrice: 13.50,
    newPrice: 12.49,
    timeAgo: "Il y a 5 min",
    type: "promo"
  },
  {
    id: "l3",
    productName: "Pâtes Coquillettes 500g",
    store: "Intermarché",
    oldPrice: 1.40,
    newPrice: 1.45,
    timeAgo: "Il y a 12 min",
    type: "increase"
  },
  {
    id: "l4",
    productName: "Eau Cristaline 6x1.5L",
    store: "Auchan",
    oldPrice: 1.25,
    newPrice: 1.14,
    timeAgo: "Il y a 18 min",
    type: "drop"
  },
  {
    id: "l5",
    productName: "Pâte à Tartiner 400g",
    store: "Lidl",
    oldPrice: 4.60,
    newPrice: 4.30,
    timeAgo: "Il y a 25 min",
    type: "promo"
  }
];

export default function LiveMarketTicker() {
  const [liveUpdates, setLiveUpdates] = useState<LivePriceUpdate[]>(INITIAL_LIVE_UPDATES);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [secondsAgo, setSecondsAgo] = useState(4);
  const [activeItemIndex, setActiveItemIndex] = useState(0);

  // Interval timer for live updates tick
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsAgo((prev) => (prev >= 59 ? 1 : prev + 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Cycle ticker items every 4 seconds
  useEffect(() => {
    const cycleTimer = setInterval(() => {
      setActiveItemIndex((prev) => (prev + 1) % liveUpdates.length);
    }, 4500);
    return () => clearInterval(cycleTimer);
  }, [liveUpdates]);

  const handleRefreshLive = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setSecondsAgo(1);
      // Simulate new price drop
      const stores = ["E.Leclerc", "Carrefour", "Intermarché", "Auchan", "Lidl"];
      const products = [
        "Jus d'Orange 1L", "Beurre Doux 250g", "Pommes Gala 1.5kg",
        "Dentifrice Triple Action", "Yaourts Nature x8", "Huile d'Olive 75cl"
      ];

      const randomStore = stores[Math.floor(Math.random() * stores.length)];
      const randomProd = products[Math.floor(Math.random() * products.length)];
      const oldP = Number((1.5 + Math.random() * 4).toFixed(2));
      const diff = Number((0.15 + Math.random() * 0.4).toFixed(2));
      const isDrop = Math.random() > 0.3;
      const newP = isDrop ? Number((oldP - diff).toFixed(2)) : Number((oldP + diff).toFixed(2));

      const newUpdate: LivePriceUpdate = {
        id: `live_${Date.now()}`,
        productName: randomProd,
        store: randomStore,
        oldPrice: oldP,
        newPrice: newP,
        timeAgo: "À l'instant",
        type: isDrop ? "drop" : "increase"
      };

      setLiveUpdates((prev) => [newUpdate, ...prev.slice(0, 5)]);
      setIsRefreshing(false);
      showToast(`Prix en direct mis à jour : ${randomProd} chez ${randomStore} !`, "info");
    }, 800);
  };

  const activeItem = liveUpdates[activeItemIndex] || liveUpdates[0];

  return (
    <div className="bg-slate-900 text-white rounded-[24px] p-4 sm:p-5 shadow-lg border border-slate-800 relative overflow-hidden">
      {/* Background glowing gradient decoration */}
      <div className="absolute top-0 right-0 -mt-8 -mr-8 w-48 h-48 bg-[#1A73E8]/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/3 -mb-8 w-40 h-40 bg-[#1E8E3E]/20 rounded-full blur-2xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-3">

        {/* Left Status Pulse Badge */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1.5 rounded-full">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-bold text-emerald-400 font-mono tracking-wider">
              SUIVI EN DIRECT
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-300">
            <Store className="h-3.5 w-3.5 text-[#1A73E8]" />
            <span>5 Enseignes surveillées</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400 font-mono">MaJ il y a {secondsAgo}s</span>
          </div>
        </div>

        {/* Center Live Ticker Banner Item */}
        <div className="flex-1 bg-slate-800/80 border border-slate-700/80 rounded-xl px-3.5 py-2 flex items-center justify-between gap-2 overflow-hidden shadow-inner">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 shrink-0 font-mono">
              {activeItem.store}
            </span>

            <span className="font-semibold text-xs text-slate-100 truncate">
              {activeItem.productName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0 font-mono text-xs">
            <span className="text-slate-400 line-through text-[11px]">
              {formatEuro(activeItem.oldPrice)}
            </span>

            <span
              className={`font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                activeItem.type === "drop" || activeItem.type === "promo"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                  : "bg-red-500/20 text-red-400 border border-red-500/40"
              }`}
            >
              {activeItem.type === "drop" || activeItem.type === "promo" ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <TrendingUp className="h-3 w-3" />
              )}
              {formatEuro(activeItem.newPrice)}
            </span>
          </div>
        </div>

        {/* Right Actions Trigger */}
        <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
          <button
            type="button"
            onClick={handleRefreshLive}
            disabled={isRefreshing}
            className="bg-[#1A73E8] hover:bg-[#1A43D0] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 shadow-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
            <span>Rafraîchir les Prix</span>
          </button>
        </div>

      </div>
    </div>
  );
}
