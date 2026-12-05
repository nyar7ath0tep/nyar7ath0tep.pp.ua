// Regenerate /ru/ and /en/ from the Ukrainian source: node scripts/generate-card-locales.mjs
// Pass --check to detect stale generated pages without modifying them.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const origin = "https://nyar7ath0tep.pp.ua";
const languages = {
  "uk": {
    "path": "/",
    "locale": "uk_UA",
    "name": "Українська",
    "label": "Мова візитки",
    "note": ""
  },
  "ru": {
    "path": "/ru/",
    "locale": "ru_RU",
    "name": "Русский",
    "label": "Язык визитки",
    "note": "Если у записи пока нет перевода, доступен украинский оригинал."
  },
  "en": {
    "path": "/en/",
    "locale": "en_GB",
    "name": "English",
    "label": "Visiting card language",
    "note": "Posts without a translation are shown in the original Ukrainian."
  }
};
const flags = {
  "uk": "<path fill=\"#005bbb\" d=\"M0 0h30v20H0z\"/><path fill=\"#ffd500\" d=\"M0 10h30v10H0z\"/>",
  "ru": "<path fill=\"#fff\" d=\"M0 0h30v20H0z\"/><path fill=\"#1749ad\" d=\"M0 6.67h30v6.66H0z\"/><path fill=\"#d52b1e\" d=\"M0 13.33h30V20H0z\"/>",
  "en": "<path fill=\"#012169\" d=\"M0 0h30v20H0z\"/><path stroke=\"#fff\" stroke-width=\"5\" d=\"m0 0 30 20M30 0 0 20\"/><path stroke=\"#c8102e\" stroke-width=\"2\" d=\"m0 0 30 20M30 0 0 20\"/><path stroke=\"#fff\" stroke-width=\"7\" d=\"M15 0v20M0 10h30\"/><path stroke=\"#c8102e\" stroke-width=\"4\" d=\"M15 0v20M0 10h30\"/>"
};
const translations = {
  "ru": [
    [
      "Nyarłathøtep (@nyar7ath0tep) — авторський проєкт із практичної філософії. Ідеї, есе та практика: культура думки, архітектура сенсу й інженерія знання.",
      "Nyarłathøtep (@nyar7ath0tep) — авторский проект по практической философии. Идеи, эссе и практика: культура мысли, архитектура смысла и инженерия знания."
    ],
    [
      "Практична філософія",
      "Практическая философия"
    ],
    [
      "Практична психологія",
      "Практическая психология"
    ],
    [
      "Цифрова персона та авторський проєкт у сфері практичної філософії.",
      "Цифровая персона и авторский проект в области практической философии."
    ],
    [
      "Аватар Nyarłathøtep",
      "Аватар Nyarłathøtep"
    ],
    [
      "Досліджую, як ми мислимо, надаємо сенс досвіду й будуємо знання.",
      "Исследую, как мы мыслим, осмысляем опыт и строим знание."
    ],
    [
      "Філософ",
      "Философ"
    ],
    [
      "Психолог",
      "Психолог"
    ],
    [
      "Приватна практика",
      "Частная практика"
    ],
    [
      "Культура думки",
      "Культура мысли"
    ],
    [
      "Архітектура сенсу",
      "Архитектура смысла"
    ],
    [
      "Інженерія знання",
      "Инженерия знания"
    ],
    [
      "До вмісту",
      "К содержанию"
    ],
    [
      "Nyarłathøtep: головне",
      "Nyarłathøtep: визитка"
    ],
    [
      "Відкрити меню",
      "Открыть меню"
    ],
    [
      "Основна навігація",
      "Основная навигация"
    ],
    [
      "Про автора",
      "Об авторе"
    ],
    [
      "Контакти",
      "Контакты"
    ],
    [
      "Публікації та проєкти",
      "Публикации и проекты"
    ],
    [
      "Соціальні мережі",
      "Социальные сети"
    ],
    [
      "Профілі в соціальних мережах",
      "Профили в социальных сетях"
    ],
    [
      "Напрями практики",
      "Направления практики"
    ],
    [
      "Канали зв'язку",
      "Каналы связи"
    ],
    [
      "RSS: Думки",
      "RSS: «Думки» (на украинском)"
    ],
    [
      "Думки · Nyarłathøtep",
      "Думки · Nyarłathøtep (на украинском)"
    ],
    [
      ">Головне</a>",
      ">Главное</a>"
    ],
    [
      ">Персона</a>",
      ">Персона</a>"
    ],
    [
      ">Ідеї</a>",
      ">Идеи</a>"
    ],
    [
      ">Практика</a>",
      ">Практика</a>"
    ],
    [
      ">Думки</a>",
      ">Мысли</a>"
    ],
    [
      ">Цитати</a>",
      ">Цитаты</a>"
    ],
    [
      ">Підтримка</a>",
      ">Поддержка</a>"
    ]
  ],
  "en": [
    [
      "Nyarłathøtep (@nyar7ath0tep) — авторський проєкт із практичної філософії. Ідеї, есе та практика: культура думки, архітектура сенсу й інженерія знання.",
      "Nyarłathøtep (@nyar7ath0tep) is a personal project in practical philosophy. Ideas, essays, and practice: a culture of thought, an architecture of meaning, and knowledge engineering."
    ],
    [
      "Практична філософія",
      "Practical Philosophy"
    ],
    [
      "Практична психологія",
      "Practical Psychology"
    ],
    [
      "Цифрова персона та авторський проєкт у сфері практичної філософії.",
      "A digital persona and personal project in practical philosophy."
    ],
    [
      "Аватар Nyarłathøtep",
      "Portrait of Nyarłathøtep"
    ],
    [
      "Досліджую, як ми мислимо, надаємо сенс досвіду й будуємо знання.",
      "I explore how we think, make sense of experience, and build knowledge."
    ],
    [
      "Філософ",
      "Philosopher"
    ],
    [
      "Психолог",
      "Psychologist"
    ],
    [
      "Приватна практика",
      "Private practice"
    ],
    [
      "Культура думки",
      "Culture of Thought"
    ],
    [
      "Архітектура сенсу",
      "Architecture of Meaning"
    ],
    [
      "Інженерія знання",
      "Knowledge Engineering"
    ],
    [
      "До вмісту",
      "Skip to content"
    ],
    [
      "Nyarłathøtep: головне",
      "Nyarłathøtep: home"
    ],
    [
      "Відкрити меню",
      "Open menu"
    ],
    [
      "Основна навігація",
      "Main navigation"
    ],
    [
      "Про автора",
      "About the author"
    ],
    [
      "Контакти",
      "Contact"
    ],
    [
      "Публікації та проєкти",
      "Publications and projects"
    ],
    [
      "Соціальні мережі",
      "Social media"
    ],
    [
      "Профілі в соціальних мережах",
      "Social media profiles"
    ],
    [
      "Напрями практики",
      "Areas of practice"
    ],
    [
      "Канали зв'язку",
      "Channels"
    ],
    [
      "RSS: Думки",
      "RSS: Thoughts (in Ukrainian)"
    ],
    [
      "Думки · Nyarłathøtep",
      "Thoughts · Nyarłathøtep (in Ukrainian)"
    ],
    [
      ">Головне</a>",
      ">Latest</a>"
    ],
    [
      ">Персона</a>",
      ">Persona</a>"
    ],
    [
      ">Ідеї</a>",
      ">Ideas</a>"
    ],
    [
      ">Практика</a>",
      ">Practice</a>"
    ],
    [
      ">Думки</a>",
      ">Thoughts</a>"
    ],
    [
      ">Цитати</a>",
      ">Quotes</a>"
    ],
    [
      ">Підтримка</a>",
      ">Support</a>"
    ]
  ]
};


