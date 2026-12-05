// Rebuild the Russian and English versions of the static public sections.
// Run: node scripts/generate-section-locales.mjs [--check]
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const origin="https://nyar7ath0tep.pp.ua";
const common=[
  [
    "До вмісту",
    "К содержанию",
    "Skip to content"
  ],
  [
    "Nyarłathøtep: головне",
    "Nyarłathøtep: визитка",
    "Nyarłathøtep: home"
  ],
  [
    "Відкрити меню",
    "Открыть меню",
    "Open menu"
  ],
  [
    "Основна навігація",
    "Основная навигация",
    "Main navigation"
  ],
  [
    "Головне",
    "Главное",
    "Latest"
  ],
  [
    "Персона",
    "Персона",
    "Persona"
  ],
  [
    "Ідеї",
    "Идеи",
    "Ideas"
  ],
  [
    "Практика",
    "Практика",
    "Practice"
  ],
  [
    "Думки",
    "Мысли",
    "Thoughts"
  ],
  [
    "Цитати",
    "Цитаты",
    "Quotes"
  ],
  [
    "Контакти",
    "Контакты",
    "Contact"
  ],
  [
    "Підтримка",
    "Поддержка",
    "Support"
  ]
];
const languageLabels={
  "uk": [
    "Мова сторінки",
    "Українська",
    "Русский",
    "English",
    "Українська версія",
    "Російська версія",
    "Англійська версія",
    "Українською"
  ],
  "ru": [
    "Язык страницы",
    "Українська",
    "Русский",
    "English",
    "Украинская версия",
    "Русская версия",
    "Английская версия",
    "На украинском"
  ],
  "en": [
    "Page language",
    "Українська",
    "Русский",
    "English",
    "Ukrainian version",
    "Russian version",
    "English version",
    "In Ukrainian"
  ]
};
const dictionary={
  "persona": [
    [
      "Nyarłathøtep: філософ, психолог і автор проєкту з практичної філософії.",
      "Nyarłathøtep: философ, психолог и автор проекта по практической философии.",
      "Nyarłathøtep: philosopher, psychologist, and creator of a project in practical philosophy."
    ],
    [
      "ПРО АВТОРА",
      "ОБ АВТОРЕ",
      "ABOUT THE AUTHOR"
    ],
    [
      "Чорно-білий портрет Nyarłathøtep",
      "Чёрно-белый портрет Nyarłathøtep",
      "Black-and-white portrait of Nyarłathøtep"
    ],
    [
      "Філософ · Психолог",
      "Философ · Психолог",
      "Philosopher · Psychologist"
    ],
    [
      "Мене цікавить не лише те, що сталося, а й те, чому я побачив це саме так.",
      "Меня интересует не только то, что произошло, но и то, почему я увидел это именно так.",
      "I’m interested not only in what happened, but also in why I saw it the way I did."
    ],
    [
      "Попередній досвід визначає, що ми помічаємо. Тому я не приховую, звідки дивлюся, але й не плутаю власне враження з фактом.",
      "Прошлый опыт определяет, что мы замечаем. Поэтому я не скрываю, с какой точки зрения смотрю, но и не путаю собственное впечатление с фактом.",
      "Past experience shapes what we notice. I make my vantage point explicit, but I don’t mistake my impression for a fact."
    ],
    [
      "Про філософське гонзо",
      "О философском гонзо",
      "About philosophical gonzo"
    ],
    [
      "Філософське гонзо",
      "Философское гонзо",
      "Philosophical gonzo"
    ],
    [
      "Я починаю з особистого досвіду, а не з готового висновку. Іноді він підтверджує думку, іноді змушує переписати її з нуля. Тут є місце для обох випадків.",
      "Я начинаю с личного опыта, а не с готового вывода. Иногда он подтверждает мысль, иногда заставляет переписать её с нуля. Здесь есть место для обоих случаев.",
      "I start with personal experience, not a conclusion decided in advance. Sometimes experience confirms an idea; sometimes it forces me to rewrite it from scratch. There’s room for both here."
    ],
    [
      "Чому 7 і 0",
      "Почему 7 и 0",
      "Why 7 and 0"
    ],
    [
      "Нуль у моєму хендлі означає «Теорію Нічого». Це точка відліку, а не восьма ідея. Сімка позначає сім ідей, які йдуть після неї.",
      "Ноль в моём хэндле означает «Теорию Ничего». Это точка отсчёта, а не восьмая идея. Семёрка обозначает семь идей, которые идут после неё.",
      "The zero in my handle stands for the Theory of Nothing. It’s a starting point, not an eighth idea. The seven stands for the seven ideas that follow."
    ],
    [
      "Перейти до ідей",
      "Перейти к идеям",
      "Explore the ideas"
    ]
  ],
  "contacts": [
    [
      "Пошта та офіційні профілі Nyarłathøtep.",
      "Почта и официальные профили Nyarłathøtep.",
      "Email and official profiles for Nyarłathøtep."
    ],
    [
      "ЗВ’ЯЗОК",
      "СВЯЗЬ",
      "GET IN TOUCH"
    ],
    [
      "Ідеї, публікації та співпраця.",
      "Идеи, публикации и сотрудничество.",
      "Ideas, publications, and collaboration."
    ],
    [
      "Електронна пошта",
      "Электронная почта",
      "Email"
    ],
    [
      "Коротко розкажіть, про що хочете поговорити.",
      "Коротко расскажите, о чём хотите поговорить.",
      "A short note about what you’d like to discuss is enough."
    ],
    [
      "Написати листа",
      "Написать письмо",
      "Send an email"
    ],
    [
      "Скопіювати адресу",
      "Скопировать адрес",
      "Copy address"
    ],
    [
      "Де ще мене знайти",
      "Где ещё меня найти",
      "Elsewhere on the web"
    ],
    [
      "Соцмережі",
      "Соцсети",
      "Social media"
    ],
    [
      "Канали",
      "Каналы",
      "Channels"
    ],
    [
      "Публікації та проєкти",
      "Публикации и проекты",
      "Publications and projects"
    ],
    [
      "До візитки",
      "На визитку",
      "Back to the visiting card"
    ],
    [
      "Адресу скопійовано.",
      "Адрес скопирован.",
      "Address copied."
    ],
    [
      "Скопіюйте адресу вручну.",
      "Скопируйте адрес вручную.",
      "Copy the address manually."
    ]
  ],
  "support": [
    [
      "Як підтримати авторський проєкт Н’ярлатхотепа.",
      "Как поддержать авторский проект Ньярлатхотепа.",
      "How to support Nyarłathøtep’s independent project."
    ],
    [
      "ДОНАТИ",
      "ДОНАТЫ",
      "DONATIONS"
    ],
    [
      "Підтримайте роботу над текстами й сайтом.",
      "Поддержите работу над текстами и сайтом.",
      "Support the writing and the work that goes into this site."
    ],
    [
      "Посилання для донату",
      "Ссылка для доната",
      "Donation link"
    ],
    [
      "Посилання ще не додано.",
      "Ссылка пока не добавлена.",
      "No link has been added yet."
    ],
    [
      "СПОСІБ",
      "СПОСОБ",
      "METHOD"
    ],
    [
      "Банківський переказ",
      "Банковский перевод",
      "Bank transfer"
    ],
    [
      "Реквізити ще не додано.",
      "Реквизиты пока не добавлены.",
      "Transfer details have not been added yet."
    ],
    [
      "Поки що можна",
      "Пока можно",
      "In the meantime, you can"
    ],
    [
      "зв’язатися з автором",
      "связаться с автором",
      "contact the author"
    ],
    [
      "або поділитися",
      "или поделиться",
      "or share"
    ],
    [
      "ідеями проєкту",
      "идеями проекта",
      "the ideas behind the project"
    ]
  ],
  "practice": [
    [
      "Приватна практика: культура думки, архітектура сенсу та інженерія знання.",
      "Частная практика: культура мысли, архитектура смысла и инженерия знания.",
      "Private practice: culture of thought, architecture of meaning, and knowledge engineering."
    ],
    [
      "ПРИВАТНА ПРАКТИКА",
      "ЧАСТНАЯ ПРАКТИКА",
      "PRIVATE PRACTICE"
    ],
    [
      "Три робочі напрями. Формат і умови обговорюємо за запитом.",
      "Три направления работы. Формат и условия обсуждаем по запросу.",
      "Three areas of work. We’ll discuss the format and terms when you get in touch."
    ],
    [
      "Культура думки",
      "Культура мысли",
      "Culture of Thought"
    ],
    [
      "Архітектура сенсу",
      "Архитектура смысла",
      "Architecture of Meaning"
    ],
    [
      "Інженерія знання",
      "Инженерия знания",
      "Knowledge Engineering"
    ],
    [
      "Сформулювати запитання так, щоб стало видно його припущення. Відділити те, що ми спостерігали, від того, що встигли про це вирішити.",
      "Сформулировать вопрос так, чтобы стали видны его предпосылки. Отделить то, что мы наблюдали, от того, что уже успели об этом решить.",
      "Frame a question so its assumptions become visible. Separate what we observed from what we’ve already concluded about it."
    ],
    [
      "З’ясувати, як пов’язані наші поняття і де два однакові слова насправді означають різне. Знайти суперечності, які губляться за звичними формулюваннями.",
      "Выяснить, как связаны наши понятия и где одинаковые слова на деле означают разное. Найти противоречия, которые теряются за привычными формулировками.",
      "Work out how our concepts relate and where the same word is being used for different things. Find contradictions that familiar wording tends to hide."
    ],
    [
      "Зібрати нотатки, джерела й гіпотези так, щоб до міркування можна було повернутися, знайти його слабке місце й перевірити висновок.",
      "Собрать заметки, источники и гипотезы так, чтобы к рассуждению можно было вернуться, найти его слабое место и проверить вывод.",
      "Organize notes, sources, and hypotheses so you can retrace an argument, find its weak point, and test its conclusion."
    ],
    [
      "Обговорити запит",
      "Обсудить запрос",
      "Discuss your question"
    ]
  ],
  "ideas": [
    [
      "Нульова теза і сім ідей. Розгорніть пункт, щоб прочитати коротку витримку.",
      "Нулевой тезис и семь идей. Разверните пункт, чтобы прочитать короткое изложение.",
      "A starting thesis and seven ideas. Expand an item for a short overview."
    ],
    [
      "Теорія Нічого",
      "Теория Ничего",
      "Theory of Nothing"
    ],
    [
      "Крапля недосконалості",
      "Капля несовершенства",
      "A Drop of Imperfection"
    ],
    [
      "Боротьба за неіснування",
      "Борьба за несуществование",
      "The Struggle for Nonexistence"
    ],
    [
      "П’ята сила всесвіту",
      "Пятая сила Вселенной",
      "The Fifth Force of the Universe"
    ],
    [
      "Ефективне неробство",
      "Эффективное безделье",
      "Effective Idleness"
    ],
    [
      "Ніхто Великий",
      "Никто Великий",
      "Nobody the Great"
    ],
    [
      "Кінець світу",
      "Конец света",
      "The End of the World"
    ],
    [
      "Безумство",
      "Безумие",
      "Madness"
    ],
    [
      "Небуття немає. Початок теорії й усього, що вона пояснює.",
      "Небытия нет. Начало теории и всего, что она объясняет.",
      "There is no nonbeing. The starting point of the theory and of everything it explains."
    ],
    [
      "Небуття немає. Якщо теорія претендує пояснити все, вона має виходити з того ж начала, з якого походить усе, що вона пояснює. Один із її методів: з’ясувати, без чого річ перестає бути собою. Наприклад, об’єкт без протонів не є атомом.",
      "Небытия нет. Если теория претендует на объяснение всего, она должна исходить из того же начала, из которого происходит всё, что она объясняет. Один из её методов: выяснить, без чего вещь перестаёт быть собой. Например, объект без протонов не является атомом.",
      "There is no nonbeing. If a theory claims to explain everything, it must begin where everything it explains begins. One of its methods is to ask what a thing cannot do without and still be itself. An object without protons, for instance, is not an atom."
    ],
    [
      "Як кривизна задає міру.",
      "Как кривизна задаёт меру.",
      "How curvature sets the measure."
    ],
    [
      "А що, як кривизна не порушує готовий порядок, а задає, що в ньому вважати рівним? Це філософська гіпотеза про гіперсиметрію: те, що на одному рівні виглядає як відхилення, на іншому може визначати саму симетрію.",
      "А что, если кривизна не нарушает готовый порядок, а задаёт, что в нём считать ровным? Это философская гипотеза о гиперсимметрии: то, что на одном уровне выглядит как отклонение, на другом может определять саму симметрию.",
      "What if curvature doesn’t disrupt a pre-existing order, but determines what counts as straight within it? This is a philosophical hypothesis about hypersymmetry: what looks like a deviation at one level may define symmetry at another."
    ],
    [
      "Що означає перестати бути?",
      "Что значит перестать быть?",
      "What does it mean to cease to be?"
    ],
    [
      "Коли щось зникає, чи справді воно припиняє існувати, чи лише перестає бути тим, чим було?",
      "Когда что-то исчезает, действительно ли оно перестаёт существовать или лишь перестаёт быть тем, чем было?",
      "When something disappears, does it really cease to exist, or does it only cease to be what it was?"
    ],
    [
      "Квантувати математичну основу?",
      "Квантовать математическую основу?",
      "Can the mathematical foundation be quantized?"
    ],
    [
      "Що, як квантовий опис треба починати не з готового простору, а із самої математичної структури? Чи можна було б тоді з одного начала отримати простір і описати чотири відомі фізичні взаємодії? Це дослідницьке питання, а не твердження про відкриття нової сили.",
      "Что, если квантовое описание нужно начинать не с готового пространства, а с самой математической структуры? Можно ли тогда из одного начала получить пространство и описать четыре известные физические взаимодействия? Это исследовательский вопрос, а не заявление об открытии новой силы.",
      "What if a quantum description ought to start with mathematical structure itself, rather than with space already in place? Could one starting point then yield space and describe the four known physical interactions? This is a research question, not a claim to have discovered a new force."
    ],
    [
      "Коли бездіяльність стає рішенням?",
      "Когда бездействие становится решением?",
      "When does inaction become a decision?"
    ],
    [
      "Коли відмова діяти дає кращий результат, а коли вона лише відкладає рішення?",
      "Когда отказ действовать даёт лучший результат, а когда лишь откладывает решение?",
      "When does choosing not to act lead to a better outcome, and when does it merely postpone a decision?"
    ],
    [
      "Що лишається від величі без імені?",
      "Что остаётся от величия без имени?",
      "What remains of greatness without a name?"
    ],
    [
      "Що лишається від величі, якщо прибрати ім’я, статус і чужу оцінку?",
      "Что остаётся от величия, если убрать имя, статус и чужую оценку?",
      "What is left of greatness if you take away name, status, and the judgment of others?"
    ],
    [
      "Кінець порядку, не планети.",
      "Конец порядка, а не планеты.",
      "The end of an order, not of the planet."
    ],
    [
      "Не знищення планети, а кінець устрою, який ми звикли називати світом. Ідея про одночасну зміну політичного, економічного, суспільного й культурного порядку без катастрофи.",
      "Не уничтожение планеты, а конец уклада, который мы привыкли называть миром. Идея об одновременной смене политического, экономического, общественного и культурного порядка без катастрофы.",
      "Not the destruction of the planet, but the end of the arrangements we’ve come to call the world. The idea is that the political, economic, social, and cultural order could all change without catastrophe."
    ],
    [
      "А що, як світ простіший за розум?",
      "А что, если мир проще разума?",
      "What if the world is simpler than the mind?"
    ],
    [
      "А що, як Всесвіт простіший за уявлення, якими ми намагаємося його пояснити?",
      "А что, если Вселенная проще представлений, которыми мы пытаемся её объяснить?",
      "What if the universe is simpler than the ideas we use to explain it?"
    ],
    [
      "Від ідей до есе й нотаток: «Думки»",
      "От идей к эссе и заметкам: «Мысли»",
      "From ideas to essays and notes: Thoughts"
    ],
    [
      "Перейти до ідеї",
      "Перейти к идее",
      "Jump to an idea"
    ],
    [
      "Сім ідей",
      "Семь идей",
      "Seven ideas"
    ]
  ],
  "quotes": [
    [
      "Авторські афоризми Н’ярлатхотепа.",
      "Авторские афоризмы Ньярлатхотепа.",
      "Aphorisms by Nyarłathøtep."
    ],
    [
      "АФОРИЗМИ",
      "АФОРИЗМЫ",
      "APHORISMS"
    ],
    [
      "Один слайд, одна фраза.",
      "Один слайд, одна фраза.",
      "One slide, one line."
    ],
    [
      "Небуття немає.",
      "Небытия нет.",
      "There is no nonbeing."
    ],
    [
      "Теорія Нічого",
      "Теория Ничего",
      "Theory of Nothing"
    ],
    [
      "Україні потрібні не вибори, а вибір, який змінить усе.",
      "Украине нужны не выборы, а выбор, который изменит всё.",
      "What Ukraine needs is not elections, but a choice that changes everything."
    ],
    [
      "Виховай свої питання правильно, інакше вони потраплять у компанію поганих відповідей.",
      "Воспитай свои вопросы правильно, иначе они попадут в компанию плохих ответов.",
      "Raise your questions well, or they’ll fall in with bad answers."
    ],
    [
      "Розбірливість у відповідях — ознака благородних запитань.",
      "Разборчивость в ответах — признак благородных вопросов.",
      "Being discerning about answers is the mark of a noble question."
    ],
    [
      "Попередня цитата",
      "Предыдущая цитата",
      "Previous quote"
    ],
    [
      "Наступна цитата",
      "Следующая цитата",
      "Next quote"
    ]
  ]
};
function linkPath(page,code){return code==="uk"?"/"+page:"/"+code+"/"+page+"/"}

