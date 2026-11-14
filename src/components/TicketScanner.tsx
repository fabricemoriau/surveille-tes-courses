/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { Receipt, FileImage, Camera, RefreshCw, CheckCircle, Trash2, Edit3, Image, AlertCircle, ShoppingCart } from "lucide-react";
import { Category, ReceiptScan, ReceiptScanLine, Product } from "../types";
import { MOCK_TICKET_DUMMY_IMAGE } from "../data/mockData";
import { apiFetch } from "../utils/api";
import { showToast } from "../utils/toast";

// Three high-fidelity grocery layouts for French supermarkets to scan without uploading real papers
const PREMADE_TICKETS = [
  {
    id: "t1",
    store: "Carrefour Market",
    description: "Ticket Standard d'Épicerie (Nutella, Lait, Pâtes, Fruits...)",
    cost: 34.60,
    linesCount: 6,
    imageUrl: "https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "t2",
    store: "E.Leclerc Salon",
    description: "Ticket Gros Volume (Cristaline, Ariel Lessive, Dentifrice...)",
    cost: 29.38,
    linesCount: 4,
    imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?w=500&auto=format&fit=crop&q=60"
  },
  {
    id: "t3",
    store: "Lidl Discount",
    description: "Panier Rapide (Sodas, Paquet Biscuits, Crème Fraîche)",
    cost: 11.20,
    linesCount: 3,
    imageUrl: "https://images.unsplash.com/photo-1534723452862-4c874018d66d?w=500&auto=format&fit=crop&q=60"
  }
];

interface TicketScannerProps {
  onImportTicketProducts: (scan: ReceiptScan) => void;
  productsInStock: Product[];
}

