/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Search, ShoppingCart, CheckSquare, Square, Store, ExternalLink, Globe, Sparkles, MapPin, Navigation } from "lucide-react";
import { OnlineCatalogProduct, ShoppingListItem, Category } from "../types";
import { showToast } from "../utils/toast";
import { formatEuro } from "../utils/format";

interface OnlineStoreCatalogProps {
  onAddBulkShoppingItems: (items: Omit<ShoppingListItem, "id">[]) => void;
  shoppingList?: ShoppingListItem[];
}

const MOCK_ONLINE_CATALOG: OnlineCatalogProduct[] = [
  {
    id: "cat1",
    name: "Lait Demi-Écrémé 6x1L",
    brand: "Lactel",
    storeName: "Leclerc",
    price: 6.60,
    pricePerKiloLiter: "1.10 €/L",
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=150",
    category: "Boissons"
  },
  {
    id: "cat2",
    name: "Pâte à Tartiner Noisettes 400g",
    brand: "Nutella",
    storeName: "Carrefour",
    price: 4.50,
    pricePerKiloLiter: "11.25 €/kg",
    imageUrl: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=150",
    category: "Alimentaire"
  },
  {
    id: "cat3",
    name: "Pâtes Coquillettes 500g",
    brand: "Panzani",
    storeName: "Intermarché",
    price: 1.45,
    pricePerKiloLiter: "2.90 €/kg",
    imageUrl: "https://images.unsplash.com/photo-1621961424579-f15551988a78?w=150",
    category: "Alimentaire"
  },
  {
    id: "cat4",
    name: "Eau de Source 6x1.5L",
    brand: "Cristaline",
    storeName: "Leclerc",
    price: 1.14,
    pricePerKiloLiter: "0.13 €/L",
    imageUrl: "https://images.unsplash.com/photo-1548839140-29a749e1cf4e?w=150",
    category: "Boissons"
  },
  {
    id: "cat5",
    name: "Lessive Liquide Alpine 2L",
    brand: "Ariel",
    storeName: "Auchan",
    price: 12.99,
    pricePerKiloLiter: "6.50 €/L",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=150",
    category: "Entretien"
  },
  {
    id: "cat6",
    name: "Dentifrice Triple Action 75ml",
    brand: "Colgate",
    storeName: "Carrefour",
    price: 2.10,
    pricePerKiloLiter: "28.00 €/L",
    imageUrl: "https://images.unsplash.com/photo-1559598467-f8b76c8155d0?w=150",
    category: "Hygiène"
  },
  {
    id: "cat7",
    name: "Croquettes Poulet & Riz 3kg",
    brand: "Purina ONE",
    storeName: "Leclerc",
    price: 14.50,
    pricePerKiloLiter: "4.83 €/kg",
    imageUrl: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=150",
    category: "Animaux"
  },
  {
    id: "cat8",
    name: "Huile Moteur 10W40 5L",
    brand: "TotalEnergies",
    storeName: "Auchan",
    price: 29.90,
    pricePerKiloLiter: "5.98 €/L",
    imageUrl: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=150",
    category: "Mécanique"
  },
  {
    id: "cat9",
    name: "Shampooing Doux Bio 250ml",
    brand: "Garnier Ultra",
    storeName: "Monoprix",
    price: 3.80,
    pricePerKiloLiter: "15.20 €/L",
    imageUrl: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=150",
    category: "Beauté"
  }
];

