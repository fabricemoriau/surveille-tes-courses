import React, { useState, useMemo } from "react";
import { TrendingUp, LineChart, ShieldAlert, Award, ChevronRight, DollarSign, Store, BarChart3, ReceiptCent, Download, Search, FileSpreadsheet, CheckCircle2, AlertTriangle, ShoppingCart, Plus } from "lucide-react";
import { Product, PriceHistoryEntry, ShoppingListItem, Category } from "../types";
import { formatEuro } from "../utils/format";
import { showToast } from "../utils/toast";
import OnlineStoreCatalog from "./OnlineStoreCatalog";

interface StatsAnalysisProps {
  products: Product[];
  onAddBulkShoppingItems?: (items: Omit<ShoppingListItem, "id">[]) => void;
}

export default function StatsAnalysis({ products, onAddBulkShoppingItems }: StatsAnalysisProps) {
  // Select active product for Price History Graph
  // Default to first product with history, or lait
  const itemsWithHistory = products.filter((p) => p.priceHistory && p.priceHistory.length > 0);
  const [selectedBarcode, setSelectedBarcode] = useState(
    itemsWithHistory.find((p) => p.barcode === "3228020100012")?.barcode || 
    itemsWithHistory[0]?.barcode || 
    ""
  );

  const activeProduct = products.find((p) => p.barcode === selectedBarcode);

  // Price catalog search and export logic
  const [priceSearchTerm, setPriceSearchTerm] = useState("");

  const filteredCatalog = useMemo(() => {
    return products.filter((p) => {
      const term = priceSearchTerm.toLowerCase();
      return (
        p.name.toLowerCase().includes(term) ||
        p.brand.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.barcode.toLowerCase().includes(term)
      );
    });
  }, [products, priceSearchTerm]);

  const handleExportPriceCatalogCSV = () => {
    const headings = "Code-barres;Nom;Marque;Categorie;Prix Moyen;Prix Min;Magasin Le Moins Cher;Prix Max;Economie Potentielle\n";
    const body = products
      .map((p) => {
        const history = p.priceHistory || [];
        const prices = history.length > 0 ? history.map((h) => h.price) : [p.averagePrice];
        const minP = Math.min(...prices);
        const maxP = Math.max(...prices);
        const cheapest = history.find((h) => h.price === minP)?.store || "N/A";
        const diff = (maxP - minP).toFixed(2);

        return `"${p.barcode}";"${p.name}";"${p.brand}";"${p.category}";${p.averagePrice.toFixed(2)};${minP.toFixed(2)};"${cheapest}";${maxP.toFixed(2)};${diff}`;
      })
      .join("\n");

    const blob = new Blob([headings + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `catalogue-prix-produits-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compute stats for selected product
  const priceStats = (() => {
    if (!activeProduct || activeProduct.priceHistory.length === 0) {
      return { min: 0, max: 0, avg: 0, cheapestStore: "Inconnu" };
    }

    const prices = activeProduct.priceHistory.map((h) => h.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const sum = prices.reduce((a, b) => a + b, 0);
    const avg = Number((sum / prices.length).toFixed(2));

    // Find the entry with min price to get cheapest store
    const cheapestEntry = activeProduct.priceHistory.reduce((prev, current) => {
      return prev.price < current.price ? prev : current;
    });

    return { min, max, avg, cheapestStore: cheapestEntry.store };
  })();

  // Sort and extract spending stats
  const mostExpensive = [...products]
    .sort((a, b) => b.averagePrice - a.averagePrice)
    .slice(0, 3);

  const highestQuantities = [...products]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 3);

  // SVG coordinate calculations for Price History
  const renderHistoryGraph = () => {
    if (!activeProduct || activeProduct.priceHistory.length < 2) {
      return (
        <div className="h-40 flex items-center justify-center border border-slate-100 rounded-xl bg-slate-50 text-slate-405 text-xs text-slate-400">
          Pas assez d&apos;historique de prix disponible pour tracer un graphique (minimum 2 saisies requises).
        </div>
      );
    }

    const history = [...activeProduct.priceHistory].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    const prices = history.map((h) => h.price);
    const maxVal = Math.max(...prices) * 1.1; // Add padding to top
    const minVal = Math.min(...prices) * 0.9; // Add padding to bottom
    const range = maxVal - minVal || 1;

    const width = 400;
    const height = 150;
    const paddingLeft = 35;
    const paddingRight = 15;
    const paddingTop = 15;
    const paddingBottom = 20;

    const graphWidth = width - paddingLeft - paddingRight;
    const graphHeight = height - paddingTop - paddingBottom;

    // Map history elements into SVG coordinates
    const points = history.map((entry, idx) => {
      const x = paddingLeft + (idx / (history.length - 1)) * graphWidth;
      const y = paddingTop + graphHeight - ((entry.price - minVal) / range) * graphHeight;
      return { x, y, entry };
    });

    // Create path d string
    const dPath = points.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

    return (
      <div className="space-y-3">
        <div className="relative h-44 bg-white border border-slate-100 rounded-xl p-3 shadow-3xs">
          <svg className="w-full h-full" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
            {/* Draw Y axes guidelines */}
            <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#f8fafc" strokeWidth="1" />
            <line x1={paddingLeft} y1={paddingTop + graphHeight / 2} x2={width - paddingRight} y2={paddingTop + graphHeight / 2} stroke="#f8fafc" strokeWidth="1" />
            <line x1={paddingLeft} y1={paddingTop + graphHeight} x2={width - paddingRight} y2={paddingTop + graphHeight} stroke="#e2e8f0" strokeWidth="1" />

            {/* Draw Graph spline path */}
            <path d={dPath} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />

            {/* Draw Circles and interactive hover points */}
            {points.map((pt, idx) => (
              <g key={idx} className="group/dot cursor-pointer">
                <circle cx={pt.x} cy={pt.y} r="4" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" className="hover:fill-blue-500/10" />
                
                {/* Floating coordinate tooltip */}
                <text
                  x={pt.x}
                  y={pt.y - 12}
                  textAnchor="middle"
                  className="hidden group-hover/dot:block text-[8px] font-bold fill-slate-800 bg-white"
                >
                  {pt.entry.price.toFixed(2)}€ ({pt.entry.store})
                </text>
              </g>
            ))}

            {/* Left Y label marks */}
            <text x="5" y={paddingTop + 4} className="text-[8px] font-semibold fill-slate-400 font-mono">
              {maxVal.toFixed(2)}€
            </text>
            <text x="5" y={paddingTop + graphHeight + 4} className="text-[8px] font-semibold fill-slate-400 font-mono">
              {minVal.toFixed(2)}€
            </text>
          </svg>

          {/* Bottom Custom date markings */}
          <div className="flex justify-between text-[9px] text-slate-400 font-medium mt-1" style={{ paddingLeft: `${paddingLeft}px` }}>
            {history.map((h, i) => {
              const dParts = h.date.split("-");
              const label = dParts[1] && dParts[2] ? `${dParts[2]}/${dParts[1]}` : h.date;
              return <span key={i}>{label}</span>;
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in" id="view-stats">
      
      {/* Header section */}
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-[#1A73E8]" />
          Historique des Prix & Analyses IA
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Observez et analysez l&apos;inflation de vos courses domestiques sur un produit précis ou affichez le palmarès de vos placards.
        </p>
      </div>

      {/* Quarterly Inflation Rate Chart & Indicator */}
      <div className="bg-[#D3E3FD]/30 border border-[#1A73E8]/20 rounded-[24px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#1A73E8]" />
            <h3 className="font-bold text-slate-900 text-sm">Indice d&apos;Inflation des Courses (Suivi 6 Mois)</h3>
          </div>
          <span className="text-xs font-mono font-bold text-[#1E8E3E] bg-[#E6F4EA] border border-green-200 px-2.5 py-1 rounded-xl">
            +0.4% (Inflation maîtrisée)
          </span>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Suivi de la variation du panier moyen d&apos;épicerie sur les 6 derniers mois (Janvier à Juin 2026).
        </p>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-xs font-mono pt-1">
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[9px] text-slate-400 block font-sans">Jan 26</span>
            <strong className="text-slate-900 text-xs">110 €</strong>
            <span className="text-[8px] text-slate-500 font-sans block">Base</span>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[9px] text-slate-400 block font-sans">Fév 26</span>
            <strong className="text-slate-900 text-xs">135 €</strong>
            <span className="text-[8px] text-slate-500 font-sans block">+1.1%</span>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[9px] text-slate-400 block font-sans">Mar 26</span>
            <strong className="text-slate-900 text-xs">158 €</strong>
            <span className="text-[8px] text-red-600 font-sans block">+1.8%</span>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[9px] text-slate-400 block font-sans">Avr 26</span>
            <strong className="text-slate-900 text-xs">165 €</strong>
            <span className="text-[8px] text-slate-500 font-sans block">+0.2%</span>
          </div>
          <div className="bg-white p-2 rounded-xl border border-slate-200">
            <span className="text-[9px] text-slate-400 block font-sans">Mai 26</span>
            <strong className="text-slate-900 text-xs">178 €</strong>
            <span className="text-[8px] text-emerald-600 font-sans block font-bold">-0.5%</span>
          </div>
          <div className="bg-white p-2 rounded-xl border border-blue-300 shadow-2xs">
            <span className="text-[9px] text-[#1A73E8] block font-sans font-bold">Juin 26</span>
            <strong className="text-[#1A73E8] text-xs">184 €</strong>
            <span className="text-[8px] text-[#1E8E3E] font-sans block font-bold">Stabilité</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Dynamic Product selector and price trends linechart */}
        <div className="lg:col-span-7 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1">
                <LineChart className="h-4.5 w-4.5 text-[#1A73E8]" />
                Évolution Graphique Saisonnier
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">Suivi de l&apos;indice des prix d&apos;achat déclarés.</p>
            </div>

            {/* Active input select product dropdown */}
            <select
              value={selectedBarcode}
              onChange={(e) => setSelectedBarcode(e.target.value)}
              className="text-xs font-semibold bg-slate-50 hover:bg-slate-100 border border-[#E0E0E0] text-slate-700 py-1.5 px-3 rounded-xl outline-none cursor-pointer max-w-[200px]"
            >
              {itemsWithHistory.map((item) => (
                <option key={item.barcode} value={item.barcode}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          {/* Vérificateur & Diagnostic du Meilleur Prix Widget */}
          {activeProduct && (() => {
            const history = activeProduct.priceHistory || [];
            if (history.length === 0) return null;

            const sortedHistory = [...history].sort((a, b) => a.price - b.price);
            const cheapestEntry = sortedHistory[0];
            const lastEntry = history[history.length - 1];

            const isBestPrice = lastEntry.price <= cheapestEntry.price;
            const priceDiff = Number((lastEntry.price - cheapestEntry.price).toFixed(2));

            return (
              <div className={`p-4 rounded-2xl border text-xs space-y-2 animate-fade-in ${
                isBestPrice
                  ? "bg-[#E6F4EA] border-[#1E8E3E]/30 text-emerald-900"
                  : "bg-amber-50/80 border-amber-200 text-amber-900"
              }`}>
                <div className="flex items-center justify-between font-bold flex-wrap gap-2">
                  <span className="flex items-center gap-1.5 text-xs sm:text-sm">
                    {isBestPrice ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-[#1E8E3E]" />
                    ) : (
                      <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
                    )}
                    {isBestPrice ? "✅ ACHETÉ AU MEILLEUR PRIX !" : "⚠️ SURCOÛT CONSTATÉ"}
                  </span>

                  <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-black/10 font-bold">
                    Dernier achat : {formatEuro(lastEntry.price)} ({lastEntry.store})
                  </span>
                </div>

                <p className="leading-relaxed">
                  {isBestPrice ? (
                    <>Félicitations ! Vous achetez <strong>{activeProduct.name}</strong> au meilleur prix enregistré (<strong>{formatEuro(lastEntry.price)}</strong> chez <strong>{lastEntry.store}</strong>).</>
                  ) : (
                    <>
                      Vous avez acheté <strong>{activeProduct.name}</strong> à <strong>{formatEuro(lastEntry.price)}</strong> chez <strong>{lastEntry.store}</strong>, alors qu&apos;il est vendu <strong>{formatEuro(cheapestEntry.price)}</strong> chez <strong className="text-[#1E8E3E]">{cheapestEntry.store}</strong>.
                      <br />
                      💡 <strong>Conseil d&apos;Achat :</strong> Prenez-le chez <strong className="text-[#1E8E3E]">{cheapestEntry.store}</strong> pour économiser <strong className="text-amber-800">+{formatEuro(priceDiff)}/unité</strong> !
                    </>
                  )}
                </p>
              </div>
            );
          })()}

          {activeProduct ? (
            <div className="space-y-6">
              
              {/* Plot the line diagram of SVG */}
              {renderHistoryGraph()}

              {/* Dynamic Min Max Mid summary badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 rounded-xl p-3 text-center border border-[#E0E0E0]">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block">Prix Minimum</span>
                  <span className="text-lg font-bold text-[#1E8E3E] block mt-0.5">{formatEuro(priceStats.min)}</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Meilleure offre</span>
                </div>

                <div className="bg-[#D3E3FD] rounded-xl p-3 text-center border border-[#1A73E8]/30">
                  <span className="text-[10px] font-semibold text-[#041E49]/80 uppercase tracking-wide block">Prix Moyen</span>
                  <span className="text-lg font-bold text-[#1A73E8] block mt-0.5">{formatEuro(priceStats.avg)}</span>
                  <span className="text-[8px] text-[#041E49]/60 block mt-0.5 font-medium">Pondéré</span>
                </div>

                <div className="bg-slate-50 rounded-xl p-3 text-center border border-[#E0E0E0]">
                  <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide block">Prix Maximum</span>
                  <span className="text-lg font-bold text-[#B3261E] block mt-0.5">{formatEuro(priceStats.max)}</span>
                  <span className="text-[8px] text-slate-400 block mt-0.5">Pic d&apos;inflation</span>
                </div>
              </div>

              {/* Smart analysis card */}
              <div className="bg-[#D3E3FD]/40 border border-[#1A73E8]/20 p-4 rounded-xl flex items-start gap-2.5 text-xs">
                <Store className="h-5 w-5 text-[#1A73E8] shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="font-bold text-[#041E49]">Conseil Magasin intelligent :</h4>
                  <p className="text-slate-700 leading-relaxed">
                    Le magasin le moins cher enregistré pour votre produit <strong className="text-[#041E49]">{activeProduct.name}</strong> est <strong className="text-[#1E8E3E]">{priceStats.cheapestStore}</strong> à seulement <strong className="text-[#041E49]">{formatEuro(priceStats.min)}</strong>. Évitez les autres revendeurs pour économiser jusqu&apos;à <strong className="text-[#041E49]">{formatEuro(priceStats.max - priceStats.min)}</strong> par achat.
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="text-center py-10 text-slate-400 text-xs">
              Aucun produit n&apos;est enregistré avec un historique des prix suffisant dans votre base de données.
            </div>
          )}

        </div>

        {/* Right Side: Palmares, Most expensive, Highest Quantities */}
        <div className="lg:col-span-5 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
          
          {/* Most expensive items */}
          <div className="space-y-3">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1">
              <ShieldAlert className="h-4.5 w-4.5 text-[#B3261E]" />
              Vos Produits les Plus Chers (€/unité)
            </h3>
            <p className="text-[11px] text-slate-500">Palmarès des produits à fort impact budgétaire.</p>

            <div className="space-y-2">
              {mostExpensive.map((item, idx) => (
                <div key={item.barcode} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all border border-[#E0E0E0]/30 animate-duration-150">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-bold font-mono text-slate-400 shrink-0">#{idx + 1}</span>
                    <div className="truncate">
                      <span className="font-semibold text-xs text-slate-800 block truncate">{item.name}</span>
                      <span className="text-[10px] text-slate-500">{item.brand}</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-800 bg-white border border-[#E0E0E0] px-2.5 py-1 rounded-lg shrink-0">
                    {item.averagePrice.toFixed(2)} €
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Highest volume stock cards */}
          <div className="space-y-3 pt-5 border-t border-slate-100">
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1">
              <Award className="h-4.5 w-4.5 text-[#1E8E3E]" />
              Vos Stocks les Plus Volumineux (unités)
            </h3>
            <p className="text-[11px] text-slate-505 text-slate-500">Les réserves qui occupent le plus vos placards domestiques.</p>

            <div className="space-y-2">
              {highestQuantities.map((item, idx) => (
                <div key={item.barcode} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition-all border border-[#E0E0E0]/30 animate-duration-150">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xs font-bold font-mono text-slate-400 shrink-0">#{idx + 1}</span>
                    <div className="truncate">
                      <span className="font-semibold text-xs text-slate-800 block truncate">{item.name}</span>
                      <span className="text-[10px] text-slate-505 text-slate-500">{item.brand}</span>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#1E8E3E] bg-[#E6F4EA] border border-green-200 px-2.5 py-1 rounded-lg shrink-0">
                    {item.quantity} unités
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Full Price Table by Product Section */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-[#1E8E3E]" />
              Catalogue & Grille Tarifaire des Prix par Produit
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Consultez les prix moyens, minimums et maximums constatés pour chaque article et identifiez l&apos;enseigne la moins chère.
            </p>
          </div>

          <button
            type="button"
            onClick={handleExportPriceCatalogCSV}
            className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Download className="h-3.5 w-3.5" /> Exporter la Grille Tarifaire (CSV)
          </button>
        </div>

        {/* Search filter for price catalog */}
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher par nom de produit, marque, catégorie ou code-barres (EAN)..."
            value={priceSearchTerm}
            onChange={(e) => setPriceSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-xl text-xs outline-none focus:border-[#1A73E8]"
          />
        </div>

        {/* Price List Table */}
        <div className="overflow-x-auto border border-[#E0E0E0] rounded-2xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 border-b border-[#E0E0E0] text-[11px] text-slate-500 font-semibold">
              <tr>
                <th className="p-3">Produit & Marque</th>
                <th className="p-3">Catégorie</th>
                <th className="p-3">Prix Moyen</th>
                <th className="p-3">Meilleur Prix (Min)</th>
                <th className="p-3">Enseigne la Moins Chère</th>
                <th className="p-3">Prix Max</th>
                <th className="p-3">Écart de Prix</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
              {filteredCatalog.length > 0 ? (
                filteredCatalog.map((p) => {
                  const history = p.priceHistory || [];
                  const prices = history.length > 0 ? history.map(h => h.price) : [p.averagePrice];
                  const minP = Math.min(...prices);
                  const maxP = Math.max(...prices);
                  const cheapest = history.find(h => h.price === minP)?.store || "Leclerc";
                  const diff = maxP - minP;

                  return (
                    <tr key={p.barcode} className="hover:bg-slate-50/80 transition-all">
                      <td className="p-3 font-bold font-sans text-slate-900">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-9 w-9 object-contain rounded-lg border p-0.5 bg-white shrink-0 shadow-2xs"
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150";
                            }}
                          />
                          <div>
                            <span className="block font-bold text-slate-900">{p.name}</span>
                            <span className="text-[10px] text-slate-400 font-normal">{p.brand} • EAN: {p.barcode}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 font-sans text-slate-600 font-medium">{p.category}</td>
                      <td className="p-3 font-bold text-[#1A73E8]">{p.averagePrice.toFixed(2)} €</td>
                      <td className="p-3 font-bold text-[#1E8E3E]">{minP.toFixed(2)} €</td>
                      <td className="p-3 font-sans">
                        <span className="bg-[#E6F4EA] text-[#1E8E3E] border border-green-200 px-2 py-0.5 rounded-md font-bold text-[10px]">
                          {cheapest}
                        </span>
                      </td>
                      <td className="p-3 text-red-600 font-bold">{maxP.toFixed(2)} €</td>
                      <td className="p-3 font-sans">
                        {diff > 0 ? (
                          <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md font-bold text-[10px]">
                            -{diff.toFixed(2)} € (Économie)
                          </span>
                        ) : (
                          <span className="text-slate-400 text-[10px] italic">Prix stable</span>
                        )}
                      </td>
                      <td className="p-3 text-right">
                        {onAddBulkShoppingItems && (
                          <button
                            type="button"
                            onClick={() => {
                              onAddBulkShoppingItems([{
                                name: p.name,
                                brand: p.brand,
                                category: p.category,
                                quantity: 1,
                                estimatedPrice: minP,
                                isChecked: false,
                                store: cheapest,
                                reason: `Ajouté depuis la grille tarifaire (Meilleur prix chez ${cheapest}).`,
                              }]);
                              showToast(`"${p.name}" ajouté à votre liste d'achats (Magasin : ${cheapest}) !`);
                            }}
                            className="bg-blue-50 hover:bg-[#1A73E8] text-[#1A73E8] hover:text-white border border-blue-200 font-bold text-[11px] py-1 px-2.5 rounded-lg transition-all cursor-pointer inline-flex items-center gap-1 shrink-0 font-sans"
                          >
                            <ShoppingCart className="h-3 w-3" />
                            <span>+ Liste</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-sans italic">
                    Aucun produit ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Online Catalog Search Section (Deplaced from Liste IA to Prix) */}
      <OnlineStoreCatalog onAddBulkShoppingItems={onAddBulkShoppingItems || (() => {})} />

    </div>
  );
}