export default function TicketScanner({ onImportTicketProducts, productsInStock }: TicketScannerProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [scanResult, setScanResult] = useState<ReceiptScan | null>(null);
  const [apiSimulated, setApiSimulated] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Drag and drop states
  const [isDragging, setIsDragging] = useState(false);

  // Launches API Call to proxy receipt scanner
  const handleScanAPI = async (imgBase64: string) => {
    setIsLoading(true);
    setErrorMsg(null);
    setScanResult(null);

    try {
      const response = await apiFetch("/api/scan-receipt", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: imgBase64,
          mimeType: "image/jpeg",
        }),
      });

      if (!response.ok) {
        throw new Error("Échec de connexion ou d'analyse du serveur pour le ticket.");
      }

      const data = await response.json();
      
      // Make sure lines have correct structure and IDs
      const formattedLines = (data.lines || []).map((line: any, idx: number) => {
        // Attempt to match with existing product barcode in user's stock by product name search
        const term = line.name.toLowerCase();
        const foundProduct = productsInStock.find(p => 
          p.name.toLowerCase().includes(term) || term.includes(p.name.toLowerCase())
        );

        return {
          id: `line_${idx}_${Date.now()}`,
          name: line.name || "Article Inconnu",
          brand: line.brand || "",
          quantity: parseInt(line.quantity, 10) || 1,
          unitPrice: parseFloat(line.unitPrice) || 1.0,
          totalPrice: parseFloat(line.totalPrice) || 1.0,
          categorySuggested: (line.categorySuggested as Category) || Category.Alimentaire,
          matchedBarcode: foundProduct ? foundProduct.barcode : undefined,
          isNew: !foundProduct,
        };
      });

      setScanResult({
        storeName: data.storeName || "Supermarché",
        date: data.date || new Date().toISOString().split("T")[0],
        totalAmount: data.totalAmount || 0,
        lines: formattedLines,
      });
      setApiSimulated(data.simulated ?? false);

    } catch (e: any) {
      console.error(e);
      setErrorMsg("Une erreur est survenue lors de l&apos;analyse du ticket par l&apos;IA. Veuillez ré-essayer.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setSelectedImage(base64);
      handleScanAPI(base64);
    };
    reader.readAsDataURL(file);
  };

  // Premade simulation triggers
  const handleTriggerPremade = (item: typeof PREMADE_TICKETS[0]) => {
    setSelectedImage(item.imageUrl);
    handleScanAPI(MOCK_TICKET_DUMMY_IMAGE); // Send dummy base64/placeholder to trigger server OCR-handling
  };

  // Change individual line item property inside reviewed output
  const handleUpdateLine = (lineId: string, updates: Partial<ReceiptScanLine>) => {
    if (!scanResult) return;
    const nextLines = scanResult.lines.map((ln) => {
      if (ln.id === lineId) {
        const next = { ...ln, ...updates };
        // Recalculate price totals
        if (updates.quantity !== undefined || updates.unitPrice !== undefined) {
          next.totalPrice = Number((next.quantity * next.unitPrice).toFixed(2));
        }
        return next;
      }
      return ln;
    });

    // Recalculate totalAmount
    const nextTotal = Number(nextLines.reduce((acc, current) => acc + current.totalPrice, 0).toFixed(2));

    setScanResult({
      ...scanResult,
      lines: nextLines,
      totalAmount: nextTotal,
    });
  };

  const handleDeleteLine = (lineId: string) => {
    if (!scanResult) return;
    const nextLines = scanResult.lines.filter(ln => ln.id !== lineId);
    const nextTotal = Number(nextLines.reduce((acc, current) => acc + current.totalPrice, 0).toFixed(2));
    setScanResult({
      ...scanResult,
      lines: nextLines,
      totalAmount: nextTotal,
    });
  };

  // Complete and submit reviewed inventory imports
  const handleFinalImport = () => {
    if (!scanResult) return;
    onImportTicketProducts(scanResult);
    showToast(`Importation réussie ! ${scanResult.lines.length} produits ont mis à jour votre inventaire.`);
    setScanResult(null);
    setSelectedImage(null);
  };

  return (
    <div className="space-y-6" id="view-ticket-scanner">
      {/* Header section */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
          <Receipt className="h-6 w-6 text-[#1A73E8]" />
          Scanner un Ticket de Caisse (OCR par IA)
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          La fonction majeure de Scan Tes Courses. Photographiez ou glissez votre ticket. L&apos;intelligence artificielle (Gemini) lit automatiquement l&apos;enseigne, la date, les produits, prix et met à jour votre garde-manger.
        </p>
      </div>

      {/* Main scanning grid */}
      {!scanResult && !isLoading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Drop area zone */}
          <div className="lg:col-span-7">
            <div
              className={`border border-dashed rounded-[24px] p-8 text-center transition-all flex flex-col items-center justify-center min-h-[300px] bg-white ${
                isDragging
                  ? "border-[#1A73E8] bg-[#D3E3FD]/30"
                  : "border-[#E0E0E0] hover:border-[#1A73E8]/85"
              }`}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handleImageUpload(file);
              }}
            >
              <div className="w-16 h-16 bg-[#D3E3FD]/60 text-[#1A73E8] rounded-full flex items-center justify-center mb-4">
                <Image className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg">Déposez votre photo de ticket de caisse</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2">
                Glissez-déposez un fichier d&apos;image (JPG, PNG) ou cliquez pour parcourir vos dossiers d&apos;images.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <label className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-white bg-[#1A73E8] hover:bg-[#1A43D0] rounded-xl cursor-pointer shadow-xs transition-all">
                  <Camera className="h-4 w-4 mr-1.5" />
                  Prendre une photo
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                  />
                </label>

                <label className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-[#E0E0E0] hover:bg-slate-50 rounded-xl cursor-pointer transition-all">
                  <FileImage className="h-4 w-4 mr-1.5 text-[#1A73E8]" />
                  Choisir une image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                  />
                </label>
              </div>
            </div>
            {errorMsg && (
              <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
                <p>{errorMsg}</p>
              </div>
            )}
          </div>

          {/* Preset France grocery examples */}
          <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#E0E0E0] p-6 space-y-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Pas de ticket sous la main ?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Lancer une simulation instantanée avec l&apos;un de nos paniers pré-enregistrés de magasins :
              </p>
            </div>

            <div className="space-y-3">
              {PREMADE_TICKETS.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTriggerPremade(item)}
                  className="w-full p-4 border border-[#E0E0E0] hover:bg-slate-50 rounded-xl text-left transition-all flex items-center justify-between group cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="font-bold text-xs text-[#1A73E8] block">{item.store}</span>
                    <span className="text-[11px] text-slate-500 block truncate max-w-[220px]">{item.description}</span>
                    <span className="text-[10px] text-slate-400 block">{item.linesCount} articles payés</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold text-sm text-slate-800">{item.cost.toFixed(2)} €</span>
                    <span className="block text-[10px] text-[#1A73E8] animate-pulse mt-0.5 group-hover:underline">Simuler OCR &rarr;</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Uploading & Scanning Intelligent Loading View */}
      {isLoading && (
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] p-8 py-12 text-center max-w-xl mx-auto shadow-sm space-y-6">
          <div className="relative w-20 h-20 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-slate-100"></div>
            <div className="absolute inset-0 rounded-full border-4 border-[#1A73E8] border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Receipt className="h-8 w-8 text-[#1A73E8]" />
            </div>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-bold text-slate-900 text-lg">Analyse OCR par intelligence artificielle...</h3>
            <p className="text-sm text-slate-500">
              L&apos;IA Gemini examine la structure, convertit le texte brut, isole chaque ligne d&apos;achat et suggère des catégories d&apos;inventaire.
            </p>
          </div>

          <div className="bg-slate-50 border border-[#E0E0E0] p-4 rounded-xl text-left max-w-md mx-auto space-y-1">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#1A73E8]">Le savais-tu ?</span>
            <p className="text-xs text-slate-500">
              L&apos;IA est capable de corriger d&apos;elle-même les abréviations complexes des magasins de courses (ex: &quot;LT DM-ECR LACTEL&quot; redevient &quot;Lait Demi-Écrémé Lactel&quot;).
            </p>
          </div>
        </div>
      )}

      {/* Receipt Output Panel - Edit & Review list */}
      {scanResult && (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          
          {/* Active Review Form list */}
          <div className="xl:col-span-3 bg-white border border-[#E0E0E0] rounded-[24px] p-6 shadow-xs space-y-6">
            
            {/* Header info bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="space-y-1">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#D3E3FD] text-[#041E49] border border-[#1A73E8]/20">
                  {apiSimulated ? "Simulation OCR Inteligente" : "Analyse IA Réalisée ✓"}
                </span>
                
                <div className="flex items-center gap-2 mt-2">
                  <input
                    type="text"
                    value={scanResult.storeName}
                    onChange={(e) => setScanResult({ ...scanResult, storeName: e.target.value })}
                    className="font-bold text-slate-900 text-xl max-w-[200px] border-b border-dashed border-slate-300 focus:border-[#1A73E8] outline-none"
                    placeholder="Enseigne..."
                  />
                  <span className="text-slate-400">du</span>
                  <input
                    type="date"
                    value={scanResult.date}
                    onChange={(e) => setScanResult({ ...scanResult, date: e.target.value })}
                    className="text-sm text-slate-600 border-b border-dashed border-slate-300 focus:border-[#1A73E8] outline-none"
                  />
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs text-slate-400">Total calculé</div>
                <div className="text-2xl font-bold text-slate-900">{String(scanResult.totalAmount)} €</div>
              </div>
            </div>

            {/* Warn user to review carefully */}
            <div className="bg-yellow-50/80 border border-yellow-250 border-yellow-200 p-3.5 rounded-xl text-yellow-800 text-xs flex gap-1.5 items-start">
              <AlertCircle className="h-4 w-4 text-emerald-600 font-bold shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Veuillez valider les correspondances</span>. L&apos;IA a isolé les lignes suivantes. Corrigez les fautes d&apos;orthographe, prix ou catégories si nécessaire avant l&apos;importation automatique à vos stocks personnels.
              </div>
            </div>

            {/* List of scanned lines */}
            <div className="space-y-4">
              <div className="hidden md:grid grid-cols-12 gap-3 text-xs font-bold text-slate-400 px-3 pb-2 border-b border-slate-100">
                <div className="col-span-5">Nom & Marque du produit</div>
                <div className="col-span-2">Catégorie</div>
                <div className="col-span-1 text-center">Quantité</div>
                <div className="col-span-2 text-right">Prix Unitaire</div>
                <div className="col-span-1 text-right">Total</div>
                <div className="col-span-1 text-center">Actions</div>
              </div>

              {scanResult.lines.map((line) => (
                <div
                  key={line.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center p-3 bg-slate-50/30 hover:bg-slate-50 rounded-xl border border-[#E0E0E0] transition-all text-sm"
                >
                  {/* Name field */}
                  <div className="col-span-5 space-y-1">
                    <input
                      type="text"
                      value={line.name}
                      onChange={(e) => handleUpdateLine(line.id, { name: e.target.value })}
                      className="w-full font-semibold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#1A73E8] focus:bg-white px-1 py-0.5 rounded outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={line.brand || ""}
                        placeholder="Marque..."
                        onChange={(e) => handleUpdateLine(line.id, { brand: e.target.value })}
                        className="text-xs text-slate-500 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-[#1A73E8] focus:bg-white px-1 py-0.5 rounded outline-none w-28"
                      />
                      {line.matchedBarcode && (
                        <span className="text-[9px] uppercase font-bold text-[#041E49] bg-[#D3E3FD] pr-2 pl-2 rounded-full">
                          Liaison Stock
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Category select */}
                  <div className="col-span-2">
                    <select
                      value={line.categorySuggested}
                      onChange={(e) => handleUpdateLine(line.id, { categorySuggested: e.target.value as Category })}
                      className="text-xs font-semibold bg-white border border-[#E0E0E0] rounded-lg py-1 px-1.5 w-full text-slate-600 focus:border-[#1A73E8] outline-none cursor-pointer"
                    >
                      {Object.values(Category).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Qty field */}
                  <div className="col-span-1 flex items-center justify-center gap-1 bg-white border border-[#E0E0E0] rounded-lg py-0.5">
                    <input
                      type="number"
                      min="1"
                      value={String(line.quantity)}
                      onChange={(e) => handleUpdateLine(line.id, { quantity: parseInt(e.target.value, 10) || 1 })}
                      className="w-full text-center text-xs font-bold text-slate-700 bg-transparent outline-none"
                    />
                  </div>

                  {/* Unit price field */}
                  <div className="col-span-2 flex items-center justify-end gap-1 font-semibold text-slate-800 text-right">
                    <input
                      type="number"
                      step="0.01"
                      value={String(line.unitPrice)}
                      onChange={(e) => handleUpdateLine(line.id, { unitPrice: parseFloat(e.target.value) || 0 })}
                      className="w-16 text-right text-xs bg-white border border-[#E0E0E0] rounded-lg py-1 px-1.5 outline-none focus:border-[#1A73E8]"
                    />
                    <span className="text-xs">€</span>
                  </div>

                  {/* Total price field */}
                  <div className="col-span-1 text-right font-bold text-slate-800">
                    {String(line.totalPrice)} €
                  </div>

                  {/* Delete row */}
                  <div className="col-span-1 flex justify-center">
                    <button
                      onClick={() => handleDeleteLine(line.id)}
                      className="text-slate-400 hover:text-[#B3261E] hover:bg-slate-100 p-1.5 rounded-lg transition-all cursor-pointer"
                      title="Supprimer cette ligne"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {/* Submit ticket action */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <button
                onClick={() => {
                  setScanResult(null);
                  setSelectedImage(null);
                }}
                className="text-slate-600 hover:text-slate-800 font-semibold text-xs text-center py-2.5 px-4 border border-[#E0E0E0] rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
              >
                Annuler l&apos;importation
              </button>

              <button
                onClick={handleFinalImport}
                className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-xs py-2.5 px-6 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" />
                Valider & Enregistrer {scanResult.lines.length} articles
              </button>
            </div>

          </div>

          {/* Ticket metadata summary and photo sidebar card */}
          <div className="space-y-6">
            <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-5 shadow-xs space-y-4 text-center">
              <h3 className="font-semibold text-slate-900 text-sm flex items-center justify-center gap-1.5 border-b border-slate-150 pb-2">
                <Image className="h-4 w-4 text-slate-450" />
                Aperçu du Ticket Traité
              </h3>
              
              <div className="aspect-[3/4] bg-slate-900 rounded-xl overflow-hidden relative shadow-inner">
                {selectedImage ? (
                  <img
                    src={selectedImage}
                    alt="Receipt photo scanned"
                    className="w-full h-full object-cover opacity-80"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-slate-400 text-xs">
                    Pas d&apos;image
                  </div>
                )}
                
                <div className="absolute bottom-2 left-2 right-2 bg-slate-950/90 py-1.5 px-2 rounded text-left text-[10px] text-white">
                  <div className="font-bold truncate text-green-400">{scanResult.storeName}</div>
                  <div className="text-[9px] text-slate-300">Généré le {scanResult.date}</div>
                </div>
              </div>

              <div className="bg-slate-50 border border-[#E0E0E0] p-3 rounded-xl text-left space-y-1.5 text-xs">
                <div className="font-bold text-slate-800">Rapport de scan :</div>
                <div className="text-slate-600">○ Enseigne : {scanResult.storeName}</div>
                <div className="text-slate-600">○ Total ticket : {scanResult.totalAmount} €</div>
                <div className="text-slate-600">○ Articles lus : {scanResult.lines.length}</div>
              </div>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
