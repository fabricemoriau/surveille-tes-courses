/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShoppingCart, Sparkles, Plus, CheckCircle, RefreshCw, Trash2, Heart, Lightbulb, BookOpen, Utensils } from "lucide-react";
import { Product, ShoppingListItem, Category } from "../types";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

interface AIPredictionsProps {
  products: Product[];
  shoppingList: ShoppingListItem[];
  onAddShoppingItem: (item: Omit<ShoppingListItem, "id">) => void;
  onToggleShoppingItem: (id: string) => void;
  onDeleteShoppingItem: (id: string) => void;
  onClearShoppingList: () => void;
  onAddBulkShoppingItems: (items: Omit<ShoppingListItem, "id">[]) => void;
}

export default function AIPredictions({
  products,
  shoppingList,
  onAddShoppingItem,
  onToggleShoppingItem,
  onDeleteShoppingItem,
  onClearShoppingList,
  onAddBulkShoppingItems,
}: AIPredictionsProps) {
  const [manualInput, setManualInput] = useState("");
  const [manualCategory, setManualCategory] = useState<Category>(Category.Alimentaire);
  const [manualQty, setManualQty] = useState(1);
  const [manualPrice, setManualPrice] = useState(2.50);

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
    });

    setManualInput("");
    setManualQty(1);
  };

  const handleApplyAiSuggestion = (item: { name: string; category: Category; reason: string }) => {
    // Add to main checklist
    onAddShoppingItem({
      name: item.name,
      category: item.category,
      quantity: 1,
      estimatedPrice: 1.50,
      isChecked: false,
      suggestedByAI: true,
      reason: item.reason,
    });
    showToast(`"${item.name}" ajouté à votre liste d'achats.`);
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
      reason: item.reason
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
        <div className="lg:col-span-6 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
          
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 text-sm">Mon Panier de Courses</h3>
            {shoppingList.length > 0 && (
              <button
                onClick={onClearShoppingList}
                className="text-[11px] font-bold text-red-500 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" /> Vider la liste
              </button>
            )}
          </div>

          {/* Quick list add manual entries */}
          <form onSubmit={handleAddManualItem} className="grid grid-cols-12 gap-2 pb-4 border-b border-slate-150">
            <div className="col-span-5 relative">
              <input
                type="text"
                required
                placeholder="Nouvel article..."
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
              />
            </div>

            <div className="col-span-3">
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

            <button
              type="submit"
              className="col-span-2 bg-[#1A73E8] hover:bg-[#1A73E8]/95 text-white font-semibold text-xs rounded-xl flex items-center justify-center transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
            </button>
          </form>

          {/* Courses checkboxes list */}
          <div className="space-y-2.5">
            {shoppingList.length > 0 ? (
              shoppingList.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start justify-between p-3 border rounded-xl transition-all ${
                    item.isChecked
                      ? "border-[#E0E0E0] bg-slate-50/50 opacity-60"
                      : "border-[#E0E0E0] bg-white hover:border-[#E0E0E0]/80"
                  }`}
                >
                  <div className="flex gap-2.5 items-start min-w-0">
                    <button
                      onClick={() => onToggleShoppingItem(item.id)}
                      className="mt-0.5"
                    >
                      <input
                        type="checkbox"
                        checked={item.isChecked}
                        readOnly
                        className="h-4 w-4 rounded-md text-[#1A73E8] border-[#E0E0E0] focus:ring-[#1A73E8]"
                      />
                    </button>

                    <div className="min-w-0">
                      <span className={`text-xs font-semibold block text-slate-800 truncate ${item.isChecked ? "line-through text-slate-400" : "text-slate-800"}`}>
                        {item.name} {item.quantity > 1 ? `(x${item.quantity})` : ""}
                      </span>
                      <span className="text-[10px] text-slate-500 block mt-0.5">{item.category}</span>
                      
                      {item.suggestedByAI && item.reason && (
                        <span className="text-[9px] text-[#041E49] font-medium font-sans mt-1 bg-[#D3E3FD] border border-[#1A73E8]/25 px-1.5 py-0.5 rounded-lg inline-block">
                          💡 {item.reason}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700 bg-slate-50 px-2 py-1 rounded border border-[#E0E0E0]">
                      {item.estimatedPrice.toFixed(2)} €
                    </span>
                    <button
                      onClick={() => onDeleteShoppingItem(item.id)}
                      className="text-slate-400 hover:text-red-500 p-1 rounded hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                </div>
              ))
            ) : (
              <div className="text-center py-12 text-slate-400 text-xs italic">
                Votre panier de courses est vide. Saisissez des articles manuellement ou appuyez sur le bouton &quot;Générer Conseils IA&quot; ci-dessus pour le remplir.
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

    </div>
  );
}
