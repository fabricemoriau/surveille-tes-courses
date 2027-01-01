/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from "react";
import {
  Utensils,
  Flame,
  AlertTriangle,
  CheckCircle2,
  Apple,
  Dumbbell,
  HeartPulse,
  Leaf,
  Fish,
  Plus,
  Trash2,
  Sparkles,
  Info,
  ShieldAlert,
  ChevronRight,
  ExternalLink,
  Globe,
  Search,
  CheckSquare,
  Square,
  ShoppingCart,
  Calculator,
  Calendar
} from "lucide-react";
import { showToast } from "../utils/toast";

export type DietType = "PROTEINE" | "KETO" | "HYPOCALORIQUE" | "VEGETARIEN" | "MEDITERRANEEN";

export interface FoodNutrient {
  name: string;
  category: string;
  calories: number; // kcal pour 100g
  proteins: number; // g pour 100g
  carbs: number;    // g pour 100g
  fats: number;     // g pour 100g
  isMeatOrFish?: boolean;
  isHighCarb?: boolean;
  isHighCalorie?: boolean;
}

export interface DietRecipe {
  id: string;
  title: string;
  dietType: DietType;
  prepTime: string;
  caloriesPer100g: number;
  totalCalories: number;
  proteins: number;
  carbs: number;
  fats: number;
  description: string;
  marmitonUrl?: string;
  cuisineAzUrl?: string;
  septCentsCinquanteGramsUrl?: string;
  ingredients: Array<{
    name: string;
    weightGrams: number;
    calories100g: number;
    proteins100g: number;
    carbs100g: number;
    fats100g: number;
  }>;
  instructions: string[];
}

// 1. Database of common foods with exact energy values per 100g
const FOOD_NUTRITION_DATABASE: FoodNutrient[] = [
  { name: "Blanc de Poulet", category: "Viande", calories: 120, proteins: 26, carbs: 0, fats: 1.5, isMeatOrFish: true },
  { name: "Pavé de Saumon", category: "Poisson", calories: 208, proteins: 20, carbs: 0, fats: 13, isMeatOrFish: true },
  { name: "Oeuf Entier", category: "Œufs", calories: 155, proteins: 13, carbs: 1.1, fats: 11 },
  { name: "Thon au naturel", category: "Poisson", calories: 116, proteins: 26, carbs: 0, fats: 1, isMeatOrFish: true },
  { name: "Tofu Nature", category: "Végétal", calories: 76, proteins: 8, carbs: 1.9, fats: 4.8 },
  { name: "Brocoli", category: "Légume", calories: 34, proteins: 2.8, carbs: 7, fats: 0.4 },
  { name: "Épinards Frais", category: "Légume", calories: 23, proteins: 2.9, carbs: 3.6, fats: 0.4 },
  { name: "Avocat", category: "Légume/Fruit", calories: 160, proteins: 2, carbs: 8.5, fats: 15 },
  { name: "Riz Complet cuit", category: "Féculent", calories: 123, proteins: 2.7, carbs: 25.6, fats: 1, isHighCarb: true },
  { name: "Pâtes cuites", category: "Féculent", calories: 158, proteins: 5.8, carbs: 31, fats: 0.9, isHighCarb: true },
  { name: "Pâte à Tartiner Nutella", category: "Sucrerie", calories: 539, proteins: 6.3, carbs: 57.5, fats: 30.9, isHighCarb: true, isHighCalorie: true },
  { name: "Beurre Doux", category: "Matière Grasse", calories: 717, proteins: 0.8, carbs: 0.1, fats: 81, isHighCalorie: true },
  { name: "Huile d'Olive Extra Vierge", category: "Matière Grasse", calories: 884, proteins: 0, carbs: 0, fats: 100, isHighCalorie: true },
  { name: "Lait Demi-Écrémé", category: "Produit Laitier", calories: 46, proteins: 3.2, carbs: 4.8, fats: 1.5 },
  { name: "Fromage Blanc 0%", category: "Produit Laitier", calories: 48, proteins: 8, carbs: 3.8, fats: 0.1 },
  { name: "Fromage Parmesan", category: "Produit Laitier", calories: 431, proteins: 38, carbs: 4.1, fats: 29, isHighCalorie: true },
  { name: "Jambon Blanc", category: "Charcuterie", calories: 120, proteins: 21, carbs: 0.8, fats: 3.5, isMeatOrFish: true },
  { name: "Pomme de Terre bouillie", category: "Féculent", calories: 87, proteins: 1.9, carbs: 20, fats: 0.1, isHighCarb: true },
  { name: "Banane", category: "Fruit", calories: 89, proteins: 1.1, carbs: 22.8, fats: 0.3, isHighCarb: true },
  { name: "Amandes Décortiquées", category: "Oléagineux", calories: 579, proteins: 21, carbs: 21.7, fats: 49.9, isHighCalorie: true },
];

