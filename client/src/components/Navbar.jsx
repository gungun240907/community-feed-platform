import React, { useState, useEffect, useRef } from 'react';
import { Code2, Home, Flame, LogIn, UserPlus, LogOut, Shield, Crown, Edit3, Sparkles, MessageCircle, AlertTriangle, X, Sun, Moon, Search, Menu, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';
import NotificationBell from './NotificationBell';
import SearchBar from './SearchBar';
import LanguageSwitcher from './LanguageSwitcher';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { t } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const menuRef = useRef(null);
  const toggleBtnRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      const menu = menuRef.current;
      const toggleBtn = toggleBtnRef.current;
      if (menu && toggleBtn && !menu.contains(event.target) && !toggleBtn.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <nav className="sticky top-0 z-40 bg-card/80 backdrop-blur-xl border-b border-surface-200/70 dark:bg-[#15202b]/80 dark:border-[#38444d]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <button
              ref={toggleBtnRef}
              className="lg:hidden touch-btn rounded-xl text-surface-500 hover:text-surface-700 hover:bg-surface-100 transition-all"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <a href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-accent-500 flex items-center justify-center shadow-sm group-hover:shadow-md group-hover:scale-105 transition-all">
                <Code2 size={18} className="text-white" />
              </div>
              <span className="hidden sm:inline text-lg font-extrabold tracking-tight bg-gradient-to-r from-primary-500 to-accent-500 bg-clip-text text-transparent">
                {t('app.name')}
              </span>
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-1 sm:gap-2">
            <a href="/" className="nav-link" aria-label={t('nav.home')}>
              <Home size={18} className="sm:mr-1.5" />
              <span className="hidden sm:inline">{t('nav.home')}</span>
            </a>
            <a href="/trending" className="nav-link" aria-label={t('nav.trending')}>
              <Flame size={18} className="sm:mr-1.5" />
              <span className="hidden sm:inline">{t('nav.trending')}</span>
            </a>
            <div className="hidden lg:block"><SearchBar /></div>

            <button
              onClick={toggleTheme}
              className="nav-link !px-2.5"
              aria-label="Toggle theme"
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <LanguageSwitcher />

            {isAuthenticated ? (
              <>
                <NotificationBell />
                <a href="/pricing" className="nav-link !px-2.5" title="Premium" aria-label="Premium">
                  <Crown size={18} />
                </a>
                <a href="/edit-profile" className="nav-link !px-2.5" title={t('nav.editProfile')} aria-label={t('nav.editProfile')}>
                  <Edit3 size={18} />
                </a>
                {user?.subscriptionPlan === 'gold' && (
                  <a href="/gold" className="nav-link !px-2.5 text-yellow-500" title={t('nav.goldLounge')}>
                    <Sparkles size={18} />
                  </a>
                )}
                <a href="/support" className="nav-link !px-2.5" title={t('nav.support')}>
                  <MessageCircle size={18} />
                </a>
                {user?.role === 'admin' && (
                  <a href="/admin" className="nav-link !px-2.5" title={t('nav.admin')}>
                    <Shield size={18} />
                  </a>
                )}
                <div className="flex items-center gap-1.5 ml-1.5 pl-2.5 border-l border-surface-200 dark:border-[#38444d]">
                  <a href={`/profile/${user.username}`} className="flex items-center gap-2 nav-link !px-1.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {(user.displayName || user.username)[0].toUpperCase()}
                    </div>
                    <span className="hidden xl:inline text-sm font-semibold max-w-[100px] truncate text-surface-700 dark:text-[#e7e9ea]">
                      {user.displayName || user.username}
                    </span>
                  </a>
                  <button
                    className="nav-link !px-2.5 text-surface-400 hover:text-red-500"
                    onClick={() => setShowLogoutConfirm(true)}
                    title={t('nav.logout')}
                    aria-label={t('nav.logout')}
                  >
                    <LogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 ml-1.5 pl-2.5 border-l border-surface-200 dark:border-[#38444d]">
                <a href="/login" className="nav-link">
                  <LogIn size={18} className="sm:mr-1.5" />
                  <span className="hidden sm:inline">{t('nav.signIn')}</span>
                </a>
                <a href="/register" className="btn-primary text-sm">
                  <UserPlus size={18} className="sm:mr-1.5" />
                  <span className="hidden sm:inline">{t('nav.getStarted')}</span>
                </a>
              </div>
            )}
          </div>

          <div className="flex lg:hidden items-center gap-1.5">
            <button
              onClick={toggleTheme}
              className="nav-link !px-2.5"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <LanguageSwitcher />
            {isAuthenticated && (
              <>
                <NotificationBell />
                <button
                  className="nav-link !px-2.5"
                  onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                  aria-label="Search"
                >
                  <Search size={18} />
                </button>
              </>
            )}
            {isAuthenticated && (
              <a href={`/profile/${user.username}`} className="nav-link !px-1.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-accent-400 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                  {(user.displayName || user.username)[0].toUpperCase()}
                </div>
              </a>
            )}
          </div>
        </div>

        {mobileSearchOpen && (
          <div className="lg:hidden pb-3 border-t border-surface-100 dark:border-[#38444d] pt-3 animate-slide-down">
            <SearchBar fullWidth />
          </div>
        )}
      </div>

      {mobileMenuOpen && (
        <div ref={menuRef} className="lg:hidden bg-card dark:bg-[#15202b] border-t border-surface-200 dark:border-[#38444d] animate-slide-down max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 py-3 space-y-1">
            <a href="/" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
              <Home size={18} /> {t('nav.home')}
            </a>
            <a href="/trending" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
              <Flame size={18} /> {t('nav.trending')}
            </a>
            {isAuthenticated ? (
              <>
                <a href="/search" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                  <Search size={18} /> Search
                </a>
                <a href="/pricing" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                  <Crown size={18} /> Premium
                </a>
                <a href="/edit-profile" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                  <Edit3 size={18} /> {t('nav.editProfile')}
                </a>
                {user?.subscriptionPlan === 'gold' && (
                  <a href="/gold" className="flex items-center gap-3 px-3 py-3 rounded-xl text-yellow-600 dark:text-yellow-400 hover:bg-surface-100 dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                    <Sparkles size={18} /> {t('nav.goldLounge')}
                  </a>
                )}
                <a href="/support" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                  <MessageCircle size={18} /> {t('nav.support')}
                </a>
                {user?.role === 'admin' && (
                  <a href="/admin" className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                    <Shield size={18} /> {t('nav.admin')}
                  </a>
                )}
                <a href={`/profile/${user.username}`} className="flex items-center gap-3 px-3 py-3 rounded-xl text-surface-700 hover:bg-surface-100 dark:text-[#e7e9ea] dark:hover:bg-[#253341] transition-colors font-medium" onClick={closeMenu}>
                  <User size={18} /> My Profile
                </a>
                <div className="border-t border-surface-100 dark:border-[#38444d] my-2" />
                <button
                  className="flex items-center gap-3 px-3 py-3 w-full rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors font-medium text-left"
                  onClick={() => { closeMenu(); setShowLogoutConfirm(true); }}
                >
                  <LogOut size={18} /> {t('nav.logout')}
                </button>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <a href="/login" className="btn-secondary justify-center" onClick={closeMenu}>
                    <LogIn size={16} className="mr-1.5" /> {t('nav.signIn')}
                  </a>
                  <a href="/register" className="btn-primary justify-center" onClick={closeMenu}>
                    <UserPlus size={16} className="mr-1.5" /> {t('nav.getStarted')}
                  </a>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
             onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-card rounded-3xl p-6 max-w-sm w-full shadow-float space-y-4 animate-scale-in dark:bg-[#1e2732] dark:border dark:border-[#38444d]"
               onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 text-red-600 dark:text-red-400">
              <div className="w-11 h-11 rounded-full bg-red-100 flex items-center justify-center dark:bg-red-500/15">
                <AlertTriangle size={22} />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-surface-900 dark:text-white">{t('nav.logout')}</h3>
                <p className="text-sm text-surface-500 dark:text-[#8b98a5]">{t('nav.logoutConfirm') || 'Are you sure you want to logout?'}</p>
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <button className="btn-secondary" onClick={() => setShowLogoutConfirm(false)}>{t('common.cancel') || 'Cancel'}</button>
              <button className="btn-danger" onClick={() => { logout(); setShowLogoutConfirm(false); }}>
                <LogOut size={16} className="mr-1.5" /> {t('nav.logout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