function renderSwitcher(code) {
  return '<nav class="card-language-switcher" aria-label="'+languages[code].label+'">\n'
    + Object.entries(languages).map(([lang, item]) =>
      '                <a href="'+item.path+'" lang="'+lang+'" hreflang="'+lang+'" aria-label="'+item.name+'" title="'+item.name+'"'+(code===lang?' aria-current="page"':'')+'><svg viewBox="0 0 30 20" width="21" height="14" aria-hidden="true" focusable="false">'+flags[lang]+'</svg></a>').join('\n')
    + '\n            </nav>';
}
function renderLocales(ukrainian) {
  const result = {};
  for (const code of ['ru', 'en']) {
    const lang = languages[code];
    let page = ukrainian.replace('<html lang="uk">','<html lang="'+code+'">');
    if (page === ukrainian) throw new Error('Missing primary language');
    const replacements = new Map(translations[code]);
    for (const from of replacements.keys()) if (!page.includes(from)) throw new Error('Ukrainian source changed: '+from);
    const alternatives = [...replacements.keys()].sort((a,b)=>b.length-a.length)
      .map(s=>s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    page = page.replace(new RegExp(alternatives.join('|'),'gu'),s=>replacements.get(s));
    const oldSwitcher = renderSwitcher('uk');
    if (!page.includes(oldSwitcher)) throw new Error('Language switcher is out of sync');
    page = page.replace(oldSwitcher, renderSwitcher(code));
    page = page
      .replace('rel="canonical" href="'+origin+'/"','rel="canonical" href="'+origin+lang.path+'"')
      .replace('property="og:url" content="'+origin+'/"','property="og:url" content="'+origin+lang.path+'"')
      .replace('property="og:locale" content="uk_UA"','property="og:locale" content="'+lang.locale+'"')
      .replace(/((?:src|href)=")\.\/assets\//g,'$1/assets/')
      .replace(/((?:src|href)=")\.\/([a-z]+)\.html"/g,(_,attr,file)=>attr+(file==='index'?lang.path:'/'+file)+'"');
    page = page.replace(/(<nav class="menu" id="main-navigation"[^>]*>)([\s\S]*?)(<\/nav>)/,
      (_all, open, links, close) => open+'<p class="card-locale-note">'+lang.note+'</p>'
        +links.replace(/<a href="\//g,'<a hreflang="uk" href="/')+close);
    page = page.replace(/(<script type="application\/ld\+json">)\s*([\s\S]*?)\s*(<\/script>)/,
      (_all, open, payload, close) => {
        const graph = JSON.parse(payload);
        const entry = graph['@graph'].find(entry => entry['@type'] === 'ProfilePage');
        entry['@id'] = origin+lang.path+'#profile';
        entry.url = origin+lang.path;
        entry.inLanguage = code;
        return open+'\n'+JSON.stringify(graph,null,2)+'\n'+close;
      });
    page = page.replace(/href="\/(persona|contacts|support|practice|ideas|quotes|activity|thoughts|topics)(?:\.html)?"/g,(_,section)=>'href="/'+code+'/'+section+'/"');
    page = page.replace(/<a hreflang="uk" href="\/(ru|en)\//g,'<a href="/$1/');
    page = page.replace(/href="\/(practice\/(?:kultura-dumky|arkhitektura-sensu|inzheneriia-znannia))"/g,(_,section)=>'href="/'+code+'/'+section+'/"');
    result[code] = page;
  }
  return result;
}

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const primary = await read('index.html');
const check = process.argv.includes('--check');
for (const [code, html] of Object.entries(renderLocales(primary))) {
  const path = code+'/index.html';
  if (check) {
    if (await read(path)!==html) throw new Error('Stale locale: '+path);
  } else {
    await mkdir(new URL(code+'/', root), { recursive: true });
    await writeFile(new URL(path, root), html);
  }
}
