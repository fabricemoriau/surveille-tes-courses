import React, { useState, useEffect, useMemo } from "react";
import {
  ShoppingCart,
  Sparkles,
  Plus,
  CheckCircle,
  RefreshCw,
  Trash2,
  Heart,
  Lightbulb,
  BookOpen,
  Utensils,
  Store,
  Tag,
  Filter,
  CheckSquare,
  Square,
  X,
  ListPlus
} from "lucide-react";
import { Product, ShoppingListItem, Category, FidelityCard } from "../types";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";
import { formatEuro } from "../utils/format";
import FidelityCards from "./FidelityCards";
import OnlineStoreCatalog from "./OnlineStoreCatalog";

interface AIPredictionsProps {
  products: Product[];
  shoppingList: ShoppingListItem[];
  fidelityCards?: FidelityCard[];
  onAddFidelityCard?: (card: Omit<FidelityCard, "id">) => void;
  onDeleteFidelityCard?: (id: string) => void;
  onAddShoppingItem: (item: Omit<ShoppingListItem, "id">) => void;
  onToggleShoppingItem: (id: string) => void;
  onDeleteShoppingItem: (id: string) => void;
  onClearShoppingList: () => void;
  onAddBulkShoppingItems: (items: Omit<ShoppingListItem, "id">[]) => void;
  onUpdateShoppingItemStore?: (id: string, store: string) => void;
}

const DEFAULT_STORES = ["Leclerc", "Carrefour", "Auchan", "Intermarché", "Lidl", "Monoprix", "Grand Frais"];

