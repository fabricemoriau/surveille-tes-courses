import React, { useState, useRef, useEffect } from "react";
import { Camera, Search, RefreshCw, Barcode, Plus, Minus, Check, HelpCircle, SwitchCamera, Volume2, Zap, Apple, FileImage, X } from "lucide-react";
import { Category, Product } from "../types";
import { showToast, playBeepSound, triggerVibration } from "../utils/toast";

interface BarcodeScannerProps {
  onAddProduct: (product: Omit<Product, "priceHistory"> & { unitPrice: number; store: string }) => void;
  productsInStock: Product[];
  onUpdateStock: (barcode: string, change: number) => void;
}

const COMMON_BARCODES_SIMULATORS = [
  { barcode: "3228020100012", name: "Lait Demi-Écrémé", brand: "Lactel", real: true },
  { barcode: "3017640425006", name: "Nutella Pâte à Tartiner", brand: "Ferrero", real: true },
  { barcode: "3045320001593", name: "Coquillettes Panzani", brand: "Panzani", real: true },
  { barcode: "3116000008713", name: "Colgate Dentifrice", brand: "Colgate", real: true },
  { barcode: "3011003422039", name: "Lessive Ariel Senteur", brand: "Ariel", real: true },
  { barcode: "3250390115382", name: "Purée Mousline", brand: "Maggi", real: false }
];

