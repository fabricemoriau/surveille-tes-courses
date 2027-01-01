/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Ticket, ExternalLink, Scissors, Check, Search, Percent, DollarSign, X, Sparkles } from "lucide-react";
import { Product } from "../types";
import { showToast } from "../utils/toast";
import { formatEuro } from "../utils/format";

export interface GroceryCoupon {
  id: string;
  productName: string;
  brand: string;
  category: string;
  discountValue: number; // e.g. 0.50 (€)
  discountType: "FIXED" | "PERCENT" | "CASHBACK";
  discountText: string; // e.g. "-0.50 € immédiat" or "30% remboursé"
  provider: string; // e.g. "Envie de Bien Manger", "Shopmium", "Coupon Network", "Ma Vie en Couleurs"
  couponUrl: string;
  expiryDate: string; // YYYY-MM-DD
}

const SAMPLE_COUPONS: GroceryCoupon[] = [
  {
    id: "c1",
    productName: "Lait Demi-Écrémé",
    brand: "Lactel",
    category: "Boissons",
    discountValue: 0.50,
    discountType: "FIXED",
    discountText: "-0.50 € immédiat en caisse",
    provider: "Envie de Bien Manger",
    couponUrl: "https://www.enviedebienmanger.fr/bons-de-reduction",
    expiryDate: "2026-07-30"
  },
  {
    id: "c2",
    productName: "Nutella Pâte à Tartiner",
    brand: "Ferrero",
    category: "Alimentaire",
    discountValue: 1.00,
    discountType: "CASHBACK",
    discountText: "1.00 € remboursé sur ticket",
    provider: "Shopmium",
    couponUrl: "https://www.shopmium.com/fr",
    expiryDate: "2026-06-30"
  },
  {
    id: "c3",
    productName: "Pâtes Coquillettes",
    brand: "Panzani",
    category: "Alimentaire",
    discountValue: 0.40,
    discountType: "FIXED",
    discountText: "-0.40 € sur le paquet 500g",
    provider: "Ma Vie en Couleurs",
    couponUrl: "https://www.mavieencouleurs.fr/bons-de-reduction",
    expiryDate: "2026-08-15"
  },
  {
    id: "c4",
    productName: "Lessive Alpine Senteur",
    brand: "Ariel",
    category: "Entretien",
    discountValue: 2.50,
    discountType: "FIXED",
    discountText: "-2.50 € sur le bidon 2L",
    provider: "Coupon Network",
    couponUrl: "https://www.couponnetwork.fr",
    expiryDate: "2026-07-15"
  },
  {
    id: "c5",
    productName: "Dentifrice Triple Action",
    brand: "Colgate",
    category: "Hygiène",
    discountValue: 0.80,
    discountType: "FIXED",
    discountText: "-0.80 € sur le lot de 2",
    provider: "Coupon Network",
    couponUrl: "https://www.couponnetwork.fr",
    expiryDate: "2026-06-28"
  },
  {
    id: "c6",
    productName: "Eau de Source 6x1.5L",
    brand: "Cristaline",
    discountValue: 0.30,
    discountType: "CASHBACK",
    discountText: "-0.30 € sur le pack 6x1.5L",
    provider: "Quoty",
    couponUrl: "https://www.quoty.fr",
    expiryDate: "2026-07-01",
    category: "Boissons"
  }
];

interface ProductCouponsModalProps {
  isOpen: boolean;
  onClose: () => void;
  product?: Product | null;
  allProducts: Product[];
  onApplyCouponToPrice?: (barcode: string, discountedPrice: number) => void;
}

export default function ProductCouponsModal({
  isOpen,
  onClose,
  product,
  allProducts,
  onApplyCouponToPrice,
}: ProductCouponsModalProps) {
  const [searchQuery, setSearchQuery] = useState(product ? product.name : "");

  if (!isOpen) return null;

  const activeSearch = (searchQuery || (product ? product.name : "")).toLowerCase().trim();

  const matchingCoupons = SAMPLE_COUPONS.filter((c) => {
    if (!activeSearch) return true;
    return (
      c.productName.toLowerCase().includes(activeSearch) ||
      c.brand.toLowerCase().includes(activeSearch) ||
      c.category.toLowerCase().includes(activeSearch) ||
      c.provider.toLowerCase().includes(activeSearch)
    );
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-5 border border-slate-100 shadow-2xl max-h-[85vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <Ticket className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">Recherche de Coupons & Bons de Réduction</h3>
              <p className="text-xs text-slate-500">Trouvez des bons imprimables et remboursés en caisse.</p>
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

        {/* Search Bar */}
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Rechercher des coupons (ex: Lait, Nutella, Panzani, Ariel, Colgate)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-xl text-xs outline-none focus:border-[#1A73E8]"
          />
        </div>

        {/* Coupons List Grid */}
        <div className="overflow-y-auto flex-1 space-y-3 pr-1">
          {matchingCoupons.length > 0 ? (
            matchingCoupons.map((coupon) => {
              const targetProduct = allProducts.find(
                (p) => p.name.toLowerCase().includes(coupon.productName.toLowerCase()) || coupon.productName.toLowerCase().includes(p.name.toLowerCase())
              );

              const originalPrice = targetProduct ? targetProduct.averagePrice : 3.00;
              const priceAfterDiscount = Math.max(0, Number((originalPrice - coupon.discountValue).toFixed(2)));

              return (
                <div
                  key={coupon.id}
                  className="p-4 bg-gradient-to-r from-amber-50/70 to-orange-50/40 border border-amber-200 rounded-2xl space-y-3 shadow-2xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200/60 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 bg-amber-500 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-2xs">
                        <Scissors className="h-3.5 w-3.5" />
                        {coupon.discountText}
                      </span>
                      <span className="text-xs font-bold text-slate-800">{coupon.productName} ({coupon.brand})</span>
                    </div>

                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-md border border-amber-300 w-fit">
                      Site : {coupon.provider}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-slate-400 line-through">Prix initial : {formatEuro(originalPrice)}</span>
                        <strong className="text-emerald-700 text-sm font-bold">Après coupon : {formatEuro(priceAfterDiscount)}</strong>
                      </div>
                      <span className="text-[10px] text-slate-400 block">Valable jusqu&apos;au {coupon.expiryDate}</span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {targetProduct && onApplyCouponToPrice && (
                        <button
                          type="button"
                          onClick={() => {
                            onApplyCouponToPrice(targetProduct.barcode, priceAfterDiscount);
                            showToast(`Coupon -${coupon.discountValue.toFixed(2)}€ appliqué sur "${targetProduct.name}" !`);
                          }}
                          className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Appliquer (-{coupon.discountValue.toFixed(2)}€)
                        </button>
                      )}

                      <a
                        href={coupon.couponUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-[11px] px-3 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer flex items-center gap-1"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Obtenir ↗
                      </a>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-8 text-xs text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              Aucun coupon trouvé pour &quot;{activeSearch}&quot;. Tapez le nom d&apos;un autre produit (ex: Lait, Nutella, Lessive, Colgate).
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
