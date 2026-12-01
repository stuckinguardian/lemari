import { Gavel, Plus, ShoppingBag, User } from 'lucide-react';
import { NavTab } from '../../types/lemari';
import { Button, LemariLogo } from '../ui';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userName: string;
}

export function Navbar({ activeTab, onSelectTab, userName }: NavbarProps) {
  return (
    <>
      <header className="sticky top-0 z-40 bg-lemari-bg/95 backdrop-blur-md border-b border-lemari-oak/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 min-w-0">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectTab('jelajah')}
            className="flex items-center gap-2.5 text-left cursor-pointer group shrink-0"
          >
            <LemariLogo className="w-9 h-9 rounded-xl bg-lemari-primary text-lemari-bg flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 shrink-0" />
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-lemari-text">
              Lemari
            </span>
          </button>

          {/* Desktop Center Navigation: Strictly separating Jelajah and Ruang Tawar */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-1.5 bg-lemari-surface border border-lemari-border rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => onSelectTab('jelajah')}
              className={[
                'inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer',
                activeTab === 'jelajah'
                  ? 'bg-lemari-primary text-white shadow-xs'
                  : 'text-lemari-muted hover:text-lemari-text hover:bg-lemari-wood-tint/50',
              ].join(' ')}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Jelajah</span>
            </button>

            <span className="h-4 w-px bg-lemari-oak/25 mx-0.5" aria-hidden="true" />

            <button
              type="button"
              onClick={() => onSelectTab('ruang-tawar')}
              className={[
                'inline-flex items-center gap-2 px-3.5 lg:px-4 py-1.5 rounded-full text-sm font-medium transition-colors cursor-pointer whitespace-nowrap',
                activeTab === 'ruang-tawar'
                  ? 'bg-lemari-walnut text-white shadow-xs'
                  : 'text-lemari-accent-text hover:bg-lemari-accent-tint',
              ].join(' ')}
            >
              <Gavel className="w-4 h-4 shrink-0" />
              <span>Ruang Tawar</span>
              <span
                className={[
                  'hidden lg:inline-flex text-[10px] px-1.5 py-0.5 rounded-full font-semibold uppercase tracking-wide',
                  activeTab === 'ruang-tawar'
                    ? 'bg-white/20 text-white'
                    : 'bg-lemari-accent-tint text-lemari-accent-text',
                ].join(' ')}
              >
                Lelang
              </span>
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Button
              variant={activeTab === 'jual' ? 'secondary' : 'primary'}
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => onSelectTab('jual')}
            >
              Jual Barang
            </Button>
            <button
              type="button"
              onClick={() => onSelectTab('profil')}
              aria-label="Profil dan Jejak Hijau"
              title={`Profil (${userName})`}
              className={[
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-medium transition-colors cursor-pointer',
                activeTab === 'profil'
                  ? 'bg-lemari-primary-tint border-lemari-primary/30 text-lemari-primary'
                  : 'bg-lemari-surface border-lemari-border text-lemari-text hover:border-lemari-oak/45 hover:bg-lemari-wood-tint/40',
              ].join(' ')}
            >
              <User className="w-4 h-4 shrink-0" />
              <span>Profil</span>
            </button>
          </div>

          {/* Mobile Right Quick Profile */}
          <button
            type="button"
            onClick={() => onSelectTab('profil')}
            aria-label="Profil dan Jejak Hijau"
            className={[
              'flex md:hidden items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer shrink-0 max-w-[130px]',
              activeTab === 'profil'
                ? 'bg-lemari-primary-tint border-lemari-primary/30 text-lemari-primary'
                : 'bg-lemari-surface border-lemari-border text-lemari-walnut hover:bg-lemari-wood-tint/50',
            ].join(' ')}
          >
            <User className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{userName.split(' ')[0]}</span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation (4 core destinations) */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-lemari-surface/95 backdrop-blur-md border-t border-lemari-oak/20 px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => onSelectTab('jelajah')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer',
              activeTab === 'jelajah'
                ? 'text-lemari-primary bg-lemari-primary-tint/70'
                : 'text-lemari-muted hover:bg-lemari-wood-tint/40',
            ].join(' ')}
          >
            <ShoppingBag className="w-5 h-5 mb-0.5" />
            <span>Jelajah</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('ruang-tawar')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer',
              activeTab === 'ruang-tawar'
                ? 'text-lemari-accent-text bg-lemari-accent-tint'
                : 'text-lemari-muted hover:bg-lemari-wood-tint/40',
            ].join(' ')}
          >
            <Gavel className="w-5 h-5 mb-0.5" />
            <span>Ruang Tawar</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('jual')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer',
              activeTab === 'jual'
                ? 'bg-lemari-primary text-white'
                : 'bg-lemari-primary-tint text-lemari-primary',
            ].join(' ')}
          >
            <Plus className="w-5 h-5 mb-0.5" />
            <span>Jual</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('profil')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition-colors cursor-pointer',
              activeTab === 'profil'
                ? 'text-lemari-primary bg-lemari-primary-tint/70'
                : 'text-lemari-muted hover:bg-lemari-wood-tint/40',
            ].join(' ')}
          >
            <User className="w-5 h-5 mb-0.5" />
            <span>Profil</span>
          </button>
        </div>
      </nav>
    </>
  );
}
