export interface NameColorPreset {
  id: string;
  label: string;
  hex: string;
  darkBgClass: string;
  lightTextClass: string;
}

export const NAME_COLOR_PRESETS: NameColorPreset[] = [
  { id: 'cyan', label: 'Xanh ngọc', hex: '#22d3ee', darkBgClass: 'bg-cyan-500/20', lightTextClass: 'text-cyan-700' },
  { id: 'blue', label: 'Xanh dương', hex: '#60a5fa', darkBgClass: 'bg-blue-500/20', lightTextClass: 'text-blue-700' },
  { id: 'indigo', label: 'Xanh tím', hex: '#818cf8', darkBgClass: 'bg-indigo-500/20', lightTextClass: 'text-indigo-700' },
  { id: 'emerald', label: 'Xanh lá', hex: '#34d399', darkBgClass: 'bg-emerald-500/20', lightTextClass: 'text-emerald-700' },
  { id: 'amber', label: 'Vàng kim', hex: '#fbbf24', darkBgClass: 'bg-amber-500/20', lightTextClass: 'text-amber-700' },
  { id: 'rose', label: 'Hồng phấn', hex: '#fb7185', darkBgClass: 'bg-rose-500/20', lightTextClass: 'text-rose-700' },
  { id: 'violet', label: 'Tím Neon', hex: '#c084fc', darkBgClass: 'bg-violet-500/20', lightTextClass: 'text-violet-700' },
  { id: 'white', label: 'Trắng sáng', hex: '#f8fafc', darkBgClass: 'bg-white/15', lightTextClass: 'text-slate-900' },
];

export const APPEARANCE_STORAGE_KEY = 'max10_user_appearance_v1';
export const APPEARANCE_UPDATED_EVENT = 'max10:appearance-updated';

export interface UserAppearanceState {
  nameColor: string;
  displayNameOverride?: string;
}

export function loadUserAppearance(): UserAppearanceState {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { nameColor: '#22d3ee' };
    const parsed = JSON.parse(raw);
    const color =
      typeof parsed?.nameColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(parsed.nameColor)
        ? parsed.nameColor
        : '#22d3ee';
    const override =
      typeof parsed?.displayNameOverride === 'string' && parsed.displayNameOverride.trim()
        ? parsed.displayNameOverride.trim().slice(0, 48)
        : undefined;
    return { nameColor: color, displayNameOverride: override };
  } catch {
    return { nameColor: '#22d3ee' };
  }
}

export function saveUserAppearance(patch: Partial<UserAppearanceState>): UserAppearanceState {
  const cur = loadUserAppearance();
  const next: UserAppearanceState = {
    nameColor:
      typeof patch.nameColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(patch.nameColor)
        ? patch.nameColor
        : cur.nameColor,
    displayNameOverride:
      patch.displayNameOverride !== undefined
        ? patch.displayNameOverride.trim().slice(0, 48) || undefined
        : cur.displayNameOverride,
  };
  try {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(APPEARANCE_UPDATED_EVENT, { detail: next }));
  } catch {}
  return next;
}

export function emitAppearanceSync(): void {
  try {
    window.dispatchEvent(new CustomEvent(APPEARANCE_UPDATED_EVENT, { detail: loadUserAppearance() }));
  } catch {}
}

export function getLightReadableNameColor(hex?: string): string {
  if (!hex) return '#1e293b';
  const lower = hex.toLowerCase();
  if (lower === '#f8fafc' || lower === '#ffffff') return '#1e293b';
  return hex;
}
