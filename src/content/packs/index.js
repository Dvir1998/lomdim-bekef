// All topic packs. To add a topic: write a pack in one of these files (format in ../format.js) and run `npm run test:content`.
import mathHebrew from './math-hebrew.js';
import langLitBible from './lang-lit-bible.js';
import society from './society.js';
import scienceTech from './science-tech.js';
import aiCsArabic from './ai-cs-arabic.js';

export default [...mathHebrew, ...langLitBible, ...society, ...scienceTech, ...aiCsArabic];
