import React, { useState } from 'react';
import { Download, Smartphone, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'primary' | 'compact' }> = ({
  variant = 'primary',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={
          variant === 'compact'
            ? 'min-h-[40px] px-3.5 py-2 rounded-full bg-[#0E6B47] hover:bg-[#0A5337] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors'
            : 'w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#0E6B47] hover:bg-[#0A5337] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors'
        }
      >
        <Download className="w-4 h-4" />
        <span>Pasang Aplikasi</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={
            variant === 'compact'
              ? 'min-h-[40px] px-3.5 py-2 rounded-full bg-[#EAF4EE] text-[#0E6B47] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0'
              : 'w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#EAF4EE] text-[#0E6B47] text-sm font-semibold inline-flex items-center justify-center gap-2'
          }
        >
          <Smartphone className="w-4 h-4" />
          <span>Pasang di iPhone / iPad</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-[#172822]">Pasang ArabicGo di iOS</h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Tutup panduan"
                  className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#4B5B54]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="text-sm text-[#4B5B54] space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Ketuk tombol <strong className="text-[#172822]">Bagikan (Share)</strong> di bilah Safari.
                </li>
                <li>
                  Gulir ke bawah lalu pilih{' '}
                  <strong className="text-[#172822]">Tambahkan ke Layar Utama</strong>.
                </li>
                <li>
                  Ketuk <strong className="text-[#172822]">Tambah</strong> untuk memasang logo ArabicGo.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="w-full min-h-[44px] rounded-full bg-[#0E6B47] text-white text-sm font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-full bg-[#172822] text-white px-4 py-2 text-xs font-semibold shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D89B38]" />
      <span>Mode Offline — Data tersimpan tetap dapat dipelajari.</span>
    </div>
  );
};
