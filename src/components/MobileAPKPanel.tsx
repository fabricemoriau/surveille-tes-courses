import React, { useState } from 'react';
import { Smartphone, Server, Check, Copy, RefreshCw, Terminal, Globe } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import {
  DEFAULT_HOSTED_API_URL,
  getApiBaseUrl,
  isNativeMobileApp,
  setApiBaseUrl,
} from '../utils/api';
import { showToast } from '../utils/toast';

export const MobileAPKPanel: React.FC = () => {
  const [serverUrl, setServerUrl] = useState<string>(
    () => getApiBaseUrl() || DEFAULT_HOSTED_API_URL
  );
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'idle' | 'ok' | 'error'>('idle');
  const [copiedCmd, setCopiedCmd] = useState(false);

  const isNative = isNativeMobileApp();
  const buildCommands = `npm install\nnpm run apk:prepare\ncd android && ./gradlew assembleDebug`;

  const handleSaveServerUrl = () => {
    setApiBaseUrl(serverUrl);
    showToast('URL du serveur IA enregistrée pour le mode mobile.');
  };

  const handleTestServer = async () => {
    setIsTesting(true);
    setTestResult('idle');
    try {
      const target = serverUrl.trim().replace(/\/+$/, '');
      const res = await fetch(`${target}/api/health`);
      if (res.ok) {
        setTestResult('ok');
        showToast('Connexion au serveur IA réussie.');
      } else {
        setTestResult('error');
        showToast('Le serveur a répondu avec une erreur.', 'error');
      }
    } catch {
      setTestResult('error');
      showToast('Impossible de joindre le serveur IA.', 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(buildCommands);
      setCopiedCmd(true);
      showToast('Commandes de compilation APK copiées.');
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      showToast('Copie manuelle requise dans le bloc de code.', 'info');
    }
  };

  return (
    <div className="bg-white border border-[#E0E0E0] rounded-[24px] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#D3E3FD] text-[#041E49] flex items-center justify-center shrink-0">
            <Smartphone className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 text-sm">
              Application Mobile (PWA & Export APK Android)
            </h3>
            <p className="text-xs text-slate-500">
              {isNative
                ? 'Exécution active dans le conteneur Android natif.'
                : 'Installez sur votre téléphone ou compilez le projet Android en .apk.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Instant PWA Install + API URL */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold text-slate-800">
              1. Installation immédiate sur téléphone (PWA)
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Profitez de l&apos;application en plein écran avec icône sur l&apos;écran d&apos;accueil, mode hors-ligne et accès caméra sans passer par un store.
            </p>
            <PWAInstallButton variant="card" />
          </div>

          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            <label
              htmlFor="mobile-api-url-input"
              className="text-xs font-bold text-slate-800 flex items-center gap-1.5"
            >
              <Server className="h-3.5 w-3.5 text-[#1A73E8]" />
              2. Serveur IA utilisé par l&apos;APK Android
            </label>
            <p className="text-xs text-slate-500">
              L&apos;APK Android interroge cette adresse HTTPS pour l&apos;OCR Gemini des tickets et les suggestions.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="mobile-api-url-input"
                type="url"
                value={serverUrl}
                onChange={(e) => setServerUrl(e.target.value)}
                placeholder={DEFAULT_HOSTED_API_URL}
                className="flex-1 min-h-[44px] text-xs px-3 py-2 border border-[#E0E0E0] rounded-xl outline-none focus:border-[#1A73E8] font-mono"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveServerUrl}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  Enregistrer
                </button>
                <button
                  type="button"
                  onClick={handleTestServer}
                  disabled={isTesting}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E0E0E0] hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {isTesting ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Globe className="h-3.5 w-3.5 text-[#1A73E8]" />
                  )}
                  Tester
                </button>
              </div>
            </div>
            {testResult === 'ok' && (
              <p className="text-xs font-medium text-[#1E8E3E]">
                Serveur joignable · Prêt pour l&apos;APK Android.
              </p>
            )}
            {testResult === 'error' && (
              <p className="text-xs font-medium text-[#B3261E]">
                Serveur injoignable depuis cet appareil. Vérifiez l&apos;URL HTTPS.
              </p>
            )}
          </div>
        </div>

        {/* Right: Native APK compilation guide */}
        <div className="lg:col-span-6 space-y-3 bg-slate-50 border border-[#E0E0E0] rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-[#1A73E8]" />
              3. Générer le fichier .apk Android (Capacitor)
            </h4>
            <button
              type="button"
              onClick={handleCopyCommands}
              className="min-h-[36px] px-2.5 py-1 rounded-lg border border-[#E0E0E0] bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              {copiedCmd ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#1E8E3E]" />
                  Copié
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copier
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-600 leading-relaxed">
            Le projet natif Android (<code className="font-mono text-slate-800">com.scantescourses.app</code>) est déjà configuré avec la permission caméra. Exportez le code puis compilez l&apos;APK localement (Android Studio / JDK 21) ou automatiquement via le workflow GitHub Actions inclus :
          </p>

          <pre className="bg-slate-900 text-slate-100 text-[11px] font-mono p-3.5 rounded-xl overflow-x-auto leading-relaxed">
            {buildCommands}
          </pre>

          <div className="text-[11px] text-slate-500 space-y-1">
            <div>
              • APK généré dans : <code className="font-mono text-slate-700">android/app/build/outputs/apk/debug/app-debug.apk</code>
            </div>
            <div>
              • Alternative sans SDK : générez un APK TWA en 1 clic sur <strong>pwabuilder.com</strong> avec l&apos;URL publique de l&apos;app.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