function addAlternates(html,page){
 const links=["uk","ru","en","x-default"].map(code=>'    <link rel="alternate" hreflang="'+code+'" href="'+origin+linkPath(page,code==="x-default"?"uk":code)+'">').join("\n");
 const canon=/<link rel="canonical" href="[^"]+">/;
 if(!canon.test(html))throw Error("Missing canonical: "+page);
 return html.replace(canon,tag=>tag+"\n"+links);
}

function picker(html,page,code){
 const labels=languageLabels[code], section=/<nav class="card-language-switcher"[^>]*>[\s\S]*?<\/nav>/;
 if(!section.test(html))throw Error("Missing picker: "+page);
 return html.replace(section,block=>block.replace(/<nav class="card-language-switcher"[^>]*>/,'<nav class="card-language-switcher" aria-label="'+labels[0]+'">').replace(/<a\b([^>]*\bhreflang="(uk|ru|en)"[^>]*)>/g,(_a,_attrs,target)=>{
   const i=["uk","ru","en"].indexOf(target);
   return '<a href="'+linkPath(page,target)+'" lang="'+target+'" hreflang="'+target+'" aria-label="'+labels[i+1]+'" title="'+labels[i+4]+'"'+(code===target?' aria-current="page"':'')+'>';
 }));
}