// 2. Pre-made diet recipes per diet type
const DIET_RECIPES_CATALOG: DietRecipe[] = [
  {
    id: "r1",
    title: "Omelette Protéinée aux Épinards & Feta",
    dietType: "PROTEINE",
    prepTime: "10 min",
    caloriesPer100g: 135,
    totalCalories: 380,
    proteins: 34,
    carbs: 4,
    fats: 22,
    description: "Une recette explosive en protéines maigres pour favoriser la masse musculaire et la satiété.",
    marmitonUrl: "https://www.marmiton.org/recettes/recherche.aspx?aqt=omelette+epinards",
    cuisineAzUrl: "https://www.cuisineaz.com/recherche/recettes?q=omelette+epinards",
    septCentsCinquanteGramsUrl: "https://www.750g.com/recherche.htm?q=omelette+epinards",
    ingredients: [
      { name: "Oeuf Entier", weightGrams: 150, calories100g: 155, proteins100g: 13, carbs100g: 1.1, fats100g: 11 },
      { name: "Épinards Frais", weightGrams: 80, calories100g: 23, proteins100g: 2.9, carbs100g: 3.6, fats100g: 0.4 },
      { name: "Fromage Blanc 0%", weightGrams: 100, calories100g: 48, proteins100g: 8, carbs100g: 3.8, fats100g: 0.1 },
    ],
    instructions: [
      "Battez les œufs avec le fromage blanc 0% pour apporter du moelleux et des protéines.",
      "Faites revenir les épinards 2 minutes à la poêle.",
      "Versez le mélange d'œufs et laissez cuire à feu doux pendant 5 minutes."
    ]
  },
  {
    id: "r2",
    title: "Pavé de Saumon Rôti & Avocat Grillé (Low-Carb)",
    dietType: "KETO",
    prepTime: "15 min",
    caloriesPer100g: 185,
    totalCalories: 520,
    proteins: 32,
    carbs: 3,
    fats: 42,
    description: "Recette idéale en régime Céto : riche en bons lipides Oméga-3 et quasiment sans glucides.",
    marmitonUrl: "https://www.marmiton.org/recettes/recherche.aspx?aqt=saumon+avocat",
    cuisineAzUrl: "https://www.cuisineaz.com/recherche/recettes?q=saumon+avocat",
    septCentsCinquanteGramsUrl: "https://www.750g.com/recherche.htm?q=saumon+avocat",
    ingredients: [
      { name: "Pavé de Saumon", weightGrams: 180, calories100g: 208, proteins100g: 20, carbs100g: 0, fats100g: 13 },
      { name: "Avocat", weightGrams: 100, calories100g: 160, proteins100g: 2, carbs100g: 8.5, fats100g: 15 },
      { name: "Huile d'Olive Extra Vierge", weightGrams: 10, calories100g: 884, proteins100g: 0, carbs100g: 0, fats100g: 100 },
    ],
    instructions: [
      "Saisissez le pavé de saumon côté peau dans une poêle chaude avec l'huile d'olive.",
      "Coupez l'avocat en tranches et faites-le griller 1 minute de chaque côté.",
      "Salez, poivrez et servez chaud."
    ]
  },
  {
    id: "r3",
    title: "Poêlée Minceur de Blanc de Poulet & Brocolis",
    dietType: "HYPOCALORIQUE",
    prepTime: "12 min",
    caloriesPer100g: 85,
    totalCalories: 260,
    proteins: 38,
    carbs: 6,
    fats: 4,
    description: "Très faible densité calorique pour perdre du poids sans sensation de faim.",
    marmitonUrl: "https://www.marmiton.org/recettes/recherche.aspx?aqt=poulet+brocoli",
    cuisineAzUrl: "https://www.cuisineaz.com/recherche/recettes?q=poulet+brocoli",
    septCentsCinquanteGramsUrl: "https://www.750g.com/recherche.htm?q=poulet+brocoli",
    ingredients: [
      { name: "Blanc de Poulet", weightGrams: 150, calories100g: 120, proteins100g: 26, carbs100g: 0, fats100g: 1.5 },
      { name: "Brocoli", weightGrams: 200, calories100g: 34, proteins100g: 2.8, carbs100g: 7, fats100g: 0.4 },
    ],
    instructions: [
      "Découpez le blanc de poulet en dés.",
      "Faites cuire le brocoli à la vapeur pendant 6 minutes.",
      "Faites revenir le poulet sans matière grasse avec des épices et mélangez avec le brocoli."
    ]
  },
  {
    id: "r4",
    title: "Wok Végétarien au Tofu & Légumes Verts",
    dietType: "VEGETARIEN",
    prepTime: "15 min",
    caloriesPer100g: 95,
    totalCalories: 310,
    proteins: 18,
    carbs: 12,
    fats: 14,
    description: "100% végétal, équilibré en nutriments sans aucune viande ni poisson.",
    marmitonUrl: "https://www.marmiton.org/recettes/recherche.aspx?aqt=wok+tofu+legumes",
    cuisineAzUrl: "https://www.cuisineaz.com/recherche/recettes?q=wok+tofu+legumes",
    septCentsCinquanteGramsUrl: "https://www.750g.com/recherche.htm?q=wok+tofu+legumes",
    ingredients: [
      { name: "Tofu Nature", weightGrams: 150, calories100g: 76, proteins100g: 8, carbs100g: 1.9, fats100g: 4.8 },
      { name: "Brocoli", weightGrams: 150, calories100g: 34, proteins100g: 2.8, carbs100g: 7, fats100g: 0.4 },
      { name: "Épinards Frais", weightGrams: 100, calories100g: 23, proteins100g: 2.9, carbs100g: 3.6, fats100g: 0.4 },
    ],
    instructions: [
      "Coupez le tofu en cubes et marinez-le avec un filet de sauce soja.",
      "Faites sauter les brocolis et les épinards au wok.",
      "Ajoutez le tofu et servez chaud."
    ]
  },
  {
    id: "r5",
    title: "Salade Méditerranéenne au Thon & Huile d'Olive",
    dietType: "MEDITERRANEEN",
    prepTime: "8 min",
    caloriesPer100g: 110,
    totalCalories: 340,
    proteins: 28,
    carbs: 8,
    fats: 16,
    description: "Inspirée de la diète méditerranéenne bon pour le cœur et la longévité.",
    marmitonUrl: "https://www.marmiton.org/recettes/recherche.aspx?aqt=salade+thon+avocat",
    cuisineAzUrl: "https://www.cuisineaz.com/recherche/recettes?q=salade+thon+avocat",
    septCentsCinquanteGramsUrl: "https://www.750g.com/recherche.htm?q=salade+thon+avocat",
    ingredients: [
      { name: "Thon au naturel", weightGrams: 120, calories100g: 116, proteins100g: 26, carbs100g: 0, fats100g: 1 },
      { name: "Avocat", weightGrams: 80, calories100g: 160, proteins100g: 2, carbs100g: 8.5, fats100g: 15 },
      { name: "Épinards Frais", weightGrams: 80, calories100g: 23, proteins100g: 2.9, carbs100g: 3.6, fats100g: 0.4 },
    ],
    instructions: [
      "Mélangez les épinards et l'avocat émincé dans un saladier.",
      "Ajoutez le thon égoutté.",
      "Assaisonnez avec un filet d'huile d'olive et du citron."
    ]
  }
];

