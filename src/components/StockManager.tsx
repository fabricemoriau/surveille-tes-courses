/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Search, Plus, Minus, Trash2, Edit2, PlusCircle, Filter, Calendar, FolderHeart, Info, X } from "lucide-react";
import { Product, Category } from "../types";

interface StockManagerProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, "priceHistory"> & { unitPrice: number; store: string }) => void;
  onUpdateStock: (barcode: string, change: number) => void;
  onDeleteProduct: (barcode: string) => void;
  onEditProduct: (barcode: string, updatedProduct: Partial<Product>) => void;
}

export default function StockManager({
  products,
  onAddProduct,
  onUpdateStock,
  onDeleteProduct,
  onEditProduct,
}: StockManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "Tous">("Tous");
  
  // Modal states for manual creation / edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBarcode, setEditingBarcode] = useState<string | null>(null);

  // Form states
  const [formBarcode, setFormBarcode] = useState("");
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formCategory, setFormCategory] = useState<Category>(Category.Alimentaire);
  const [formQty, setFormQty] = useState(1);
  const [formPrice, setFormPrice] = useState(1.50);
  const [formExpiry, setFormExpiry] = useState("");
  const [formStore, setFormStore] = useState("Leclerc");
  const [formNotes, setFormNotes] = useState("");
  const [formImageUrl, setFormImageUrl] = useState("");

  // Filter products based on search term and category selector
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "Tous" || p.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleOpenAddModal = () => {
    setEditingBarcode(null);
    setFormBarcode(Math.floor(1000000000000 + Math.random() * 900000000000).toString()); // Random barcode
    setFormName("");
    setFormBrand("");
    setFormCategory(Category.Alimentaire);
    setFormQty(1);
    setFormPrice(1.50);
    setFormExpiry("");
    setFormStore("Leclerc");
    setFormNotes("");
    setFormImageUrl("");
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (p: Product) => {
    setEditingBarcode(p.barcode);
    setFormBarcode(p.barcode);
    setFormName(p.name);
    setFormBrand(p.brand);
    setFormCategory(p.category);
    setFormQty(p.quantity);
    setFormPrice(p.averagePrice);
    setFormExpiry(p.expiryDate || "");
    setFormStore(p.priceHistory[p.priceHistory.length - 1]?.store || "Leclerc");
    setFormNotes(p.notes || "");
    setFormImageUrl(p.imageUrl || "");
    setIsModalOpen(true);
  };

  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingBarcode) {
      // Execute edit update
      onEditProduct(editingBarcode, {
        name: formName,
        brand: formBrand,
        category: formCategory,
        quantity: formQty,
        averagePrice: formPrice,
        expiryDate: formExpiry || undefined,
        notes: formNotes || undefined,
        imageUrl: formImageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
      });
    } else {
      // Execute manual creation additions
      onAddProduct({
        barcode: formBarcode,
        name: formName,
        brand: formBrand,
        category: formCategory,
        quantity: formQty,
        averagePrice: formPrice,
        expiryDate: formExpiry || undefined,
        notes: formNotes || undefined,
        imageUrl: formImageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
        unitPrice: formPrice,
        store: formStore,
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in" id="view-stock-manager">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestion du Stock Domestique
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ajoutez, retirez, consommez ou modifiez vos produits alimentaires et d&apos;entretien.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="bg-[#1A73E8] hover:bg-[#1A73E8]/90 text-white text-sm font-semibold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          Nouveau Produit Manuel
        </button>
      </div>

      {/* Filter and search utilities */}
      <div className="bg-white p-5 border border-[#E0E0E0] rounded-[24px] space-y-4">
        
        {/* Search input line */}
        <div className="relative">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4.5 w-4.5" />
          </span>
          <input
            type="text"
            placeholder="Rechercher par nom, marque, code-barres (EAN)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full text-sm pl-10 pr-4 py-2.5 border border-[#E0E0E0] focus:border-[#1A73E8] rounded-xl outline-none"
          />
        </div>

        {/* Category horizontal filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1 pr-2 border-r border-[#E0E0E0] shrink-0">
            <Filter className="h-3 w-3 text-[#1A73E8]" /> Filtre :
          </span>

          <button
            onClick={() => setSelectedCategory("Tous")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer ${
              selectedCategory === "Tous"
                ? "bg-[#D3E3FD] text-[#041E49]"
                : "bg-slate-50 text-slate-500 hover:bg-slate-100"
            }`}
          >
            Tous ({products.length})
          </button>

          {Object.values(Category).map((cat) => {
            const count = products.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#D3E3FD] text-[#041E49]"
                    : "bg-slate-50 text-slate-500 hover:bg-slate-100"
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

      </div>

      {/* Main product inventory list */}
      <div className="bg-white rounded-[24px] border border-[#E0E0E0] overflow-hidden">
        {filteredProducts.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filteredProducts.map((prod) => (
              <div
                key={prod.barcode}
                className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-slate-50/55 transition-all text-sm group"
              >
                
                {/* Visual Image, name, brand, bar */}
                <div className="flex items-center gap-3.5 w-full sm:w-auto">
                  <div className="h-16 w-16 bg-white border border-slate-100 rounded-xl p-1.5 flex items-center justify-center shrink-0 shadow-2xs">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      referrerPolicy="no-referrer"
                      className="h-full object-contain rounded-md"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150";
                      }}
                    />
                  </div>

                  <div className="space-y-0.5 truncate">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-semibold text-slate-800 text-base">{prod.name}</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.2 bg-slate-100 text-slate-500 rounded">
                        {prod.brand}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 flex items-center gap-2.5 flex-wrap">
                      <span>Catégorie : <strong>{prod.category}</strong></span>
                      <span className="font-mono bg-slate-50 px-1 border border-slate-105 rounded text-[10px]">EAN: {prod.barcode}</span>
                      {prod.expiryDate && (
                        <span className="flex items-center gap-0.5 font-medium text-amber-600">
                          <Calendar className="h-3 w-3" /> Exp : {prod.expiryDate}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Stock Controls and updates */}
                <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto mt-2 sm:mt-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                  
                  {/* Stock numeric available Indicator */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Stock disponible :</div>
                      <div className="flex items-center gap-1">
                        <span className={`text-base font-bold ${
                          prod.quantity === 0
                            ? "text-red-500"
                            : prod.quantity === 1
                            ? "text-amber-500"
                            : "text-green-600"
                        }`}>
                          {prod.quantity} restants
                        </span>
                      </div>
                    </div>

                    {/* Quick increment / decrement triggers */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onUpdateStock(prod.barcode, -1)}
                        disabled={prod.quantity <= 0}
                        className="p-1 px-2 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 font-bold rounded-lg text-slate-600 disabled:opacity-40 transition-all cursor-pointer"
                        title="Consommer 1 produit"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onUpdateStock(prod.barcode, 1)}
                        className="p-1 px-2 border border-slate-200 hover:border-slate-350 bg-white hover:bg-slate-50 font-bold rounded-lg text-slate-600 transition-all cursor-pointer"
                        title="Ajouter 1 produit"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Edit and Trash controls */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEditModal(prod)}
                      className="p-2 text-slate-400 hover:text-blue-650 hover:bg-blue-50/60 rounded-xl transition-all cursor-pointer"
                      title="Modifier la fiche"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Êtes-vous sûr de vouloir supprimer "${prod.name}" de votre inventaire ?`)) {
                          onDeleteProduct(prod.barcode);
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-red-650 hover:bg-red-50/60 rounded-xl transition-all cursor-pointer"
                      title="Supprimer la fiche"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                </div>

              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 p-6 space-y-3">
            <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <FolderHeart className="h-6 w-6" />
            </div>
            <h3 className="font-medium text-slate-700">Aucun produit trouvé</h3>
            <p className="text-sm text-slate-400 max-w-sm mx-auto">
              Nous n&apos;avons trouvé aucun produit correspondant à vos filtres actuels. Modifiez votre recherche ou ajoutez un produit.
            </p>
          </div>
        )}
      </div>

      {/* Manual Add / Edit Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl border border-slate-105 animate-scale-up max-h-[90vh] flex flex-col">
            
            {/* Modal header */}
            <div className="p-4 px-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg">
                {editingBarcode ? `Modifier : ${formName}` : "Créer une nouvelle Fiche Produit"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-650 hover:bg-slate-100 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Form Scrollable */}
            <form onSubmit={handleSubmitForm} className="p-5 overflow-y-auto space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                
                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Code-barres EAN *</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingBarcode}
                    value={formBarcode}
                    onChange={(e) => setFormBarcode(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-slate-50 disabled:opacity-75 focus:bg-white"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Catégorie *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as Category)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white outline-none"
                  >
                    {Object.values(Category).map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Nom du produit *</label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Coquillettes Panzani..."
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 bg-white rounded-lg text-sm"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Marque</label>
                  <input
                    type="text"
                    placeholder="ex: Panzani..."
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">URL de la photo</label>
                  <input
                    type="url"
                    placeholder="ex: https://images.unsplash.org/..."
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Quantité de départ</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="ex: 3"
                    value={formQty}
                    onChange={(e) => setFormQty(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Prix moyen d&apos;achat (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="ex: 1.45"
                    value={formPrice}
                    onChange={(e) => setFormPrice(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Date limite (DLC)</label>
                  <input
                    type="date"
                    value={formExpiry}
                    onChange={(e) => setFormExpiry(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm text-slate-600"
                  />
                </div>

                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Magasin</label>
                  <input
                    type="text"
                    placeholder="ex: Carrefour, Leclerc..."
                    value={formStore}
                    disabled={!!editingBarcode}
                    onChange={(e) => setFormStore(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-slate-50 disabled:opacity-80"
                  />
                </div>

                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-semibold text-slate-600 block">Notes personnelles</label>
                  <input
                    type="text"
                    placeholder="ex: Étagère du milieu..."
                    value={formNotes}
                    onChange={(e) => setFormNotes(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-250 rounded-lg text-sm"
                  />
                </div>

              </div>

              {/* Informative advice */}
              <div className="bg-blue-50 border border-blue-105 p-3 rounded-lg text-[11px] text-blue-700 flex gap-1.5 items-start">
                <Info className="h-4 w-4 text-blue-500 shrink-0 mt-0.5" />
                <p>
                  Les fiches produits manuelles permettent d&apos;étendre votre base locale de courses. Saisissez des renseignements corrects pour alimenter vos graphiques financiers.
                </p>
              </div>

              {/* Action commands */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-500 text-xs font-semibold outline-none"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 hover:bg-blue-700 bg-blue-600 text-white font-semibold text-xs rounded-xl shadow-xs transition-all outline-none"
                >
                  {editingBarcode ? "Sauvegarder les modifications" : "Ajouter le produit"}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