export default function BarcodeScanner({
  onAddProduct,
  productsInStock,
  onUpdateStock,
}: BarcodeScannerProps) {
  const [barcodeInput, setBarcodeInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [scanResult, setScanResult] = useState<{
    barcode: string;
    name: string;
    brand: string;
    category: Category;
    imageUrl: string;
    existsInStock: boolean;
    currentStockQty?: number;
    fetchedFromOFF: boolean;
  } | null>(null);

  // Form for new product or stock addition
  const [formPrice, setFormPrice] = useState("1.50");
  const [formQuantity, setFormQuantity] = useState("1");
  const [formExpiry, setFormExpiry] = useState("");
  const [formStore, setFormStore] = useState("Carrefour");
  const [formNotes, setFormNotes] = useState("");
  const [formCategory, setFormCategory] = useState<string>(Category.Alimentaire);
  const [formWeightVolume, setFormWeightVolume] = useState("");
  const [formPricePerKg, setFormPricePerKg] = useState("");
  const [formPricePerLiter, setFormPricePerLiter] = useState("");

  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    const saved = localStorage.getItem("sc_custom_categories");
    return saved ? JSON.parse(saved) : ["Animaux", "Mécanique", "Beauté & Hygiène", "Bricolage & Jardin", "High-Tech"];
  });

  const handleAddCustomCategory = () => {
    const name = prompt("Nom de la nouvelle catégorie (ex: Animaux, Mécanique, Beauté, Jardin) :");
    if (name && name.trim()) {
      const trimmed = name.trim();
      if (!customCategories.includes(trimmed)) {
        const next = [...customCategories, trimmed];
        setCustomCategories(next);
        localStorage.setItem("sc_custom_categories", JSON.stringify(next));
        setFormCategory(trimmed);
        showToast(`Catégorie "${trimmed}" créée avec succès !`);
      }
    }
  };

  const [cameraFacing, setCameraFacing] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Activates camera feed and live BarcodeDetector API if available
  useEffect(() => {
    let intervalId: any = null;

    if (cameraActive) {
      navigator.mediaDevices
        .getUserMedia({
          video: {
            facingMode: { ideal: cameraFacing },
            width: { ideal: 1920 },
            height: { ideal: 1080 }
          }
        })
        .then((stream) => {
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            streamRef.current = stream;

            // Live BarcodeDetector API for web browser & Android WebView
            if ("BarcodeDetector" in window) {
              try {
                const detector = new (window as any).BarcodeDetector({
                  formats: ["ean_13", "ean_8", "qr_code", "upc_a", "upc_e", "code_128"],
                });

                intervalId = setInterval(async () => {
                  if (videoRef.current && videoRef.current.readyState === 4) {
                    try {
                      const barcodes = await detector.detect(videoRef.current);
                      if (barcodes && barcodes.length > 0) {
                        const detectedVal = barcodes[0].rawValue;
                        if (detectedVal) {
                          playBeepSound();
                          triggerVibration([120]);
                          setBarcodeInput(detectedVal);
                          handleLookupBarcode(detectedVal);
                          setCameraActive(false);
                          showToast(`Code-barres détecté : ${detectedVal}`);
                        }
                      }
                    } catch (e) {
                      // Frame skip
                    }
                  }
                }, 400);
              } catch (e) {
                console.warn("BarcodeDetector fallback:", e);
              }
            }
          }
        })
        .catch((err) => {
          console.error("Camera access error:", err);
          setErrorMsg("Accès caméra refusé ou non supporté par le système.");
          setCameraActive(false);
        });
    } else {
      stopCamera();
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
      stopCamera();
    };
  }, [cameraActive, cameraFacing]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  // Searches Open Food Facts for information or locally
  const handleLookupBarcode = async (barcode: string) => {
    if (!barcode.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    setScanResult(null);

    // 1. Check if product already exists in user's stock
    const existing = productsInStock.find((p) => p.barcode === barcode);
    if (existing) {
      setScanResult({
        barcode: existing.barcode,
        name: existing.name,
        brand: existing.brand,
        category: existing.category,
        imageUrl: existing.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
        existsInStock: true,
        currentStockQty: existing.quantity,
        fetchedFromOFF: false,
      });
      // Pre-fill form details
      setFormCategory(existing.category);
      setFormPrice(existing.averagePrice.toFixed(2));
      setIsLoading(false);
      return;
    }

    try {
      // 2. Fetch from real open food facts API
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${barcode}.json`);
      if (res.ok) {
        const data = await res.json();
        if (data.status === 1 && data.product) {
          const prod = data.product;
          
          // Map food facts categories_tags to our Category
          let matchedCategory = Category.Alimentaire;
          const tags = prod.categories_tags || [];
          const tagsStr = tags.join(" ").toLowerCase();
          
          if (tagsStr.includes("beverage") || tagsStr.includes("boisson") || tagsStr.includes("milk") || tagsStr.includes("lait") || tagsStr.includes("eau") || tagsStr.includes("water") || tagsStr.includes("jus")) {
            matchedCategory = Category.Boissons;
          } else if (tagsStr.includes("hygiene") || tagsStr.includes("dentifrice") || tagsStr.includes("savon") || tagsStr.includes("shampooing") || tagsStr.includes("cosmetic")) {
            matchedCategory = Category.Hygiene;
          } else if (tagsStr.includes("entretien") || tagsStr.includes("nettoyant") || tagsStr.includes("lessive") || tagsStr.includes("vaisselle")) {
            matchedCategory = Category.Entretien;
          } else if (tagsStr.includes("animal") || tagsStr.includes("croquettes") || tagsStr.includes("pet")) {
            matchedCategory = Category.Animalerie;
          } else if (tagsStr.includes("sante") || tagsStr.includes("medecine") || tagsStr.includes("health")) {
            matchedCategory = Category.Sante;
          } else if (tagsStr.includes("bricolage") || tagsStr.includes("outils") || tagsStr.includes("piles")) {
            matchedCategory = Category.Bricolage;
          }

          setScanResult({
            barcode,
            name: prod.product_name_fr || prod.product_name || "Produit Inconnu",
            brand: prod.brands || prod.brand_owner || "Marque inconnue",
            category: matchedCategory,
            imageUrl: prod.image_front_url || prod.image_url || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
            existsInStock: false,
            fetchedFromOFF: true,
          });
          setFormCategory(matchedCategory);
          setIsLoading(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Échec de connexion Open Food Facts API. Recherche locale.", e);
    }

    // 3. If Open Food Facts failed or didn't find, let's look at preset simulated list
    const simPreset = COMMON_BARCODES_SIMULATORS.find(p => p.barcode === barcode);
    if (simPreset) {
      setScanResult({
        barcode,
        name: simPreset.name,
        brand: simPreset.brand,
        category: Category.Alimentaire,
        imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
        existsInStock: false,
        fetchedFromOFF: false,
      });
      setFormCategory(Category.Alimentaire);
      setIsLoading(false);
      return;
    }

    // 4. Truly raw barcode not found anywhere - propose creation workflow
    setScanResult({
      barcode,
      name: "",
      brand: "",
      category: Category.Alimentaire,
      imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
      existsInStock: false,
      fetchedFromOFF: false,
    });
    setFormCategory(Category.Alimentaire);
    setIsLoading(false);
  };

  const handleStartAddWithoutBarcode = () => {
    const generatedBarcode = `VRAC_${Date.now()}`;
    setScanResult({
      barcode: generatedBarcode,
      name: "",
      brand: "Vrac / Artisanal",
      category: Category.Alimentaire,
      imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150",
      existsInStock: false,
      fetchedFromOFF: false,
    });
    setFormCategory(Category.Alimentaire);
    setCameraActive(false);
  };

  const handleSimulateSelect = (barcode: string) => {
    playBeepSound();
    triggerVibration([80]);
    setBarcodeInput(barcode);
    handleLookupBarcode(barcode);
    setCameraActive(false);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanResult) return;

    if (scanResult.existsInStock) {
      // Just update quantity in existing stock
      const qty = parseInt(formQuantity, 10) || 1;
      onUpdateStock(scanResult.barcode, qty);
      
      showToast(`Stock de "${scanResult.name}" mis à jour (${qty > 0 ? "+" : ""}${qty} unités).`);
      setScanResult(null);
      setBarcodeInput("");
    } else {
      // Add as completely new product
      const finalName = scanResult.name.trim() || `Produit Nouveau (${scanResult.barcode})`;
      const finalBrand = scanResult.brand.trim() || "Marque Générique";
      const priceVal = parseFloat(formPrice) || 1.10;
      const qtyVal = parseInt(formQuantity, 10) || 1;
      
      onAddProduct({
        barcode: scanResult.barcode,
        name: finalName,
        brand: finalBrand,
        category: formCategory,
        imageUrl: scanResult.imageUrl,
        quantity: qtyVal,
        averagePrice: priceVal,
        expiryDate: formExpiry || undefined,
        notes: formNotes || undefined,
        unitPrice: priceVal,
        store: formStore,
      });

      showToast(`Produit "${finalName}" enregistré dans votre inventaire.`);
      setScanResult(null);
      setBarcodeInput("");
    }
  };

  return (
    <div className="space-y-6" id="view-barcode-scanner">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-800 flex items-center gap-2">
            <Barcode className="h-6 w-6 text-blue-600" />
            Scanner un Code-barres (EAN)
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Scannez un produit avec la caméra ou recherchez-le pour l&apos;ajouter instantanément à votre stock.
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={handleStartAddWithoutBarcode}
            className="flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-all cursor-pointer shadow-2xs"
          >
            <Apple className="h-4 w-4 text-amber-600" />
            <span>Ajouter Sans Code-barres (Vrac, Pain)</span>
          </button>

          <button
            onClick={() => {
              setCameraActive(!cameraActive);
              setScanResult(null);
            }}
            className={`flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              cameraActive
                ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
                : "bg-[#1A73E8] text-white hover:bg-[#1A43D0] shadow-2xs"
            }`}
          >
            <Camera className="h-4 w-4" />
            {cameraActive ? "Désactiver Caméra" : "Activer la Caméra"}
          </button>
        </div>
      </div>

      {/* Grid Layout: Scanner vs Manual Input and Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left container: Camera Viewport or Manual Finder */}
        <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#E0E0E0] overflow-hidden">
          {cameraActive ? (
            <div className="relative aspect-video bg-slate-950 flex flex-col items-center justify-center text-white overflow-hidden">
              {/* Camera Video Feed */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover opacity-80"
              />
              
              {/* Top Controls Overlay */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-xs z-10">
                <span className="bg-black/60 backdrop-blur-xs text-green-400 font-mono text-[10px] px-2.5 py-1 rounded-full border border-white/10 flex items-center gap-1">
                  <Volume2 className="h-3 w-3" /> Bip sonore & Vibreur actifs
                </span>

                <button
                  type="button"
                  onClick={() => setCameraFacing(cameraFacing === "environment" ? "user" : "environment")}
                  className="bg-black/60 hover:bg-black/80 backdrop-blur-xs text-white p-2 rounded-full border border-white/20 transition-all cursor-pointer flex items-center gap-1"
                  title="Changer de caméra (Avant / Arrière)"
                >
                  <SwitchCamera className="h-4 w-4" />
                </button>
              </div>

              {/* Scan HUD Overlay */}
              <div className="absolute inset-0 border-[32px] border-black/60 pointer-events-none flex items-center justify-center">
                <div className="relative w-64 h-32 border-2 border-dashed border-[#1A73E8]/80 rounded-lg">
                  {/* Glowing Laser Red scan-line animation */}
                  <div className="absolute top-0 left-0 right-0 h-0.5 bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,1)]" style={{
                    animationDuration: '1.5s',
                    animation: 'scanLine 3s infinite alternate'
                  }} />
                </div>
              </div>

              {/* Laser Animation styles local helper */}
              <style>{`
                @keyframes scanLine {
                  0% { top: 5%; }
                  100% { top: 95%; }
                }
              `}</style>
              
              <div className="absolute bottom-4 left-4 right-4 bg-slate-900/95 backdrop-blur-xs py-2 px-3 rounded-lg text-xs text-center border border-white/10">
                <span className="font-semibold text-[#1A73E8]">Mode Caméra Actif</span>. Présentez un code-barres devant le viseur ou sélectionnez l&apos;un de nos simulateurs ci-contre pour tester instantanément.
              </div>
            </div>
          ) : (
            <div className="p-6 text-center space-y-4">
              <div className="w-16 h-16 bg-[#D3E3FD] text-[#1A73E8] rounded-full flex items-center justify-center mx-auto">
                <Barcode className="h-8 w-8" />
              </div>
              <div className="max-w-md mx-auto space-y-2">
                <h3 className="font-bold text-slate-905 text-slate-900 text-lg">Recherche de code-barres</h3>
                <p className="text-sm text-slate-500">
                  Renseignez le code-barres EAN à 13 ou 8 chiffres du produit pour interroger directement la base mondiale <strong className="text-slate-600">Open Food Facts</strong>.
                </p>
              </div>

              <div className="max-w-md mx-auto flex gap-2 mt-4">
                <div className="relative flex-1">
                  <span className="absolute inset-y-0 left-3 flex items-center text-slate-400 pointer-events-none">
                    <Search className="h-4 w-4" />
                  </span>
                  <input
                    type="text"
                    value={barcodeInput}
                    onChange={(e) => setBarcodeInput(e.target.value)}
                    placeholder="Saisir un code-barres (ex: 3017640425006)..."
                    className="w-full pl-9 pr-4 py-2 border border-[#E0E0E0] rounded-xl text-sm focus:outline-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleLookupBarcode(barcodeInput);
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleLookupBarcode(barcodeInput)}
                  disabled={isLoading}
                  className="bg-[#1A73E8] text-white hover:bg-[#1A73E8]/90 font-semibold text-xs px-4 py-2 rounded-xl flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                >
                  {isLoading ? <RefreshCw className="h-4 w-4 animate-spin" /> : "Rechercher"}
                </button>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mx-6 my-4 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Right container: Common French Barcodes Simulation Simulators */}
        <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#E0E0E0] p-6 space-y-4">
          <h3 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-slate-400" />
            Simulateurs de Codes-barres Français
          </h3>
          <p className="text-xs text-slate-500">
            Puisque vous êtes sur un navigateur, cliquez sur un produit ci-dessous pour lancer une requête API réelle ou simulée sur ce produit d&apos;épicerie :
          </p>

          <div className="grid grid-cols-2 gap-2">
            {COMMON_BARCODES_SIMULATORS.map((item) => (
              <button
                key={item.barcode}
                type="button"
                onClick={() => handleSimulateSelect(item.barcode)}
                className="p-3 border border-[#E0E0E0] hover:bg-slate-50 rounded-xl text-left transition-all"
              >
                <div className="font-semibold text-xs text-slate-800 truncate">{item.name}</div>
                <div className="text-[10px] text-slate-505 text-slate-500 mt-1 truncate">{item.brand}</div>
                <code className="text-[10px] font-mono text-[#1A73E8] mt-0.5 block">{item.barcode}</code>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="flex items-center justify-center py-12 p-6 bg-white border border-slate-100 rounded-2xl shadow-xs">
          <div className="text-center space-y-3">
            <RefreshCw className="h-8 w-8 text-blue-500 animate-spin mx-auto" />
            <p className="text-sm font-medium text-slate-600">Recherche à l&apos;API Open Food Facts...</p>
            <p className="text-xs text-slate-400">Nous extrayons l&apos;image frontale, la marque et la catégorie officielle.</p>
          </div>
        </div>
      )}

      {/* Result Panel & Multi-Action Entry Form */}
      {scanResult && (
        <div className="bg-white rounded-[24px] border border-[#E0E0E0] overflow-hidden shadow-sm animate-fade-in p-6">
          <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
            <h3 className="font-semibold text-slate-900 flex items-center gap-1.5 animate-bounce" style={{ animationDuration: '4s' }}>
              <span>{scanResult.existsInStock ? "✅ Produit identifié en Stock" : "✨ Nouveau produit détecté"}</span>
            </h3>
            <button
              onClick={() => setScanResult(null)}
              className="text-slate-500 hover:text-slate-700 text-xs py-1 px-3 border border-[#E0E0E0] rounded-lg cursor-pointer hover:bg-slate-50 transition-all font-semibold"
            >
              Fermer
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left side: Product visual and title */}
            <div className="md:col-span-4 flex flex-col items-center text-center p-3 border border-slate-50 bg-slate-50/50 rounded-xl">
              <img
                src={scanResult.imageUrl || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150"}
                alt={scanResult.name}
                referrerPolicy="no-referrer"
                className="h-32 object-contain rounded-xl bg-white p-2 min-w-[120px] max-w-full shadow-2xs"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150";
                }}
              />
              <div className="mt-3">
                <span className="text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full bg-[#D3E3FD] text-[#041E49]">
                  {scanResult.category}
                </span>
                <p className="font-bold text-slate-900 mt-2">{scanResult.name || "Nouveau produit"}</p>
                <p className="text-xs text-slate-500 font-medium">{scanResult.brand || "Marque non enregistrée"}</p>
                <code className="text-[11px] text-slate-500 font-mono mt-1.5 pr-1.5 pl-1.5 py-0.5 inline-block bg-white border border-[#E0E0E0] rounded">
                  EAN: {scanResult.barcode}
                </code>
              </div>
            </div>

            {/* Right side: Input Form parameters to update inventory/save */}
            <form onSubmit={handleSaveProduct} className="md:col-span-8 grid grid-cols-2 gap-4">
              
              {/* Product Info inputs if editing/new product */}
              {!scanResult.name && (
                <div className="col-span-2 space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Nom du produit *</label>
                  <input
                    type="text"
                    required
                    placeholder="Saisissez le nom propre (ex: Jus d'orange pulpé)..."
                    className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                    onChange={(e) => {
                      setScanResult({ ...scanResult, name: e.target.value });
                    }}
                  />
                </div>
              )}

              {!scanResult.brand && (
                <div className="col-span-1 space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">Marque</label>
                  <input
                    type="text"
                    placeholder="ex: Tropicana (optionnel)..."
                    className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                    onChange={(e) => {
                      setScanResult({ ...scanResult, brand: e.target.value });
                    }}
                  />
                </div>
              )}

              {/* Photo Controls: Photo avec caméra, photo galerie ou sans photo */}
              <div className="col-span-2 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <label className="text-xs font-bold text-slate-800 block">Photo du Produit (Optionnelle)</label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1 shadow-2xs">
                    <Camera className="h-3.5 w-3.5 text-[#1A73E8]" />
                    <span>📷 Photo Caméra</span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setScanResult({ ...scanResult, imageUrl: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  <label className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer flex items-center gap-1 shadow-2xs">
                    <FileImage className="h-3.5 w-3.5 text-indigo-600" />
                    <span>🖼️ Galerie</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setScanResult({ ...scanResult, imageUrl: reader.result as string });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      setScanResult({ ...scanResult, imageUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150" });
                    }}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-500 cursor-pointer flex items-center gap-1"
                  >
                    <X className="h-3.5 w-3.5" />
                    <span>Sans Photo (Défaut)</span>
                  </button>
                </div>
              </div>

              {!scanResult.existsInStock && (
                <div className="col-span-2 space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-700 block">Catégorie *</label>
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      className="text-[10px] font-bold text-[#1A73E8] hover:underline cursor-pointer"
                    >
                      + Créer Catégorie (ex: Animaux, Mécanique...)
                    </button>
                  </div>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl bg-white text-sm outline-none cursor-pointer"
                  >
                    <optgroup label="Catégories Standards">
                      {Object.values(Category).map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </optgroup>
                    {customCategories.length > 0 && (
                      <optgroup label="Catégories Personnalisées">
                        {customCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>
              )}

              {/* Price per Kilo / Price per Liter & Weight Volume inputs */}
              <div className="col-span-2 p-3 bg-blue-50/50 border border-blue-150 rounded-xl grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block">Prix Unitaire (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-2 py-1 border border-[#E0E0E0] rounded-lg text-xs bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block">Prix au Kilo (€/kg)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="ex: 8.50"
                    value={formPricePerKg}
                    onChange={(e) => setFormPricePerKg(e.target.value)}
                    className="w-full px-2 py-1 border border-[#E0E0E0] rounded-lg text-xs bg-white font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block">Prix au Litre (€/L)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="ex: 1.20"
                    value={formPricePerLiter}
                    onChange={(e) => setFormPricePerLiter(e.target.value)}
                    className="w-full px-2 py-1 border border-[#E0E0E0] rounded-lg text-xs bg-white font-bold text-blue-700"
                  />
                </div>
              </div>

              {/* Purchase Details fields */}
              <div className="col-span-1 space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  {scanResult.existsInStock ? "Ajouter quantité" : "Quantité achetée"}
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      const cur = parseInt(formQuantity, 10) || 1;
                      if (cur > 1) setFormQuantity((cur - 1).toString());
                    }}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#E0E0E0] rounded-lg hover:bg-slate-50 text-slate-600 text-sm font-semibold cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(e.target.value)}
                    className="w-16 min-h-[44px] text-center py-1 border border-[#E0E0E0] rounded-lg text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const cur = parseInt(formQuantity, 10) || 1;
                      setFormQuantity((cur + 1).toString());
                    }}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center border border-[#E0E0E0] rounded-lg hover:bg-slate-50 text-slate-600 text-sm font-semibold cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="col-span-1 space-y-1">
                <label className="text-xs font-bold text-slate-700 block">
                  {scanResult.existsInStock ? "Prix actuel (€)" : "Prix d'achat unitaire (€)"}
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                />
              </div>

              {!scanResult.existsInStock && (
                <>
                  <div className="col-span-1 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Magasin d&apos;achat</label>
                    <input
                      type="text"
                      placeholder="ex: Leclerc, Carrefour..."
                      value={formStore}
                      onChange={(e) => setFormStore(e.target.value)}
                      className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                    />
                  </div>

                  <div className="col-span-1 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Date limite de conso (DLC)</label>
                    <input
                      type="date"
                      value={formExpiry}
                      onChange={(e) => setFormExpiry(e.target.value)}
                      className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                    />
                  </div>

                  <div className="col-span-2 space-y-1">
                    <label className="text-xs font-bold text-slate-700 block">Notes personnelles</label>
                    <input
                      type="text"
                      placeholder="ex: Étagère du haut, pack familial (optionnel)..."
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      className="w-full px-3 py-1.5 border border-[#E0E0E0] rounded-xl text-sm outline-none"
                    />
                  </div>
                </>
              )}

              {/* Action save button */}
              <div className="col-span-2 pt-3 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  className="bg-[#1E8E3E] hover:bg-[#1E8E3E]/90 text-white font-bold text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Check className="h-4 w-4" />
                  {scanResult.existsInStock ? "Enregistrer l'Ajout de Stock" : "Enregistrer dans l'Inventaire"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