export default function AIPredictions({
  products,
  shoppingList,
  fidelityCards = [],
  onAddFidelityCard,
  onDeleteFidelityCard,
  onAddShoppingItem,
  onToggleShoppingItem,
  onDeleteShoppingItem,
  onClearShoppingList,
  onAddBulkShoppingItems,
  onUpdateShoppingItemStore,
}: AIPredictionsProps) {
  // Custom Store Creation state
  const [customStores, setCustomStores] = useState<string[]>(() => {
    const saved = localStorage.getItem("sc_custom_stores");
    return saved ? JSON.parse(saved) : [];
  });

  const allAvailableStores = useMemo(() => {
    return Array.from(new Set([...DEFAULT_STORES, ...customStores]));
  }, [customStores]);

  const handleAddCustomStore = () => {
    const name = prompt("Nom du nouveau magasin (ex: Mon Bio, Grand Frais, Épicerie du Coin) :");
    if (name && name.trim()) {
      const trimmed = name.trim();
      if (!allAvailableStores.includes(trimmed)) {
        const next = [...customStores, trimmed];
        setCustomStores(next);
        localStorage.setItem("sc_custom_stores", JSON.stringify(next));
        setManualStore(trimmed);
        showToast(`Magasin "${trimmed}" créé avec succès !`);
      }
    }
  };
  const [manualInput, setManualInput] = useState("");
  const [manualCategory, setManualCategory] = useState<Category>(Category.Alimentaire);
  const [manualQty, setManualQty] = useState(1);
  const [manualPrice, setManualPrice] = useState(2.50);
  const [manualStore, setManualStore] = useState<string>("Leclerc");

  // Multi-store filter selection: "TOUS" or a specific store name
  const [selectedStoreFilter, setSelectedStoreFilter] = useState<string>("TOUS");

  // Multi-store summary calculation
  const storeBudgetBreakdown = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    shoppingList.forEach((item) => {
      const storeName = item.store || "Leclerc";
      if (!map[storeName]) {
        map[storeName] = { count: 0, total: 0 };
      }
      map[storeName].count += 1;
      map[storeName].total += (item.estimatedPrice || 0) * (item.quantity || 1);
    });
    return map;
  }, [shoppingList]);

  // Filtered list based on store filter
  const filteredShoppingList = useMemo(() => {
    if (selectedStoreFilter === "TOUS") return shoppingList;
    return shoppingList.filter((item) => (item.store || "Leclerc") === selectedStoreFilter);
  }, [shoppingList, selectedStoreFilter]);

  // Modal for selecting from previously bought products / inventory
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [selectedHistoryBarcodes, setSelectedHistoryBarcodes] = useState<string[]>([]);

  const toggleHistorySelection = (barcode: string) => {
    setSelectedHistoryBarcodes((prev) =>
      prev.includes(barcode) ? prev.filter((b) => b !== barcode) : [...prev, barcode]
    );
  };

  const handleImportSelectedHistory = () => {
    if (selectedHistoryBarcodes.length === 0) return;
    const selectedProds = products.filter((p) => selectedHistoryBarcodes.includes(p.barcode));

    const itemsToAdd = selectedProds.map((p) => {
      const storeName = p.priceHistory && p.priceHistory.length > 0 ? p.priceHistory[p.priceHistory.length - 1].store : "Leclerc";
      return {
        name: p.name,
        brand: p.brand,
        category: p.category,
        quantity: 1,
        estimatedPrice: p.averagePrice,
        isChecked: false,
        store: storeName,
        reason: "Sélectionné depuis mes achats précédents.",
      };
    });

    onAddBulkShoppingItems(itemsToAdd);
    showToast(`${itemsToAdd.length} articles importés dans votre liste d'achats !`);
    setSelectedHistoryBarcodes([]);
    setShowHistoryModal(false);
  };

  const handleAddFavoriteItemsForStore = () => {
    const storeToUse = selectedStoreFilter === "TOUS" ? "Leclerc" : selectedStoreFilter;
    const favs = products.filter(p => p.isFavorite);

    if (favs.length === 0) {
      showToast("Aucun produit marqué comme favori ⭐. Cochez les étoiles dans votre Stock !", "info");
      return;
    }

    const itemsToAdd = favs.map(p => ({
      name: p.name,
      brand: p.brand,
      category: p.category,
      quantity: 1,
      estimatedPrice: p.averagePrice,
      isChecked: false,
      store: p.favoriteStore || storeToUse,
      reason: "Suggéré depuis vos produits favoris ⭐.",
    }));

    onAddBulkShoppingItems(itemsToAdd);
    showToast(`${itemsToAdd.length} produit(s) favori(s) ajouté(s) à votre panier !`);
  };

  // AI loading and output state
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<{
    shoppingSuggestions: Array<{ name: string; category: Category; reason: string }>;
    insights: string[];
    recipeWidget: Array<{ title: string; ingredients: string; benefit: string }>;
    simulated: boolean;
  } | null>(null);

  // Load baseline suggestions on component mount
  useEffect(() => {
    handleConsultAI();
  }, []);

  const handleConsultAI = async () => {
    setIsAiLoading(true);
    setAiSuggestions(null);
    try {
      const response = await apiFetch("/api/ai-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products, shoppingList }),
      });
      if (response.ok) {
        const data = await response.json();
        setAiSuggestions(data);
      }
    } catch (e) {
      console.error("Error consult AI:", e);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;

    onAddShoppingItem({
      name: manualInput.trim(),
      category: manualCategory,
      quantity: manualQty,
      estimatedPrice: manualPrice,
      isChecked: false,
      store: manualStore,
    });

    setManualInput("");
    setManualQty(1);
  };

  const handleApplyAiSuggestion = (item: { name: string; category: Category; reason: string }, storeName?: string) => {
    // Add to main checklist
    onAddShoppingItem({
      name: item.name,
      category: item.category,
      quantity: 1,
      estimatedPrice: 1.50,
      isChecked: false,
      suggestedByAI: true,
      reason: item.reason,
      store: storeName || "Leclerc",
    });
    showToast(`"${item.name}" ajouté pour ${storeName || "Leclerc"}.`);
  };

  const handleAddAllAiSuggestions = () => {
    if (!aiSuggestions || aiSuggestions.shoppingSuggestions.length === 0) return;
    
    const itemsToAdd = aiSuggestions.shoppingSuggestions.map(item => ({
      name: item.name,
      category: item.category,
      quantity: 1,
      estimatedPrice: 1.50,
      isChecked: false,
      suggestedByAI: true,
      reason: item.reason,
      store: "Leclerc",
    }));

    onAddBulkShoppingItems(itemsToAdd);
    showToast(`Tous les ${itemsToAdd.length} articles suggérés par l'IA ont été importés.`);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="view-predictions">
      
      {/* Header sections */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-205 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-[#1A73E8]" />
            Liste d&apos;Achats & IA Prédictive
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Gérez vos prochaines courses et laissez l&apos;IA analyser vos stocks pour vous suggérer automatiquement les réapprovisionnements requis.
          </p>
        </div>

        <button
          onClick={handleConsultAI}
          disabled={isAiLoading}
          className="bg-[#1A73E8] hover:bg-[#1A43D0] text-white font-semibold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          {isAiLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
          {isAiLoading ? "Consultation de l'IA..." : "Consulter le Diagnostic IA"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Standard Course checklist */}
        <div className="lg:col-span-6 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-5">
          
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                <ShoppingCart className="h-4 w-4 text-[#1A73E8]" />
                Mon Panier de Courses Multi-Magasins
              </h3>
              <p className="text-[11px] text-slate-500">Organisez vos achats par enseigne pour gagner du temps.</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowHistoryModal(true)}
                className="bg-blue-50 text-[#1A73E8] hover:bg-[#1A73E8] hover:text-white border border-blue-200 text-xs font-bold py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <ListPlus className="h-3.5 w-3.5" />
                <span>Cocher dans mes achats ({products.length})</span>
              </button>

              {shoppingList.length > 0 && (
                <button
                  onClick={onClearShoppingList}
                  className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Trash2 className="h-3 w-3" /> Vider
                </button>
              )}
            </div>
          </div>

          {/* Multi-Store Budget Breakdown Summary */}
          {shoppingList.length > 0 && (
            <div className="p-3.5 bg-gradient-to-r from-blue-50/90 to-indigo-50/60 border border-blue-150 rounded-2xl space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Store className="h-4 w-4 text-[#1A73E8]" />
                  <span className="font-bold text-slate-900 text-xs">Tournée par Magasin</span>
                </div>
                <span className="text-xs font-mono font-bold text-slate-900 bg-white px-2.5 py-0.5 rounded-lg border border-blue-200">
                  {formatEuro(shoppingList.reduce((acc, i) => acc + (i.estimatedPrice * i.quantity), 0))} total
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {(Object.entries(storeBudgetBreakdown) as [string, { count: number; total: number }][]).map(([storeName, data]) => (
                  <button
                    key={storeName}
                    type="button"
                    onClick={() => setSelectedStoreFilter(selectedStoreFilter === storeName ? "TOUS" : storeName)}
                    className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                      selectedStoreFilter === storeName
                        ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-xs"
                        : "bg-white/90 border-blue-100 text-slate-700 hover:bg-white"
                    }`}
                  >
                    <span className="text-[10px] font-bold block truncate">{storeName}</span>
                    <div className="flex items-center justify-between mt-0.5 font-mono text-[10px]">
                      <span>{data.count} art.</span>
                      <strong>{formatEuro(data.total)}</strong>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Store Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs border-b border-slate-100">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1 shrink-0 mr-1">
              <Filter className="h-3 w-3" /> Filtrer :
            </span>

            <button
              type="button"
              onClick={() => setSelectedStoreFilter("TOUS")}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-all shrink-0 cursor-pointer ${
                selectedStoreFilter === "TOUS"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              Tous ({shoppingList.length})
            </button>

            {allAvailableStores.map((s) => {
              const count = storeBudgetBreakdown[s]?.count || 0;
              if (count === 0 && selectedStoreFilter !== s && !customStores.includes(s)) return null;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedStoreFilter(selectedStoreFilter === s ? "TOUS" : s)}
                  className={`px-3 py-1.5 rounded-xl font-semibold text-xs transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                    selectedStoreFilter === s
                      ? "bg-[#1A73E8] text-white font-bold"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  <span>{s}</span>
                  <span className="text-[10px] opacity-80 font-mono">({count})</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleAddCustomStore}
              className="px-2.5 py-1.5 rounded-xl font-bold text-xs text-[#1A73E8] bg-blue-50 border border-blue-200 hover:bg-blue-100 transition-all shrink-0 cursor-pointer flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Créer Magasin
            </button>
          </div>

          {/* Quick Favorite Products Proposer Widget for active store */}
          {products.some(p => p.isFavorite) && (
            <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <Heart className="h-4 w-4 text-amber-500 fill-amber-400" />
                <span className="font-bold text-slate-800">
                  {selectedStoreFilter !== "TOUS" ? `Produits Favoris pour ${selectedStoreFilter}` : "Vos Produits Favoris ⭐"}
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddFavoriteItemsForStore}
                className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] px-3 py-1 rounded-lg transition-all shadow-2xs cursor-pointer shrink-0"
              >
                + Importer mes favoris
              </button>
            </div>
          )}

          {/* Quick list add manual entries with store dropdown */}
          <form onSubmit={handleAddManualItem} className="space-y-2 pb-4 border-b border-slate-150">
            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-6 relative">
                <input
                  type="text"
                  required
                  placeholder="Nouvel article..."
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
                />
              </div>

              <div className="col-span-4">
                <select
                  value={manualCategory}
                  onChange={(e) => setManualCategory(e.target.value as Category)}
                  className="w-full text-[11px] px-2 py-2 border border-[#E0E0E0] bg-white rounded-xl outline-none cursor-pointer"
                >
                  {Object.values(Category).map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2">
                <input
                  type="number"
                  min="1"
                  required
                  value={manualQty}
                  onChange={(e) => setManualQty(parseInt(e.target.value, 10) || 1)}
                  className="w-full text-xs px-2 py-2 border border-[#E0E0E0] rounded-xl text-center outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <div className="col-span-8 flex items-center gap-2">
                <Store className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                <select
                  value={manualStore}
                  onChange={(e) => setManualStore(e.target.value)}
                  className="w-full text-[11px] px-2 py-1.5 border border-[#E0E0E0] bg-slate-50 rounded-xl outline-none cursor-pointer font-semibold text-slate-700"
                >
                  {allAvailableStores.map((s) => (
                    <option key={s} value={s}>
                      Acheter chez {s}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="col-span-4 bg-[#1A73E8] hover:bg-[#1A73E8]/95 text-white font-semibold text-xs py-1.5 rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer"
              >
                <Plus className="h-4 w-4" /> Ajouter
              </button>
            </div>
          </form>

          {/* Courses checkboxes list */}
          <div className="space-y-2.5">
            {filteredShoppingList.length > 0 ? (
              filteredShoppingList.map((item) => {
                // Find matching product price history to highlight best store price
                const matchingProduct = products.find(
                  (p) => p.name.toLowerCase().trim() === item.name.toLowerCase().trim()
                );

                let bestStoreInfo: { store: string; price: number } | null = null;
                if (matchingProduct && matchingProduct.priceHistory && matchingProduct.priceHistory.length > 0) {
                  const sorted = [...matchingProduct.priceHistory].sort((a, b) => a.price - b.price);
                  if (sorted[0]) {
                    bestStoreInfo = { store: sorted[0].store, price: sorted[0].price };
                  }
                }

                return (
                  <div
                    key={item.id}
                    className={`flex items-start justify-between p-3 border rounded-xl transition-all ${
                      item.isChecked
                        ? "border-[#E0E0E0] bg-slate-50/50 opacity-60"
                        : "border-[#E0E0E0] bg-white hover:border-blue-200"
                    }`}
                  >
                    <div className="flex gap-2.5 items-start min-w-0">
                      <button
                        onClick={() => onToggleShoppingItem(item.id)}
                        className="mt-0.5 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={item.isChecked}
                          readOnly
                          className="h-4 w-4 rounded-md text-[#1A73E8] border-[#E0E0E0] focus:ring-[#1A73E8] cursor-pointer"
                        />
                      </button>

                      <div className="min-w-0 space-y-1">
                        <span className={`text-xs font-semibold block text-slate-800 truncate ${item.isChecked ? "line-through text-slate-400" : "text-slate-800"}`}>
                          {item.name} {item.quantity > 1 ? `(x${item.quantity})` : ""}
                        </span>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] text-slate-500">{item.category}</span>

                          {/* Target Store Selector Dropdown Tag */}
                          <div className="inline-flex items-center gap-1 bg-blue-50/80 border border-blue-200 px-2 py-0.5 rounded-lg text-[10px] font-bold text-[#1A73E8]">
                            <Store className="h-3 w-3" />
                            <select
                              value={item.store || "Leclerc"}
                              onChange={(e) => onUpdateShoppingItemStore?.(item.id, e.target.value)}
                              className="bg-transparent font-bold text-[#1A73E8] outline-none cursor-pointer pr-1"
                            >
                              {allAvailableStores.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Best store price suggestion badge */}
                        {bestStoreInfo && bestStoreInfo.store !== item.store && (
                          <button
                            type="button"
                            onClick={() => onUpdateShoppingItemStore?.(item.id, bestStoreInfo!.store)}
                            className="text-[9px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-md flex items-center gap-1 hover:bg-amber-100 transition-all cursor-pointer"
                          >
                            <Tag className="h-3 w-3 text-amber-600" />
                            Meilleur prix : {bestStoreInfo.store} ({formatEuro(bestStoreInfo.price)}) → Basculer
                          </button>
                        )}

                        {item.suggestedByAI && item.reason && (
                          <span className="text-[9px] text-[#041E49] font-medium font-sans mt-0.5 bg-[#D3E3FD] border border-[#1A73E8]/25 px-1.5 py-0.5 rounded-lg inline-block">
                            💡 {item.reason}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold font-mono text-slate-700 bg-slate-50 px-2 py-1 rounded border border-[#E0E0E0]">
                        {formatEuro(item.estimatedPrice * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteShoppingItem(item.id)}
                        className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                  </div>
                );
              })
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs italic">
                {selectedStoreFilter !== "TOUS"
                  ? `Aucun article à acheter chez ${selectedStoreFilter}.`
                  : "Votre panier de courses est vide. Saisissez des articles ci-dessus."}
              </div>
            )}
          </div>

        </div>

        {/* Right Side: AI predictive forecasts & suggestions */}
        <div className="lg:col-span-6 space-y-6">
          
          {/* Diagnostic Loading Screen */}
          {isAiLoading && (
            <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 text-center py-12 space-y-4">
              <RefreshCw className="h-8 w-8 text-[#1A73E8] animate-spin mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900">Calcul du garde-manger par l&apos;IA...</p>
                <p className="text-xs text-slate-500">Analyse de vos ruptures de stock, dates limites et budgets.</p>
              </div>
            </div>
          )}

          {/* Structured Gemini Diagnosis outputs */}
          {aiSuggestions && (
            <div className="space-y-6">
              
              {/* Warnings and alerts */}
              <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-5 space-y-3 shadow-3xs">
                <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                  <Lightbulb className="h-4.5 w-4.5 text-amber-500" />
                  Alertes & Enquêtes Budgétaires IA ({aiSuggestions.insights.length})
                </h3>
                <div className="space-y-2">
                  {aiSuggestions.insights.map((insight, idx) => (
                    <div key={idx} className="p-3 bg-[#D3E3FD]/40 border border-[#1A73E8]/10 text-xs text-slate-700 rounded-xl leading-relaxed">
                      {insight}
                    </div>
                  ))}
                </div>
              </div>

              {/* Shopping suggestions refilling drawer */}
              <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-5 shadow-3xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                      <Sparkles className="h-4.5 w-4.5 text-[#1A73E8]" />
                      Suggestions de courses intelligentes
                    </h3>
                    <p className="text-[11px] text-slate-500">Articles à rajouter selon vos consommations domestiques.</p>
                  </div>
                  {aiSuggestions.shoppingSuggestions.length > 0 && (
                    <button
                      onClick={handleAddAllAiSuggestions}
                      className="text-xs font-bold text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      Ajouter tout
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {aiSuggestions.shoppingSuggestions.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 border border-slate-50 bg-slate-50/50 hover:border-blue-100 hover:bg-blue-50/5 rounded-xl text-xs flex gap-3 items-start justify-between transition-all"
                    >
                      <div className="space-y-1">
                        <span className="font-semibold text-slate-800 block">{item.name}</span>
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">{item.category}</span>
                        <p className="text-[11px] text-slate-500 mt-0.5 italic">{item.reason}</p>
                      </div>
                      
                      <button
                        onClick={() => handleApplyAiSuggestion(item)}
                        className="bg-white border border-[#E0E0E0] hover:border-[#1A73E8] text-[#1A73E8] hover:bg-blue-50/50 text-[10px] font-bold py-1 px-2.5 rounded-lg transition-all shrink-0 cursor-pointer"
                      >
                        Ajouter +
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Anti-waste Recipes generation widget */}
              <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-5 shadow-3xs space-y-4">
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <Utensils className="h-4.5 w-4.5 text-[#1E8E3E] animate-bounce" style={{ animationDuration: '3s' }} />
                    Idée de repas de l&apos;IA (Anti-Gaspillage)
                  </h3>
                  <p className="text-[11px] text-slate-550 text-slate-500">Recettes suggérées en fonction des produits qui arrivent à date de péremption imminente.</p>
                </div>

                <div className="space-y-3">
                  {aiSuggestions.recipeWidget.map((recipe, idx) => (
                    <div key={idx} className="p-4 bg-[#E6F4EA] border border-[#1E8E3E]/20 rounded-xl space-y-2 text-xs animate-fade-in">
                      <div className="font-bold text-[#137333] text-sm">{recipe.title}</div>
                      <p className="text-slate-705 text-slate-700">
                        <strong className="text-[#137333]">Ingrédients requis du stock :</strong> {recipe.ingredients}
                      </p>
                      <p className="text-slate-605 text-slate-605 text-slate-600 bg-white border border-[#E0E0E0] p-2 rounded-lg leading-relaxed shadow-3xs">
                        {recipe.benefit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>

      {/* Online Supermarket Catalog Search Section with Checkboxes */}
      <OnlineStoreCatalog onAddBulkShoppingItems={onAddBulkShoppingItems} shoppingList={shoppingList} />

      {/* Fidelity Cards Manager Section with Fullscreen Touch Barcode */}
      {onAddFidelityCard && onDeleteFidelityCard && (
        <FidelityCards
          cards={fidelityCards}
          onAddCard={onAddFidelityCard}
          onDeleteCard={onDeleteFidelityCard}
          selectedStore={selectedStoreFilter}
        />
      )}

      {/* Modal de sélection parmi les produits déjà achetés */}
      {showHistoryModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                  <ListPlus className="h-5 w-5 text-[#1A73E8]" />
                  Cocher dans vos produits déjà achetés
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cochez les articles que vous souhaitez ajouter à votre liste d&apos;achats.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-slate-100 pr-1 space-y-1">
              {products.length > 0 ? (
                products.map((prod) => (
                  <div
                    key={prod.barcode}
                    onClick={() => toggleHistorySelection(prod.barcode)}
                    className={`p-3 rounded-2xl flex items-center justify-between transition-all cursor-pointer ${
                      selectedHistoryBarcodes.includes(prod.barcode)
                        ? "bg-blue-50/80 border border-blue-200"
                        : "hover:bg-slate-50 border border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button type="button" className="text-slate-400 cursor-pointer">
                        {selectedHistoryBarcodes.includes(prod.barcode) ? (
                          <CheckSquare className="h-5 w-5 text-[#1A73E8]" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-300" />
                        )}
                      </button>
                      <div className="h-10 w-10 bg-white rounded-lg p-1 border shrink-0 flex items-center justify-center">
                        <img
                          src={prod.imageUrl}
                          alt={prod.name}
                          className="h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150";
                          }}
                        />
                      </div>
                      <div>
                        <span className="font-bold text-slate-800 text-xs block">{prod.name}</span>
                        <span className="text-[10px] text-slate-400 block">{prod.brand} • {prod.category}</span>
                      </div>
                    </div>

                    <div className="text-right font-mono text-xs">
                      <span className="font-bold text-slate-800">{prod.averagePrice.toFixed(2)} €</span>
                      <span className="text-[10px] text-slate-400 block">Stock : {prod.quantity}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 text-center py-8 italic">Aucun produit archivé dans votre stock.</p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-500">
                {selectedHistoryBarcodes.length} article(s) sélectionné(s)
              </span>
              <button
                type="button"
                onClick={handleImportSelectedHistory}
                disabled={selectedHistoryBarcodes.length === 0}
                className="bg-[#1A73E8] hover:bg-[#1A43D0] disabled:opacity-40 text-white font-bold text-xs py-2.5 px-5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <ShoppingCart className="h-4 w-4" />
                Ajouter {selectedHistoryBarcodes.length} article(s) à la liste
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
