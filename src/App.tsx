/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import {
  Barcode,
  LayoutDashboard,
  Package,
  Receipt,
  BarChart3,
  ListTodo,
  User,
  Utensils,
  Users,
  QrCode,
  Ticket
} from "lucide-react";

import { Category, Product, ShoppingListItem, UserProfile, ReceiptScan, FidelityCard } from "./types";
import { INITIAL_PRODUCTS, INITIAL_SHOPPING_LIST, INITIAL_FIDELITY_CARDS } from "./data/mockData";
import FamilyShareModal from "./components/FamilyShareModal";
import ProductCouponsModal from "./components/ProductCouponsModal";

// View components
import Dashboard from "./components/Dashboard";
import StockManager from "./components/StockManager";
import BarcodeScanner from "./components/BarcodeScanner";
import TicketScanner from "./components/TicketScanner";
import StatsAnalysis from "./components/StatsAnalysis";
import AIPredictions from "./components/AIPredictions";
import UserAccount from "./components/UserAccount";
import DietRecipes from "./components/DietRecipes";
import { PWAInstallButton } from "./components/PWAInstallButton";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { ToastContainer } from "./components/ToastContainer";
import { showToast } from "./utils/toast";

export default function App() {
  const currentDateStr = "2026-06-07"; // Hardcoded session date from metadata context

  // 1. Reactive Databanks states synced to client localStorage
  const [products, setProducts] = useState<Product[]>(() => {
    const saved = localStorage.getItem("sc_products");
    return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
  });

  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>(() => {
    const saved = localStorage.getItem("sc_shopping_list");
    return saved ? JSON.parse(saved) : INITIAL_SHOPPING_LIST;
  });

  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("sc_user_profile");
    return saved
      ? JSON.parse(saved)
      : { email: "fabrice.moriau@gmail.com", isLoggedIn: true, name: "Fabrice M." };
  });

  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(() => {
    const saved = localStorage.getItem("sc_monthly_expenses");
    return saved ? parseFloat(saved) : 184.20;
  });

  const [yearlyExpenses, setYearlyExpenses] = useState<number>(() => {
    const saved = localStorage.getItem("sc_yearly_expenses");
    return saved ? parseFloat(saved) : 684.50;
  });

  const [fidelityCards, setFidelityCards] = useState<FidelityCard[]>(() => {
    const saved = localStorage.getItem("sc_fidelity_cards");
    return saved ? JSON.parse(saved) : INITIAL_FIDELITY_CARDS;
  });

  const [scannedReceipts, setScannedReceipts] = useState<ReceiptScan[]>(() => {
    const saved = localStorage.getItem("sc_scanned_receipts");
    return saved ? JSON.parse(saved) : [
      {
        storeName: "Carrefour Market",
        date: "2026-06-05",
        totalAmount: 34.60,
        lines: [
          { id: "l1", name: "Lait Demi-Écrémé x6", brand: "Lactel", quantity: 1, unitPrice: 6.60, totalPrice: 6.60, categorySuggested: Category.Boissons },
          { id: "l2", name: "Nutella Pâte à Tartiner", brand: "Ferrero", quantity: 1, unitPrice: 4.50, totalPrice: 4.50, categorySuggested: Category.Alimentaire },
          { id: "l3", name: "Lessive Alpine Ariel", brand: "Ariel", quantity: 1, unitPrice: 12.99, totalPrice: 12.99, categorySuggested: Category.Entretien }
        ]
      },
      {
        storeName: "E.Leclerc",
        date: "2026-05-28",
        totalAmount: 28.50,
        lines: [
          { id: "l4", name: "Pâtes Coquillettes x3", brand: "Panzani", quantity: 3, unitPrice: 1.45, totalPrice: 4.35, categorySuggested: Category.Alimentaire },
          { id: "l5", name: "Eau de Source Cristaline", brand: "Cristaline", quantity: 1, unitPrice: 1.14, totalPrice: 1.14, categorySuggested: Category.Boissons }
        ]
      }
    ];
  });

  const [isFamilyShareOpen, setIsFamilyShareOpen] = useState(false);
  const [isCouponsModalOpen, setIsCouponsModalOpen] = useState(false);

  const [currentView, setCurrentView] = useState<string>(() => {
    const saved = localStorage.getItem("sc_current_view");
    return saved ? saved : "dashboard";
  });

  // Save changes to local persistence
  useEffect(() => {
    localStorage.setItem("sc_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("sc_shopping_list", JSON.stringify(shoppingList));
  }, [shoppingList]);

  useEffect(() => {
    localStorage.setItem("sc_user_profile", JSON.stringify(userProfile));
  }, [userProfile]);

  useEffect(() => {
    localStorage.setItem("sc_monthly_expenses", monthlyExpenses.toString());
  }, [monthlyExpenses]);

  useEffect(() => {
    localStorage.setItem("sc_yearly_expenses", yearlyExpenses.toString());
  }, [yearlyExpenses]);

  useEffect(() => {
    localStorage.setItem("sc_fidelity_cards", JSON.stringify(fidelityCards));
  }, [fidelityCards]);

  useEffect(() => {
    localStorage.setItem("sc_scanned_receipts", JSON.stringify(scannedReceipts));
  }, [scannedReceipts]);

  // Expiry Push Notification scheduler (2 days before expiry)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const expiring = products.filter((item) => {
      if (!item.expiryDate) return false;
      const exp = new Date(item.expiryDate);
      const diffTime = exp.getTime() - new Date("2026-06-07").getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays <= 2 && diffDays >= 0;
    });

    if (expiring.length > 0) {
      if ("Notification" in window && Notification.permission === "granted") {
        try {
          new Notification("⚠️ Scan Tes Courses - Alerte Péremption", {
            body: `Attention : ${expiring.length} produit(s) (${expiring[0].name}) expirent dans moins de 2 jours !`,
            icon: "/pwa-192x192.png",
          });
        } catch (e) {
          // Fallback
        }
      } else if ("Notification" in window && Notification.permission !== "denied") {
        try {
          Notification.requestPermission();
        } catch (e) {
          // Fallback
        }
      }
    }
  }, [products]);

  const handleAddFidelityCard = (card: Omit<FidelityCard, "id">) => {
    const newCard: FidelityCard = {
      ...card,
      id: `fc_${Date.now()}`,
    };
    setFidelityCards((prev) => [...prev, newCard]);
  };

  const handleDeleteFidelityCard = (id: string) => {
    setFidelityCards((prev) => prev.filter((c) => c.id !== id));
  };

  useEffect(() => {
    localStorage.setItem("sc_current_view", currentView);
  }, [currentView]);

  const handleResetMonthlyExpenses = () => {
    setMonthlyExpenses(0);
    showToast("Dépenses du mois réinitialisées à 0.00 €.");
  };

  const handleResetYearlyExpenses = () => {
    setYearlyExpenses(0);
    showToast("Dépenses de l'année réinitialisées à 0.00 €.");
  };

  // 2. Database Core Operations (CRUD & Imports)

  // Add standard product entry
  const handleAddProduct = (newP: Omit<Product, "priceHistory"> & { unitPrice: number; store: string }) => {
    const existingIdx = products.findIndex((p) => p.barcode === newP.barcode);
    const newPriceHistoryEntry = {
      date: currentDateStr,
      price: newP.unitPrice,
      store: newP.store,
    };

    if (existingIdx !== -1) {
      // Exists already, increment stock level, append price entry
      const copy = [...products];
      const prod = copy[existingIdx];
      prod.quantity += newP.quantity;
      prod.priceHistory = [...(prod.priceHistory || []), newPriceHistoryEntry];
      // Re-calculate average price
      const totalP = prod.priceHistory.reduce((acc, h) => acc + h.price, 0);
      prod.averagePrice = Number((totalP / prod.priceHistory.length).toFixed(2));
      prod.lastPurchaseDate = currentDateStr;
      if (newP.expiryDate) prod.expiryDate = newP.expiryDate;
      if (newP.notes) prod.notes = newP.notes;
      setProducts(copy);
    } else {
      // Create new
      const entry: Product = {
        barcode: newP.barcode,
        name: newP.name,
        brand: newP.brand,
        category: newP.category,
        imageUrl: newP.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
        quantity: newP.quantity,
        averagePrice: newP.unitPrice,
        lastPurchaseDate: currentDateStr,
        expiryDate: newP.expiryDate,
        notes: newP.notes,
        priceHistory: [newPriceHistoryEntry],
      };
      setProducts((prev) => [entry, ...prev]);
    }
  };

  // Plus minus stock counts updater
  const handleUpdateStock = (barcode: string, change: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.barcode === barcode) {
          const nextQty = Math.max(0, p.quantity + change);
          return { ...p, quantity: nextQty };
        }
        return p;
      })
    );
  };

  // Erase product file
  const handleDeleteProduct = (barcode: string) => {
    setProducts((prev) => prev.filter((p) => p.barcode !== barcode));
  };

  // Modify entire fields on item profile
  const handleEditProduct = (barcode: string, updatedFields: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.barcode === barcode) {
          return { ...p, ...updatedFields };
        }
        return p;
      })
    );
  };

  // Dynamic ticket line-items bulk integration
  const handleImportTicketProducts = (scan: ReceiptScan) => {
    const updatedProductsList = [...products];

    scan.lines.forEach((line) => {
      // 1. Try to find local match or similar name
      let localItem = updatedProductsList.find(
        (p) =>
          p.barcode === line.matchedBarcode ||
          p.name.toLowerCase().trim() === line.name.toLowerCase().trim()
      );

      const historyEntry = {
        date: scan.date,
        price: line.unitPrice,
        store: scan.storeName,
      };

      if (localItem) {
        // Exists already, increment stock level + price history
        localItem.quantity += line.quantity;
        localItem.priceHistory = [...(localItem.priceHistory || []), historyEntry];
        const totalP = localItem.priceHistory.reduce((acc, h) => acc + h.price, 0);
        localItem.averagePrice = Number((totalP / localItem.priceHistory.length).toFixed(2));
        localItem.lastPurchaseDate = scan.date;
      } else {
        // Create a new simulated barcode and push as new inventory item
        const fallBarcode = line.matchedBarcode || Math.floor(1000000000000 + Math.random() * 900000000000).toString();
        
        let genericImage = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150"; // default logo grocery
        if (line.categorySuggested === Category.Boissons) {
          genericImage = "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=150";
        } else if (line.categorySuggested === Category.Alimentaire) {
          genericImage = "https://images.unsplash.com/photo-1621961424579-f15551988a78?w=150";
        } else if (line.categorySuggested === Category.Entretien) {
          genericImage = "https://images.unsplash.com/photo-1610557892470-76d74cd120a1?w=150";
        }

        const brandNewProduct: Product = {
          barcode: fallBarcode,
          name: line.name,
          brand: line.brand || "Marque Enseigne",
          category: line.categorySuggested,
          imageUrl: genericImage,
          quantity: line.quantity,
          averagePrice: line.unitPrice,
          lastPurchaseDate: scan.date,
          priceHistory: [historyEntry],
        };

        updatedProductsList.unshift(brandNewProduct);
      }
    });

    setProducts(updatedProductsList);
    setScannedReceipts((prev) => [scan, ...prev]);
  };

  // 3. Checklist Operations
  const handleAddShoppingItem = (item: Omit<ShoppingListItem, "id">) => {
    // Avoid duplicates of the same named item
    const duplicate = shoppingList.find((s) => s.name.toLowerCase() === item.name.toLowerCase());
    if (duplicate) {
      setShoppingList((prev) =>
        prev.map((s) => {
          if (s.id === duplicate.id) {
            return { ...s, quantity: s.quantity + item.quantity };
          }
          return s;
        })
      );
    } else {
      const newItem: ShoppingListItem = {
        ...item,
        id: `shop_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      };
      setShoppingList((prev) => [...prev, newItem]);
    }
  };

  const handleAddBulkShoppingItems = (items: Omit<ShoppingListItem, "id">[]) => {
    setShoppingList((prev) => {
      let current = [...prev];
      items.forEach((item) => {
        const dup = current.find((s) => s.name.toLowerCase() === item.name.toLowerCase());
        if (dup) {
          dup.quantity += item.quantity;
        } else {
          current.push({
            ...item,
            id: `shop_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
          });
        }
      });
      return current;
    });
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return { ...s, isChecked: !s.isChecked };
        }
        return s;
      })
    );
  };

  const handleDeleteShoppingItem = (id: string) => {
    setShoppingList((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateShoppingItemStore = (id: string, store: string) => {
    setShoppingList((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          return { ...s, store };
        }
        return s;
      })
    );
  };

  const handleDeleteMonthReceipts = (yearMonth: string) => {
    setScannedReceipts((prev) => prev.filter((r) => !r.date.startsWith(yearMonth)));
    showToast(`Les tickets du mois (${yearMonth}) ont été supprimés de vos archives.`);
  };

  const handleDeleteReceipt = (index: number) => {
    setScannedReceipts((prev) => prev.filter((_, idx) => idx !== index));
    showToast("Ticket supprimé de vos archives.");
  };

  const handleClearShoppingList = () => {
    setShoppingList([]);
  };

  // Backup restore callback
  const handleLoadBackup = (backupList: Product[]) => {
    setProducts(backupList);
  };

  // Stock Reset & Restore handlers
  const handleResetStock = () => {
    setProducts((prev) => prev.map((p) => ({ ...p, quantity: 0 })));
  };

  const handleRestoreMockProducts = () => {
    setProducts(INITIAL_PRODUCTS);
  };

  // Active view router renderer
  const renderActiveView = () => {
    switch (currentView) {
      case "dashboard":
        return (
          <Dashboard
            products={products}
            onNavigate={setCurrentView}
            monthlyExpenses={monthlyExpenses}
            yearlyExpenses={yearlyExpenses}
            onResetMonthlyExpenses={handleResetMonthlyExpenses}
            onResetYearlyExpenses={handleResetYearlyExpenses}
            scannedReceipts={scannedReceipts}
          />
        );
      case "stock":
        return (
          <StockManager
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateStock={handleUpdateStock}
            onDeleteProduct={handleDeleteProduct}
            onEditProduct={handleEditProduct}
            onAddShoppingItem={handleAddShoppingItem}
            onAddBulkShoppingItems={handleAddBulkShoppingItems}
          />
        );
      case "scan":
        return (
          <BarcodeScanner
            onAddProduct={handleAddProduct}
            productsInStock={products}
            onUpdateStock={handleUpdateStock}
          />
        );
      case "ticket":
        return (
          <TicketScanner
            onImportTicketProducts={handleImportTicketProducts}
            productsInStock={products}
          />
        );
      case "stats":
        return <StatsAnalysis products={products} onAddBulkShoppingItems={handleAddBulkShoppingItems} />;
      case "recipes":
        return <DietRecipes products={products} onAddBulkShoppingItems={handleAddBulkShoppingItems} />;
      case "predictions":
        return (
          <AIPredictions
            products={products}
            shoppingList={shoppingList}
            fidelityCards={fidelityCards}
            onAddFidelityCard={handleAddFidelityCard}
            onDeleteFidelityCard={handleDeleteFidelityCard}
            onAddShoppingItem={handleAddShoppingItem}
            onToggleShoppingItem={handleToggleShoppingItem}
            onDeleteShoppingItem={handleDeleteShoppingItem}
            onClearShoppingList={handleClearShoppingList}
            onAddBulkShoppingItems={handleAddBulkShoppingItems}
            onUpdateShoppingItemStore={handleUpdateShoppingItemStore}
          />
        );
      case "account":
        return (
          <UserAccount
            products={products}
            userProfile={userProfile}
            scannedReceipts={scannedReceipts}
            onDeleteMonthReceipts={handleDeleteMonthReceipts}
            onDeleteReceipt={handleDeleteReceipt}
            onLogin={(email, name) => setUserProfile({ email, isLoggedIn: true, name })}
            onLogout={() => setUserProfile({ email: "", isLoggedIn: false })}
            onLoadBackup={handleLoadBackup}
            onResetStock={handleResetStock}
            onRestoreMockProducts={handleRestoreMockProducts}
          />
        );
      default:
        return (
          <Dashboard
            products={products}
            onNavigate={setCurrentView}
            monthlyExpenses={monthlyExpenses}
            yearlyExpenses={yearlyExpenses}
            onResetMonthlyExpenses={handleResetMonthlyExpenses}
            onResetYearlyExpenses={handleResetYearlyExpenses}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans text-[#1C1B1F]" id="app-root-container">
      
      {/* Top Banner Branding Header */}
      <header className="bg-white/95 backdrop-blur-md border-b border-[#E0E0E0] py-2.5 px-4 sm:px-6 shrink-0 flex items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="bg-[#1A73E8] text-white p-2.5 rounded-xl flex items-center justify-center shrink-0 shadow-xs">
            <Barcode className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 text-base sm:text-lg leading-tight tracking-tight truncate">
                Scan Tes Courses
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold text-[#1E8E3E] bg-[#E6F4EA] border border-green-200 px-2 py-0.5 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1E8E3E] animate-pulse"></span>
                Prix en direct €
              </span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium truncate hidden sm:block">
              Scanne, stocke, analyse et économise
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCouponsModalOpen(true)}
            className="flex items-center gap-1.5 text-xs text-amber-800 font-bold cursor-pointer bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-xl transition-all shadow-2xs"
            title="Chercher des coupons de réduction sur les produits"
          >
            <Ticket className="h-3.5 w-3.5 text-amber-600" />
            <span className="hidden sm:inline">Coupons & Réductions</span>
          </button>

          <button
            type="button"
            onClick={() => setIsFamilyShareOpen(true)}
            className="flex items-center gap-1.5 text-xs text-[#1A73E8] font-bold cursor-pointer bg-blue-50 hover:bg-blue-100 border border-blue-200 px-3 py-1.5 rounded-xl transition-all shadow-2xs"
            title="Partager votre liste de courses en famille par QR Code ou SMS"
          >
            <QrCode className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Partager en Famille</span>
          </button>

          {userProfile.isLoggedIn && (
            <button
              type="button"
              onClick={() => setCurrentView("account")}
              className="hidden sm:flex items-center gap-1.5 text-xs text-slate-600 hover:text-slate-900 font-medium cursor-pointer bg-slate-50 hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-xl transition-all"
            >
              <User className="h-3.5 w-3.5 text-[#1A73E8]" />
              <span>{userProfile.name || userProfile.email}</span>
            </button>
          )}
          <PWAInstallButton variant="header" />
        </div>
      </header>

      {/* Main core layout: Side Navigation + Content block */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Side Rail Selector (Always active on medium screens and up) */}
        <aside className="hidden lg:flex w-64 bg-white border-r border-[#E0E0E0] flex-col justify-between shrink-0 p-4">
          <div className="space-y-6">
            
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block px-3 font-sans">Navigation Principale</span>
              
              <nav className="space-y-1 pt-2">
                <button
                  onClick={() => setCurrentView("dashboard")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "dashboard"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <LayoutDashboard className="h-4.5 w-4.5" />
                  Accueil
                </button>

                <button
                  onClick={() => setCurrentView("stock")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "stock"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <Package className="h-4.5 w-4.5" />
                  Liste par Magasin
                </button>

                <button
                  onClick={() => setCurrentView("scan")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "scan"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <Barcode className="h-4.5 w-4.5" />
                  Codes Achetés
                </button>

                <button
                  onClick={() => setCurrentView("ticket")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "ticket"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <Receipt className="h-4.5 w-4.5" />
                  Ticket & Dossier
                </button>

                <button
                  onClick={() => setCurrentView("stats")}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "stats"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <BarChart3 className="h-4.5 w-4.5" />
                  Prix & Catalogues
                </button>

                <button
                  onClick={() => setCurrentView("recipes")}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-[16px] transition-all cursor-pointer ${
                    currentView === "recipes"
                      ? "bg-[#D3E3FD] text-[#041E49]"
                      : "text-[#444746] hover:bg-[#F1F3F4]"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Utensils className="h-4.5 w-4.5" />
                    Régime & Recettes
                  </span>
                  <span className="text-[8px] bg-amber-100 text-amber-800 px-1 py-0.2 rounded font-sans font-bold">Kcal</span>
                </button>
              </nav>
            </div>

          </div>

          {/* User Account lower banner shortcut */}
          <button
            onClick={() => setCurrentView("account")}
            className={`w-full flex items-center justify-between p-3.5 rounded-[20px] transition-all text-left outline-none cursor-pointer ${
              currentView === "account"
                ? "bg-[#D3E3FD] text-[#041E49] border border-[#1A73E8]/25"
                : "bg-slate-50 border border-[#E0E0E0] hover:bg-slate-100 text-[#444746]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <User className="h-4.5 w-4.5 text-[#1A73E8] bg-white p-0.5 rounded-full" />
              <div>
                <div className="font-bold text-xs">Compte & Dossier</div>
                <div className="text-[9px] text-[#444746]/80">Profil & Cloud</div>
              </div>
            </div>
            <span className="text-xs">&rarr;</span>
          </button>

        </aside>

        {/* Center content viewport (scrollable area, with fluid container spacing bounds) */}
        <main className="flex-grow overflow-y-auto p-4 sm:p-6 pb-24 lg:pb-6 relative max-w-7xl mx-auto w-full">
          {renderActiveView()}
        </main>

        {/* Mobile Persistent bottom-bar navigation (active only below tailwind's lg: threshold) */}
        <nav className="fixed bottom-0 inset-x-0 min-h-[60px] pb-[env(safe-area-inset-bottom)] bg-white/95 backdrop-blur-md border-t border-[#E0E0E0] shadow-md flex items-center justify-around lg:hidden z-40 px-1 select-none">
          <button
            onClick={() => setCurrentView("dashboard")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "dashboard" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Accueil</span>
          </button>

          <button
            onClick={() => setCurrentView("stock")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "stock" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <Package className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Stock</span>
          </button>

          <button
            onClick={() => setCurrentView("scan")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "scan" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <Barcode className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Codes</span>
          </button>

          <button
            onClick={() => setCurrentView("ticket")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "ticket" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <Receipt className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Ticket</span>
          </button>

          <button
            onClick={() => setCurrentView("stats")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "stats" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <BarChart3 className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Prix</span>
          </button>

          <button
            onClick={() => setCurrentView("recipes")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "recipes" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <Utensils className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Régime</span>
          </button>

          <button
            onClick={() => setCurrentView("account")}
            className={`min-h-[48px] flex flex-col items-center justify-center p-1.5 text-center flex-1 cursor-pointer ${
              currentView === "account" ? "text-[#1A73E8] font-bold" : "text-[#444746] hover:text-[#1C1B1F]"
            }`}
          >
            <User className="h-5 w-5" />
            <span className="text-[10px] mt-0.5 truncate max-w-[52px]">Compte</span>
          </button>
        </nav>

      </div>

      <FamilyShareModal
        isOpen={isFamilyShareOpen}
        onClose={() => setIsFamilyShareOpen(false)}
        shoppingList={shoppingList}
        products={products}
        onImportFamilyList={handleAddBulkShoppingItems}
      />

      <ProductCouponsModal
        isOpen={isCouponsModalOpen}
        onClose={() => setIsCouponsModalOpen(false)}
        allProducts={products}
        onApplyCouponToPrice={(barcode, discountedPrice) => {
          handleEditProduct(barcode, { averagePrice: discountedPrice });
          setIsCouponsModalOpen(false);
        }}
      />

      <OfflineIndicator />
      <ToastContainer />
    </div>
  );
}
