/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Category {
  Alimentaire = "Alimentaire",
  Boissons = "Boissons",
  Hygiene = "Hygiène",
  Sante = "Santé",
  Entretien = "Entretien",
  Bricolage = "Bricolage",
  Animalerie = "Animalerie",
  Autres = "Autres",
}

export interface PriceHistoryEntry {
  date: string; // YYYY-MM-DD
  price: number;
  store: string;
}

export interface Product {
  barcode: string;
  name: string;
  brand: string;
  category: Category;
  imageUrl: string;
  quantity: number;
  averagePrice: number;
  lastPurchaseDate?: string;
  expiryDate?: string; // YYYY-MM-DD
  notes?: string;
  priceHistory: PriceHistoryEntry[];
}

export interface ReceiptScanLine {
  id: string;
  name: string;
  brand?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  categorySuggested: Category;
  matchedBarcode?: string; // If matched with existing
  isNew?: boolean;
}

export interface ReceiptScan {
  storeName: string;
  date: string;
  lines: ReceiptScanLine[];
  totalAmount: number;
}

export interface ShoppingListItem {
  id: string;
  name: string;
  brand?: string;
  category: Category;
  quantity: number;
  estimatedPrice: number;
  isChecked: boolean;
  notes?: string;
  suggestedByAI?: boolean;
  reason?: string;
}

export interface UserProfile {
  email: string;
  isLoggedIn: boolean;
  name?: string;
}
