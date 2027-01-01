/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Product, Category, ShoppingListItem, FidelityCard } from "../types";

export const INITIAL_PRODUCTS: Product[] = [
  {
    barcode: "3228020100012",
    name: "Lait Demi-Écrémé",
    brand: "Lactel",
    category: Category.Boissons,
    imageUrl: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 6,
    averagePrice: 1.10,
    lastPurchaseDate: "2026-06-01",
    expiryDate: "2026-06-25",
    notes: "Meilleur prix trouvé chez Leclerc",
    isFavorite: true,
    favoriteStore: "Leclerc",
    priceHistory: [
      { date: "2026-01-10", price: 1.05, store: "Leclerc" },
      { date: "2026-02-15", price: 1.08, store: "Carrefour" },
      { date: "2026-03-20", price: 1.10, store: "Leclerc" },
      { date: "2026-04-18", price: 1.18, store: "Auchan" },
      { date: "2026-06-01", price: 1.10, store: "Leclerc" },
    ],
  },
  {
    barcode: "3017640425006",
    name: "Pâte à Tartiner",
    brand: "Nutella",
    category: Category.Alimentaire,
    imageUrl: "https://images.unsplash.com/photo-1590080875515-8a3a8dc5735e?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 2,
    averagePrice: 4.50,
    lastPurchaseDate: "2026-05-20",
    expiryDate: "2026-11-15",
    notes: "Achat familial",
    priceHistory: [
      { date: "2026-01-05", price: 4.30, store: "Auchan" },
      { date: "2026-03-12", price: 4.40, store: "Carrefour" },
      { date: "2026-05-20", price: 4.50, store: "Intermarché" },
    ],
  },
  {
    barcode: "3045320001593",
    name: "Pâtes Coquillettes",
    brand: "Panzani",
    category: Category.Alimentaire,
    imageUrl: "https://images.unsplash.com/photo-1621961424579-f15551988a78?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 3,
    averagePrice: 1.45,
    lastPurchaseDate: "2026-05-30",
    expiryDate: "2026-06-12", // Perime bientot ! (Current date is 2026-06-07)
    notes: "Un classique du placard",
    priceHistory: [
      { date: "2026-02-10", price: 1.35, store: "Leclerc" },
      { date: "2026-03-15", price: 1.40, store: "Carrefour" },
      { date: "2026-05-30", price: 1.45, store: "Leclerc" },
    ],
  },
  {
    barcode: "3116000008713",
    name: "Dentifrice Triple Action",
    brand: "Colgate",
    category: Category.Hygiene,
    imageUrl: "https://images.unsplash.com/photo-1559591874-9bbaa44446df?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 1,
    averagePrice: 2.10,
    lastPurchaseDate: "2026-04-12",
    expiryDate: "2027-04-01",
    notes: "Stock minimum de sécurité",
    priceHistory: [
      { date: "2026-01-20", price: 1.95, store: "Leclerc" },
      { date: "2026-04-12", price: 2.10, store: "Carrefour" },
    ],
  },
  {
    barcode: "3011003422039",
    name: "Lessive Alpine Senteur",
    brand: "Ariel",
    category: Category.Entretien,
    imageUrl: "https://images.unsplash.com/photo-1610557892470-76d74cd120a1?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 0, // Rupture de stock !
    averagePrice: 12.99,
    lastPurchaseDate: "2026-03-15",
    expiryDate: "2028-01-01",
    notes: "A racheter d'urgence",
    priceHistory: [
      { date: "2026-01-15", price: 11.99, store: "Auchan" },
      { date: "2026-02-28", price: 12.50, store: "Leclerc" },
      { date: "2026-03-15", price: 12.99, store: "Carrefour" },
    ],
  },
  {
    barcode: "3250392342502",
    name: "Eau Source Cristaline",
    brand: "Cristaline",
    category: Category.Boissons,
    imageUrl: "https://images.unsplash.com/photo-1608885898957-a599fb1698d6?w=150&auto=format&fit=crop&q=60&ixlib=rb-4.0.3",
    quantity: 12,
    averagePrice: 0.19,
    lastPurchaseDate: "2026-06-05",
    expiryDate: "2027-06-05",
    notes: "Pack de 6 bouteilles de 1.5L",
    priceHistory: [
      { date: "2026-01-01", price: 0.18, store: "Leclerc" },
      { date: "2026-06-05", price: 0.19, store: "Leclerc" },
    ],
  }
];

export const INITIAL_SHOPPING_LIST: ShoppingListItem[] = [
  {
    id: "s1",
    name: "Lessive Alpine Senteur",
    brand: "Ariel",
    category: Category.Entretien,
    quantity: 1,
    estimatedPrice: 12.99,
    isChecked: false,
    suggestedByAI: true,
    reason: "Sélectionné car ton stock est épuisé (0 Restant).",
    store: "Carrefour",
  },
  {
    id: "s2",
    name: "Pâtes Coquillettes",
    brand: "Panzani",
    category: Category.Alimentaire,
    quantity: 2,
    estimatedPrice: 1.45,
    isChecked: false,
    suggestedByAI: true,
    reason: "Suggéré car le produit expire bientôt (le 12 juin 2026).",
    store: "Leclerc",
  },
  {
    id: "s3",
    name: "Pommes de Terre",
    category: Category.Alimentaire,
    quantity: 1,
    estimatedPrice: 2.50,
    isChecked: false,
    notes: "Sac de 2.5kg",
    store: "Auchan",
  }
];

export const MOCK_TICKET_DUMMY_IMAGE = "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3";

export const INITIAL_FIDELITY_CARDS: FidelityCard[] = [
  {
    id: "fc1",
    storeName: "Leclerc",
    cardNumber: "2501234567890",
    cardHolderName: "Fabrice M.",
    notes: "Carte E.Leclerc Ticket"
  },
  {
    id: "fc2",
    storeName: "Carrefour",
    cardNumber: "9876543210123",
    cardHolderName: "Fabrice M.",
    notes: "Carte Pass Carrefour"
  },
  {
    id: "fc3",
    storeName: "Intermarché",
    cardNumber: "3019876543210",
    cardHolderName: "Fabrice M.",
    notes: "Carte Avantages Intermarché"
  }
];