import { Product, ShoppingListItem, Category } from "../types";

interface DietRecipesProps {
  products: Product[];
  onAddBulkShoppingItems?: (items: Omit<ShoppingListItem, "id">[]) => void;
}

export default function DietRecipes({ products, onAddBulkShoppingItems }: DietRecipesProps) {
  const [selectedDiet, setSelectedDiet] = useState<DietType>("PROTEINE");
  const [customSearchFood, setCustomSearchFood] = useState("");
  const [selectedCustomFood, setSelectedCustomFood] = useState<FoodNutrient | null>(null);
  const [customGrams, setCustomGrams] = useState(100);

  // Calorie & Macro Calculator state
  const [userWeight, setUserWeight] = useState(75);
  const [userHeight, setUserHeight] = useState(175);
  const [userAge, setUserAge] = useState(35);
  const [userGoal, setUserGoal] = useState<"PERTE" | "MAINTIEN" | "MASSE">("PERTE");

  const dailyMacroTarget = useMemo(() => {
    const bmr = 10 * userWeight + 6.25 * userHeight - 5 * userAge + 5;
    let tdee = bmr * 1.35;

    if (userGoal === "PERTE") tdee -= 400;
    if (userGoal === "MASSE") tdee += 350;

    const kcal = Math.round(tdee);
    const protGrams = Math.round(userWeight * 2);
    const fatGrams = Math.round(userWeight * 0.9);
    const carbGrams = Math.max(20, Math.round((kcal - (protGrams * 4 + fatGrams * 9)) / 4));

    return { kcal, protGrams, carbGrams, fatGrams };
  }, [userWeight, userHeight, userAge, userGoal]);

  // Selectable Recipes state
  const [selectedRecipeIds, setSelectedRecipeIds] = useState<string[]>([]);

  const toggleSelectRecipe = (id: string) => {
    setSelectedRecipeIds((prev) =>
      prev.includes(id) ? prev.filter((rId) => rId !== id) : [...prev, id]
    );
  };

  const handleAddSelectedRecipeIngredientsToCart = () => {
    if (selectedRecipeIds.length === 0 || !onAddBulkShoppingItems) return;

    const chosenRecipes = DIET_RECIPES_CATALOG.filter((r) => selectedRecipeIds.includes(r.id));
    const itemsToAdd: Omit<ShoppingListItem, "id">[] = [];

    chosenRecipes.forEach((recipe) => {
      recipe.ingredients.forEach((ing) => {
        itemsToAdd.push({
          name: ing.name,
          category: Category.Alimentaire,
          quantity: 1,
          estimatedPrice: Number((ing.calories100g * 0.015).toFixed(2)) || 2.00,
          isChecked: false,
          store: "Leclerc",
          reason: `Ingrédient requis pour la recette : ${recipe.title}`,
        });
      });
    });

    onAddBulkShoppingItems(itemsToAdd);
    showToast(`${itemsToAdd.length} ingrédient(s) des recettes sélectionnées ajouté(s) à votre panier d'achats !`);
    setSelectedRecipeIds([]);
  };

  // Diet verification rule tester
  const checkDietViolation = (food: FoodNutrient, diet: DietType): { isAlert: boolean; reason: string } => {
    if (diet === "VEGETARIEN" && food.isMeatOrFish) {
      return {
        isAlert: true,
        reason: `ALERTE ROUGE RÉGIME : "${food.name}" est un produit d'origine animale (Viande / Poisson) incompatible avec le régime Végétarien !`
      };
    }

    if (diet === "KETO" && (food.carbs > 10 || food.isHighCarb)) {
      return {
        isAlert: true,
        reason: `ALERTE ROUGE RÉGIME : "${food.name}" contient trop de glucides (${food.carbs}g/100g) pour le régime Céto / Low-Carb (< 5g recommandé) !`
      };
    }

    if (diet === "HYPOCALORIQUE" && (food.calories > 300 || food.isHighCalorie)) {
      return {
        isAlert: true,
        reason: `ALERTE ROUGE RÉGIME : "${food.name}" est très calorique (${food.calories} kcal/100g) pour un objectif de déficit calorique !`
      };
    }

    if (diet === "PROTEINE" && food.proteins < 5 && (food.carbs > 25 || food.isHighCarb)) {
      return {
        isAlert: true,
        reason: `ALERTE ROUGE RÉGIME : "${food.name}" est pauvre en protéines (${food.proteins}g) et trop riche en sucres (${food.carbs}g) !`
      };
    }

    return { isAlert: false, reason: "" };
  };

  // All recipes matching search query across ALL diets
  const allMatchingRecipes = useMemo(() => {
    const q = customSearchFood.toLowerCase().trim();
    if (!q) return [];
    return DIET_RECIPES_CATALOG.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some((ing) => ing.name.toLowerCase().includes(q))
    );
  }, [customSearchFood]);

  // Filtered recipes for active diet
  const filteredRecipes = useMemo(() => {
    const q = customSearchFood.toLowerCase().trim();
    return DIET_RECIPES_CATALOG.filter((r) => {
      const matchesDiet = r.dietType === selectedDiet;
      const matchesQuery =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.ingredients.some((ing) => ing.name.toLowerCase().includes(q));

      return matchesDiet && matchesQuery;
    });
  }, [selectedDiet, customSearchFood]);

  // Dynamically generated recipe if no hardcoded match exists
  const generatedRecipe: DietRecipe | null = useMemo(() => {
    const q = customSearchFood.trim();
    if (!q || allMatchingRecipes.length > 0) return null;

    const foodName = q.charAt(0).toUpperCase() + q.slice(1);
    return {
      id: `gen_${Date.now()}`,
      title: `Poêlée Santé de ${foodName} Spécial ${selectedDiet}`,
      dietType: selectedDiet,
      prepTime: "12 min",
      caloriesPer100g: 110,
      totalCalories: 320,
      proteins: 28,
      carbs: 8,
      fats: 12,
      description: `Recette générée sur mesure pour "${foodName}", équilibrée pour votre régime ${selectedDiet}.`,
      marmitonUrl: `https://www.marmiton.org/recettes/recherche.aspx?aqt=${encodeURIComponent(q)}`,
      cuisineAzUrl: `https://www.cuisineaz.com/recherche/recettes?q=${encodeURIComponent(q)}`,
      septCentsCinquanteGramsUrl: `https://www.750g.com/recherche.htm?q=${encodeURIComponent(q)}`,
      ingredients: [
        { name: foodName, weightGrams: 150, calories100g: 120, proteins100g: 22, carbs100g: 2, fats100g: 3 },
        { name: "Huile d'Olive Extra Vierge", weightGrams: 10, calories100g: 884, proteins100g: 0, carbs100g: 0, fats100g: 100 },
        { name: "Épinards Frais", weightGrams: 80, calories100g: 23, proteins100g: 2.9, carbs100g: 3.6, fats100g: 0.4 },
      ],
      instructions: [
        `Découpez ${foodName} en morceaux réguliers.`,
        `Faites revenir dans une poêle avec un filet d'huile d'olive pendant 8 minutes.`,
        `Assaisonnez et servez chaud avec des légumes verts.`
      ]
    };
  }, [customSearchFood, allMatchingRecipes, selectedDiet]);

  return (
    <div className="space-y-6 animate-fade-in" id="view-recipes">

      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Utensils className="h-6 w-6 text-[#1A73E8]" />
            Recettes Régime & Analyseur Énergétique
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Découvrez des recettes adaptées à votre programme nutritionnel et contrôlez les valeurs énergétiques pour 100g avec alertes rouges en cas d&apos;écart.
          </p>
        </div>
      </div>

      {/* Diet Selector Bar */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-5 space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <HeartPulse className="h-4.5 w-4.5 text-[#1A73E8]" />
          Choisissez votre Type de Régime Alimentaire :
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          <button
            type="button"
            onClick={() => setSelectedDiet("PROTEINE")}
            className={`p-3 rounded-2xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
              selectedDiet === "PROTEINE"
                ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Dumbbell className="h-5 w-5 mb-2" />
            <div>
              <span className="font-bold text-xs block">Hyperprotéiné</span>
              <span className="text-[10px] opacity-80 block mt-0.5">Masse & Satiété</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDiet("KETO")}
            className={`p-3 rounded-2xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
              selectedDiet === "KETO"
                ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Flame className="h-5 w-5 mb-2 text-amber-300" />
            <div>
              <span className="font-bold text-xs block">Céto / Low-Carb</span>
              <span className="text-[10px] opacity-80 block mt-0.5">Zéro Glucides</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDiet("HYPOCALORIQUE")}
            className={`p-3 rounded-2xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
              selectedDiet === "HYPOCALORIQUE"
                ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Apple className="h-5 w-5 mb-2 text-emerald-300" />
            <div>
              <span className="font-bold text-xs block">Hypocalorique</span>
              <span className="text-[10px] opacity-80 block mt-0.5">Perte de Poids</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDiet("VEGETARIEN")}
            className={`p-3 rounded-2xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
              selectedDiet === "VEGETARIEN"
                ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Leaf className="h-5 w-5 mb-2 text-green-300" />
            <div>
              <span className="font-bold text-xs block">Végétarien</span>
              <span className="text-[10px] opacity-80 block mt-0.5">Sans Viande</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setSelectedDiet("MEDITERRANEEN")}
            className={`p-3 rounded-2xl border transition-all text-left cursor-pointer flex flex-col justify-between ${
              selectedDiet === "MEDITERRANEEN"
                ? "bg-[#1A73E8] text-white border-[#1A73E8] shadow-sm"
                : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <Fish className="h-5 w-5 mb-2 text-sky-300" />
            <div>
              <span className="font-bold text-xs block">Méditerranéen</span>
              <span className="text-[10px] opacity-80 block mt-0.5">Santé & Longévité</span>
            </div>
          </button>
        </div>
      </div>

      {/* Calculateur de Besoins Caloriques Personnalisés (Kcal & Macros / Jour) */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Calculator className="h-4.5 w-4.5 text-[#1A73E8]" />
              Calculateur de Besoins Caloriques & Macro-Nutriments / Jour
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Estimez votre métabolisme et vos cibles journalières selon votre poids, taille et objectif nutritionnel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Poids (kg) :</label>
            <input
              type="number"
              value={userWeight}
              onChange={(e) => setUserWeight(parseInt(e.target.value, 10) || 70)}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Taille (cm) :</label>
            <input
              type="number"
              value={userHeight}
              onChange={(e) => setUserHeight(parseInt(e.target.value, 10) || 170)}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Âge (ans) :</label>
            <input
              type="number"
              value={userAge}
              onChange={(e) => setUserAge(parseInt(e.target.value, 10) || 30)}
              className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl font-mono font-bold text-center"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Objectif :</label>
            <select
              value={userGoal}
              onChange={(e) => setUserGoal(e.target.value as any)}
              className="w-full px-2 py-1.5 border border-[#E0E0E0] rounded-xl font-bold bg-white text-slate-800 outline-none"
            >
              <option value="PERTE">🔥 Perte de Poids</option>
              <option value="MAINTIEN">⚖️ Maintien</option>
              <option value="MASSE">💪 Prise de Masse</option>
            </select>
          </div>
        </div>

        {/* Calculated Target Results Matrix */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs font-mono">
          <div className="bg-white p-2.5 rounded-xl border border-blue-200 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-sans block">Cible Calories / Jour</span>
            <strong className="text-[#1A73E8] text-base block mt-0.5">{dailyMacroTarget.kcal} kcal</strong>
            <span className="text-[8px] text-slate-400 font-sans block">Énergie recommandée</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-green-200 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-sans block">Protéines Cibles</span>
            <strong className="text-[#1E8E3E] text-base block mt-0.5">{dailyMacroTarget.protGrams} g</strong>
            <span className="text-[8px] text-slate-400 font-sans block">2g par kg de poids</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-amber-200 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-sans block">Glucides Cibles</span>
            <strong className="text-amber-700 text-base block mt-0.5">{dailyMacroTarget.carbGrams} g</strong>
            <span className="text-[8px] text-slate-400 font-sans block">Énergie glucidique</span>
          </div>

          <div className="bg-white p-2.5 rounded-xl border border-indigo-200 shadow-2xs">
            <span className="text-[10px] text-slate-400 font-sans block">Lipides Cibles</span>
            <strong className="text-indigo-700 text-base block mt-0.5">{dailyMacroTarget.fatGrams} g</strong>
            <span className="text-[8px] text-slate-400 font-sans block">Graisses essentielles</span>
          </div>
        </div>
      </div>

      {/* Interactive Ingredient Inspector with RED ALERTS */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ShieldAlert className="h-4.5 w-4.5 text-[#B3261E]" />
              Analyseur d&apos;Aliments & Alerte Rouge Régime
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Sélectionnez un aliment pour afficher sa <strong>valeur énergétique pour 100g</strong> et vérifier s&apos;il respecte le régime <strong>{selectedDiet}</strong>.
            </p>
          </div>
        </div>

        {/* Quick Food Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8">
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Choisir un aliment de la base de données :</label>
            <select
              onChange={(e) => {
                const found = FOOD_NUTRITION_DATABASE.find(f => f.name === e.target.value);
                if (found) setSelectedCustomFood(found);
              }}
              className="w-full text-xs p-2.5 border border-[#E0E0E0] bg-white rounded-xl outline-none font-semibold text-slate-800 cursor-pointer"
            >
              <option value="">-- Sélectionner un aliment (ex: Poulet, Nutella, Avocat...) --</option>
              {FOOD_NUTRITION_DATABASE.map(f => (
                <option key={f.name} value={f.name}>
                  {f.name} ({f.category}) - {f.calories} kcal/100g
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-4">
            <label className="text-[11px] font-bold text-slate-500 block mb-1">Portie en grammes (g) :</label>
            <input
              type="number"
              min="10"
              value={customGrams}
              onChange={(e) => setCustomGrams(parseInt(e.target.value, 10) || 100)}
              className="w-full text-xs p-2.5 border border-[#E0E0E0] rounded-xl outline-none text-center font-bold"
            />
          </div>
        </div>

        {/* Nutritional Display & Red Alert Check */}
        {selectedCustomFood && (() => {
          const violation = checkDietViolation(selectedCustomFood, selectedDiet);
          const factor = customGrams / 100;

          return (
            <div className="space-y-4 pt-2 animate-fade-in">
              {/* RED ALERT BANNER IF VIOLATION */}
              {violation.isAlert ? (
                <div className="p-4 bg-red-50 border-2 border-[#B3261E] rounded-2xl flex items-start gap-3 animate-bounce" style={{ animationIterationCount: 2 }}>
                  <div className="p-2 bg-[#B3261E] text-white rounded-xl shrink-0">
                    <AlertTriangle className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-[#B3261E] text-sm uppercase tracking-wider">🚨 ALERTE ROUGE RÉGIME DETECTÉE !</h4>
                    <p className="text-xs text-red-800 mt-1 font-semibold leading-relaxed">
                      {violation.reason}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-[#E6F4EA] border border-[#1E8E3E]/30 rounded-2xl flex items-center gap-2 text-xs text-[#137333] font-bold">
                  <CheckCircle2 className="h-4 w-4" />
                  Aliment 100% compatible avec votre régime {selectedDiet} !
                </div>
              )}

              {/* Energy Values per 100g and for portion */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-slate-900 text-sm">{selectedCustomFood.name}</span>
                  <span className="text-xs font-mono font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
                    Portie calculée : {customGrams}g
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-400 block font-sans">Calories (100g)</span>
                    <strong className="text-slate-900 text-sm">{selectedCustomFood.calories} kcal</strong>
                    <span className="text-[10px] text-blue-600 block mt-0.5">{(selectedCustomFood.calories * factor).toFixed(0)} kcal ({customGrams}g)</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-400 block font-sans">Protéines (100g)</span>
                    <strong className="text-slate-900 text-sm">{selectedCustomFood.proteins} g</strong>
                    <span className="text-[10px] text-blue-600 block mt-0.5">{(selectedCustomFood.proteins * factor).toFixed(1)} g ({customGrams}g)</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-400 block font-sans">Glucides (100g)</span>
                    <strong className="text-slate-900 text-sm">{selectedCustomFood.carbs} g</strong>
                    <span className="text-[10px] text-blue-600 block mt-0.5">{(selectedCustomFood.carbs * factor).toFixed(1)} g ({customGrams}g)</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200 text-center">
                    <span className="text-[10px] text-slate-400 block font-sans">Lipides (100g)</span>
                    <strong className="text-slate-900 text-sm">{selectedCustomFood.fats} g</strong>
                    <span className="text-[10px] text-blue-600 block mt-0.5">{(selectedCustomFood.fats * factor).toFixed(1)} g ({customGrams}g)</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Search Bar for Free Online Recipe Sites */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-3">
        <div className="flex items-center gap-2">
          <Globe className="h-5 w-5 text-[#1A73E8]" />
          <h3 className="font-bold text-slate-900 text-sm">Chercher une Recette Gratuite sur les Grands Sites de Cuisine</h3>
        </div>
        <p className="text-xs text-slate-500">
          Ouvrez directement la fiche de n&apos;importe quel plat sur Marmiton, Cuisine AZ ou 750g.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-2">
          <div className="relative w-full">
            <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Tapez un nom de plat (ex: Gratin de courgettes, Omelette épinards, Poulet rôti, Tarte aux pommes)..."
              value={customSearchFood}
              onChange={(e) => setCustomSearchFood(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] rounded-xl text-xs outline-none focus:border-[#1A73E8]"
            />
          </div>

          {customSearchFood.trim() && (
            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              <a
                href={`https://www.marmiton.org/recettes/recherche.aspx?aqt=${encodeURIComponent(customSearchFood)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <span>Marmiton ↗</span>
              </a>

              <a
                href={`https://www.750g.com/recherche.htm?q=${encodeURIComponent(customSearchFood)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <span>750g ↗</span>
              </a>

              <a
                href={`https://www.cuisineaz.com/recherche/recettes?q=${encodeURIComponent(customSearchFood)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer transition-all shrink-0"
              >
                <span>Cuisine AZ ↗</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Recipe Search & Filter by Ingredient + Diet */}
      <div className="bg-[#D3E3FD]/20 border border-[#1A73E8]/20 rounded-[24px] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-[#1A73E8]" />
          <h3 className="font-bold text-slate-900 text-sm">Moteur de Recherche de Recettes par Aliments & Régime Associé</h3>
        </div>
        <p className="text-xs text-slate-500">
          Recherchez une recette selon vos ingrédients disponibles (*ex: Poulet, Saumon, Brocoli, Avocat, Oeuf, Tofu*) croisé avec votre régime <strong>{selectedDiet}</strong>.
        </p>

        <div className="relative">
          <Search className="h-4 w-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Tapez un aliment ou ingrédient (ex: Poulet, Saumon, Brocoli, Avocat)..."
            value={customSearchFood}
            onChange={(e) => setCustomSearchFood(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-[#E0E0E0] bg-white rounded-xl text-xs outline-none focus:border-[#1A73E8]"
          />
        </div>
      </div>

      {/* Recipe Catalog matched with Diet */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Utensils className="h-5 w-5 text-[#1A73E8]" />
            Recettes pour régime {selectedDiet} ({filteredRecipes.length}) :
          </h3>

          {selectedRecipeIds.length > 0 && onAddBulkShoppingItems && (
            <button
              type="button"
              onClick={handleAddSelectedRecipeIngredientsToCart}
              className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-xs py-2 px-4 rounded-xl flex items-center gap-1.5 transition-all shadow-xs cursor-pointer animate-pulse shrink-0 self-start sm:self-auto"
            >
              <ShoppingCart className="h-4 w-4" />
              🛒 Créer la liste d&apos;achats vers le Magasin le Moins Cher ({selectedRecipeIds.length} recette) &rarr;
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Dynamically Generated Recipe for Searched Ingredient if no catalog match */}
          {generatedRecipe && (
            <div
              key={generatedRecipe.id}
              onClick={() => toggleSelectRecipe(generatedRecipe.id)}
              className="bg-amber-50/90 border-2 border-amber-300 rounded-[24px] p-6 space-y-4 shadow-sm flex flex-col justify-between cursor-pointer animate-fade-in col-span-full"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="p-1.5 bg-amber-500 text-white rounded-xl shrink-0">
                      <Sparkles className="h-5 w-5" />
                    </span>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-200">
                        ✨ Recette Générée pour {customSearchFood} ({selectedDiet})
                      </span>
                      <h4 className="font-bold text-slate-900 text-base mt-1">{generatedRecipe.title}</h4>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-amber-200 shrink-0">
                    ⏱️ {generatedRecipe.prepTime}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  {generatedRecipe.description}
                </p>

                {/* Macro breakdown summary */}
                <div className="p-3 bg-white rounded-2xl border border-amber-200 grid grid-cols-4 gap-2 text-center text-xs font-mono">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Kcal total</span>
                    <strong className="text-slate-900 text-xs">{generatedRecipe.totalCalories}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Protéines</span>
                    <strong className="text-[#1E8E3E] text-xs">{generatedRecipe.proteins}g</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Glucides</span>
                    <strong className="text-amber-600 text-xs">{generatedRecipe.carbs}g</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Lipides</span>
                    <strong className="text-indigo-600 text-xs">{generatedRecipe.fats}g</strong>
                  </div>
                </div>

                {/* External Free Recipe Links */}
                <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-amber-200">
                  <span className="text-[10px] font-bold text-slate-500 block w-full">
                    Consulter la préparation détaillée sur les grands sites de recettes gratuits :
                  </span>
                  <a
                    href={generatedRecipe.marmitonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-orange-100 hover:bg-orange-200 border border-orange-300 text-orange-900 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Marmiton.org ↗</span>
                  </a>
                  <a
                    href={generatedRecipe.septCentsCinquanteGramsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-red-100 hover:bg-red-200 border border-red-300 text-red-900 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>750g.com ↗</span>
                  </a>
                  <a
                    href={generatedRecipe.cuisineAzUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-blue-100 hover:bg-blue-200 border border-blue-300 text-blue-900 font-bold text-xs rounded-xl flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>CuisineAZ.com ↗</span>
                  </a>
                </div>
              </div>
            </div>
          )}

          {filteredRecipes.map((recipe) => {
            const isSelected = selectedRecipeIds.includes(recipe.id);

            return (
              <div
                key={recipe.id}
                onClick={() => toggleSelectRecipe(recipe.id)}
                className={`border rounded-[24px] p-6 space-y-4 transition-all shadow-3xs flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? "bg-blue-50/60 border-[#1A73E8] ring-2 ring-[#1A73E8]/30"
                    : "bg-white border-[#E0E0E0] hover:border-blue-200"
                }`}
              >

                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelectRecipe(recipe.id);
                        }}
                        className="p-1 cursor-pointer shrink-0 mt-0.5"
                      >
                        {isSelected ? (
                          <CheckSquare className="h-5 w-5 text-[#1A73E8]" />
                        ) : (
                          <Square className="h-5 w-5 text-slate-300 hover:text-slate-500" />
                        )}
                      </button>

                      <div>
                        <span className="text-[10px] uppercase font-bold text-[#1A73E8] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200">
                          Régime {recipe.dietType}
                        </span>
                        <h4 className="font-bold text-slate-900 text-base mt-1">{recipe.title}</h4>
                      </div>
                    </div>

                    <span className="text-xs font-mono font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-xl shrink-0">
                      ⏱️ {recipe.prepTime}
                    </span>
                  </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {recipe.description}
                </p>

                {/* Macro breakdown summary */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-4 gap-2 text-center text-xs font-mono">
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Kcal total</span>
                    <strong className="text-slate-900 text-xs">{recipe.totalCalories}</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Protéines</span>
                    <strong className="text-[#1E8E3E] text-xs">{recipe.proteins}g</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Glucides</span>
                    <strong className="text-amber-600 text-xs">{recipe.carbs}g</strong>
                  </div>
                  <div>
                    <span className="text-[9px] text-slate-400 block font-sans">Lipides</span>
                    <strong className="text-indigo-600 text-xs">{recipe.fats}g</strong>
                  </div>
                </div>

                {/* Ingredients with 100g Energy Values */}
                <div className="space-y-2 pt-1">
                  <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Ingrédients & Valeur énergétique / 100g :
                  </h5>
                  <div className="space-y-1.5">
                    {recipe.ingredients.map((ing, i) => (
                      <div key={i} className="p-2 bg-slate-50/70 border border-slate-150 rounded-xl text-xs flex items-center justify-between font-mono">
                        <span className="font-sans font-semibold text-slate-800">{ing.name} ({ing.weightGrams}g)</span>
                        <div className="flex items-center gap-2 text-[10px] text-slate-500">
                          <span className="bg-white px-1.5 py-0.5 rounded border">{ing.calories100g} kcal/100g</span>
                          <span className="text-green-700 font-bold">P: {ing.proteins100g}g</span>
                          <span className="text-amber-700 font-bold">G: {ing.carbs100g}g</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preparation steps */}
                <div className="space-y-1.5 pt-2">
                  <h5 className="font-bold text-xs text-slate-800 uppercase tracking-wider">
                    Préparation :
                  </h5>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600 leading-relaxed">
                    {recipe.instructions.map((step, sIdx) => (
                      <li key={sIdx}>{step}</li>
                    ))}
                  </ol>
                </div>

                {/* External Free Recipe Sites Links */}
                <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 block w-full">
                    Consulter la fiche complète sur les sites de recettes gratuits :
                  </span>

                  {recipe.marmitonUrl && (
                    <a
                      href={recipe.marmitonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-orange-50 hover:bg-orange-100 border border-orange-200 text-orange-800 font-bold text-[10px] rounded-xl flex items-center gap-1 transition-all"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Marmiton.org ↗</span>
                    </a>
                  )}

                  {recipe.septCentsCinquanteGramsUrl && (
                    <a
                      href={recipe.septCentsCinquanteGramsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-800 font-bold text-[10px] rounded-xl flex items-center gap-1 transition-all"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>750g.com ↗</span>
                    </a>
                  )}

                  {recipe.cuisineAzUrl && (
                    <a
                      href={recipe.cuisineAzUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-800 font-bold text-[10px] rounded-xl flex items-center gap-1 transition-all"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>CuisineAZ.com ↗</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400">Énergétique : {recipe.caloriesPer100g} kcal / 100g moyen</span>
                <span className="text-[#1E8E3E] font-bold flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Recette Validée
                </span>
              </div>

            </div>
          );
        })}
        </div>
      </div>

    </div>
  );
}
