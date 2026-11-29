import { useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { AVATARS } from '../data/constants.js';

// Center-crops an image file to a square and shrinks it to 256px JPEG (~20KB) so it fits in localStorage.
export async function fileToAvatar(file) {
  if (!file || !file.type.startsWith('image/')) throw new Error('זה לא קובץ תמונה');
  if (file.size > 15 * 1024 * 1024) throw new Error('התמונה גדולה מדי (עד 15MB)');
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('לא הצלחתי לקרוא את התמונה')); i.src = url; });
    const s = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, 256, 256);
    return c.toDataURL('image/jpeg', 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// value: { avatar, photo, nickname }, onChange(patch). `owned` = avatar ids the player may pick.
export default function AvatarPicker({ value, onChange, owned }) {
  const input = useRef();
  const [err, setErr] = useState('');
  const list = AVATARS.filter((a) => (owned ? owned.includes(a.id) : a.cost === 0));

  const upload = async (e) => {
    setErr('');
    try {
      const photo = await fileToAvatar(e.target.files?.[0]);
      onChange({ photo, avatar: 'photo' });
    } catch (x) {
      setErr(x.message);
    }
    e.target.value = '';
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`select-card !p-0 w-14 h-14 flex items-center justify-center overflow-hidden ${value.avatar === 'photo' ? 'on' : ''}`} onClick={() => (value.photo ? onChange({ avatar: 'photo' }) : input.current.click())} aria-label={value.photo ? 'התמונה שלי' : 'העלאת תמונה שלי'} aria-pressed={value.avatar === 'photo'}>
          {value.photo ? <img src={value.photo} alt="" className="w-full h-full object-cover rounded-[inherit]" /> : <Camera size={24} style={{ color: 'var(--primary)' }} />}
        </button>
        {list.map((a) => (
          <button type="button" key={a.id} className={`select-card !p-2 text-3xl w-14 h-14 flex items-center justify-center ${value.avatar === a.id ? 'on' : ''}`} onClick={() => onChange({ avatar: a.id })} aria-label={`דמות ${a.id}`} aria-pressed={value.avatar === a.id}>
            {a.e}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className="btn btn-ghost !min-h-0 !py-1.5 text-sm" onClick={() => input.current.click()}>
          <Camera size={16} /> {value.photo ? 'החלף תמונה' : 'העלה תמונה שלי'}
        </button>
        {value.photo && (
          <button type="button" className="btn btn-ghost !min-h-0 !py-1.5 text-sm" onClick={() => onChange({ photo: null, avatar: value.avatar === 'photo' ? 'fox' : value.avatar })}>
            <Trash2 size={16} /> הסר תמונה
          </button>
        )}
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={upload} data-testid="avatar-upload" />
      </div>
      {err && <p className="text-sm" style={{ color: 'var(--danger)' }}>{err}</p>}
      <p className="text-xs muted">🔒 התמונה נשמרת רק במכשיר הזה ולא נשלחת לאף שרת.</p>
      <label className="block">
        <span className="font-semibold block mb-1">כינוי במשחק <span className="muted font-normal text-sm">(לא חובה)</span></span>
        <input className="input" value={value.nickname || ''} maxLength={18} placeholder="למשל: מלך השברים, NinjaMath..." onChange={(e) => onChange({ nickname: e.target.value })} />
      </label>
    </div>
  );
}
