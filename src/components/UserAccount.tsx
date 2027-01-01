import React, { useState } from "react";
import {
  User,
  Mail,
  Database,
  Download,
  FileText,
  CloudLightning,
  ShieldCheck,
  LogIn,
  Upload,
  Key,
  RefreshCw,
  Trash2,
  Calendar,
  TrendingDown,
  CalendarDays,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  ShoppingCart,
  Store,
  Share2,
  Printer,
  MessageCircle,
  FileDown,
  Folder
} from "lucide-react";
import { Product, UserProfile, ReceiptScan } from "../types";
import { MobileAPKPanel } from "./MobileAPKPanel";
import { showToast } from "../utils/toast";

interface UserAccountProps {
  products: Product[];
  userProfile: UserProfile;
  scannedReceipts?: ReceiptScan[];
  onDeleteMonthReceipts?: (yearMonth: string) => void;
  onDeleteReceipt?: (index: number) => void;
  onLogin: (email: string, name?: string) => void;
  onLogout: () => void;
  onLoadBackup: (data: Product[]) => void;
  onResetStock?: () => void;
  onRestoreMockProducts?: () => void;
}

export default function UserAccount({
  products,
  userProfile,
  scannedReceipts = [],
  onDeleteMonthReceipts,
  onDeleteReceipt,
  onLogin,
  onLogout,
  onLoadBackup,
  onResetStock,
  onRestoreMockProducts,
}: UserAccountProps) {
  // Sync Animation states
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncText, setLastSyncText] = useState("Dernier enregistrement : Il y a 10 minutes (Local)");

  // Group receipts by YYYY-MM
  const receiptsByMonth = React.useMemo(() => {
    const map: Record<string, ReceiptScan[]> = {};
    scannedReceipts.forEach((r) => {
      const monthKey = r.date ? r.date.slice(0, 7) : "2026-06";
      if (!map[monthKey]) map[monthKey] = [];
      map[monthKey].push(r);
    });
    return map;
  }, [scannedReceipts]);

  const handlePrintMonthPDF = (yearMonth: string) => {
    const monthReceipts = receiptsByMonth[yearMonth] || [];
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const totalSum = monthReceipts.reduce((acc, r) => acc + r.totalAmount, 0).toFixed(2);

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Rapport Tickets de Caisse - ${yearMonth}</title>
          <style>
            @page { size: A4; margin: 8mm; }
            body { font-family: system-ui, -apple-system, sans-serif; font-size: 10px; color: #0f172a; margin: 0; padding: 10px; }
            h1 { font-size: 14px; margin-bottom: 2px; color: #1a73e8; text-align: center; }
            .subtitle { font-size: 10px; text-align: center; color: #64748b; margin-bottom: 10px; font-weight: bold; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
            .receipt-card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 6px; page-break-inside: avoid; background: #ffffff; }
            .receipt-header { font-weight: bold; font-size: 10px; border-bottom: 1px solid #e2e8f0; padding-bottom: 3px; margin-bottom: 3px; display: flex; justify-content: space-between; color: #0f172a; }
            .line-item { display: flex; justify-content: space-between; font-size: 9px; padding: 1px 0; color: #334155; }
            .total { font-weight: bold; font-size: 10px; text-align: right; margin-top: 4px; color: #166534; border-top: 1px stroke #e2e8f0; pt: 2px; }
          </style>
        </head>
        <body>
          <h1>🧾 ARCHIVE MENSUELLE DES TICKETS DE CAISSE (${yearMonth})</h1>
          <div class="subtitle">Format A4 Ultra-Compact • ${monthReceipts.length} tickets • Total cumulé : ${totalSum} €</div>

          <div class="grid">
            ${monthReceipts.map(r => `
              <div class="receipt-card">
                <div class="receipt-header">
                  <span>${r.storeName}</span>
                  <span>${r.date}</span>
                </div>
                <div>
                  ${r.lines.map(l => `
                    <div class="line-item">
                      <span>${l.name}</span>
                      <span>${l.totalPrice.toFixed(2)} €</span>
                    </div>
                  `).join('')}
                </div>
                <div class="total">TOTAL : ${r.totalAmount.toFixed(2)} €</div>
              </div>
            `).join('')}
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 400);
  };

  const handleShareSMS = async (yearMonth: string) => {
    const monthReceipts = receiptsByMonth[yearMonth] || [];
    const totalSum = monthReceipts.reduce((acc, r) => acc + r.totalAmount, 0).toFixed(2);
    const text = `🧾 Rapport Tickets de Caisse (${yearMonth}) - ${monthReceipts.length} tickets - Total : ${totalSum} € (Scan Tes Courses)`;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: `Tickets ${yearMonth}`, text });
        return;
      } catch (e) {
        // Fallback
      }
    }
    window.open(`sms:?body=${encodeURIComponent(text)}`, "_blank");
  };

  const handleSendEmail = (yearMonth: string) => {
    const monthReceipts = receiptsByMonth[yearMonth] || [];
    const totalSum = monthReceipts.reduce((acc, r) => acc + r.totalAmount, 0).toFixed(2);
    const subject = `Rapport des Tickets de Caisse (${yearMonth})`;
    const body = `Bonjour,\n\nVoici le résumé de vos tickets de caisse scannés pour le mois ${yearMonth} :\n- Nombre de tickets : ${monthReceipts.length}\n- Montant total payé : ${totalSum} €\n\nGénéré avec l'application Scan Tes Courses.`;

    window.open(`mailto:${userProfile.email || ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, "_blank");
  };

  // Auth Form views
  const [emailInput, setEmailInput] = useState("");
  const [pwdInput, setPwdInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // Stock Reset Modal confirmation state
  const [showResetModal, setShowResetModal] = useState(false);

  const handleConfirmReset = () => {
    if (onResetStock) {
      onResetStock();
      showToast("Toutes les quantités en stock ont été remises à zéro.", "success");
    }
    setShowResetModal(false);
  };

  const handleConfirmRestore = () => {
    if (onRestoreMockProducts) {
      onRestoreMockProducts();
      showToast("Données exemples de stock restaurées avec succès.", "success");
    }
  };

  // Cloud Sync trigger simulations
  const handleCloudSync = () => {
    setIsSyncing(true);
    setTimeout(() => {
      setIsSyncing(false);
      setLastSyncText(`Synchronisé avec succès sur le Cloud à ${new Date().toLocaleTimeString()} ✓`);
      showToast("Données locales synchronisées avec succès sur le Cloud.");
    }, 1500);
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    onLogin(emailInput.trim(), nameInput.trim() || undefined);
    showToast(`Ravi de vous revoir${nameInput ? ", " + nameInput : ""} ! Votre compte est synchronisé.`);
  };

  const handleSimulateGoogle = () => {
    onLogin("fabrice.moriau@gmail.com", "Fabrice M.");
    showToast("Authentification réussie avec Google Sign-In.");
  };

  // CSV Excel export generator
  const handleExportCSV = () => {
    // Generate simple comma-separated entries representation
    const headings = "Code-barres;Nom;Marque;Categorie;Quantite;Prix Moyen;DLC;Notes\n";
    const body = products
      .map(
        (p) =>
          `"${p.barcode}";"${p.name}";"${p.brand}";"${p.category}";${p.quantity};${p.averagePrice.toFixed(2)};"${p.expiryDate || ""}";"${p.notes || ""}"`
      )
      .join("\n");

    const blob = new Blob([headings + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `scan-tes-courses-stock-${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON raw state export
  const handleExportJSON = () => {
    const serialized = JSON.stringify(products, null, 2);
    const blob = new Blob([serialized], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `scan-tes-courses-sauvegarde-${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON state import
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          onLoadBackup(parsed);
          showToast(`Sauvegarde JSON restaurée : ${parsed.length} fiches produits importées !`);
        } else {
          showToast("Erreur: Le format du fichier JSON importé n'est pas compatible.", "error");
        }
      } catch (err) {
        showToast("Fichier JSON illisible ou corrompu.", "error");
      }
    };
    reader.readAsText(file);
  };

  // Simple browser printer popup for PDF reports
  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-fade-in" id="view-account">
      
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Database className="h-6 w-6 text-[#1A73E8]" />
          Comptes & Synchronisation Multi-appareils
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Assurez la sécurité de vos données de courses et profitez de la synchronisation en temps réel sur smartphone et tablette française.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Simulation logins or profile card */}
        <div className="lg:col-span-7 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
          
          <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
            <User className="h-4.5 w-4.5 text-slate-400" />
            Profil Utilisateur Firebase Auth
          </h3>

          {userProfile.isLoggedIn ? (
            <div className="space-y-4">
              <div className="p-4 bg-[#E6F4EA] border border-green-200 rounded-xl flex items-center gap-3.5">
                <div className="h-12 w-12 bg-white text-[#1E8E3E] rounded-full flex items-center justify-center font-bold text-lg shadow-sm">
                  {userProfile.name ? userProfile.name[0].toUpperCase() : (userProfile.email ? userProfile.email[0].toUpperCase() : "U")}
                </div>
                <div>
                  <div className="font-bold text-slate-900 text-base">{userProfile.name || "Utilisateur Courses"}</div>
                  <div className="text-xs text-slate-500">{userProfile.email}</div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[#1E8E3E] block mt-1 flex items-center gap-0.5">
                    <ShieldCheck className="h-3 w-3" /> Synchronisé sur Firebase Cloud
                  </span>
                </div>
              </div>

              {/* Sync controls */}
              <div className="p-4 border border-slate-100 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="font-semibold text-xs text-slate-700">Enregistrement automatique Cloud</div>
                  <div className="text-[11px] text-slate-400 font-mono">{lastSyncText}</div>
                </div>

                <button
                  type="button"
                  onClick={handleCloudSync}
                  disabled={isSyncing}
                  className="bg-[#1A73E8] hover:bg-[#1A73E8]/90 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all disabled:opacity-40 shrink-0 cursor-pointer"
                >
                  {isSyncing ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <CloudLightning className="h-3.5 w-3.5" />}
                  {isSyncing ? "Synchronisation..." : "Forcer la synchro"}
                </button>
              </div>

              {/* Logout button */}
              <button
                type="button"
                onClick={onLogout}
                className="text-xs font-semibold text-[#B3261E] hover:underline cursor-pointer"
              >
                Se déconnecter du compte
              </button>

            </div>
          ) : (
            <div className="space-y-5">
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsRegistering(false)}
                  className={`text-xs font-bold py-2 rounded-lg transition-all ${
                    !isRegistering ? "bg-slate-800 text-white shadow-xs" : "bg-slate-50 text-slate-500"
                  }`}
                >
                  Se Connecter
                </button>
                <button
                  onClick={() => setIsRegistering(true)}
                  className={`text-xs font-bold py-2 rounded-lg transition-all ${
                    isRegistering ? "bg-slate-800 text-white shadow-xs" : "bg-slate-50 text-slate-500"
                  }`}
                >
                  Créer un compte
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                
                {isRegistering && (
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-500">Prénom/Nom</label>
                    <input
                      type="text"
                      placeholder="ex: Fabrice"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-slate-205 rounded-xl outline-none"
                    />
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">Adresse Email</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      required
                      placeholder="ex: fabrice.moriau@gmail.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2 border border-slate-205 rounded-xl outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-500">Mot de passe</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                      <Key className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={pwdInput}
                      onChange={(e) => setPwdInput(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2 border border-[#E0E0E0] rounded-xl outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1A73E8] hover:bg-[#1A73E8]/90 text-white font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  {isRegistering ? "S'inscrire par Email" : "Se connecter par Email"}
                </button>
              </form>

              {/* Quick Google simulation Auth */}
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-100" />
                <span className="flex-shrink mx-3 text-[10px] text-slate-400 uppercase font-bold tracking-wider">OU</span>
                <div className="flex-grow border-t border-slate-100" />
              </div>

              <button
                type="button"
                onClick={handleSimulateGoogle}
                className="w-full border border-[#E0E0E0] bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {/* SVG Google icon mini */}
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.62-.03-1.12-.2-1.66-.45z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                Se connecter avec Google
              </button>

            </div>
          )}

        </div>

        {/* Right Side: Backups, CSV exports, Excel formats */}
        <div className="lg:col-span-5 bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
          
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-slate-900 text-sm">Export & Formats de rapports</h3>
              <p className="text-xs text-slate-500 mt-1">Générez des rapports instantanés d&apos;achats ou de stock.</p>
            </div>

            <div className="space-y-2">
              {/* CSV raw download link */}
              <button
                type="button"
                onClick={handleExportCSV}
                className="w-full flex items-center justify-between p-3 border border-[#E0E0E0] hover:bg-slate-55 rounded-xl transition-all text-left text-xs cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-[#1A73E8]" />
                  <strong>Exporter en Excel / CSV</strong>
                </span>
                <span className="text-[10px] text-slate-400">Toutes les fiches</span>
              </button>

              {/* Window Print PDF trigger */}
              <button
                type="button"
                onClick={handleExportPDF}
                className="w-full flex items-center justify-between p-3 border border-[#E0E0E0] hover:bg-slate-55 rounded-xl transition-all text-left text-xs cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-orange-500" />
                  <strong>Exporter en PDF (Rapport imprimable)</strong>
                </span>
                <span className="text-[10px] text-slate-400">Impression web</span>
              </button>

              {/* JSON export backup trigger */}
              <button
                type="button"
                onClick={handleExportJSON}
                className="w-full flex items-center justify-between p-3 border border-[#E0E0E0] hover:bg-slate-55 rounded-xl transition-all text-left text-xs cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-indigo-500" />
                  <strong>Télécharger la sauvegarde locale (.json)</strong>
                </span>
                <span className="text-[10px] text-slate-400">Sauvegarde brute</span>
              </button>

              {/* JSON import file selector upload */}
              <label className="w-full flex items-center justify-between p-3 border border-dashed border-[#E0E0E0] hover:bg-slate-55 rounded-xl transition-all text-left text-xs cursor-pointer">
                <span className="flex items-center gap-2">
                  <Upload className="h-4 w-4 text-indigo-505 text-[#1A73E8]" />
                  <strong>Restaurer sauvegarde locale (.json)</strong>
                </span>
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={handleImportJSON}
                />
                <span className="text-[10px] text-[#1A73E8] font-bold uppercase">Uploader</span>
              </label>

            </div>
          </div>

          {/* Database state sizes inside application */}
          <div className="bg-slate-50 p-4 rounded-xl border border-[#E0E0E0] text-xs text-slate-500">
            <h4 className="font-bold text-slate-700">Rapport de taille base locale :</h4>
            <div className="grid grid-cols-2 gap-2 mt-2 font-mono text-[10px]">
              <div>• Taille du stock :</div>
              <div className="text-right text-slate-850 font-bold">{products.length} articles</div>
              <div>• Espace mémoire :</div>
              <div className="text-right text-slate-850 font-bold">~ {Math.round(JSON.stringify(products).length / 102) / 10} KB</div>
            </div>
          </div>

        </div>

      </div>

      {/* Stock Reset & Maintenance Section */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <Trash2 className="h-4.5 w-4.5 text-[#B3261E]" />
              Mise à zéro du Stock & Réinitialisation
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Réinitialisez facilement la quantité de tous vos articles en stock ou restaurez les données exemples.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500 bg-slate-100 px-3 py-1 rounded-full w-fit">
            Stock actuel : <strong className="text-slate-900">{products.reduce((acc, p) => acc + p.quantity, 0)} unités</strong> ({products.length} réf.)
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Reset quantities to 0 */}
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="p-4 border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-700 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left"
          >
            <div>
              <div className="font-bold text-xs flex items-center gap-1.5">
                <Trash2 className="h-4 w-4 text-[#B3261E]" />
                Remettre le stock à zéro
              </div>
              <div className="text-[11px] text-red-600/80 mt-0.5">
                Passe toutes les quantités des produits à 0 sans supprimer les fiches.
              </div>
            </div>
            <span className="text-xs font-bold text-[#B3261E] bg-white px-2 py-1 rounded-md border border-red-200 shrink-0 ml-2">
              Mise à 0
            </span>
          </button>

          {/* Restore demo data */}
          <button
            type="button"
            onClick={handleConfirmRestore}
            className="p-4 border border-blue-200 bg-blue-50/50 hover:bg-blue-50 text-blue-700 rounded-xl flex items-center justify-between transition-all cursor-pointer text-left"
          >
            <div>
              <div className="font-bold text-xs flex items-center gap-1.5">
                <RotateCcw className="h-4 w-4 text-[#1A73E8]" />
                Restaurer le stock démo
              </div>
              <div className="text-[11px] text-blue-600/80 mt-0.5">
                Recharge la liste exemple de produits et de quantités initiales.
              </div>
            </div>
            <span className="text-xs font-bold text-[#1A73E8] bg-white px-2 py-1 rounded-md border border-blue-200 shrink-0 ml-2">
              Restaurer
            </span>
          </button>
        </div>
      </div>

      {/* Historical & Previous Months Information Section */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
              <CalendarDays className="h-4.5 w-4.5 text-[#1A73E8]" />
              Historique & Informations des Mois Précédents
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Consultez le bilan financier des mois écoulés et vos habitudes d&apos;achat sur l&apos;année 2026.
            </p>
          </div>
          <span className="text-[11px] font-bold text-[#1E8E3E] bg-[#E6F4EA] px-3 py-1 rounded-full w-fit flex items-center gap-1">
            <CheckCircle2 className="h-3.5 w-3.5" /> 5 mois archivés
          </span>
        </div>

        {/* Spotlight on Last Month (Mai 2026) */}
        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50/40 border border-blue-150 rounded-2xl space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="bg-[#1A73E8] text-white p-1.5 rounded-lg">
                <Calendar className="h-4 w-4" />
              </span>
              <div>
                <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Bilan du Mois Dernier : Mai 2026</h4>
                <span className="text-[10px] text-slate-500">Mois complet validé</span>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-slate-900 bg-white px-3 py-1 rounded-xl border border-blue-200 shadow-xs">
              178.00 €
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
            <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
              <span className="text-[10px] text-slate-400 block">Articles achetés</span>
              <strong className="text-slate-800 text-sm font-mono">24 articles</strong>
            </div>
            <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
              <span className="text-[10px] text-slate-400 block">Magasin N°1</span>
              <strong className="text-slate-800 text-sm flex items-center gap-1">
                <Store className="h-3.5 w-3.5 text-[#1A73E8]" /> Leclerc (62%)
              </strong>
            </div>
            <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
              <span className="text-[10px] text-slate-400 block">Évolution vs Juin</span>
              <strong className="text-[#1E8E3E] text-sm flex items-center gap-1">
                <TrendingDown className="h-3.5 w-3.5" /> -4.5% vs Juin
              </strong>
            </div>
            <div className="bg-white/80 p-2.5 rounded-xl border border-blue-100">
              <span className="text-[10px] text-slate-400 block">Économies IA</span>
              <strong className="text-amber-600 text-sm font-mono">14.20 € gagnés</strong>
            </div>
          </div>
        </div>

        {/* Full Past Months Table */}
        <div className="space-y-2">
          <h4 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-slate-400">
            Archives des mois de l&apos;année 2026
          </h4>

          <div className="overflow-x-auto border border-[#E0E0E0] rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-[#E0E0E0] text-[11px] text-slate-500 font-semibold">
                <tr>
                  <th className="p-3">Mois</th>
                  <th className="p-3">Total Dépensé</th>
                  <th className="p-3">Articles</th>
                  <th className="p-3">Principales Enseignes</th>
                  <th className="p-3">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold font-sans text-slate-900">Mai 2026</td>
                  <td className="p-3 font-bold text-slate-900">178.00 €</td>
                  <td className="p-3">24 articles</td>
                  <td className="p-3 font-sans">Leclerc, Auchan, Carrefour</td>
                  <td className="p-3 font-sans">
                    <span className="bg-[#E6F4EA] text-[#1E8E3E] px-2 py-0.5 rounded-md font-semibold text-[10px]">Archivé</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold font-sans text-slate-900">Avril 2026</td>
                  <td className="p-3 font-bold text-slate-900">165.00 €</td>
                  <td className="p-3">21 articles</td>
                  <td className="p-3 font-sans">Carrefour, Intermarché</td>
                  <td className="p-3 font-sans">
                    <span className="bg-[#E6F4EA] text-[#1E8E3E] px-2 py-0.5 rounded-md font-semibold text-[10px]">Archivé</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold font-sans text-slate-900">Mars 2026</td>
                  <td className="p-3 font-bold text-slate-900">158.00 €</td>
                  <td className="p-3">19 articles</td>
                  <td className="p-3 font-sans">Leclerc, Lidl</td>
                  <td className="p-3 font-sans">
                    <span className="bg-[#E6F4EA] text-[#1E8E3E] px-2 py-0.5 rounded-md font-semibold text-[10px]">Archivé</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold font-sans text-slate-900">Février 2026</td>
                  <td className="p-3 font-bold text-slate-900">135.00 €</td>
                  <td className="p-3">16 articles</td>
                  <td className="p-3 font-sans">Auchan, Leclerc</td>
                  <td className="p-3 font-sans">
                    <span className="bg-[#E6F4EA] text-[#1E8E3E] px-2 py-0.5 rounded-md font-semibold text-[10px]">Archivé</span>
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/80">
                  <td className="p-3 font-bold font-sans text-slate-900">Janvier 2026</td>
                  <td className="p-3 font-bold text-slate-900">110.00 €</td>
                  <td className="p-3">14 articles</td>
                  <td className="p-3 font-sans">Leclerc</td>
                  <td className="p-3 font-sans">
                    <span className="bg-[#E6F4EA] text-[#1E8E3E] px-2 py-0.5 rounded-md font-semibold text-[10px]">Archivé</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between">
          <span>Budget moyen des mois précédents : <strong>149.20 € / mois</strong></span>
          <span className="text-[11px] text-slate-400">Calculé sur 5 mois</span>
        </div>
      </div>

      {/* Modal de confirmation de remise à zéro */}
      {showResetModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 border border-slate-100 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-red-100 text-[#B3261E] rounded-2xl">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Confirmer la remise à zéro</h3>
                <p className="text-xs text-slate-500">Action irréversible sur le stock actuel</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200 leading-relaxed">
              Êtes-vous sûr de vouloir <strong>remettre à zéro toutes les quantités en stock</strong> ? Vos fiches produits seront conservées avec une quantité égale à 0.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-all cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-4 py-2.5 rounded-xl bg-[#B3261E] hover:bg-red-700 text-white font-semibold text-xs transition-all shadow-sm cursor-pointer"
              >
                Oui, remettre à 0
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dossier & Archive des Tickets Scannés (Format A4 Compact) */}
      <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base flex items-center gap-2">
              <Folder className="h-5 w-5 text-[#1A73E8]" />
              Dossier des Tickets Scannés (Compaction PDF A4)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Vos tickets scannés sont archivés par mois. Exporter en PDF A4 compact, par mail, SMS ou imprimer.
            </p>
          </div>
        </div>

        {Object.keys(receiptsByMonth).length > 0 ? (
          <div className="space-y-4">
            {(Object.entries(receiptsByMonth) as [string, ReceiptScan[]][]).map(([monthKey, monthReceipts]) => {
              const totalSum = monthReceipts.reduce((acc, r) => acc + r.totalAmount, 0).toFixed(2);

              return (
                <div key={monthKey} className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-[#1A73E8]" />
                      <span className="font-bold text-slate-900 text-sm">Tickets du mois : {monthKey}</span>
                      <span className="text-xs bg-white px-2.5 py-0.5 rounded-md border border-slate-200 text-slate-700 font-mono font-bold">
                        {monthReceipts.length} ticket(s) • {totalSum} €
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handlePrintMonthPDF(monthKey)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shadow-2xs"
                        title="Imprimer / PDF A4 compact"
                      >
                        <Printer className="h-3.5 w-3.5 text-blue-600" />
                        <span>Imprimer A4</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSendEmail(monthKey)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shadow-2xs"
                        title="Envoyer par Email"
                      >
                        <Mail className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Email</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleShareSMS(monthKey)}
                        className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shadow-2xs"
                        title="Envoyer par SMS / Partager"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-indigo-600" />
                        <span>SMS / Partager</span>
                      </button>

                      {onDeleteMonthReceipts && (
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Effacer tous les tickets enregistrés pour le mois ${monthKey} ?`)) {
                              onDeleteMonthReceipts(monthKey);
                            }
                          }}
                          className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer shrink-0"
                          title="Effacer les tickets de ce mois"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Effacer le mois</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Compact list of ticket items */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {monthReceipts.map((r, rIdx) => (
                      <div key={rIdx} className="bg-white p-3 rounded-xl border border-slate-200 space-y-1 text-xs">
                        <div className="flex justify-between items-center font-bold text-slate-800 border-b border-slate-100 pb-1">
                          <span className="text-[#1A73E8]">{r.storeName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{r.date}</span>
                        </div>
                        <div className="text-[11px] text-slate-600 space-y-0.5">
                          {r.lines.slice(0, 3).map((l, lIdx) => (
                            <div key={lIdx} className="flex justify-between text-[10px]">
                              <span className="truncate">{l.name}</span>
                              <span className="font-mono">{l.totalPrice.toFixed(2)} €</span>
                            </div>
                          ))}
                          {r.lines.length > 3 && (
                            <div className="text-[9px] text-slate-400 italic">+ {r.lines.length - 3} autre(s) article(s)</div>
                          )}
                        </div>
                        <div className="text-right font-bold text-emerald-700 font-mono text-[11px] pt-1">
                          Total : {r.totalAmount.toFixed(2)} €
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-400 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Aucun ticket scanné dans votre dossier. Scannez un ticket dans l&apos;onglet &quot;Ticket&quot; pour remplir vos archives mensuelles.
          </div>
        )}
      </div>

      {/* Mobile PWA & Android APK Export Section */}
      <MobileAPKPanel />

    </div>
  );
}
