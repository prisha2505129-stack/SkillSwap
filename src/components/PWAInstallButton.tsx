import React, { useState } from 'react';
import { Smartphone, Download, Check } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';
import { useTheme } from '../context/ThemeContext';
import { MobileAppInstallModal } from './MobileAppInstallModal';

interface PWAInstallButtonProps {
  className?: string;
  variant?: 'pill' | 'button' | 'icon';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  className = '',
  variant = 'pill',
}) => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const { themeConfig } = useTheme();
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      {variant === 'pill' ? (
        <button
          onClick={() => {
            if (isInstallable) {
              install();
            } else {
              setIsModalOpen(true);
            }
          }}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer shadow-2xs group text-xs font-bold ${
            isInstalled
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
              : 'bg-indigo-50 text-indigo-700 border-indigo-200/90 hover:bg-indigo-100'
          } ${className}`}
          title={isInstalled ? 'App Installed on this device' : 'Install SkillSwap Mobile App / Get for Play Store'}
        >
          {isInstalled ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="hidden sm:inline">Installed App</span>
              <span className="sm:hidden">App</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5 text-indigo-600 group-hover:scale-110 transition-transform shrink-0" />
              <span className="hidden sm:inline">Install App</span>
              <span className="sm:hidden">Install</span>
            </>
          )}
        </button>
      ) : (
        <button
          onClick={() => {
            if (isInstallable) {
              install();
            } else {
              setIsModalOpen(true);
            }
          }}
          className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs shadow-md transition-all hover:scale-[1.02] cursor-pointer ${className}`}
          style={{
            backgroundColor: themeConfig.primaryColor,
            color: '#ffffff',
          }}
        >
          <Download className="w-4 h-4 shrink-0" />
          <span>{isInstalled ? 'Installed App' : 'Install SkillSwap App'}</span>
        </button>
      )}

      {/* Installation and Play Store instructions modal */}
      <MobileAppInstallModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
};
