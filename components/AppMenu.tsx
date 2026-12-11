import React, { useState } from 'react';
import { ExternalLink, Globe2, Instagram, Mail, Menu, Moon, Sun, UserRound, UsersRound, X } from 'lucide-react';
import { DeveloperProfile } from '../types';
import { resolveProfilePhoto } from '../utils/profilePhoto';

export interface AppMenuItem {
  label: string;
  onClick: () => void;
}

interface AppMenuProps {
  profile: DeveloperProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  items?: AppMenuItem[];
  floating?: boolean;
}

function safeWebLink(value: string): string | null {
  if (!value.trim()) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
}

export const AppMenu: React.FC<AppMenuProps> = ({ profile, theme, onToggleTheme, items = [], floating = false }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const website = safeWebLink(profile.website);
  const groupPhoto = resolveProfilePhoto(profile.groupPhotoUrl ?? '');
  const members = profile.members?.length
    ? profile.members
    : [{ id: 'legacy-profile', name: profile.name, title: profile.title, bio: profile.bio, photoUrl: profile.photoUrl }];
  const instagramValue = profile.instagram.replace(/^@/, '');
  const instagram = safeWebLink(
    profile.instagram.startsWith('http')
      ? profile.instagram
      : instagramValue
        ? `https://instagram.com/${instagramValue}`
        : ''
  );

  return (
    <div className={floating ? 'ms-menu-floating' : 'relative'}>
      <button
        type="button"
        onClick={() => setMenuOpen((open) => !open)}
        className="ms-menu-trigger"
        aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
        aria-expanded={menuOpen}
      >
        {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        <span className="hidden sm:inline">Menu</span>
      </button>

      {menuOpen && (
        <div className="ms-menu-panel animate-fade-slide" role="menu">
          <div className="ms-menu-heading">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-100 text-violet-700"><Menu className="h-4 w-4" /></span>
            <div><div className="font-display text-sm font-extrabold">Jelajahi Matika Saku</div><div className="text-[11px] text-slate-500">Pilih fitur yang ingin dibuka</div></div>
          </div>
          {items.length > 0 && (
            <div className="ms-menu-links">
              {items.map((item) => (
                <button key={item.label} type="button" role="menuitem" onClick={() => { item.onClick(); setMenuOpen(false); }}>
                  <span>{item.label}</span><span aria-hidden="true">›</span>
                </button>
              ))}
            </div>
          )}
          <button type="button" className="ms-menu-profile" onClick={() => { setMenuOpen(false); setProfileOpen(true); }}>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 text-white"><UsersRound className="h-4 w-4" /></span>
            <span className="flex-1 text-left"><span className="block text-sm font-bold">Profil Pengembang</span><span className="block text-[11px] text-slate-500">Kenali pembuat Matika Saku</span></span>
            <span aria-hidden="true">›</span>
          </button>
          <div className="ms-menu-theme-row">
            <span className="flex items-center gap-2 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-violet-700">{theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}</span>Mode {theme === 'dark' ? 'gelap' : 'terang'}</span>
            <button type="button" className={`ms-theme-switch ${theme === 'dark' ? 'is-dark' : ''}`} role="switch" aria-checked={theme === 'dark'} aria-label="Ganti mode terang atau gelap" onClick={onToggleTheme}><span /></button>
          </div>
        </div>
      )}

      {profileOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#11142B]/60 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget) setProfileOpen(false); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="developer-profile-title" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white shadow-2xl animate-fade-slide">
            <div className="relative overflow-hidden bg-gradient-to-br from-[#31219A] via-[#6347F5] to-[#19B8C9] p-6 text-center text-white sm:p-8">
              <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full border-[24px] border-white/10" />
              <button type="button" aria-label="Tutup profil pengembang" onClick={() => setProfileOpen(false)} className="absolute right-4 top-4 z-10 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"><X className="h-4 w-4" /></button>
              <div className="relative flex flex-col items-center">
                {groupPhoto ? (
                  <img src={groupPhoto} alt="Foto kelompok pengembang Matika Saku" className="mb-4 h-36 w-full max-w-md rounded-2xl object-cover ring-2 ring-white/60" />
                ) : (
                  <div className="mb-4 grid h-24 w-24 place-items-center rounded-3xl bg-white/15 ring-1 ring-white/30"><UsersRound className="h-12 w-12" /></div>
                )}
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-100">Di balik Matika Saku</span>
                <h2 id="developer-profile-title" className="mt-1 font-display text-xl font-extrabold sm:text-2xl">{profile.name || 'Tim Pengembang'}</h2>
                <p className="mt-1 text-sm text-white/85">{profile.title}</p>
              </div>
            </div>
            <div className="space-y-5 p-6 sm:p-8">
              <p className="text-sm leading-7 text-slate-600">{profile.bio}</p>
              <div>
                <h3 className="mb-3 font-display text-base font-extrabold text-[#141B38]">Anggota Tim</h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {members.map((member) => {
                    const memberPhoto = resolveProfilePhoto(member.photoUrl ?? '');
                    return (
                      <article key={member.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                        {memberPhoto ? (
                          <img src={memberPhoto} alt={`Foto ${member.name}`} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                        ) : (
                          <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-700"><UserRound className="h-7 w-7" /></span>
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-[#141B38]">{member.name}</span>
                          <span className="block text-xs font-medium text-slate-500">{member.title}</span>
                          {member.bio && <span className="mt-1 block text-xs leading-relaxed text-slate-600">{member.bio}</span>}
                        </span>
                      </article>
                    );
                  })}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {profile.email && <a className="ms-profile-link" href={`mailto:${profile.email}`}><Mail className="h-4 w-4" />Email</a>}
                {website && <a className="ms-profile-link" href={website} target="_blank" rel="noreferrer"><Globe2 className="h-4 w-4" />Situs web<ExternalLink className="h-3 w-3" /></a>}
                {instagram && <a className="ms-profile-link" href={instagram} target="_blank" rel="noreferrer"><Instagram className="h-4 w-4" />Instagram<ExternalLink className="h-3 w-3" /></a>}
              </div>
              <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-cyan-50 px-4 py-3 text-xs text-slate-500">Dirancang agar matematika terasa lebih dekat, visual, dan seru untuk dipelajari.</div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