function ukPage(html,page){return addAlternates(picker(html,page,"uk"),page)}

function translatePage(source,page,code,pages){
 const i=code==="ru"?1:2, pairs=[...common,...dictionary[page]], lookup=new Map(pairs.map(row=>[row[0],row[i]]));
 const wordChoices=[...lookup.keys()].sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"));
 for(const [from] of dictionary[page])if(!source.includes(from))throw Error("Primary text changed: "+page+" "+from);
 const own=linkPath(page,code), labels=languageLabels[code];
 let html=source.replace('<html lang="uk">','<html lang="'+code+'">')
  .replace(new RegExp(wordChoices.join("|"),"gu"),text=>lookup.get(text))
  .replace(/<link rel="canonical" href="[^"]+">/,'<link rel="canonical" href="'+origin+own+'">')
  .replace(/<meta property="og:url" content="[^"]+">/,'<meta property="og:url" content="'+origin+own+'">')
  .replace(/<script[^>]+data-site-section="[^"]+"[^>]*><\/script>\r?\n?/g,"")
  .replace(/((?:src|href)=")\.\/assets\//g,"$1/assets/")
  .replace(/<a([^>]+)href="((?:\.\/|\/)[^"#?]+)"([^>]*)>/g,(all,before,target,after)=>{
    if(/\bhreflang=/.test(before+after))return all;
    const route=target.replace(/^\.\//,"/").replace(/\.html$/,"").replace(/\/$/,"");
    if(route.startsWith("/assets/")||route.startsWith("/api/"))return all;
    const clean=route==="/index"||route===""?"/":route, path=clean.slice(1);
    const localized=clean==="/"?"/"+code+"/":pages.has(path)?linkPath(path,code):null;
    if(localized)return "<a"+before+'href="'+localized+'"'+after+">";
    if(/^[a-z][a-z0-9/-]*$/.test(path)){
      return "<a"+before+'href="'+clean+'"'+after+' hreflang="uk"'+(/\btitle=/.test(before+after)?"":' title="'+labels[7]+'"')+">";
    }
    return all;
  });
 if(page==="quotes")html=html.replace("</body>",'<script defer src="/assets/js/quotes.js"></script>\n</body>');
 return addAlternates(picker(html,page,code),page);
}
const root = new URL('../', import.meta.url);
const check = process.argv.includes('--check');
const pages = new Set(Object.keys(dictionary));
for (const page of pages) {
  const source = (await readFile(new URL(page+'.html',root),'utf8')).replace(/^    <link rel="alternate" hreflang="[^"]+" href="[^"]+">\r?\n/gm,'');
  for (const code of ['ru','en']) {
    const dir=new URL(code+'/'+page+'/',root), path=new URL('index.html',dir);
    const html=translatePage(source,page,code,pages);
    if (check) {
      if(await readFile(path,'utf8')!==html)throw Error('Stale localized page: '+code+'/'+page);
    } else { await mkdir(dir,{recursive:true}); await writeFile(path,html); }
  }
}
