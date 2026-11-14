import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, CheckCircle2, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="flex items-center gap-2 rounded-xl bg-[#E6F4EA] border border-[#1E8E3E]/20 px-4 py-3 text-xs font-semibold text-[#1E8E3E]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Application déjà installée sur cet appareil</span>
        </div>
      );
    }
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      {variant === 'header' ? (
        isInstallable || isIOS ? (
          <button
            type="button"
            onClick={handleAction}
            className="min-h-[40px] flex items-center gap-1.5 rounded-xl bg-[#1A73E8] hover:bg-[#1A43D0] px-3.5 py-2 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Installer l&apos;app</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={handleAction}
            className="min-h-[40px] flex items-center gap-1.5 rounded-xl border border-[#E0E0E0] bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Smartphone className="h-3.5 w-3.5 text-[#1A73E8]" />
            <span className="hidden sm:inline">App Mobile</span>
            <span className="sm:hidden">Mobile</span>
          </button>
        )
      ) : (
        <button
          type="button"
          onClick={handleAction}
          className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-[#1A73E8] hover:bg-[#1A43D0] px-4 py-2.5 text-xs font-semibold text-white transition-colors cursor-pointer"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>
            {isInstallable
              ? "Installer l'application sur cet appareil"
              : isIOS
              ? 'Installer sur iPhone / iPad'
              : "Guide d'installation mobile (PWA / Android)"}
          </span>
        </button>
      )}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-xl space-y-4 border border-[#E0E0E0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-[#D3E3FD] text-[#041E49] flex items-center justify-center">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {isIOS ? 'Installer sur iPhone / iPad' : 'Installer sur Android & Bureau'}
                  </h3>
                  <p className="text-xs text-slate-500">Mode plein écran et accès hors-ligne</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Appuyez sur le bouton <strong className="inline-flex items-center gap-1"><Share className="h-3.5 w-3.5 text-[#1A73E8]" /> Partager</strong> dans la barre de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Faites défiler et touchez <strong className="inline-flex items-center gap-1"><PlusSquare className="h-3.5 w-3.5 text-[#1A73E8]" /> Sur l&apos;écran d&apos;accueil</strong>.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Ouvrez cette page dans <strong>Google Chrome</strong> sur Android (ou Edge/Chrome sur ordinateur).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="h-6 w-6 rounded-full bg-[#D3E3FD] text-[#041E49] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Touchez le menu <strong>⋮</strong> en haut à droite puis sélectionnez <strong>Ajouter à l&apos;écran d&apos;accueil</strong> / <strong>Installer l&apos;application</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 text-white py-2.5 text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Compris
            </button>
          </div>
        </div>
      )}
    </>
  );
};
