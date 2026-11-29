// Original guide characters (3D renders made for this project). Each guide IS one teaching tone.
import roni from '../assets/chars/roni.webp';
import shira from '../assets/chars/shira.webp';
import ido from '../assets/chars/ido.webp';
import maya from '../assets/chars/maya.webp';
import tom from '../assets/chars/tom.webp';

export const GUIDES = [
  { id: 'roni', name: 'רוני', tone: 'cynical', img: roni, color: '#64748b', quote: 'אני רוני. אני יודע שהיית מעדיף טיקטוק. בוא נעשה את זה חד ושנון.', power: 'העוקץ של רוני', powerDesc: 'הומור יבש ועקיצות חביבות, אבל תמיד בצד שלך.' },
  { id: 'shira', name: 'שירה', tone: 'funny', img: shira, color: '#d97706', quote: 'אני שירה! איתי כל שיעור נהיה מם שאי אפשר לשכוח.', power: 'הצחוק של שירה', powerDesc: 'אנלוגיות מצחיקות ובדיחות שעוזרות לזכור.' },
  { id: 'ido', name: 'עידו', tone: 'pro', img: ido, color: '#2563eb', quote: 'אני עידו. בלי מריחות: מבינים, מתרגלים, מצליחים.', power: 'השיטה של עידו', powerDesc: 'הסבר מסודר וברור, צעד אחר צעד.' },
  { id: 'maya', name: 'מאיה', tone: 'story', img: maya, color: '#0d9488', quote: 'אני מאיה. כל נושא הוא מפה לאוצר, ואתה הגיבור של הסיפור.', power: 'המפה של מאיה', powerDesc: 'כל שיעור הופך להרפתקה ולמשימה.' },
  { id: 'tom', name: 'תום', tone: 'short', img: tom, color: '#ea580c', quote: 'תום. קצר. מהיר. יאללה.', power: 'הטורבו של תום', powerDesc: 'שתיים-שלוש נקודות, ויוצאים לדרך.' },
];

export const guideById = (id) => GUIDES.find((g) => g.id === id);
export const guideForTone = (tone) => GUIDES.find((g) => g.tone === tone) || GUIDES[2];