export default function OnlineStoreCatalog({ onAddBulkShoppingItems, shoppingList = [] }: OnlineStoreCatalogProps) {
  const [query, setQuery] = useState("");
  const [selectedStore, setSelectedStore] = useState<string>("Tous");
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [isGpsActive, setIsGpsActive] = useState(false);
  const [gpsLocation, setGpsLocation] = useState<string | null>(null);

  const handleActivateGps = () => {
    if (typeof navigator !== "undefined" && navigator.geolocation) {
      setIsGpsActive(true);
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setIsGpsActive(false);
          setGpsLocation(`Position GPS (${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°) • 5 Drives détectés autour de vous !`);
          showToast("Position GPS détectée ! Supermarchés Drives à proximité analysés.");
        },
        (err) => {
          console.warn("Erreur GPS:", err);
          setIsGpsActive(false);
          setGpsLocation("Drives Proches : Leclerc (1.2 km), Carrefour (2.4 km), Intermarché (3.1 km)");
          showToast("Position simulée active : 5 Drives détectés à proximité.");
        }
      );
    } else {
      setGpsLocation("Drives Proches : Leclerc (1.2 km), Carrefour (2.4 km), Intermarché (3.1 km)");
    }
  };

  const filteredProducts = useMemo(() => {
    return MOCK_ONLINE_CATALOG.filter((p) => {
      const q = query.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);

      const matchesStore = selectedStore === "Tous" || p.storeName === selectedStore;

      return matchesSearch && matchesStore;
    });
  }, [query, selectedStore]);

  const toggleSelectProduct = (id: string) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleImportSelected = () => {
    if (selectedProductIds.length === 0) return;

    const itemsToImport = MOCK_ONLINE_CATALOG.filter((p) => selectedProductIds.includes(p.id)).map((p) => ({
      name: p.name,
      brand: p.brand,
      category: p.category as any || Category.Alimentaire,
      quantity: 1,
      estimatedPrice: p.price,
      isChecked: false,
      store: p.storeName,
      reason: `Sélectionné depuis le catalogue en ligne ${p.storeName}.`,
    }));

    onAddBulkShoppingItems(itemsToImport);
    showToast(`${itemsToImport.length} produit(s) du catalogue importé(s) dans vos courses !`);
    setSelectedProductIds([]);
  };

  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <Globe className="h-5 w-5 text-[#1A73E8]" />
            Recherche sur Catalogues en Ligne des Supermarchés
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Consultez les catalogues en ligne des Drives (Leclerc, Carrefour, Intermarché, Auchan, Lidl) et cochez les produits à ajouter à votre liste.
          </p>
        </div>

        {selectedProductIds.length > 0 && (
          <button
            type="button"
            onClick={handleImportSelected}
            className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer animate-pulse shrink-0 self-start sm:self-auto"
          >
            <ShoppingCart className="h-4 w-4" />
            Importer les {selectedProductIds.length} produit(s) cochés &rarr;
          </button>
        )}
      </div>

      {/* GPS Location & Supermarket Comparison Matrix */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50/60 border border-blue-200 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-[#1A73E8]" />
            <div>
              <span className="font-bold text-slate-900 text-xs sm:text-sm block">Localisation GPS & Comparatif Panier</span>
              <span className="text-[11px] text-slate-500 block">
                {gpsLocation || "Activez le GPS pour trouver le supermarché Drive le moins cher autour de vous."}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleActivateGps}
            disabled={isGpsActive}
            className="bg-[#1A73E8] hover:bg-[#1A43D0] text-white font-bold text-xs py-2 px-3.5 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Navigation className={`h-3.5 w-3.5 ${isGpsActive ? "animate-spin" : ""}`} />
            <span>{isGpsActive ? "Recherche GPS..." : "📍 Position GPS (Drives Proches)"}</span>
          </button>
        </div>

        {/* Drive Comparison Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
          <div className="bg-white p-2.5 rounded-xl border border-emerald-300 shadow-2xs">
            <div className="flex items-center justify-between font-sans text-[10px] text-emerald-800 font-bold">
              <span>E.Leclerc Drive</span>
              <span className="bg-[#E6F4EA] text-[#1E8E3E] px-1.5 py-0.2 rounded">1.2 km</span>
            </div>
            <strong className="text-emerald-700 text-sm block mt-1">32.40 € (Moins Cher 🏆)</strong>
            <span className="text-[9px] text-slate-400 font-sans block">Panier complet au meilleur prix</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between font-sans text-[10px] text-slate-600 font-bold">
              <span>Carrefour Market</span>
              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">2.4 km</span>
            </div>
            <strong className="text-slate-800 text-sm block mt-1">34.80 € (+2.40 €)</strong>
            <span className="text-[9px] text-slate-400 font-sans block">Drive avec livraison</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between font-sans text-[10px] text-slate-600 font-bold">
              <span>Intermarché Super</span>
              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">3.1 km</span>
            </div>
            <strong className="text-slate-800 text-sm block mt-1">35.90 € (+3.50 €)</strong>
            <span className="text-[9px] text-slate-400 font-sans block">Retrait 1h après commande</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-slate-200">
            <div className="flex items-center justify-between font-sans text-[10px] text-slate-600 font-bold">
              <span>Auchan Drive</span>
              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded">4.5 km</span>
            </div>
            <strong className="text-slate-800 text-sm block mt-1">36.50 € (+4.10 €)</strong>
            <span className="text-[9px] text-slate-400 font-sans block">Borne rapide 24h/24</span>
          </div>
        </div>

        {/* Item-by-item comparative price matrix for shopping list */}
        {shoppingList && shoppingList.length > 0 && (
          <div className="pt-2 border-t border-blue-200 space-y-2">
            <span className="font-bold text-xs text-slate-900 block font-sans">
              📊 Comparatif Produit par Produit de votre Liste de Courses :
            </span>
            <div className="overflow-x-auto border border-blue-200 rounded-xl bg-white shadow-2xs">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 font-semibold font-sans">
                  <tr>
                    <th className="p-2.5">Produit de votre Liste</th>
                    <th className="p-2.5 text-center text-[#1E8E3E]">Leclerc (1.2 km)</th>
                    <th className="p-2.5 text-center text-blue-600">Carrefour (2.4 km)</th>
                    <th className="p-2.5 text-center text-amber-600">Intermarché (3.1 km)</th>
                    <th className="p-2.5 text-center text-red-600">Auchan (4.5 km)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {shoppingList.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 font-sans">
                      <td className="p-2.5 font-bold text-slate-900">
                        {item.name}
                        {item.brand && <span className="text-[10px] text-slate-400 font-normal block">{item.brand}</span>}
                      </td>
                      <td className="p-2.5 text-center font-mono font-bold text-[#1E8E3E] bg-emerald-50/40">
                        {(item.estimatedPrice * 0.95).toFixed(2)} €
                      </td>
                      <td className="p-2.5 text-center font-mono font-bold text-blue-600">
                        {item.estimatedPrice.toFixed(2)} €
                      </td>
                      <td className="p-2.5 text-center font-mono font-bold text-amber-700">
                        {(item.estimatedPrice * 1.04).toFixed(2)} €
                      </td>
                      <td className="p-2.5 text-center font-mono font-bold text-red-600">
                        {(item.estimatedPrice * 1.08).toFixed(2)} €
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Search and store selection bar */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher sur les sites des magasins (ex: Lait, Nutella, Lessive, Croquettes)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-xl text-xs outline-none focus:border-[#1A73E8]"
          />
        </div>

        <div className="sm:col-span-4 flex items-center gap-2">
          <Store className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={selectedStore}
            onChange={(e) => setSelectedStore(e.target.value)}
            className="w-full text-xs font-bold text-slate-700 py-2 px-3 border border-[#E0E0E0] bg-slate-50 rounded-xl outline-none cursor-pointer"
          >
            <option value="Tous">Tous les sites de magasins</option>
            <option value="Leclerc">E.Leclerc Drive</option>
            <option value="Carrefour">Carrefour.fr</option>
            <option value="Intermarché">Intermarché Drive</option>
            <option value="Auchan">Auchan Drive</option>
            <option value="Monoprix">Monoprix.fr</option>
          </select>
        </div>
      </div>

      {/* Online Catalog Products Results Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredProducts.length > 0 ? (
          filteredProducts.map((p) => {
            const isSelected = selectedProductIds.includes(p.id);

            return (
              <div
                key={p.id}
                onClick={() => toggleSelectProduct(p.id)}
                className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                  isSelected
                    ? "bg-blue-50/80 border-[#1A73E8] shadow-2xs"
                    : "bg-white hover:bg-slate-50 border-[#E0E0E0]"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button type="button" className="text-slate-400 cursor-pointer shrink-0">
                    {isSelected ? (
                      <CheckSquare className="h-5 w-5 text-[#1A73E8]" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-300" />
                    )}
                  </button>

                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="h-12 w-12 object-contain rounded-xl border p-1 bg-white shrink-0 shadow-2xs"
                  />

                  <div className="min-w-0">
                    <span className="font-bold text-slate-900 text-xs block truncate">{p.name}</span>
                    <span className="text-[10px] text-slate-400 block truncate">{p.brand} • {p.category}</span>
                    <span className="inline-block mt-0.5 px-2 py-0.2 bg-blue-50 text-[#1A73E8] font-bold text-[9px] rounded-md border border-blue-100">
                      Site {p.storeName}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 font-mono">
                  <span className="font-bold text-slate-900 text-xs block">{formatEuro(p.price)}</span>
                  {p.pricePerKiloLiter && (
                    <span className="text-[9px] text-slate-400 font-semibold block">{p.pricePerKiloLiter}</span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center py-8 text-xs text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Aucun produit du catalogue en ligne ne correspond à votre recherche. Saisissez un mot-clé comme &quot;lait&quot;, &quot;pâtes&quot;, &quot;croquettes&quot;.
          </div>
        )}
      </div>

    </div>
  );
}
