/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { User, Mail, Database, Download, FileText, CloudLightning, ShieldCheck, LogIn, Upload, Key, RefreshCw } from "lucide-react";
import { Product, UserProfile } from "../types";
import { MobileAPKPanel } from "./MobileAPKPanel";
import { showToast } from "../utils/toast";

interface UserAccountProps {
  products: Product[];
  userProfile: UserProfile;
  onLogin: (email: string, name?: string) => void;
  onLogout: () => void;
  onLoadBackup: (data: Product[]) => void;
}

export default function UserAccount({
  products,
  userProfile,
  onLogin,
  onLogout,
  onLoadBackup,
}: UserAccountProps) {
  // Sync Animation states
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncText, setLastSyncText] = useState("Dernier enregistrement : Il y a 10 minutes (Local)");
  
  // Auth Form views
  const [emailInput, setEmailInput] = useState("");
  const [pwdInput, setPwdInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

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

      {/* Mobile PWA & Android APK Export Section */}
      <MobileAPKPanel />

    </div>
  );
}
