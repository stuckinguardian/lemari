import { Gavel, LayoutGrid, Plus, User } from 'lucide-react';
import { NavTab } from '../../types/lemari';
import { Button, LemariLogo } from '../ui';

interface NavbarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  userName: string;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

export function Navbar({ activeTab, onSelectTab, userName }: NavbarProps) {
  const initials = getInitials(userName) || 'U';

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-lemari-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-3 min-w-0">
          {/* Brand Logo & Wordmark (Young Serif) */}
          <button
            type="button"
            onClick={() => onSelectTab('jelajah')}
            className="flex items-center gap-2 text-left cursor-pointer group shrink-0"
          >
            <LemariLogo className="w-8 h-8 rounded-lg bg-lemari-text text-white flex items-center justify-center transition-transform group-hover:scale-105 shrink-0" />
            <span className="font-display text-[22px] leading-none text-lemari-text">
              lemari
            </span>
          </button>

          {/* Desktop Navigation */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden md:flex items-center gap-1"
          >
            <button
              type="button"
              onClick={() => onSelectTab('jelajah')}
              className={[
                'px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer',
                activeTab === 'jelajah'
                  ? 'bg-lemari-soft text-lemari-text'
                  : 'text-lemari-muted hover:text-lemari-text hover:bg-lemari-soft/60',
              ].join(' ')}
            >
              Jelajah
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('ruang-tawar')}
              className={[
                'px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap',
                activeTab === 'ruang-tawar'
                  ? 'bg-lemari-soft text-lemari-text'
                  : 'text-lemari-muted hover:text-lemari-text hover:bg-lemari-soft/60',
              ].join(' ')}
            >
              Ruang Tawar
            </button>
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <Button
              variant={activeTab === 'jual' ? 'secondary' : 'primary'}
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => onSelectTab('jual')}
            >
              Jual
            </Button>
            <button
              type="button"
              onClick={() => onSelectTab('profil')}
              aria-label="Profil dan Jejak Hijau"
              title={`Profil (${userName})`}
              className={[
                'w-8.5 h-8.5 rounded-full text-xs font-bold flex items-center justify-center transition-colors cursor-pointer border',
                activeTab === 'profil'
                  ? 'bg-lemari-text text-white border-lemari-text'
                  : 'bg-lemari-well text-lemari-text border-transparent hover:border-lemari-border',
              ].join(' ')}
            >
              {initials}
            </button>
          </div>

          {/* Mobile Right Quick Profile */}
          <button
            type="button"
            onClick={() => onSelectTab('profil')}
            aria-label="Profil dan Jejak Hijau"
            className={[
              'flex md:hidden w-8.5 h-8.5 rounded-full text-xs font-bold items-center justify-center transition-colors cursor-pointer shrink-0 border',
              activeTab === 'profil'
                ? 'bg-lemari-text text-white border-lemari-text'
                : 'bg-lemari-well text-lemari-text border-transparent',
            ].join(' ')}
          >
            {initials}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navigasi Bawah"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-lemari-border px-2 py-1.5"
      >
        <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => onSelectTab('jelajah')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
              activeTab === 'jelajah' ? 'text-lemari-text' : 'text-lemari-muted',
            ].join(' ')}
          >
            <LayoutGrid className="w-5 h-5 mb-0.5" />
            <span>Jelajah</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('ruang-tawar')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
              activeTab === 'ruang-tawar' ? 'text-lemari-text' : 'text-lemari-muted',
            ].join(' ')}
          >
            <Gavel className="w-5 h-5 mb-0.5" />
            <span>Ruang Tawar</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('jual')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
              activeTab === 'jual' ? 'text-lemari-text' : 'text-lemari-muted',
            ].join(' ')}
          >
            <Plus className="w-5 h-5 mb-0.5" />
            <span>Jual</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('profil')}
            className={[
              'flex flex-col items-center justify-center py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer',
              activeTab === 'profil' ? 'text-lemari-text' : 'text-lemari-muted',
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
