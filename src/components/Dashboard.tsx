import { useState } from "react";
import { Barcode, AlertTriangle, Package, TrendingUp, AlertCircle, Calendar, PlusCircle, ArrowUpRight, ArrowDownRight, Apple, RotateCcw, Target, ShieldCheck } from "lucide-react";
import { Product, Category, ReceiptScan } from "../types";
import LiveMarketTicker from "./LiveMarketTicker";
import { formatEuro, formatEuroShort } from "../utils/format";

interface DashboardProps {
  products: Product[];
  onNavigate: (view: string) => void;
  monthlyExpenses: number;
  yearlyExpenses: number;
  onResetMonthlyExpenses: () => void;
  onResetYearlyExpenses: () => void;
  scannedReceipts?: ReceiptScan[];
}

export default function Dashboard({
  products,
  onNavigate,
  monthlyExpenses,
  yearlyExpenses,
  onResetMonthlyExpenses,
  onResetYearlyExpenses,
  scannedReceipts = [],
}: DashboardProps) {
  const [definedBudget, setDefinedBudget] = useState<number | null>(() => {
    const saved = localStorage.getItem("sc_user_defined_monthly_budget");
    return saved && !isNaN(parseFloat(saved)) ? parseFloat(saved) : null;
  });

  // Calculate total of scanned receipts for current month
  const monthTicketsTotal = (scannedReceipts || [])
    .filter((r) => r.date && r.date.startsWith("2026-06"))
    .reduce((acc, r) => acc + r.totalAmount, 0);

  const currentDate = new Date("2026-06-07"); // Hardcorded local session sync date from context

  // 1. Calculations
  const totalProducts = products.length;
  
  const totalStockValue = products.reduce(
    (acc, item) => acc + (item.quantity * item.averagePrice),
    0
  );

  // Products soon-to-expire (expiry date is in the future but within 7 days, or already expired)
  const soonOrExpiredProducts = products.filter((item) => {
    if (!item.expiryDate) return false;
    const exp = new Date(item.expiryDate);
    const diffTime = exp.getTime() - currentDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 7; // Expired or expiring in <= 7 days
  });

  const soonExpiredCount = soonOrExpiredProducts.length;

  // Products to rebuy (stock == 0)
  const outOfStockProducts = products.filter((item) => item.quantity === 0);
  const outOfStockCount = outOfStockProducts.length;

  // 2. Count of items per category
  const categoryCounts = products.reduce((acc, current) => {
    acc[current.category] = (acc[current.category] || 0) + current.quantity;
    return acc;
  }, {} as Record<Category, number>);

  const totalItemQuantity = Object.values(categoryCounts).reduce((a, b) => a + b, 0) || 1;

  // Proportional horizontal list calculation for categories
  const categoryPercentage = Object.entries(categoryCounts).map(([cat, qty]) => ({
    category: cat as Category,
    quantity: qty,
    percent: Math.round((qty / totalItemQuantity) * 100),
  })).sort((a, b) => b.quantity - a.quantity);

  // Exponent statistics for SVG
  const recentPurchases = [
    { name: "Lait Demi-Écrémé", store: "Leclerc", total: 6.60, date: "01 juin 2026" },
    { name: "Pâtes Coquillettes", store: "Leclerc", total: 4.35, date: "30 mai 2026" },
    { name: "Pâte à Tartiner", store: "Intermarché", total: 4.50, date: "20 mai 2026" }
  ];

  return (
    <div className="space-y-6" id="view-dashboard">
      
      {/* Slogan & Intro Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <span>Scan Tes Courses — Tableau de Bord</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Suivi des prix en direct, scan intelligent de tickets et gestion de stock en Euros (€).
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 self-start md:self-auto">
          <Calendar className="h-4 w-4 text-[#1A73E8]" />
          <span>Mise à jour : 07 juin 2026 (En direct)</span>
        </div>
      </div>

      {/* Live Market Price Monitoring Ticker Widget */}
      <LiveMarketTicker />

      {/* Grid: Six Key Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        
        {/* Total products */}
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-5 hover:border-[#1A73E8]/30 transition-all duration-200 shadow-2xs">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 block">Produits Suivis</span>
            <span className="p-1 px-1.5 bg-[#D3E3FD] text-[#041E49] rounded-lg text-xs font-bold font-mono">STOCK</span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">{totalProducts}</span>
            <span className="text-xs text-slate-400 font-medium">réf.</span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-1.5">Dans la base locale</span>
        </div>

        {/* Valeur totale du stock */}
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-5 hover:border-green-300 transition-all duration-200 shadow-2xs">
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 block">Valeur du Stock</span>
            <span className="p-1.5 bg-green-50 text-[#1E8E3E] rounded-lg"><TrendingUp className="h-4 w-4" /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-2xl font-bold text-slate-900">{formatEuro(totalStockValue)}</span>
          </div>
          <span className="text-[10px] text-[#1E8E3E] font-semibold block mt-1.5 flex items-center gap-0.5">
            <ArrowUpRight className="h-3 w-3" /> Valeur totale
          </span>
        </div>

        {/* Soon to expire */}
        <button
          onClick={() => onNavigate("stock")}
          className="bg-white text-left rounded-[24px] border border-[#E0E0E0] p-5 hover:border-amber-300 transition-all duration-200 cursor-pointer block shadow-2xs"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 block">Bientôt Périmés</span>
            <span className={`p-1 px-1.5 rounded-lg text-xs font-bold ${soonExpiredCount > 0 ? "bg-[#FCE8E6] text-[#B3261E]" : "bg-slate-100 text-slate-500"}`}>
              {soonExpiredCount > 0 ? "ALERTE" : "OK"}
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className={`text-2xl font-bold ${soonExpiredCount > 0 ? "text-[#B3261E]" : "text-slate-900"}`}>{soonExpiredCount}</span>
            <span className="text-xs text-slate-400 font-medium">articles</span>
          </div>
          <span className="text-[10px] text-slate-400 truncate block mt-1.5">Alerte sous 7 jours</span>
        </button>

        {/* Stock épuisé à racheter */}
        <button
          onClick={() => onNavigate("predictions")}
          className="bg-white text-left rounded-[24px] border border-[#E0E0E0] p-5 hover:border-red-300 transition-all duration-200 cursor-pointer block shadow-2xs"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs font-bold text-slate-500 block">Rupture (Épuisé)</span>
            <span className={`p-1.5 rounded-lg ${outOfStockCount > 0 ? "bg-[#FCE8E6] text-[#B3261E]" : "bg-slate-50 text-slate-400"}`}>
              <AlertCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className={`text-2xl font-bold ${outOfStockCount > 0 ? "text-[#B3261E]" : "text-slate-900"}`}>{outOfStockCount}</span>
            <span className="text-xs text-slate-400 font-medium">produit</span>
          </div>
          <span className="text-[10px] text-slate-400 block mt-1.5">À rajouter en courses</span>
        </button>

        {/* Expenses of Month */}
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 block">Dépenses du Mois</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#041E49] bg-[#D3E3FD] px-1.5 py-0.5 rounded">Juin</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-900">{formatEuro(monthlyExpenses)}</span>
            </div>
            <span className="text-[10px] text-[#1E8E3E] font-semibold block mt-1.5 flex items-center gap-0.5">
              <ArrowDownRight className="h-3 w-3" /> -4.5% vs mai
            </span>
          </div>

          <button
            type="button"
            onClick={onResetMonthlyExpenses}
            className="mt-3 w-full text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 py-1.5 px-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <RotateCcw className="h-3 w-3" />
            Mise à zéro
          </button>
        </div>

        {/* Budget Définissable pour le Mois & Déduction Automatique des Tickets */}
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-5 shadow-2xs flex flex-col justify-between space-y-3">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-900 block flex items-center gap-1.5">
                <Target className="h-4 w-4 text-[#1A73E8]" />
                Budget Définissable (Mois)
              </span>
              <span className="text-[10px] text-slate-400">Déduction automatique des tickets</span>
            </div>

            <button
              type="button"
              onClick={() => {
                const val = prompt(
                  "Définir votre budget pour ce mois (€) [Laissez vide pour case vide] :",
                  definedBudget !== null ? definedBudget.toString() : ""
                );
                if (val === null) return;
                if (val.trim() === "") {
                  setDefinedBudget(null);
                  localStorage.removeItem("sc_user_defined_monthly_budget");
                } else {
                  const num = parseFloat(val);
                  if (!isNaN(num)) {
                    setDefinedBudget(num);
                    localStorage.setItem("sc_user_defined_monthly_budget", num.toString());
                  }
                }
              }}
              className="text-[10px] font-bold text-[#1A73E8] bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-1 rounded-lg transition-all cursor-pointer shrink-0"
            >
              {definedBudget !== null ? "✏️ Modifier" : "➕ Définir budget"}
            </button>
          </div>

          {definedBudget !== null ? (
            <div className="space-y-2">
              <div className="flex items-baseline justify-between text-xs font-mono">
                <span className="text-slate-500 font-sans">Budget défini :</span>
                <strong className="text-slate-900 text-sm">{definedBudget.toFixed(2)} €</strong>
              </div>

              <div className="flex items-baseline justify-between text-xs font-mono">
                <span className="text-slate-500 font-sans">Tickets déduits :</span>
                <strong className="text-red-600 text-sm">- {monthTicketsTotal.toFixed(2)} €</strong>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-baseline justify-between">
                <span className="text-xs font-bold text-slate-900 font-sans">Solde Restant :</span>
                <strong className={`text-base font-mono font-bold ${
                  definedBudget - monthTicketsTotal >= 0 ? "text-[#1E8E3E]" : "text-red-600 animate-pulse"
                }`}>
                  {(definedBudget - monthTicketsTotal).toFixed(2)} €
                </strong>
              </div>

              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    monthTicketsTotal > definedBudget ? "bg-red-500" : "bg-[#1E8E3E]"
                  }`}
                  style={{ width: `${Math.min(100, (monthTicketsTotal / definedBudget) * 100)}%` }}
                />
              </div>
            </div>
          ) : (
            <div
              onClick={() => {
                const val = prompt("Définir votre budget pour ce mois (€) :");
                if (val && !isNaN(parseFloat(val))) {
                  const num = parseFloat(val);
                  setDefinedBudget(num);
                  localStorage.setItem("sc_user_defined_monthly_budget", num.toString());
                }
              }}
              className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center cursor-pointer hover:bg-slate-100 transition-all space-y-1 my-auto"
            >
              <span className="text-sm font-bold text-slate-400 block font-mono">-- € (Case vide)</span>
              <span className="text-[10px] text-[#1A73E8] font-bold block">Cliquez ici pour définir votre budget du mois</span>
            </div>
          )}
        </div>

        {/* Expenses of Year */}
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-5 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <span className="text-xs font-bold text-slate-500 block">Dépenses de l&apos;Année</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">2026</span>
            </div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-slate-900">{formatEuro(yearlyExpenses)}</span>
            </div>
            <span className="text-[10px] text-slate-400 block mt-1.5">Budget courses cumulé</span>
          </div>

          <button
            type="button"
            onClick={onResetYearlyExpenses}
            className="mt-3 w-full text-[10px] font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 py-1.5 px-2 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
          >
            <RotateCcw className="h-3 w-3" />
            Mise à zéro
          </button>
        </div>

      </div>

      {/* Grid: Graphs, categories, Quick launches */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Visual Categories progress division */}
        <div className="lg:col-span-4 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">Répartition par Catégories</h3>
            <p className="text-xs text-slate-500 mt-1">Analyse volumétrique des produits en stock domestique.</p>
          </div>

          <div className="space-y-3">
            {categoryPercentage.length > 0 ? (
              categoryPercentage.map((item) => (
                <div key={item.category} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-600">{item.category}</span>
                    <span className="font-semibold text-slate-900">
                      {item.quantity} {item.quantity > 1 ? "unités" : "unité"} <span className="text-slate-400">({item.percent}%)</span>
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.category === Category.Alimentaire
                          ? "bg-[#1A73E8]"
                          : item.category === Category.Boissons
                          ? "bg-[#1E8E3E]"
                          : item.category === Category.Hygiene
                          ? "bg-purple-600"
                          : item.category === Category.Entretien
                          ? "bg-amber-600"
                          : "bg-slate-400"
                      }`}
                      style={{ width: `${item.percent}%` }}
                      id={`bar-${item.category}`}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-slate-400">
                Aucun produit en stock actuellement. Scanner un produit pour l&apos;ajouter !
              </div>
            )}
          </div>
        </div>

        {/* Center/Right Column: Bar Chart Expenses and Recent Logs */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Expenses Chart (SVG representation) */}
          <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 flex flex-col justify-between">
            <div className="pb-2">
              <h3 className="font-semibold text-slate-900 text-sm">Évolution Mensuelle du Budget</h3>
              <p className="text-xs text-slate-500 mt-0.5">Janvier - Juin 2026 en Euros (€).</p>
            </div>

            {/* Custom SVG Line Chart */}
            <div className="h-44 w-full relative pt-3">
              <svg className="w-full h-full" viewBox="0 0 300 120" preserveAspectRatio="none">
                {/* Grid guidelines */}
                <line x1="0" y1="20" x2="300" y2="20" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                <line x1="0" y1="60" x2="300" y2="60" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                <line x1="0" y1="100" x2="300" y2="100" stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3" />
                
                {/* SVG Area spline */}
                <path
                  d="M 10 100 Q 58 75, 106 60 T 202 45 T 290 35 L 290 115 L 10 115 Z"
                  fill="url(#gradient-blue)"
                  opacity="0.12"
                />

                {/* SVG Spine line */}
                <path
                  d="M 10 110 L 68 85 L 126 62 L 184 55 L 242 42 L 290 35"
                  fill="none"
                  stroke="#1A73E8"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />

                {/* Markers Circles */}
                <circle cx="10" cy="110" r="3.5" fill="#1A73E8" />
                <circle cx="68" cy="85" r="3.5" fill="#1A73E8" />
                <circle cx="126" cy="62" r="3.5" fill="#1A73E8" />
                <circle cx="184" cy="55" r="3.5" fill="#1A73E8" />
                <circle cx="242" cy="42" r="3.5" fill="#1A73E8" />
                <circle cx="290" cy="35" r="4" fill="#1E8E3E" stroke="#ffffff" strokeWidth="1" />

                {/* Defining SVG linear gradients */}
                <defs>
                  <linearGradient id="gradient-blue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1A73E8" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Labels bar */}
              <div className="flex justify-between text-[9px] text-slate-400 font-medium px-2 mt-2">
                <span>Jan (110€)</span>
                <span>Fév (135€)</span>
                <span>Mar (158€)</span>
                <span>Avr (165€)</span>
                <span>Mai (178€)</span>
                <span className="text-[#1E8E3E] font-bold">Juin (184€)</span>
              </div>
            </div>
            
            <div className="text-[10px] text-slate-400 text-center border-t border-slate-100 pt-3 mt-2">
              Tendance budgétaire : <span className="text-[#B3261E] font-semibold">+14% d&apos;augmentation globale</span> en raison de l&apos;inflation alimentaire.
            </div>
          </div>

          {/* Quick Actions Shortcuts */}
          <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Fiches & Raccourcis Rapides</h3>
              <p className="text-xs text-slate-500 mt-1">Simulez les comportements clés de l&apos;application en 1 clic.</p>
            </div>

            <div className="space-y-2.5 mt-4 flex-1 justify-center flex flex-col">
              <button
                onClick={() => onNavigate("ticket")}
                className="w-full flex items-center justify-between p-3.5 py-3 bg-[#E6F4EA] hover:bg-[#D2EBD9] text-[#1E8E3E] font-semibold text-xs rounded-xl transition-all text-left cursor-pointer"
                id="btn-shortcut-ticket"
              >
                <span>📷 Scanner un ticket de courses</span>
                <span>&rarr;</span>
              </button>

              <button
                onClick={() => onNavigate("scan")}
                className="w-full flex items-center justify-between p-3.5 py-3 bg-[#D3E3FD] hover:bg-[#C2D7FA] text-[#041E49] font-semibold text-xs rounded-xl transition-all text-left cursor-pointer"
                id="btn-shortcut-barcode"
              >
                <span>🔍 Scanner un code-barres</span>
                <span>&rarr;</span>
              </button>

              <button
                onClick={() => onNavigate("predictions")}
                className="w-full flex items-center justify-between p-3.5 py-3 bg-purple-50 hover:bg-purple-100 text-purple-700 font-semibold text-xs rounded-xl border border-purple-100 transition-all text-left cursor-pointer"
                id="btn-shortcut-ia"
              >
                <span>🥖 Conseiller IA & Suggestion de courses</span>
                <span>&rarr;</span>
              </button>
            </div>

            <div className="pt-3 border-t border-slate-100 text-[10px] text-center text-slate-400 mt-4">
              Dispositif synchronisé en continu.
            </div>
          </div>

        </div>

      </div>

      {/* Expiry / Out-of-Stock alerts box and Recents */}
      <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-6">
        <h3 className="font-semibold text-slate-900 text-sm mb-4 flex items-center gap-1.5 font-sans">
          <AlertCircle className="h-4.5 w-4.5 text-[#1A73E8]" />
          Alertes de péremption imminente & Ruptures prioritaires
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Expiry Warnings */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Périment sous peu</h4>
            {products.filter(p => p.expiryDate && p.quantity > 0).length > 0 ? (
              products.filter(p => p.expiryDate && p.quantity > 0).slice(0, 3).map((prod) => {
                const exp = new Date(prod.expiryDate!);
                const diff = Math.ceil((exp.getTime() - currentDate.getTime()) / (1000 * 60 * 60 * 24));
                const daysLabel = diff === 0 ? "Aujourd'hui !" : diff < 0 ? "Dépassé !" : `dans ${diff} jours`;
                
                return (
                  <div key={prod.barcode} className="flex items-center justify-between p-3 bg-amber-50 hover:bg-amber-100/50 border border-amber-200 rounded-xl text-xs transition-all">
                    <div className="flex items-center gap-2">
                       <span className="p-1 px-1.5 bg-amber-200 text-amber-800 rounded-md font-bold font-mono">
                        {prod.quantity}x
                      </span>
                      <div>
                        <span className="font-bold text-slate-800 block">{prod.name}</span>
                        <span className="text-[10px] text-slate-500">{prod.brand}</span>
                      </div>
                    </div>
                    <span className="font-bold text-amber-850 text-amber-800 text-[11px] bg-white px-2.5 py-1 border border-amber-200 rounded-lg shrink-0">
                      ⌛ {daysLabel}
                    </span>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-slate-400 italic">Aucune alerte de péremption imminente ✓</p>
            )}
          </div>

          {/* Out of stock list */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Ruptures de stock (0 Restant)</h4>
            {outOfStockProducts.length > 0 ? (
              outOfStockProducts.slice(0, 3).map((prod) => (
                <div key={prod.barcode} className="flex items-center justify-between p-3 bg-red-50 hover:bg-[#FCE8E6]/60 border border-[#FCE8E6] rounded-xl text-xs transition-all">
                  <div className="flex items-center gap-2">
                    <span className="p-1 px-2 bg-[#FCE8E6] text-[#B3261E] rounded-md font-bold">
                      0
                    </span>
                    <div>
                      <span className="font-bold text-slate-800 block">{prod.name}</span>
                      <span className="text-[10px] text-slate-500">{prod.brand}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onNavigate("predictions")}
                    className="text-xs font-bold text-[#B3261E] hover:underline cursor-pointer shrink-0"
                    id={`btn-rebuy-${prod.barcode}`}
                  >
                    Ajouter +
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 italic">Toutes vos réserves de placard sont à flot ! ✓</p>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
