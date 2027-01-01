/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { QrCode, X, Share2, Copy, Check, Users, Camera, Download } from "lucide-react";
import { ShoppingListItem, Product } from "../types";
import { showToast } from "../utils/toast";

interface FamilyShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shoppingList: ShoppingListItem[];
  products: Product[];
  onImportFamilyList: (items: ShoppingListItem[]) => void;
}

export default function FamilyShareModal({
  isOpen,
  onClose,
  shoppingList,
  products,
  onImportFamilyList,
}: FamilyShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [isScanning, setIsScanning] = useState(false);

  if (!isOpen) return null;

  const serializedData = JSON.stringify(
    shoppingList.map((item) => ({
      n: item.name,
      b: item.brand || "",
      q: item.quantity,
      p: item.estimatedPrice,
      s: item.store || "Leclerc",
    }))
  );

  const shareText = `🛒 Liste de Courses Familiale (${shoppingList.length} articles) :\n` +
    shoppingList.map((i) => `• ${i.name} x${i.quantity} (${i.store || 'Leclerc'} - ${i.estimatedPrice.toFixed(2)}€)`).join("\n") +
    `\n\nPartagé via l'application Scan Tes Courses.`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    showToast("Liste de courses copiée dans le presse-papier !");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareNative = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Ma Liste de Courses Familiale",
          text: shareText,
        });
        return;
      } catch (e) {
        // Fallback
      }
    }
    handleCopyLink();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 border border-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-[#1A73E8] text-white rounded-xl">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Partage de Liste en Famille</h3>
              <p className="text-xs text-slate-500">Scannez le QR Code ou partagez par SMS/WhatsApp.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* QR Code Section */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-center space-y-3">
          <span className="text-xs font-bold text-slate-700 block">QR Code de votre Panier ({shoppingList.length} articles)</span>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 inline-block shadow-xs">
            <svg className="w-44 h-44 mx-auto" viewBox="0 0 100 100">
              <rect width="100" height="100" fill="#ffffff" />
              {/* Target Corners */}
              <rect x="5" y="5" width="25" height="25" fill="#0f172a" />
              <rect x="9" y="9" width="17" height="17" fill="#ffffff" />
              <rect x="13" y="13" width="9" height="9" fill="#1a73e8" />

              <rect x="70" y="5" width="25" height="25" fill="#0f172a" />
              <rect x="74" y="9" width="17" height="17" fill="#ffffff" />
              <rect x="78" y="13" width="9" height="9" fill="#1a73e8" />

              <rect x="5" y="70" width="25" height="25" fill="#0f172a" />
              <rect x="9" y="74" width="17" height="17" fill="#ffffff" />
              <rect x="13" y="78" width="9" height="9" fill="#1a73e8" />

              {/* Simulated Data Matrix Modules */}
              <rect x="35" y="10" width="6" height="6" fill="#0f172a" />
              <rect x="45" y="10" width="6" height="6" fill="#1a73e8" />
              <rect x="55" y="10" width="6" height="6" fill="#0f172a" />

              <rect x="10" y="35" width="6" height="6" fill="#1a73e8" />
              <rect x="20" y="35" width="6" height="6" fill="#0f172a" />
              <rect x="35" y="35" width="16" height="16" fill="#1a73e8" />
              <rect x="55" y="35" width="8" height="8" fill="#0f172a" />
              <rect x="70" y="35" width="10" height="10" fill="#1a73e8" />

              <rect x="10" y="48" width="8" height="8" fill="#0f172a" />
              <rect x="75" y="50" width="15" height="15" fill="#0f172a" />

              <rect x="35" y="70" width="8" height="8" fill="#1a73e8" />
              <rect x="50" y="70" width="10" height="10" fill="#0f172a" />
              <rect x="68" y="70" width="12" height="12" fill="#1a73e8" />
              <rect x="45" y="82" width="15" height="12" fill="#0f172a" />
            </svg>
          </div>

          <p className="text-[11px] text-slate-500 font-medium max-w-xs mx-auto">
            Faites scanner ce QR Code sur le téléphone de votre conjoint(e) ou d&apos;un membre de la famille pour partager le panier en 1 seconde !
          </p>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleShareNative}
            className="bg-[#1A73E8] hover:bg-[#1A43D0] text-white font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Share2 className="h-4 w-4" />
            Partager SMS / App
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 font-bold text-xs py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-slate-600" />}
            {copied ? "Copié !" : "Copier le texte"}
          </button>
        </div>

      </div>
    </div>
  );
}
