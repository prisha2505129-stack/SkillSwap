import React from 'react';
import { Home, Compass, MessageCircle, Repeat, Inbox, User } from 'lucide-react';
import { AppView } from '../types';
import { playSound } from '../utils/audioEffects';
import { useTheme } from '../context/ThemeContext';

interface BottomNavProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  pendingRequestsCount: number;
  activeExchangesCount: number;
  unreadChatsCount?: number;
  forceVisible?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentView,
  onNavigate,
  pendingRequestsCount,
  activeExchangesCount,
  unreadChatsCount = 0,
  forceVisible = false,
}) => {
  const { themeConfig } = useTheme();
  const navItems = [
    { id: 'home' as AppView, label: 'Home', icon: Home, badge: 0 },
    { id: 'chats' as AppView, label: 'Chats', icon: MessageCircle, badge: unreadChatsCount },
    { id: 'discover' as AppView, label: 'Discover', icon: Compass, badge: 0 },
    { id: 'exchanges' as AppView, label: 'Swaps', icon: Repeat, badge: activeExchangesCount },
    { id: 'requests' as AppView, label: 'Requests', icon: Inbox, badge: pendingRequestsCount },
    { id: 'profile' as AppView, label: 'Profile', icon: User, badge: 0 },
  ];

  return (
    <nav
      className={`${
        forceVisible ? 'flex' : 'flex lg:hidden'
      } fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-t border-slate-200/80 shadow-lg px-1 sm:px-2 pt-1.5 pb-2 justify-around items-center select-none safe-bottom`}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          currentView === item.id ||
          (item.id === 'discover' && currentView === 'quick-match') ||
          (item.id === 'exchanges' && currentView === 'session');

        return (
          <button
            key={item.id}
            onClick={() => {
              playSound('click');
              onNavigate(item.id);
            }}
            style={{ color: isActive ? themeConfig.primaryColor : undefined }}
            className={`relative flex-1 min-w-0 flex flex-col items-center justify-center py-1 px-1 sm:px-2.5 rounded-2xl transition-all cursor-pointer ${
              isActive
                ? 'font-bold scale-105'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.8]'}`} />
              {item.badge > 0 && (
                <span
                  className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center shadow-xs"
                  style={{ backgroundColor: themeConfig.primaryColor }}
                >
                  {item.badge}
                </span>
              )}
            </div>
            <span className="text-[10px] mt-0.5 tracking-tight font-semibold">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
};


