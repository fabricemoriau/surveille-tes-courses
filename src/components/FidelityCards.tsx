/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { CreditCard, Plus, Maximize2, X, Store, Trash2, CheckCircle2 } from "lucide-react";
import { FidelityCard } from "../types";
import { showToast } from "../utils/toast";

interface FidelityCardsProps {
  cards: FidelityCard[];
  onAddCard: (card: Omit<FidelityCard, "id">) => void;
  onDeleteCard: (id: string) => void;
  selectedStore?: string;
}

export default function FidelityCards({ cards, onAddCard, onDeleteCard, selectedStore }: FidelityCardsProps) {
  const [fullscreenCard, setFullscreenCard] = useState<FidelityCard | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form states for new loyalty card
  const [formStore, setFormStore] = useState("Leclerc");
  const [formNumber, setFormNumber] = useState("");
  const [formHolder, setFormHolder] = useState("Fabrice M.");
  const [formNotes, setFormNotes] = useState("");

  const filteredCards = selectedStore && selectedStore !== "TOUS"
    ? cards.filter(c => c.storeName.toLowerCase() === selectedStore.toLowerCase())
    : cards;

  const handleSubmitNewCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStore.trim() || !formNumber.trim()) return;

    onAddCard({
      storeName: formStore.trim(),
      cardNumber: formNumber.trim(),
      cardHolderName: formHolder.trim() || undefined,
      notes: formNotes.trim() || undefined,
    });

    showToast(`Carte de fidélité ${formStore} ajoutée avec succès !`);
    setFormNumber("");
    setIsAddModalOpen(false);
  };

  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#1A73E8]" />
            Mes Cartes de Fidélité Magasin (Code-Barres Caisse)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Touchez une carte pour l&apos;afficher en grand écran avec code-barres haute luminosité en caisse.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#1A73E8] hover:bg-[#1A43D0] text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> Ajouter une Carte de Fidélité
        </button>
      </div>

      {/* Loyalty Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCards.length > 0 ? (
          filteredCards.map((card) => (
            <div
              key={card.id}
              onClick={() => setFullscreenCard(card)}
              className="bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-2xl p-4 space-y-3 cursor-pointer hover:scale-[1.02] transition-all shadow-md relative group border border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-[#1A73E8] rounded-lg">
                    <Store className="h-4 w-4 text-white" />
                  </span>
                  <span className="font-bold text-sm tracking-wide">{card.storeName}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setFullscreenCard(card);
                  }}
                  className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                  title="Afficher en plein écran"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Grand Écran</span>
                </button>
              </div>

              {/* Barcode SVG simulation representation */}
              <div className="bg-white p-2.5 rounded-xl text-center space-y-1">
                {/* SVG Barcode lines */}
                <svg className="w-full h-10 mx-auto" viewBox="0 0 200 40">
                  <rect x="10" y="0" width="3" height="40" fill="#000" />
                  <rect x="16" y="0" width="2" height="40" fill="#000" />
                  <rect x="22" y="0" width="5" height="40" fill="#000" />
                  <rect x="30" y="0" width="2" height="40" fill="#000" />
                  <rect x="35" y="0" width="4" height="40" fill="#000" />
                  <rect x="42" y="0" width="2" height="40" fill="#000" />
                  <rect x="48" y="0" width="6" height="40" fill="#000" />
                  <rect x="58" y="0" width="3" height="40" fill="#000" />
                  <rect x="65" y="0" width="2" height="40" fill="#000" />
                  <rect x="70" y="0" width="5" height="40" fill="#000" />
                  <rect x="78" y="0" width="2" height="40" fill="#000" />
                  <rect x="84" y="0" width="4" height="40" fill="#000" />
                  <rect x="92" y="0" width="2" height="40" fill="#000" />
                  <rect x="98" y="0" width="5" height="40" fill="#000" />
                  <rect x="106" y="0" width="3" height="40" fill="#000" />
                  <rect x="112" y="0" width="2" height="40" fill="#000" />
                  <rect x="118" y="0" width="6" height="40" fill="#000" />
                  <rect x="128" y="0" width="2" height="40" fill="#000" />
                  <rect x="134" y="0" width="4" height="40" fill="#000" />
                  <rect x="142" y="0" width="3" height="40" fill="#000" />
                  <rect x="148" y="0" width="5" height="40" fill="#000" />
                  <rect x="156" y="0" width="2" height="40" fill="#000" />
                  <rect x="162" y="0" width="4" height="40" fill="#000" />
                  <rect x="170" y="0" width="2" height="40" fill="#000" />
                  <rect x="176" y="0" width="6" height="40" fill="#000" />
                  <rect x="185" y="0" width="3" height="40" fill="#000" />
                </svg>
                <div className="font-mono text-[#041E49] font-bold text-xs tracking-widest">
                  {card.cardNumber}
                </div>
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-300 pt-1">
                <span>{card.cardHolderName || "Titulaire"}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm(`Supprimer la carte de fidélité ${card.storeName} ?`)) {
                      onDeleteCard(card.id);
                    }
                  }}
                  className="text-slate-400 hover:text-red-400 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-8 text-xs text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            {selectedStore && selectedStore !== "TOUS"
              ? `Aucune carte de fidélité enregistrée pour ${selectedStore}. Cliquez sur "+ Ajouter" pour en créer une !`
              : "Aucune carte de fidélité enregistrée. Ajoutez vos cartes de supermarchés pour les afficher en caisse en 1 toucher."}
          </div>
        )}
      </div>

      {/* FULLSCREEN TOUCH MODAL (Toucher pour mettre en plein écran) */}
      {fullscreenCard && (
        <div
          onClick={() => setFullscreenCard(null)}
          className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-between p-6 animate-fade-in select-none cursor-pointer"
        >
          {/* Top Header */}
          <div className="w-full max-w-lg flex items-center justify-between text-white">
            <div className="flex items-center gap-2">
              <Store className="h-6 w-6 text-[#1A73E8]" />
              <span className="font-bold text-lg">{fullscreenCard.storeName}</span>
            </div>
            <button
              type="button"
              onClick={() => setFullscreenCard(null)}
              className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-full cursor-pointer"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Central High-Brightness Fullscreen Barcode */}
          <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center space-y-6 shadow-2xl my-auto">
            <div className="space-y-1">
              <span className="text-xs uppercase font-bold tracking-widest text-slate-400 block">Carte de Fidélité Caisse</span>
              <h2 className="text-2xl font-bold text-slate-900">{fullscreenCard.storeName}</h2>
              {fullscreenCard.cardHolderName && (
                <span className="text-xs font-semibold text-slate-500 block">{fullscreenCard.cardHolderName}</span>
              )}
            </div>

            {/* Giant Barcode representation */}
            <div className="p-4 bg-white border-2 border-slate-900 rounded-2xl space-y-2">
              <svg className="w-full h-28 mx-auto" viewBox="0 0 200 60">
                <rect x="5" y="0" width="4" height="60" fill="#000" />
                <rect x="12" y="0" width="2" height="60" fill="#000" />
                <rect x="18" y="0" width="6" height="60" fill="#000" />
                <rect x="28" y="0" width="3" height="60" fill="#000" />
                <rect x="34" y="0" width="5" height="60" fill="#000" />
                <rect x="42" y="0" width="2" height="60" fill="#000" />
                <rect x="48" y="0" width="7" height="60" fill="#000" />
                <rect x="58" y="0" width="3" height="60" fill="#000" />
                <rect x="64" y="0" width="2" height="60" fill="#000" />
                <rect x="70" y="0" width="6" height="60" fill="#000" />
                <rect x="78" y="0" width="3" height="60" fill="#000" />
                <rect x="84" y="0" width="5" height="60" fill="#000" />
                <rect x="92" y="0" width="2" height="60" fill="#000" />
                <rect x="98" y="0" width="6" height="60" fill="#000" />
                <rect x="106" y="0" width="3" height="60" fill="#000" />
                <rect x="112" y="0" width="2" height="60" fill="#000" />
                <rect x="118" y="0" width="7" height="60" fill="#000" />
                <rect x="128" y="0" width="3" height="60" fill="#000" />
                <rect x="134" y="0" width="5" height="60" fill="#000" />
                <rect x="142" y="0" width="4" height="60" fill="#000" />
                <rect x="148" y="0" width="6" height="60" fill="#000" />
                <rect x="156" y="0" width="3" height="60" fill="#000" />
                <rect x="162" y="0" width="5" height="60" fill="#000" />
                <rect x="170" y="0" width="2" height="60" fill="#000" />
                <rect x="176" y="0" width="7" height="60" fill="#000" />
                <rect x="186" y="0" width="4" height="60" fill="#000" />
              </svg>

              <div className="font-mono text-[#041E49] font-bold text-xl tracking-widest pt-2">
                {fullscreenCard.cardNumber}
              </div>
            </div>

            <div className="text-xs text-slate-500 flex items-center justify-center gap-1 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-[#1E8E3E]" />
              Prêt pour le scanner laser de la caisse. Touchez n&apos;importe où pour fermer.
            </div>
          </div>

          <div className="text-xs text-white/60 text-center">
            Luminosité maximale recommandée en caisse.
          </div>
        </div>
      )}

      {/* Add New Loyalty Card Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-slate-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-[#1A73E8]" />
                Ajouter une Carte de Fidélité
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-xl"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNewCard} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Enseigne / Supermarché *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: Leclerc, Carrefour, Intermarché, Auchan..."
                  value={formStore}
                  onChange={(e) => setFormStore(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Numéro de Carte / Code-barres *</label>
                <input
                  type="text"
                  required
                  placeholder="ex: 2501234567890"
                  value={formNumber}
                  onChange={(e) => setFormNumber(e.target.value)}
                  className="w-full text-xs font-mono px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none font-bold text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Nom du Titulaire (Optionnel)</label>
                <input
                  type="text"
                  placeholder="ex: Fabrice M."
                  value={formHolder}
                  onChange={(e) => setFormHolder(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 block">Notes (Optionnel)</label>
                <input
                  type="text"
                  placeholder="ex: Carte famille..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#1A73E8] hover:bg-[#1A43D0] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Enregistrer la Carte
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
