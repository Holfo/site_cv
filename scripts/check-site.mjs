import fs from 'node:fs';
import path from 'node:path';

const htmlPath = path.resolve('index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const errors = [];
const warnings = [];

// 1. Essential metadata & document language
if (!/<html[^>]+lang=["']fr["']/i.test(html)) {
  errors.push('Balise <html lang="fr"> manquante.');
}
if (!/<meta[^>]+charset=["']UTF-8["']/i.test(html)) {
  errors.push('Meta charset UTF-8 manquante.');
}
if (!/<meta[^>]+name=["']viewport["']/i.test(html)) {
  errors.push('Meta viewport manquante.');
}
if (!/<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(html)) {
  warnings.push('Meta description absente ou vide.');
}
if (!/<title>[^<]+<\/title>/i.test(html)) {
  errors.push('Balise <title> absente ou vide.');
}

// 2. JSON-LD syntax check
const jsonLdMatches = [
  ...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi),
];
if (jsonLdMatches.length === 0) {
  warnings.push('Aucun bloc JSON-LD trouvé.');
} else {
  jsonLdMatches.forEach((match, idx) => {
    try {
      const data = JSON.parse(match[1]);
      if (!data['@context'] || !data['@type']) {
        warnings.push(`Bloc JSON-LD #${idx + 1} : @context ou @type manquant.`);
      }
    } catch (err) {
      errors.push(`Bloc JSON-LD #${idx + 1} invalide : ${err.message}`);
    }
  });
}

// 3. Duplicate IDs check
const idCounts = new Map();
for (const match of html.matchAll(/\bid=["']([^"']+)["']/g)) {
  const id = match[1];
  idCounts.set(id, (idCounts.get(id) || 0) + 1);
}
for (const [id, count] of idCounts.entries()) {
  if (count > 1) {
    errors.push(`ID dupliqué détecté : "#${id}" (${count} occurrences).`);
  }
}

// 4. Internal anchor links (#id) check
for (const match of html.matchAll(/\bhref=["']#([^"']+)["']/g)) {
  const target = match[1];
  if (target && !idCounts.has(target)) {
    errors.push(`Lien interne cassé : href="#${target}" ne correspond à aucun id.`);
  }
}

// 5. Images must have alt attribute
for (const match of html.matchAll(/<img\b[^>]*>/gi)) {
  if (!/\balt\s*=/i.test(match[0])) {
    errors.push(`Balise <img> sans attribut alt : ${match[0].slice(0, 80)}`);
  }
}

// 6. Security: target="_blank" should have rel="noopener"
for (const match of html.matchAll(/<a\b[^>]*target=["']_blank["'][^>]*>/gi)) {
  if (!/\brel=["'][^"']*noopener[^"']*["']/i.test(match[0])) {
    warnings.push(`Lien target="_blank" sans rel="noopener" : ${match[0].slice(0, 80)}`);
  }
}

// 7. Required local entry & public asset files
for (const rel of [
  'public/theme-init.js',
  'public/og-image.png',
  'public/titouan-rigal.vcf',
  'src/main.js',
]) {
  if (!fs.existsSync(path.resolve(rel))) {
    errors.push(`Fichier requis manquant : ${rel}`);
  }
}

// 8. Canonical & OpenGraph image metadata checks
if (!/<link[^>]+rel=["']canonical["'][^>]+href=["']https:\/\//i.test(html)) {
  warnings.push('Balise <link rel="canonical"> absente ou invalide.');
}
if (!/<meta[^>]+property=["']og:image["'][^>]+content=["']https:\/\//i.test(html)) {
  warnings.push('Meta og:image absente ou invalide.');
}
if (/\b50 semaines?\b/i.test(html)) {
  warnings.push(
    'Mention potentiellement incohérente de "50 semaines" (préférer "45 sem. validées + 5 sem. S6").'
  );
}

if (warnings.length > 0) {
  console.warn(`⚠️  ${warnings.length} avertissement(s) :`);
  for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
  console.error(`❌ ${errors.length} erreur(s) structurelle(s) :`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `✅ Vérification structurelle OK (${idCounts.size} IDs uniques, ${jsonLdMatches.length} JSON-LD valide(s)).`
);
