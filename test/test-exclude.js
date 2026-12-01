/**
 * manifest.json > content_scripts[0].exclude_matches denetimi.
 *
 * Chrome eşleme kuralları (developer.chrome.com/docs/extensions/develop/concepts/match-patterns):
 *   - şema `*` yalnız http ve https ile eşleşir;
 *   - host `*.ornek.com` hem ornek.com'u hem tüm alt alan adlarını kapsar;
 *   - yoldaki `*` herhangi bir dizgeyle (eğik çizgi dahil) eşleşir;
 *   - port eşlemeye girmez.
 * Bu dosya o kuralları uygular; aynı örnekler gerçek Chrome'da da denendi
 * (RAPOR-banka-dislama.md).
 *
 *   node test/test-exclude.js
 */
const fs = require('fs');
const path = require('path');

const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'manifest.json'), 'utf8'));
const cs = manifest.content_scripts[0];
const excludes = cs.exclude_matches;

let fail = 0;
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label} → ${JSON.stringify(actual)}${ok ? '' : `  (beklenen: ${JSON.stringify(expected)})`}`);
};

function parsePattern(p) {
  const m = /^(\*|https?):\/\/(\*|\*\.[^/*]+|[^/*]+)(\/.*)$/.exec(p);
  if (!m) return null;
  return { scheme: m[1], host: m[2], path: m[3] };
}

function globToRegex(glob) {
  return new RegExp('^' + glob.split('*').map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$');
}

function matches(pattern, url) {
  const p = parsePattern(pattern);
  const u = new URL(url);
  const scheme = u.protocol.slice(0, -1);
  if (p.scheme === '*' ? !['http', 'https'].includes(scheme) : p.scheme !== scheme) return false;
  const host = u.hostname;
  if (p.host !== '*') {
    if (p.host.startsWith('*.')) {
      const base = p.host.slice(2);
      if (host !== base && !host.endsWith('.' + base)) return false;
    } else if (host !== p.host) {
      return false;
    }
  }
  return globToRegex(p.path).test(u.pathname + u.search);
}

const excluded = (url) => excludes.some((p) => matches(p, url));

console.log('--- desen biçimi ---');
check('content_scripts.matches', cs.matches, ['<all_urls>']);
check('tüm desenler geçerli', excludes.filter((p) => !parsePattern(p)), []);
check('tekrar eden desen yok', excludes.filter((p, i) => excludes.indexOf(p) !== i), []);
check('ölü desen bankasi.com.tr yok', excludes.filter((p) => /:\/\/(\*\.)?bankasi\.com\.tr\//.test(p)), []);

console.log('--- değişmemesi gerekenler ---');
check('permissions', manifest.permissions, ['storage', 'alarms', 'activeTab']);
check('host_permissions', manifest.host_permissions, [
  'https://api.frankfurter.dev/*',
  'https://open.er-api.com/*',
  'https://cdn.jsdelivr.net/*',
]);
check('ilk 9 dışlama (banka dışı) aynen', excludes.slice(0, 9), [
  '*://mail.google.com/*',
  '*://*.gmail.com/*',
  '*://docs.google.com/*',
  '*://drive.google.com/*',
  '*://calendar.google.com/*',
  '*://*.slack.com/*',
  '*://*.notion.so/*',
  '*://*.figma.com/*',
  '*://github.com/*',
]);

console.log('--- dışlanması gerekenler (ana sayfa + internet şubesi) ---');
const MUST_EXCLUDE = [
  // Kabul ölçütündeki dokuz banka
  'https://www.ziraatbank.com.tr/tr',
  'https://bireysel.ziraatbank.com.tr/',
  'https://www.ziraat.com.tr/',
  'https://www.halkbank.com.tr/',
  'https://sube.halkbank.com.tr/',
  'https://www.vakifbank.com.tr/tr',
  'https://subesiz.vakifbank.com.tr/bireysel/login/sifre',
  'https://www.yapikredi.com.tr/',
  'https://internetsube.yapikredi.com.tr/',
  'https://www.qnb.com.tr/',
  'https://internetsubesi.qnb.com.tr/',
  'https://www.qnbfinansbank.com/',
  'https://www.denizbank.com/',
  'https://acikdeniz.denizbank.com/',
  'https://www.garantibbva.com.tr/',
  'https://sube.garantibbva.com.tr/',
  'https://www.isbank.com.tr/',
  'https://www.isbank.com.tr/Internet/index.aspx',
  'https://www.akbank.com/',
  'https://internetsubesi.akbank.com/',
  // Alan adının kökü (www olmadan) ve http
  'http://ziraatbank.com.tr/',
  'https://akbank.com/',
  // Diğer mevduat bankaları
  'https://internetsubesi.ing.com.tr/',
  'https://internet.hsbc.com.tr/',
  'https://esube.teb.com.tr/',
  'https://www.cepteteb.com.tr/',
  'https://internetsubesi.enpara.com/Login/LoginPage.aspx',
  'https://internetsubesi.on.com.tr/',
  'https://sube.sekerbank.com.tr/',
  'https://internetsubesi.fibabanka.com.tr/',
  'https://online.alternatifbank.com.tr/',
  'https://isube.anadolubank.com.tr/',
  'https://www.odeabank.com.tr/',
  'https://isube.tbank.com.tr/',
  'https://sube.turkticaretbankasi.com.tr/',
  'https://www.ziraatdinamik.com.tr/tr/kendim-icin',
  'https://country.db.com/turkey/index?language_id=1',
  'https://www.jpmorgan.com/TR/tr/about-us',
  'https://imi.intesasanpaolo.com/it/chi-siamo/presenza-globale/mondo/istanbul/',
  'https://www.tu.bk.mufg.jp/',
  // Katılım bankaları
  'https://internetsube.kuveytturk.com.tr/',
  'https://esube.albaraka.com.tr/',
  'https://internetsube.turkiyefinans.com.tr/',
  'https://isube.vakifkatilim.com.tr/',
  'https://internetsube.ziraatkatilim.com.tr/',
  'https://isube.emlakkatilim.com.tr/',
  'https://internetsube.dunyakatilim.com.tr/',
  'https://hadi-web.tombank.com.tr/',
  'https://hayatfinans.com.tr/',
  'https://www.adilkatilim.com.tr/',
  'https://www.iktisatkatilim.com.tr/',
];
for (const url of MUST_EXCLUDE) check(`dışlanır ${url}`, excluded(url), true);

console.log('--- dışlanmaması gerekenler (alışveriş, Google Alışveriş) ---');
const MUST_RUN = [
  'https://www.trendyol.com/sr?q=kulaklik',
  'https://www.hepsiburada.com/ara?q=kulaklik',
  'https://www.amazon.com.tr/s?k=kulaklik',
  'https://www.n11.com/arama?q=kulaklik',
  'https://www.google.com/search?q=kulaklik&tbm=shop',
  'https://www.google.com.tr/search?q=kulaklik&udm=28',
  'https://shopping.google.com/',
  // Benzer adlı ama banka olmayan / kapsam dışı alan adları
  'https://www.hepsiburada.com/',
  'https://www.jpmorgan.com/global',
  'https://www.intesasanpaolo.com/',
  'https://www.db.com/',
  'https://www.ing.com/',
  'https://www.hsbc.com/',
];
for (const url of MUST_RUN) check(`çalışır ${url}`, excluded(url), false);

console.log(fail ? `\n${fail} hata` : '\nhepsi geçti');
process.exit(fail ? 1 : 0);
