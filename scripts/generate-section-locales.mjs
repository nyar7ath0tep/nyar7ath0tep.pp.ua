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
  ],
  [
    "Навігація між ідеями",
    "Навигация между идеями",
    "Navigate between ideas"
  ],
  [
    "Інші напрями практики",
    "Другие направления практики",
    "Other areas of practice"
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
  "practice": [
    ["Платна послуга","Платная услуга","Paid service"],
    ["Філософський розбір на замовлення","Философский разбор на заказ","Commission a philosophical analysis"],
    ["Ви приносите запитання, задум проєкту або гіпотезу. Я розбираю ваш запит за одним із трьох напрямів нижче й передаю письмовий результат.","Вы приносите вопрос, замысел проекта или гипотезу. Я разбираю ваш запрос по одному из трёх направлений ниже и передаю письменный результат.","Bring me a question, a project idea, or a hypothesis. I’ll work through it using one of the three approaches below and send you a written analysis."],
    ["Один конкретний запит","Один конкретный запрос","One specific brief"],
    ["Узгоджений обсяг роботи","Согласованный объём работы","An agreed scope of work"],
    ["Письмовий результат","Письменный результат","A written analysis"],
    ["Опишіть, із чим хочете розібратися. До початку роботи погодимо завдання, термін і вартість.","Опишите, с чем хотите разобраться. До начала работы согласуем задачу, срок и стоимость.","Tell me what you want to work through. We’ll agree on the scope, deadline, and fee before I begin."],
    ["Три напрями роботи","Три направления работы","Three approaches"],
    ["Після розбору:","После разбора:","What you take away:"],
    ["«Ходжу по колу. Як зрозуміти, у чому моє справжнє запитання?»","«Хожу по кругу. Как понять, в чём мой настоящий вопрос?»","“I’m going in circles. How do I figure out what I’m really asking?”"],
    ["«У мене є проєкт, але я втратив нитку. Заради чого я його роблю?»","«У меня есть проект, но я потерял нить. Ради чего я его делаю?»","“I have a project, but I’ve lost the thread. Why am I doing it?”"],
    ["«У мене є гіпотеза. Як відділити те, що я знаю, від того, що лише припускаю?»","«У меня есть гипотеза. Как отделить то, что я знаю, от того, что только предполагаю?»","“I have a hypothesis. How do I separate what I know from what I’m assuming?”"],
    ["Точніше запитання, явні припущення й один наступний крок.","Более точный вопрос, явные предположения и один следующий шаг.","A clearer question, explicit assumptions, and one next step."],
    ["Ясна мета проєкту й критерії, за якими можна вирішити, що в ньому залишити, змінити або відкласти.","Ясная цель проекта и критерии, по которым можно решить, что в нём оставить, изменить или отложить.","A clear purpose and criteria for deciding what to keep, change, or set aside."],
    ["Перелік тверджень із джерелами й план перевірки того, що поки лишається гіпотезою.","Список утверждений с источниками и план проверки того, что пока остаётся гипотезой.","A list of claims with their sources and a plan for testing what’s still a hypothesis."],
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
    ["Без Глузда Сімка","Бессмысленная семёрка","The Senseless Seven"],
    ["Пролог","Пролог","Prologue"],
    [
      "Сім ідей, які ставлять під сумнів те, що здається очевидним.",
      "Семь идей, которые ставят под сомнение то, что кажется очевидным.",
      "Seven ideas that question what seems obvious."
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
  ],
  "support": [
    ["Авторський проєкт","Авторский проект","Independent project"],
    ["Підтримка допомагає мені писати, перекладати тексти й розвивати сайт.","Поддержка помогает мне писать, переводить тексты и развивать сайт.","Your support helps me write, translate my work, and develop the site."],
    ["Що ви підтримуєте","Что вы поддерживаете","What your support makes possible"],
    ["Нові тексти","Новые тексты","New writing"],
    ["Переклади","Переводы","Translations"],
    ["Розвиток сайту","Развитие сайта","Site development"],
    ["Способи підтримки","Способы поддержки","Ways to support"],
    ["Добровільний внесок","Добровольный взнос","Voluntary contribution"],
    ["Банківський переказ","Банковский перевод","Bank transfer"],
    ["Криптогаманці","Криптокошельки","Crypto wallets"],
    ["Ще не підключено","Ещё не подключено","Not set up yet"],
    ["Перейти до PayPal","Перейти в PayPal","Open PayPal"],
    ["Реквізити для переказу","Реквизиты для перевода","Transfer details"],
    ["Виберіть актив","Выберите актив","Choose an asset"],
    ["Виберіть мережу","Выберите сеть","Choose a network"],
    ["Адреса гаманця","Адрес кошелька","Wallet address"],
    ["Копіювати адресу","Копировать адрес","Copy address"],
    ["Адресу скопійовано","Адрес скопирован","Address copied"],
    ["Перед переказом звірте мережу у своєму гаманці.","Перед переводом сверьте сеть в своём кошельке.","Check the network in your wallet before sending."],
    ["Адреса з’явиться після вибору активу й мережі.","Адрес появится после выбора актива и сети.","The address appears after you select an asset and network."],
    [
      "Як підтримати авторський проєкт Н’ярлатхотепа.",
      "Как поддержать авторский проект Ньярлатхотепа.",
      "How to support Nyarłathøtep’s independent project."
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
  "ideas/teoriia-nichoho": [
    ["Що може змінитися, а що має залишитися, щоб річ не перестала бути собою?","Что может измениться, а что должно остаться, чтобы вещь не перестала быть собой?","What can change, and what must remain, for a thing to still be itself?"],
    [
      "Теорія всього мала б починатися з того самого начала, з якого походить усе, що вона намагається пояснити. Це вимога до початку теорії, а не обіцянка, що одного речення…",
      "Теория всего должна начинаться с того же начала, из которого происходит всё, что она пытается объяснить. Это требование к началу теории…",
      "A theory of everything should begin where everything it seeks to explain begins. This is a requirement for the theory’s starting point…"
    ],
    [
      "Теорія Нічого",
      "Теория Ничего",
      "Theory of Nothing"
    ],
    [
      "0 · Вихідна теза",
      "0 · Исходный тезис",
      "0 · Starting thesis"
    ],
    [
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Крапля недосконалості",
      "Капля несовершенства",
      "A Drop of Imperfection"
    ],
    [
      "Теорія всього мала б починатися з того самого начала, з якого походить усе, що вона намагається пояснити. Це вимога до початку теорії, а не обіцянка, що одного речення вистачить для пояснення світу.",
      "Теория всего должна начинаться с того же начала, из которого происходит всё, что она пытается объяснить. Это требование к началу теории, а не обещание, что одного предложения хватит для объяснения мира.",
      "A theory of everything should begin where everything it seeks to explain begins. This is a requirement for the theory’s starting point, not a promise that one sentence can explain the world."
    ],
    [
      "Не порожнеча",
      "Не пустота",
      "Not emptiness"
    ],
    [
      "«Небуття немає» не означає, що десь існує особливий предмет на ім’я Ніщо. Коли ми кажемо «нічого немає в кімнаті», зазвичай маємо на увазі відсутність того, що шукали, а не відсутність кімнати, простору чи самого спостереження.",
      "«Небытия нет» не означает, что где-то существует особый предмет по имени Ничто. Когда мы говорим «в комнате ничего нет», обычно имеем в виду отсутствие того, что искали, а не отсутствие комнаты, пространства или самого наблюдения.",
      "“There is no nonbeing” does not mean that somewhere there is a special object called Nothing. When we say “there’s nothing in the room,” we usually mean that what we were looking for is absent, not that the room, space, or the act of observing is absent."
    ],
    [
      "Абсолютне небуття не варто уявляти порожнім місцем: місце вже було б чимось.",
      "Абсолютное небытие не стоит представлять пустым местом: место уже было бы чем-то.",
      "Absolute nonbeing should not be pictured as an empty place: a place would already be something."
    ],
    [
      "Тут важливо не зробити з заперечення причину, яка нібито щось створила. Ідея починається з іншого питання: які можливості лишаються, коли те, чого не може бути, виключено?",
      "Здесь важно не превращать отрицание в причину, которая якобы что-то создала. Идея начинается с другого вопроса: какие возможности остаются, когда исключено то, чего не может быть?",
      "The point is not to turn a negation into a cause that supposedly created something. The idea starts with a different question: what possibilities remain once we rule out what cannot be?"
    ],
    [
      "Визначати через неможливе",
      "Определять через невозможное",
      "Defining through impossibility"
    ],
    [
      "Річ можна описувати переліком властивостей. Можна запитати інакше: без чого вона перестає бути собою? Для атома показовий приклад — ядро без протонів не є ядром атома жодного хімічного елемента. Спосіб відокремити атом від неатома не вичерпує його фізики, але дає необхідну межу.",
      "Вещь можно описать перечнем свойств. Можно спросить иначе: без чего она перестаёт быть собой? Для атома показателен такой пример: ядро без протонов не является ядром атома ни одного химического элемента. Способ отличить атом от неатома не исчерпывает его физику, но задаёт необходимую границу.",
      "You can describe a thing by listing its properties. Or you can ask what it cannot do without and still be itself. An atom is a useful example: a nucleus without protons is not the nucleus of an atom of any chemical element. This distinction does not exhaust the physics of atoms, but it draws a necessary boundary."
    ],
    [
      "Цей прийом корисний там, де перелік усіх допустимих варіантів був би довгим. Проте необхідна умова не обов’язково достатня: з того, що без певної ознаки річ неможлива, не випливає, що самої ознаки досить.",
      "Этот приём полезен там, где перечень всех допустимых вариантов был бы длинным. Однако необходимое условие не обязательно достаточно: из того, что без определённого признака вещь невозможна, не следует, что самого признака достаточно.",
      "This approach is useful when a list of all the admissible cases would be long. But a necessary condition is not always sufficient: the fact that something cannot exist without a feature does not mean that feature is enough on its own."
    ],
    [
      "Від тези до теорії",
      "От тезиса к теории",
      "From thesis to theory"
    ],
    [
      "Фраза про небуття задає онтологічний початок. Визначення через неможливе задає метод роботи. Це різні твердження, і перше не доводить другого саме по собі. Відкрите завдання — показати, чи можна з такого початку послідовно вивести щось більше, ніж загальний спосіб ставити питання.",
      "Фраза о небытии задаёт онтологическое начало. Определение через невозможное задаёт метод работы. Это разные утверждения, и первое само по себе не доказывает второго. Открытая задача: показать, можно ли из такого начала последовательно вывести нечто большее, чем общий способ задавать вопросы.",
      "The statement about nonbeing gives us an ontological starting point. Defining through impossibility gives us a method. These are different claims, and the first does not by itself prove the second. The open task is to show whether this starting point can yield anything more than a general way of asking questions."
    ],
    [
      "Небуття немає",
      "Небытия нет",
      "There is no nonbeing"
    ],
    [
      "Що означає «небуття немає» і чому інколи простіше зрозуміти річ, почавши з того, чим вона не може бути.",
      "Что означает «небытия нет» и почему иногда проще понять вещь, начав с того, чем она не может быть.",
      "What “there is no nonbeing” means and why it can be easier to understand something by starting with what it cannot be."
    ],
    [
      "Знак порожньої множини на темному тлі, обкладинка «Теорії Нічого».",
      "Знак пустого множества на тёмном фоне, обложка «Теории Ничего».",
      "The empty-set symbol on a dark background, cover for the Theory of Nothing."
    ],
    [
      "Теорії Нічого",
      "Теории Ничего",
      "Theory of Nothing"
    ]
  ],
  "practice/kultura-dumky": [
    [
      "Усі напрями практики",
      "Все направления практики",
      "All areas of practice"
    ],
    [
      "НАПРЯМ ПРАКТИКИ",
      "НАПРАВЛЕНИЕ ПРАКТИКИ",
      "AREA OF PRACTICE"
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
      "З чим можна прийти",
      "С чем можно прийти",
      "What you can bring"
    ],
    [
      "Як відбувається розбір",
      "Как проходит разбор",
      "How we work through it"
    ],
    [
      "Наприклад",
      "Например",
      "An example"
    ],
    [
      "З чим можна піти",
      "С чем можно уйти",
      "What you can take away"
    ],
    [
      "Обговорити запит",
      "Обсудить запрос",
      "Discuss your question"
    ],
    [
      "Формат і умови обговорюємо за запитом.",
      "Формат и условия обсуждаем по запросу.",
      "We’ll discuss the format and terms when you get in touch."
    ],
    [
      "Від розмитого занепокоєння до запитання, з яким можна працювати.",
      "От смутного беспокойства к вопросу, с которым можно работать.",
      "Turn a vague concern into a question you can work with."
    ],
    [
      "З рішенням, яке давно відкладається. Із суперечкою, в якій усі наводять аргументи, але незрозуміло, про що сперечаються. Або з думкою, яка здається переконливою, доки не спробуєш назвати її підстави.",
      "С решением, которое давно откладывается. Со спором, в котором все приводят аргументы, но неясно, о чём спорят. Или с мыслью, которая кажется убедительной, пока не попробуешь назвать её основания.",
      "A decision you’ve been putting off. An argument in which everyone has reasons but nobody is sure what the dispute is about. Or an idea that seems convincing until you try to say what it rests on."
    ],
    [
      "Не потрібно приносити готове формулювання. Можна почати з того, що сталося, які висновки ти вже зробив і що в цих висновках викликає сумнів.",
      "Не нужно приносить готовую формулировку. Можно начать с того, что произошло, какие выводы ты уже сделал и что в них вызывает сомнение.",
      "You don’t need to have a question ready. Start with what happened, what you’ve already concluded, and what makes you doubt those conclusions."
    ],
    [
      "Спочатку відділяємо спостереження від оцінок. Далі дивимося, що в запитанні вже прийнято за істину, які є альтернативні пояснення і що могло б змінити висновок.",
      "Сначала отделяем наблюдения от оценок. Затем смотрим, что в вопросе уже принято за истину, какие есть альтернативные объяснения и что могло бы изменить вывод.",
      "First we separate observations from judgments. Then we look at what the question takes for granted, what other explanations fit, and what might change the conclusion."
    ],
    [
      "Не зводимо розмову до поради «зроби так»: важливо зрозуміти, за якими критеріями ти сам зможеш обрати.",
      "Мы не сводим разговор к совету «сделай так»: важно понять, по каким критериям ты сам сможешь выбрать.",
      "The conversation doesn’t boil down to “do this.” The point is to find criteria you can use to make your own choice."
    ],
    [
      "Запитання «Чи варто кидати проєкт?» може змішувати дві різні речі: чи цінна сама мета і чи підходить теперішній спосіб роботи. Якщо їх розвести, з’являється третій варіант: не відмовлятися від мети, але перевірити інший спосіб дістатися до неї.",
      "Вопрос «Стоит ли бросать проект?» может смешивать две вещи: ценна ли сама цель и подходит ли нынешний способ работы. Если их разделить, появится третий вариант: не отказываться от цели, а попробовать другой способ её достичь.",
      "“Should I quit this project?” can conflate two questions: is the goal worthwhile, and is the current way of working right for it? Separate them and a third option appears: keep the goal and try a different way to reach it."
    ],
    [
      "З точнішим запитанням, переліком явних припущень і наступним кроком: що перевірити, про що поговорити або за якими ознаками приймати рішення.",
      "С более точным вопросом, списком явных предположений и следующим шагом: что проверить, о чём поговорить или по каким признакам принять решение.",
      "A more precise question, a list of explicit assumptions, and a next step: what to check, what to discuss, or what signs to base a decision on."
    ]
  ],
  "practice/arkhitektura-sensu": [
    [
      "Усі напрями практики",
      "Все направления практики",
      "All areas of practice"
    ],
    [
      "НАПРЯМ ПРАКТИКИ",
      "НАПРАВЛЕНИЕ ПРАКТИКИ",
      "AREA OF PRACTICE"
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
      "З чим можна прийти",
      "С чем можно прийти",
      "What you can bring"
    ],
    [
      "Як відбувається розбір",
      "Как проходит разбор",
      "How we work through it"
    ],
    [
      "Наприклад",
      "Например",
      "An example"
    ],
    [
      "З чим можна піти",
      "С чем можно уйти",
      "What you can take away"
    ],
    [
      "Обговорити запит",
      "Обсудить запрос",
      "Discuss your question"
    ],
    [
      "Формат і умови обговорюємо за запитом.",
      "Формат и условия обсуждаем по запросу.",
      "We’ll discuss the format and terms when you get in touch."
    ],
    [
      "Розібрати, як пов’язані поняття, коли слова вже є, а спільного розуміння ще немає.",
      "Разобраться, как связаны понятия, когда слова уже есть, а общего понимания ещё нет.",
      "Work out how the concepts relate when people already share the words but not the meaning."
    ],
    [
      "З ідеєю проєкту, чернеткою тексту або дискусією, де учасники вживають однакові слова в різних значеннях. Наприклад, усі згодні, що потрібна «свобода», але один говорить про відсутність заборон, а інший — про наявність реального вибору.",
      "С идеей проекта, черновиком текста или дискуссией, где участники употребляют одни и те же слова в разных значениях. Например, все согласны, что нужна «свобода», но один говорит об отсутствии запретов, а другой — о наличии реального выбора.",
      "A project idea, a draft, or a discussion in which people use the same words to mean different things. Everyone may agree that “freedom” matters, for instance, while one person means the absence of restrictions and another means having a real choice."
    ],
    [
      "Виписуємо ключові поняття й дивимося, яку роботу кожне виконує у твоєму міркуванні. Де визначення описує явище, а де воно лише відділяє своє від чужого? Який висновок перестає працювати, якщо змінити одне припущення?",
      "Выписываем ключевые понятия и смотрим, какую работу каждое выполняет в твоём рассуждении. Где определение описывает явление, а где только отделяет своё от чужого? Какой вывод перестаёт работать, если изменить одно предположение?",
      "We list the key concepts and look at what each one does in your reasoning. Where does a definition describe a phenomenon, and where does it merely draw a line between what belongs and what doesn’t? Which conclusion stops holding if you change one assumption?"
    ],
    [
      "Так виявляються місця, де аргумент потребує уточнення, а не красивішої фрази.",
      "Так становятся видны места, где аргументу нужно уточнение, а не более красивая фраза.",
      "That reveals where the argument needs more precision, not prettier wording."
    ],
    [
      "Команда хоче зробити продукт «відкритим». Виявляється, це може означати відкритий код, вільний доступ або прозорий спосіб прийняття рішень. Розділивши ці значення, можна домовитися, що саме має бути відкритим зараз, а що поки не входить у задум.",
      "Команда хочет сделать продукт «открытым». Оказывается, это может означать открытый код, свободный доступ или прозрачный способ принятия решений. Разделив эти значения, можно договориться, что именно должно быть открыто сейчас, а что пока не входит в замысел.",
      "A team wants its product to be “open.” That might mean open-source code, free access, or transparent decision-making. Once the meanings are separated, the team can agree on what should be open now and what is outside the scope for the time being."
    ],
    [
      "З картою понять: визначеннями, зв’язками й явно позначеними суперечностями. Вона допомагає вирішити, що треба переписати, про що домовитися, а що залишити відкритим.",
      "С картой понятий: определениями, связями и явно обозначенными противоречиями. Она помогает решить, что переписать, о чём договориться, а что оставить открытым.",
      "A concept map with definitions, relationships, and explicit contradictions. It helps you decide what to rewrite, what to agree on, and what to leave open."
    ],
    [
      "Як розібратися у зв’язках між поняттями, коли слова вже є, а спільного розуміння ще немає.",
      "Как разобраться в связях между понятиями, когда слова уже есть, а общего понимания ещё нет.",
      "How to make sense of the relationships between concepts when people share the words but not the meaning."
    ],
    [
      "Вкладені ромби на темному тлі, обкладинка «Архітектури сенсу».",
      "Вложенные ромбы на тёмном фоне, обложка «Архитектуры смысла».",
      "Nested diamonds on a dark background, cover for Architecture of Meaning."
    ]
  ],
  "practice/inzheneriia-znannia": [
    [
      "Усі напрями практики",
      "Все направления практики",
      "All areas of practice"
    ],
    [
      "НАПРЯМ ПРАКТИКИ",
      "НАПРАВЛЕНИЕ ПРАКТИКИ",
      "AREA OF PRACTICE"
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
      "З чим можна прийти",
      "С чем можно прийти",
      "What you can bring"
    ],
    [
      "Як відбувається розбір",
      "Как проходит разбор",
      "How we work through it"
    ],
    [
      "Наприклад",
      "Например",
      "An example"
    ],
    [
      "З чим можна піти",
      "С чем можно уйти",
      "What you can take away"
    ],
    [
      "Обговорити запит",
      "Обсудить запрос",
      "Discuss your question"
    ],
    [
      "Формат і умови обговорюємо за запитом.",
      "Формат и условия обсуждаем по запросу.",
      "We’ll discuss the format and terms when you get in touch."
    ],
    [
      "Перетворити матеріали на систему, в якій видно, звідки взявся висновок і як його перевірити.",
      "Превратить материалы в систему, в которой видно, откуда взялся вывод и как его проверить.",
      "Turn your material into a system that shows where a conclusion came from and how to test it."
    ],
    [
      "З нотатками, джерелами, таблицями, спостереженнями чи робочими гіпотезами. Цей напрям доречний, коли матеріал уже накопичився, але складно відтворити шлях від джерела до висновку або пояснити цей шлях комусь іншому.",
      "С заметками, источниками, таблицами, наблюдениями или рабочими гипотезами. Это направление подходит, когда материал уже накопился, но трудно восстановить путь от источника до вывода или объяснить этот путь кому-то ещё.",
      "Notes, sources, spreadsheets, observations, or working hypotheses. This is useful when you’ve gathered material but find it hard to retrace the path from source to conclusion or explain it to someone else."
    ],
    [
      "Розділяємо джерела, власні спостереження, інтерпретації та гіпотези. Потім для важливих тверджень відновлюємо їхні підстави й фіксуємо, де є прогалина: бракує джерела, не збігаються визначення або дані допускають кілька пояснень.",
      "Разделяем источники, собственные наблюдения, интерпретации и гипотезы. Затем для важных утверждений восстанавливаем их основания и отмечаем пробелы: не хватает источника, расходятся определения или данные допускают несколько объяснений.",
      "We distinguish sources, personal observations, interpretations, and hypotheses. Then we trace the basis of important claims and mark the gaps: a missing source, incompatible definitions, or data that fit more than one explanation."
    ],
    [
      "У нотатках про місто є спостереження, що ввечері одна вулиця здається менш безпечною. Перш ніж робити висновок про всю місцевість, можна виділити окремо маршрут, час, освітлення і власні враження. Тоді зрозуміло, що варто порівняти під час наступної прогулянки, а що лишається особистим досвідом.",
      "В заметках о городе есть наблюдение: вечером одна улица кажется менее безопасной. Прежде чем делать вывод обо всей местности, можно отдельно выделить маршрут, время, освещение и собственные впечатления. Тогда понятно, что стоит сравнить во время следующей прогулки, а что остаётся личным опытом.",
      "Your notes about a city say that one street feels less safe at night. Before drawing a conclusion about the whole area, separate the route, the time, the lighting, and your own impressions. That makes it clear what to compare on the next walk and what remains personal experience."
    ],
    [
      "З упорядкованою схемою матеріалів, коротким переліком тверджень і способом їх перевірити. Важливо, щоб до цієї роботи можна було повернутися через місяць і зрозуміти не лише результат, а й підстави.",
      "С упорядоченной схемой материалов, коротким списком утверждений и способом их проверить. Важно, чтобы к этой работе можно было вернуться через месяц и понять не только результат, но и его основания.",
      "An organized map of the material, a short list of claims, and a way to test them. You should be able to return a month later and understand not only the result, but also what it rests on."
    ]
  ],
  "ideas/bezumstvo": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "А що, як світ простіший за розум?",
      "Что, если мир проще разума?",
      "What if the world is simpler than the mind?"
    ],
    [
      "Іноді модель стає складною тому, що складним є саме явище. Іноді складність виникає в нашому способі дивитися. Як розрізнити ці випадки?",
      "Иногда модель усложняется потому, что сложно само явление. Иногда сложность возникает в нашем способе смотреть. Как различить эти случаи?",
      "Sometimes a model becomes complex because the phenomenon itself is complex. Sometimes the complexity comes from how we look at it. How can we tell the difference?"
    ],
    [
      "Спочатку перевірити припущення",
      "Сначала проверить предположения",
      "Check the assumptions first"
    ],
    [
      "Легко додавати нові пояснення, якщо попереднє не спрацювало. Але кожне нове припущення може маскувати старе, з якого й почалася помилка. Перш ніж будувати ще один рівень, варто запитати, чи потрібна конструкції її початкова умова.",
      "Легко добавлять новые объяснения, если прежнее не сработало. Но каждое новое предположение может скрывать старое, с которого и началась ошибка. Прежде чем строить ещё один уровень, стоит спросить, нужна ли конструкции её исходная предпосылка.",
      "It is easy to add explanations when the previous one fails. But each new assumption may conceal the old one that caused the error. Before adding another layer, ask whether the construction needs its original premise."
    ],
    [
      "Те, що здається очевидним спостерігачеві, пов’язане з його попереднім досвідом. Це не робить спостереження марним. Це означає, що в описі варто розрізняти те, що помічено, і те, що з поміченого виведено.",
      "То, что кажется наблюдателю очевидным, связано с его прошлым опытом. Это не делает наблюдение бесполезным. Это значит, что в описании стоит различать замеченное и выводы из него.",
      "What seems obvious to an observer is shaped by past experience. That does not make the observation useless. It means the account should distinguish what was noticed from what was inferred."
    ],
    [
      "Простіше не завжди правдивіше",
      "Проще не всегда значит правдивее",
      "Simpler is not always truer"
    ],
    [
      "Простий опис може бути виразним і хибним. Якщо він відкидає незручні факти, його простота нічого не варта. Корисне спрощення зберігає істотне: ті самі спостереження можна пояснити, роблячи менше неперевірених припущень.",
      "Простое описание может быть ясным и ошибочным. Если оно отбрасывает неудобные факты, его простота ничего не стоит. Полезное упрощение сохраняет существенное: те же наблюдения объясняются меньшим числом непроверенных предположений.",
      "A simple account can be clear and wrong. If it discards inconvenient facts, its simplicity is worth nothing. A useful simplification keeps what matters: it explains the same observations with fewer untested assumptions."
    ],
    [
      "Тому питання не в тому, як укоротити формулювання. Треба знайти пояснення, яке не лише коротше, а й дає зрозуміти, де саме воно могло б виявитися неправильним.",
      "Поэтому дело не в том, чтобы укоротить формулировку. Нужно объяснение, которое не только короче, но и показывает, в чём именно оно могло бы оказаться неверным.",
      "So the point is not to shorten the wording. We need an explanation that is not only shorter but also shows where exactly it could turn out to be wrong."
    ],
    [
      "Що називає заголовок",
      "Что означает заголовок",
      "What the title refers to"
    ],
    [
      "«Безумство» тут не медичний термін. Це назва для підозри: можливо, розум часом описує власну складність, приймаючи її за властивість світу. Лише зіставлення з тим, що він мав пояснити, дає цій підозрі вагу.",
      "«Безумие» здесь не медицинский термин. Это название для подозрения: возможно, разум порой описывает собственную сложность, принимая её за свойство мира. Вес этому подозрению даёт только сопоставление с тем, что разум должен был объяснить.",
      "“Madness” is not a medical term here. It names a suspicion: perhaps the mind sometimes describes its own complexity and mistakes it for a property of the world. That suspicion carries weight only when tested against what the mind was meant to explain."
    ]
  ],
  "ideas/borotba-za-neisnuvannia": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Що означає перестати бути?",
      "Что значит перестать быть?",
      "What does it mean to cease to be?"
    ],
    [
      "Зникнення речі не обов’язково означає, що від неї нічого не лишилося. Може зникнути саме той порядок, завдяки якому ми впізнавали її як цю річ.",
      "Исчезновение вещи не обязательно означает, что от неё ничего не осталось. Может исчезнуть именно тот порядок, благодаря которому мы узнавали её как эту вещь.",
      "The disappearance of a thing does not necessarily mean that nothing remains. What may disappear is the order that let us recognize it as this particular thing."
    ],
    [
      "Сліди й тотожність",
      "Следы и тождество",
      "Traces and identity"
    ],
    [
      "Коли будинок розібрано, цегла не щезає. Але назвати розібрану цеглу тим самим будинком уже не можна. Залишки не дорівнюють цілому, хоча зберігають частину його історії.",
      "Когда дом разобрали, кирпичи не исчезают. Но назвать разобранные кирпичи тем же домом уже нельзя. Остатки не равны целому, хотя сохраняют часть его истории.",
      "When a house is taken apart, the bricks do not vanish. But those bricks are no longer the same house. The remains are not the whole, even though they preserve part of its history."
    ],
    [
      "Те саме питання складніше поставити до звички, стосунку чи інституції. Ім’я може залишитися, коли практика вже зникла. Буває й навпаки: назву викреслили, а правила поведінки відтворюються під іншою назвою.",
      "Тот же вопрос сложнее поставить к привычке, отношениям или институту. Имя может остаться, когда практика уже исчезла. Бывает и наоборот: название вычеркнули, а правила поведения воспроизводятся под другим именем.",
      "The same question is harder to ask about a habit, a relationship, or an institution. A name can remain after the practice has disappeared. The reverse also happens: the name is erased, but the rules of behavior recur under a different one."
    ],
    [
      "Проти чого спрямована боротьба",
      "Против чего направлена борьба",
      "What the struggle is directed against"
    ],
    [
      "Якщо йдеться про зміну, недостатньо оголосити, що щось припинилося. Потрібно назвати умову, яка дозволяла цьому існувати в колишньому вигляді. Інакше можна прибрати ознаку, за якою ми впізнавали явище, не зачепивши того, що його підтримувало.",
      "Если речь о переменах, недостаточно объявить, что нечто прекратилось. Нужно назвать условие, позволявшее ему существовать в прежнем виде. Иначе можно убрать признак, по которому мы узнавали явление, не затронув то, что его поддерживало.",
      "If the aim is change, declaring that something has ended is not enough. We must identify the condition that let it persist in its former shape. Otherwise we may erase the sign by which we recognized it without touching what sustained it."
    ],
    [
      "У цьому сенсі «неіснування» тут не є місцем, куди річ переходить. Це межа певної форми: після неї вже не можна стверджувати, що та сама річ продовжує бути.",
      "В этом смысле «несуществование» не место, куда переходит вещь. Это граница определённой формы: за ней уже нельзя утверждать, что та же вещь продолжает быть.",
      "In this sense, “nonexistence” is not a place a thing goes. It is the boundary of a particular form: beyond it, we can no longer say the same thing continues to be."
    ],
    [
      "Де провести межу",
      "Где провести границу",
      "Where to draw the line"
    ],
    [
      "Не кожна зміна руйнує тотожність. Відремонтований будинок може залишитися будинком, а інституція після зміни назви може лишитися тією самою. Питання ідеї: за якою ознакою відрізнити перетворення від припинення?",
      "Не всякое изменение разрушает тождество. Отремонтированный дом может остаться домом, а институт после смены названия может остаться тем же. Вопрос идеи: по какому признаку отличить преобразование от прекращения?",
      "Not every change destroys identity. A renovated house may remain the same house, and an institution may survive a name change unchanged. The question is what distinguishes transformation from cessation."
    ]
  ],
  "ideas/efektyvne-nerobstvo": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Коли бездіяльність стає рішенням?",
      "Когда бездействие становится решением?",
      "When does inaction become a decision?"
    ],
    [
      "Не кожна дія наближає результат, а не кожна пауза є втечею. Відмінність стає яснішою, якщо запитати, що саме має змінитися, поки ми чекаємо.",
      "Не каждое действие приближает результат, и не каждая пауза означает бегство. Разница яснее, если спросить, что именно должно измениться, пока мы ждём.",
      "Not every action brings the result closer, and not every pause is an escape. The difference becomes clearer if we ask what exactly should change while we wait."
    ],
    [
      "Ціна зайвого втручання",
      "Цена лишнего вмешательства",
      "The cost of needless intervention"
    ],
    [
      "Уявімо команду, яка щодня змінює спосіб роботи, але не залишає жодному способу часу проявити наслідки. Кожна зміна виглядає як активність; разом вони роблять причини результату незрозумілими. Невтручання на певний час тут зберігає можливість щось дізнатися.",
      "Представим команду, которая каждый день меняет способ работы, но не даёт ни одному способу времени проявить последствия. Каждое изменение выглядит как активность; вместе они делают причины результата непонятными. Временное невмешательство сохраняет возможность узнать что-то.",
      "Imagine a team that changes how it works every day without giving any one method time to show its effects. Each change looks like activity, but taken together they obscure what caused the result. A period of nonintervention preserves the chance to learn something."
    ],
    [
      "Це не аргумент проти дії. Якщо затримка сама завдає шкоди або закриває важливу можливість, пауза може коштувати більше, ніж помилка від втручання.",
      "Это не довод против действия. Если задержка сама причиняет вред или закрывает важную возможность, пауза может стоить дороже ошибки от вмешательства.",
      "This is not an argument against action. If delay itself causes harm or closes off an important opportunity, pausing may cost more than intervening badly."
    ],
    [
      "Умова, за якої чекати перестають",
      "Когда пора перестать ждать",
      "When to stop waiting"
    ],
    [
      "Свідома пауза має причину й ознаку завершення. Наприклад: не переробляти процес до наступного циклу, якщо немає збою, і змінити його одразу, якщо виникає визначена проблема. Без такої ознаки легко перетворити паузу на невизначене «потім».",
      "У осознанной паузы есть причина и признак завершения. Например: не менять процесс до следующего цикла, если нет сбоя, но изменить его сразу, если возникла заранее определённая проблема. Без такого признака пауза легко становится неопределённым «потом».",
      "A deliberate pause has a reason and an end condition. For example: leave a process alone until the next cycle unless it fails, and change it immediately if a defined problem occurs. Without such a condition, a pause easily becomes an indefinite “later.”"
    ],
    [
      "Можна порівняти дві ціни: що стане гіршим від передчасної дії і що стане гіршим, якщо не діяти. Іноді після такого порівняння правильним кроком є не очікування, а найменша корисна дія.",
      "Можно сравнить две цены: что ухудшится из-за преждевременного действия и что ухудшится, если не действовать. Иногда после такого сравнения правильный шаг не ожидание, а минимальное полезное действие.",
      "Compare two costs: what would get worse if we acted too soon, and what would get worse if we did nothing. Sometimes the right step after that comparison is not to wait but to take the smallest useful action."
    ],
    [
      "Відмінність від відкладання",
      "Отличие от откладывания",
      "How it differs from procrastination"
    ],
    [
      "Ефективне неробство не виправдовує відсутності рішення. Воно ставить під сумнів інше: чи потрібне втручання саме тепер, щоб отримати бажаний результат?",
      "Эффективное безделье не оправдывает отсутствие решения. Оно ставит под сомнение другое: нужно ли вмешиваться именно сейчас, чтобы получить желаемый результат?",
      "Effective idleness does not excuse failing to decide. It questions something different: is intervention needed right now to get the result we want?"
    ]
  ],
  "ideas/kinets-svitu": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Кінець порядку, не планети",
      "Конец порядка, а не планеты",
      "The end of an order, not of the planet"
    ],
    [
      "Світ може означати і планету, і порядок, у якому люди діють та розуміють своє місце. Ця ідея стосується другого: що означало б завершити старий устрій без катастрофи?",
      "«Мир» может означать и планету, и порядок, в котором люди действуют и понимают своё место. Эта идея касается второго: что значило бы завершить старый уклад без катастрофы?",
      "“World” can mean the planet or the order within which people act and understand their place. This idea concerns the second meaning: what would it take to bring the old order to an end without catastrophe?"
    ],
    [
      "Чому зміни в одній сфері недостатньо",
      "Почему перемен в одной сфере недостаточно",
      "Why change in one sphere is not enough"
    ],
    [
      "Економічні умови впливають на те, які рішення можливі в політиці. Політичні правила, своєю чергою, визначають, що можна змінювати в економіці. Культура й суспільні звички можуть відтворювати старе навіть після зміни офіційних інституцій.",
      "Экономические условия влияют на то, какие решения возможны в политике. Политические правила, в свою очередь, определяют, что можно менять в экономике. Культура и общественные привычки могут воспроизводить старое даже после смены официальных институтов.",
      "Economic conditions shape which political choices are possible. Political rules in turn determine what can change in the economy. Culture and social habits can reproduce the old order even after formal institutions change."
    ],
    [
      "Тому «кінець світу» в цьому сенсі не зводиться до заміни одного закону або однієї особи. Йдеться про зміну взаємопов’язаних правил, за якими порядок зберігає себе.",
      "Поэтому «конец света» в этом смысле не сводится к замене одного закона или одного человека. Речь о смене взаимосвязанных правил, за счёт которых порядок сохраняет себя.",
      "In this sense, the “end of the world” cannot be reduced to replacing one law or one person. It means changing the interconnected rules through which an order sustains itself."
    ],
    [
      "Чому не катастрофа",
      "Почему не катастрофа",
      "Why not catastrophe"
    ],
    [
      "Катастрофа може знищити інституції, не створивши кращих. Більше того, під тиском люди часто повертаються до звичних способів дій. Намір зміни без катастрофи ставить складнішу умову: перехід має зберегти те, без чого люди опиняться в гіршому становищі.",
      "Катастрофа может уничтожить институты, не создав лучших. Более того, под давлением люди часто возвращаются к привычным способам действия. Намерение изменить всё без катастрофы ставит более сложное условие: переход должен сохранить то, без чего люди окажутся в худшем положении.",
      "A catastrophe can destroy institutions without creating better ones. Under pressure, people often fall back on familiar practices. Change without catastrophe imposes a harder condition: the transition must preserve what people would be worse off without."
    ],
    [
      "Це вимагає відокремити функції, які мають жити далі, від правил, які варто замінити. Критерієм не може бути сама новизна устрою.",
      "Для этого надо отделить функции, которые должны жить дальше, от правил, которые стоит заменить. Сама новизна уклада не может быть критерием.",
      "That means separating functions that should survive from rules worth replacing. Novelty alone cannot be the measure of a new order."
    ],
    [
      "Відкрите питання",
      "Открытый вопрос",
      "An open question"
    ],
    [
      "Що має змінитися разом, щоб старий порядок перестав відтворюватися, і що важливо зберегти, щоб зміна не перетворилася на руйнування? Без цих двох відповідей слова «кінець світу» лишаються назвою, а не програмою.",
      "Что должно измениться вместе, чтобы старый порядок перестал воспроизводиться, и что важно сохранить, чтобы перемена не стала разрушением? Без этих двух ответов слова «конец света» остаются названием, а не программой.",
      "What must change together for the old order to stop reproducing itself, and what must survive so that change does not become destruction? Without both answers, “the end of the world” remains a title rather than a program."
    ]
  ],
  "ideas/kraplia-nedoskonalosti": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Коли кривизна задає міру",
      "Когда кривизна задаёт меру",
      "When curvature sets the measure"
    ],
    [
      "Можливо, відхилення не завжди псує готовий порядок. Іноді воно дає точку відліку, відносно якої порядок уперше стає помітним.",
      "Возможно, отклонение не всегда портит готовый порядок. Иногда оно даёт точку отсчёта, относительно которой порядок впервые становится заметным.",
      "Perhaps a deviation does not always spoil an existing order. Sometimes it supplies a point of reference against which the order first becomes visible."
    ],
    [
      "Що вважати рівним",
      "Что считать ровным",
      "What counts as straight"
    ],
    [
      "Проведи на папері дві лінії. Якщо міряти відстань між ними, виявиться, що їхня форма має відношення одна до одної. Але зміни спосіб вимірювання, і те саме відношення може описуватися інакше. Отже, оцінка «рівне чи криве» потребує не лише об’єкта, а й правила порівняння.",
      "Проведи на бумаге две линии. Если измерять расстояние между ними, окажется, что их формы связаны друг с другом. Но измени способ измерения, и то же отношение может описываться иначе. Значит, оценка «ровное или кривое» требует не только объекта, но и правила сравнения.",
      "Draw two lines on paper. Measure the distance between them and you find their shapes are related. Change how you measure and the same relation may be described differently. Judging what is straight or curved therefore requires not just the object but a rule for comparison."
    ],
    [
      "Ідея гіперсиметрії ставить це правило на передній план. Те, що на одному рівні є порушенням симетрії, на іншому може бути частиною умови, яка визначає саму симетрію.",
      "Идея гиперсимметрии выводит это правило на первый план. То, что на одном уровне нарушает симметрию, на другом может быть частью условия, которое определяет саму симметрию.",
      "Hypersymmetry puts that rule in the foreground. What breaks symmetry at one level may be part of the condition that defines symmetry at another."
    ],
    [
      "Коли дефект стає орієнтиром",
      "Когда дефект становится ориентиром",
      "When a defect becomes a reference point"
    ],
    [
      "Уявімо візерунок із багатьох однакових фігур. Без мітки важко описати, з якої саме фігури почати відлік. Одна відмінна фігура порушує повтор, але дає початок координат. Вона не зробила візерунок симетричнішим; вона змінила те, які відношення в ньому можна назвати однозначно.",
      "Представим узор из множества одинаковых фигур. Без метки трудно объяснить, с какой фигуры начать отсчёт. Одна отличающаяся фигура нарушает повтор, но задаёт начало координат. Она не сделала узор симметричнее; она изменила то, какие отношения можно назвать в нём однозначно.",
      "Imagine a pattern of identical figures. Without a mark it is hard to say which figure to count from. A single different figure breaks the repetition but provides an origin. It does not make the pattern more symmetrical; it changes which relations can be specified unambiguously."
    ],
    [
      "Це аналогія, а не доказ. Її цінність у тому, що можна відрізнити випадковий дефект від відмінності, без якої певне правило не формулюється.",
      "Это аналогия, а не доказательство. Она позволяет отличить случайный дефект от различия, без которого определённое правило нельзя сформулировать.",
      "This is an analogy, not a proof. It lets us distinguish an accidental defect from a difference without which a particular rule cannot be stated."
    ],
    [
      "Що треба показати",
      "Что нужно показать",
      "What needs to be shown"
    ],
    [
      "Для строгого викладу знадобляться принаймні два рівні опису: на першому щось відхиляється від правила, на другому можна точно вказати, як це відхилення задає правило. Інакше «гіперсиметрія» лишається метафорою, а не властивістю, яку можна перевірити.",
      "Для строгого изложения нужны как минимум два уровня описания: на первом что-то отклоняется от правила, на втором можно точно указать, как отклонение задаёт это правило. Иначе «гиперсимметрия» остаётся метафорой, а не проверяемым свойством.",
      "A rigorous account needs at least two levels of description: one where something departs from a rule, and another where we can specify how that departure sets the rule. Otherwise “hypersymmetry” remains a metaphor rather than a testable property."
    ]
  ],
  "ideas/nikhto-velykyi": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Що лишається від величі без імені?",
      "Что остаётся от величия без имени?",
      "What remains of greatness without a name?"
    ],
    [
      "Питання не в тому, чи варто відмовлятися від імені. Воно в тому, яка частина нашого судження про велич стосується вчинку, а яка — репутації того, хто його здійснив.",
      "Вопрос не в том, стоит ли отказываться от имени. Вопрос в том, какая часть нашего суждения о величии относится к поступку, а какая — к репутации того, кто его совершил.",
      "The question is not whether to renounce a name. It is how much of our judgment about greatness concerns the act, and how much concerns the reputation of the person who did it."
    ],
    [
      "Уявний дослід",
      "Мысленный эксперимент",
      "A thought experiment"
    ],
    [
      "Прочитай дві однакові думки. Під однією стоїть відоме ім’я, під іншою — нічого. Якщо вони здаються різними за силою, можна спробувати відокремити аргумент від довіри, яку приносить ім’я.",
      "Прочитай две одинаковые мысли. Под одной стоит известное имя, под другой — ничего. Если их сила кажется разной, попробуй отделить аргумент от доверия, которое приносит имя.",
      "Read two identical ideas. Put a famous name under one and nothing under the other. If they seem to differ in force, try separating the argument from the trust the name brings."
    ],
    [
      "Довіра має сенс: досвід чи фах автора іноді важливі для оцінки. Але буває, що ім’я завершує оцінювання ще до того, як ми прочитали саму думку.",
      "Доверие имеет смысл: опыт или компетентность автора иногда важны для оценки. Но бывает, что имя завершает оценку ещё до того, как мы прочитали саму мысль.",
      "Trust has a point: an author’s experience or expertise sometimes matters to the assessment. But a name can settle the judgment before we have even read the idea."
    ],
    [
      "Велич як наслідок",
      "Величие как следствие",
      "Greatness as a consequence"
    ],
    [
      "Гідний вчинок може мати наслідки, навіть коли ніхто не знає, хто його здійснив. І навпаки, гучне ім’я може пережити дію, за яку його запам’ятали. Якщо звести велич до того, наскільки людину помітили, ці випадки не відрізниш.",
      "Достойный поступок может иметь последствия, даже если никто не знает, кто его совершил. И наоборот, громкое имя может пережить поступок, за который его запомнили. Если свести величие к тому, насколько человека заметили, эти случаи не различить.",
      "A worthwhile act can have consequences even if nobody knows who performed it. Conversely, a famous name can outlast the act it was remembered for. If greatness comes down to how much someone was noticed, these cases become indistinguishable."
    ],
    [
      "Ідея пропонує відняти ім’я, статус і захоплення, а потім подивитися, що саме залишилося: зроблена річ, інша можливість для людей, думка, яку можна застосувати без посилання на автора.",
      "Идея предлагает вычесть имя, статус и восхищение, а затем посмотреть, что осталось: сделанная вещь, новая возможность для людей или мысль, которую можно применить без ссылки на автора.",
      "The idea is to subtract the name, status, and admiration, then see what remains: something made, a new possibility for others, or a thought that can be used without invoking its author."
    ],
    [
      "Чого це не скасовує",
      "Чего это не отменяет",
      "What this does not rule out"
    ],
    [
      "Безіменність не є чеснотою сама по собі, а визнання не знецінює зробленого. Уявне віднімання потрібне як перевірка: чи є під репутацією щось, що має вагу незалежно від неї?",
      "Безымянность сама по себе не добродетель, а признание не обесценивает сделанное. Мысленное вычитание служит проверкой: есть ли за репутацией что-то, имеющее вес независимо от неё?",
      "Namelessness is not a virtue in itself, and recognition does not diminish the work. This act of subtraction is a test: is there something behind the reputation that carries weight independently of it?"
    ]
  ],
  "ideas/piata-syla-vsesvitu": [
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
      "Усі ідеї",
      "Все идеи",
      "All ideas"
    ],
    [
      "Навігація між ідеями",
      "Навигация между идеями",
      "Navigate between ideas"
    ],
    [
      "Чи можна квантувати математичну основу?",
      "Можно ли квантовать математическую основу?",
      "Can the mathematical foundation be quantized?"
    ],
    [
      "Назва провокативна: тут «п’ята сила» означає питання про роль математики, а не заяву, що відкрито нову фізичну взаємодію.",
      "Название провокационно: «пятая сила» здесь означает вопрос о роли математики, а не заявление об открытии нового физического взаимодействия.",
      "The title is deliberately provocative: the “fifth force” is a question about the role of mathematics, not a claim to have discovered a new physical interaction."
    ],
    [
      "Звідки починається опис",
      "С чего начинается описание",
      "Where the description begins"
    ],
    [
      "Звичний хід думки: є простір, є процеси, а математика допомагає їх описати. Ідея пробує перевернути порядок. Що, як не простір треба брати за готову сцену, а математичну структуру, з якої просторові відношення ще належить отримати?",
      "Привычный ход мысли таков: есть пространство, есть процессы, а математика помогает описать их. Идея пробует поменять порядок. Что, если исходной сценой должно быть не готовое пространство, а математическая структура, из которой ещё предстоит вывести пространственные отношения?",
      "The usual thought is that space and processes are given, and mathematics helps describe them. This idea reverses the order. What if we start not from a ready-made space, but from a mathematical structure from which spatial relations still have to be derived?"
    ],
    [
      "«Квантувати математику» в цьому контексті — питання про те, які первинні математичні відношення могли б бути дискретними і як із них виникав би звичний опис. Сам вислів не визначає операції, яку вже можна виконати.",
      "«Квантовать математику» здесь значит спросить, какие первичные математические отношения могли бы быть дискретными и как из них возникло бы привычное описание. Само выражение не задаёт операцию, которую уже можно выполнить.",
      "To “quantize mathematics” here is to ask which primitive mathematical relations could be discrete and how the familiar description could emerge from them. The phrase does not by itself specify an operation we can already perform."
    ],
    [
      "Чого має досягти модель",
      "Чего должна достичь модель",
      "What the model has to achieve"
    ],
    [
      "Знадобиться назвати первинні об’єкти, їхні правила і спосіб, у який з цих правил виводяться відстань, розмірність чи інші властивості простору. Після цього модель має пояснити, чому в доступному нам масштабі відновлюються знайомі закономірності.",
      "Нужно указать первичные объекты, их правила и способ вывести из этих правил расстояние, размерность или другие свойства пространства. Затем модель должна объяснить, почему на доступном нам масштабе восстанавливаются знакомые закономерности.",
      "We need to specify the primitive objects, their rules, and how those rules yield distance, dimension, or other properties of space. The model must then explain why familiar regularities are recovered at scales we can observe."
    ],
    [
      "Лише тоді варто питати, чи можливо тим самим способом описати гравітаційну, електромагнітну, сильну та слабку взаємодії. Спільна математична мова сама по собі ще не означає спільного фізичного механізму.",
      "Лишь тогда стоит спрашивать, можно ли тем же способом описать гравитационное, электромагнитное, сильное и слабое взаимодействия. Общий математический язык сам по себе не означает общего физического механизма.",
      "Only then is it worth asking whether the same approach can describe the gravitational, electromagnetic, strong, and weak interactions. A shared mathematical language does not by itself imply a shared physical mechanism."
    ],
    [
      "Межа гіпотези",
      "Граница гипотезы",
      "The limits of the hypothesis"
    ],
    [
      "Поки немає визначеної конструкції та перевірних наслідків, це дослідницький напрям. Його сильне питання не «яка сила п’ята?», а «чи те, що ми вважаємо сценою всіх взаємодій, саме може бути наслідком глибшої структури?».",
      "Пока нет определённой конструкции и проверяемых следствий, это направление исследования. Его главный вопрос не «какая сила пятая?», а «может ли то, что мы считаем сценой всех взаимодействий, само быть следствием более глубокой структуры?».",
      "Until there is a definite construction with testable consequences, this remains a research direction. The stronger question is not “Which force is fifth?” but “Could the stage on which we place every interaction itself result from a deeper structure?”"
    ]
  ],
  "activity": [
    [
      "Останні публікації Nyarłathøtep з підключених джерел.",
      "Последние публикации Nyarłathøtep из подключённых источников.",
      "Recent posts by Nyarłathøtep from connected sources."
    ],
    [
      "СТРІЧКА",
      "ЛЕНТА",
      "FEED"
    ],
    [
      "Останні публікації автора з різних майданчиків.",
      "Последние публикации автора на разных площадках.",
      "The author’s latest posts across platforms."
    ],
    [
      "Повні авторські тексти в «Думках»",
      "Полные авторские тексты в «Мыслях»",
      "Read the full essays in Thoughts"
    ],
    [
      "Джерело публікацій",
      "Источник публикаций",
      "Publication source"
    ],
    [
      ">Усі</button>",
      ">Все</button>",
      ">All</button>"
    ],
    [
      ">Сайт</button>",
      ">Сайт</button>",
      ">Website</button>"
    ],
    [
      "Стрічка публікацій",
      "Лента публикаций",
      "Publication feed"
    ],
    [
      "Приклад оформлення · не опублікований допис",
      "Пример оформления · не опубликованная запись",
      "Layout sample · unpublished post"
    ],
    [
      "Ніч змінює масштаб міста",
      "Ночь меняет масштаб города",
      "Night changes the scale of the city"
    ],
    [
      "Після дощу знайомий маршрут раптом інакший. Змінилися не вулиці, а те, що на них помітно.",
      "После дождя привычный маршрут вдруг меняется. Изменились не улицы, а то, что на них заметно.",
      "After the rain a familiar route feels different. The streets have not changed; what you notice on them has."
    ],
    [
      "Темна вулиця після дощу",
      "Тёмная улица после дождя",
      "A dark street after rain"
    ],
    [
      "Записи автора",
      "Записи автора",
      "Posts by the author"
    ],
    [
      "Нова думка",
      "Новая мысль",
      "New essay"
    ],
    [
      "Ідея",
      "Идея",
      "Idea"
    ],
    [
      "Нотатка",
      "Заметка",
      "Note"
    ],
    [
      "Закріплено",
      "Закреплено",
      "Pinned"
    ],
    [
      "Читати в «Думках»",
      "Читать в «Мыслях»",
      "Read in Thoughts"
    ],
    [
      "Перейти до «Ідей»",
      "Перейти к «Идеям»",
      "Go to Ideas"
    ],
    [
      "Перейти до «Практики»",
      "Перейти к «Практике»",
      "Go to Practice"
    ],
    [
      "Відкрити на сайті",
      "Открыть на сайте",
      "Open on the website"
    ],
    [
      "Відкрити на",
      "Открыть на",
      "Open on"
    ],
    [
      "Не вдалося оновити це джерело. Попередні дописи, якщо є, збережено.",
      "Не удалось обновить источник. Предыдущие записи, если они есть, сохранены.",
      "Could not refresh this source. Previously loaded posts, if any, are still available."
    ],
    [
      "Перевіряємо джерело…",
      "Проверяем источник…",
      "Checking the source…"
    ],
    [
      "У цьому джерелі поки немає публікацій.",
      "В этом источнике пока нет публикаций.",
      "There are no posts from this source yet."
    ]
  ],
  "thoughts": [
    [
      "Есе, спостереження та робочі нотатки Н’ярлатхотепа.",
      "Эссе, наблюдения и рабочие заметки Ньярлатхотепа.",
      "Essays, observations, and working notes by Nyarłathøtep."
    ],
    [
      "Есе, спостереження та робочі нотатки.",
      "Эссе, наблюдения и рабочие заметки.",
      "Essays, observations, and working notes."
    ],
    [
      "Усі теми",
      "Все темы",
      "All topics"
    ],
    [
      "Пошук і фільтри думок",
      "Поиск и фильтры записей",
      "Search and filter posts"
    ],
    [
      "Опубліковані записи",
      "Опубликованные записи",
      "Published posts"
    ],
    [
      "Мокра вулиця під ліхтарями",
      "Мокрая улица под фонарями",
      "A wet street under the lamps"
    ],
    [
      "Польові нотатки · вступ",
      "Полевые заметки · вступление",
      "Field notes · introduction"
    ],
    [
      "Місто, яке бачиш зсередини",
      "Город, увиденный изнутри",
      "The city seen from within"
    ],
    [
      "Місто для мене не декорація. Важить, як воно змінює маршрут, поведінку й те, на що вистачає уваги. У польовій нотатці є і подія, і позиція, з якої я її побачив.",
      "Город для меня не декорация. Важно, как он меняет маршрут, поведение и то, на что хватает внимания. В полевой заметке есть и событие, и позиция, с которой я его увидел.",
      "The city is not scenery to me. What matters is how it changes the route, our behavior, and what we have attention to spare for. A field note records both what happened and the vantage point from which I saw it."
    ],
    [
      "Читати повністю",
      "Читать полностью",
      "Read more"
    ],
    [
      "Демонстрація форматування",
      "Демонстрация оформления",
      "Formatting demonstration"
    ],
    [
      "ДЕМО · Приклад оформлення",
      "ДЕМО · Пример оформления",
      "DEMO · Layout sample"
    ],
    [
      "Знайоме місто, незнайомий маршрут",
      "Знакомый город, незнакомый маршрут",
      "Familiar city, unfamiliar route"
    ],
    [
      "Після дощу знайома дорога до річки виглядає інакше. Удень на ній шукаєш найкоротший шлях, а ввечері йдеш за світлом. Помічаєш, де під ногами слизько, де чути воду й біля якого ліхтаря можна зупинитися, не заважаючи іншим.",
      "После дождя знакомая дорога к реке выглядит иначе. Днём ищешь кратчайший путь, а вечером идёшь за светом. Замечаешь, где скользко, где слышна вода и у какого фонаря можно остановиться, не мешая другим.",
      "After the rain the familiar road to the river looks different. By day you seek the shortest route; at night you follow the light. You notice where it is slippery, where you can hear water, and which lamp offers a place to stop without getting in anyone’s way."
    ],
    [
      "Змінився не лише краєвид. Змінилося те, на що я звертаю увагу. Вранці ця сама вулиця могла б здатися мені порожньою. Увечері я вже розрізняю темні вікна, рідкі машини та сліди під огорожею.",
      "Изменился не только вид. Изменилось то, на что я обращаю внимание. Утром эта улица могла бы показаться пустой. Вечером различаю тёмные окна, редкие машины и следы под оградой.",
      "It is not only the view that changed. What I pay attention to changed too. In the morning this street might have seemed empty. In the evening I can make out dark windows, the occasional car, and marks beneath the fence."
    ],
    [
      "Що варто записати",
      "Что стоит записать",
      "What to note"
    ],
    [
      "Місце.",
      "Место.",
      "Place."
    ],
    [
      "На якому відрізку я сповільнив крок і що було поруч.",
      "Где я замедлил шаг и что было рядом.",
      "Where I slowed down and what was nearby."
    ],
    [
      "Деталь.",
      "Деталь.",
      "Detail."
    ],
    [
      "Який звук, відблиск чи запах залишився в пам’яті.",
      "Какой звук, отблеск или запах остался в памяти.",
      "Which sound, glint, or smell stayed with me."
    ],
    [
      "Різницю.",
      "Разницу.",
      "The difference."
    ],
    [
      "Що я справді бачив, а що додумав уже вдома.",
      "Что я действительно видел, а что додумал уже дома.",
      "What I actually saw and what I supplied later at home."
    ],
    [
      "У нотатці важливо залишити місце не тільки для події, а й для сумніву у власному висновку.",
      "В заметке важно оставить место не только для события, но и для сомнения в своём выводе.",
      "A note should leave room for the event and for doubting your own conclusion."
    ],
    [
      "Як перевірити перше враження",
      "Как проверить первое впечатление",
      "How to test a first impression"
    ],
    [
      "Однієї прогулянки мало, щоб вирішити, що вулиця завжди тиха. Можливо, я просто вийшов пізніше, ніж зазвичай. Наступного дня можна повернутися на ту саму ділянку й подивитися, що збігається, а що було випадковим.",
      "Одной прогулки мало, чтобы решить, что улица всегда тихая. Возможно, я просто вышел позже обычного. На следующий день можно вернуться туда же и увидеть, что совпадает, а что было случайным.",
      "One walk is not enough to decide that the street is always quiet. Perhaps I just went out later than usual. The next day I can return to the same stretch and see what recurs and what was accidental."
    ],
    [
      "Пройти той самий відрізок в інший час доби.",
      "Пройти тот же участок в другое время суток.",
      "Walk the same stretch at a different time of day."
    ],
    [
      "Занотувати три деталі до того, як перечитувати першу нотатку.",
      "Записать три детали, прежде чем перечитывать первую заметку.",
      "Write down three details before rereading the first note."
    ],
    [
      "Зіставити записи й залишити розбіжності в тексті.",
      "Сопоставить записи и сохранить расхождения в тексте.",
      "Compare the notes and leave the discrepancies in the text."
    ],
    [
      "Такий спосіб записувати спостереження я б пов’язав із",
      "Такой способ записывать наблюдения я бы связал с",
      "I would connect this way of recording observations with"
    ],
    [
      "філософським гонзо",
      "философским гонзо",
      "philosophical gonzo"
    ],
    [
      "не приховувати, звідки дивишся, і не видавати своє враження за єдиний опис. А питання про межі самого опису веде до",
      "не скрывать, откуда смотришь, и не выдавать впечатление за единственно верное описание. А вопрос о границах самого описания ведёт к",
      "make your perspective explicit and don’t present your impression as the only possible account. The question of what an account can encompass leads to the"
    ],
    [
      "Теорії Нічого",
      "Теории Ничего",
      "Theory of Nothing"
    ],
    [
      "Теорія Нічого",
      "Теория Ничего",
      "Theory of Nothing"
    ],
    [
      "Завантажуємо запис…",
      "Загружаем запись…",
      "Loading the post…"
    ],
    [
      "Запис не знайдено",
      "Запись не найдена",
      "Post not found"
    ],
    [
      "Теми",
      "Темы",
      "Topics"
    ],
    [
      "Теги",
      "Теги",
      "Tags"
    ],
    [
      "Тема",
      "Тема",
      "Topic"
    ],
    [
      "Тег",
      "Тег",
      "Tag"
    ],
    [
      "Усі теги",
      "Все теги",
      "All tags"
    ],
    [
      "Пошук у «Думках»",
      "Поиск в «Мыслях»",
      "Search Thoughts"
    ],
    [
      "Заголовок, текст або тема",
      "Заголовок, текст или тема",
      "Title, text, or topic"
    ],
    [
      "Шукати",
      "Найти",
      "Search"
    ],
    [
      "Скинути",
      "Сбросить",
      "Reset"
    ],
    [
      "Не вдалося завантажити запис",
      "Не удалось загрузить запись",
      "Could not load post"
    ],
    [
      "Не вдалося виконати пошук. Спробуйте ще раз.",
      "Не удалось выполнить поиск. Попробуйте ещё раз.",
      "Search failed. Please try again."
    ],
    [
      "Не вдалося завантажити записи. Спробуйте оновити сторінку.",
      "Не удалось загрузить записи. Попробуйте обновить страницу.",
      "Could not load the posts. Try refreshing the page."
    ],
    [
      "Показано результатів",
      "Показано результатов",
      "Results shown"
    ],
    [
      "Спробуйте уточнити запит.",
      "Попробуйте уточнить запрос.",
      "Try narrowing your search."
    ],
    [
      "Знайдено записів",
      "Найдено записей",
      "Posts found"
    ],
    [
      "Нічого не знайдено. Спробуйте інший запит або скиньте фільтри.",
      "Ничего не найдено. Попробуйте другой запрос или сбросьте фильтры.",
      "No results. Try another search or reset the filters."
    ],
    [
      "За цими темами й тегами записів немає.",
      "По этим темам и тегам записей нет.",
      "No posts match these topics and tags."
    ],
    [
      "Поки немає опублікованих записів.",
      "Пока нет опубликованных записей.",
      "No posts have been published yet."
    ]
  ],
  "topics": [
    [
      "Усі теми розділу «Думки»: короткі описи й добірки опублікованих статей.",
      "Все темы раздела «Мысли»: краткие описания и подборки опубликованных статей.",
      "All topics in Thoughts: short descriptions and groups of published articles."
    ],
    [
      "Усі теми",
      "Все темы",
      "All topics"
    ],
    [
      "Архів думок",
      "Архив мыслей",
      "Thoughts archive"
    ],
    [
      "Оберіть тему, щоб побачити добірку опублікованих статей.",
      "Выберите тему, чтобы увидеть подборку опубликованных статей.",
      "Choose a topic to see its published articles."
    ],
    [
      "До всіх думок",
      "Ко всем мыслям",
      "Back to Thoughts"
    ],
    [
      "Завантажуємо теми…",
      "Загружаем темы…",
      "Loading topics…"
    ],
    [
      "Опубліковані теми",
      "Опубликованные темы",
      "Published topics"
    ],
    [
      "Увімкніть JavaScript, щоб завантажити перелік тем.",
      "Включите JavaScript, чтобы загрузить список тем.",
      "Enable JavaScript to load the topic list."
    ],
    [
      "Переглянути статті",
      "Посмотреть статьи",
      "View articles"
    ],
    [
      "Поки немає тем з опублікованими статтями.",
      "Пока нет тем с опубликованными статьями.",
      "There are no topics with published articles yet."
    ],
    [
      "Не вдалося завантажити теми. Спробуйте оновити сторінку.",
      "Не удалось загрузить темы. Попробуйте обновить страницу.",
      "Could not load topics. Try refreshing the page."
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
  .replace(/<meta property="og:locale" content="uk_UA">/,'<meta property="og:locale" content="'+(code==='ru'?'ru_RU':'en_GB')+'">')
  .replace(/<script[^>]+data-site-section="[^"]+"[^>]*><\/script>\r?\n?/g,"")
  .replace(/((?:src|href)=")\.\/assets\//g,"$1/assets/")
  .replace(/<a([^>]+)href="((?:\.\/|\/)[^"#?]+)(#[^"]+)?"([^>]*)>/g,(all,before,target,fragment='',after)=>{
    if(/\bhreflang=/.test(before+after))return all;
    const route=target.replace(/^\.\//,"/").replace(/\/$/,"").replace(/\.html$/,"");
    if(route.startsWith("/assets/")||route.startsWith("/api/"))return all;
    const clean=route==="/index"||route===""?"/":route, path=clean.slice(1);
    const localized=clean==="/"?"/"+code+"/":pages.has(path)?linkPath(path,code):null;
    if(localized)return "<a"+before+'href="'+localized+fragment+'"'+after+">";
    if(/^[a-z][a-z0-9/-]*$/.test(path)){
      return "<a"+before+'href="'+clean+fragment+'"'+after+' hreflang="uk"'+(/\btitle=/.test(before+after)?"":' title="'+labels[7]+'"')+">";
    }
    return all;
  });
 if(page==="activity"||page==="thoughts"||page==="topics")html=localizeFeed(html,page,code);
 if(page==="quotes")html=html.replace("</body>",'<script defer src="/assets/js/quotes.js"></script>\n</body>');
 return addAlternates(picker(html,page,code),page);
}
function localizeFeed(html,page,code){
 const prefix='/'+code, displayLocale=code==='ru'?'ru-RU':'en-GB';
 html=html.replaceAll("new Intl.DateTimeFormat('uk-UA',","new Intl.DateTimeFormat('"+displayLocale+"',").replaceAll("new Intl.PluralRules('uk')","new Intl.PluralRules('"+code+"')");
 html=html.replace(/(\/assets\/js\/navigation\.js)(?:\?v=[^"]+)?"/,'$1?v=full-locale1"');
 if(page==='thoughts'){
  html=html.replace('action="/thoughts"','action="'+prefix+'/thoughts/"');
  html=html.replace(
   `const id=new URLSearchParams(location.search).get('post');`,
   `const viewParams=new URLSearchParams(location.search);
 const id=viewParams.get('post'), slug=viewParams.get('slug');
 const single=id!==null||slug!==null;
 const localeQuery='lang='+document.documentElement.lang;`);
  html=html.replaceAll("if(id!==null){","if(single){").replaceAll("id===null","!single");
  html=html.replace("'/thoughts/'+item.slug","'"+prefix+"/thoughts/?slug='+encodeURIComponent(item.slug)").replaceAll("'/thoughts?post=","'"+prefix+"/thoughts/?post=").replaceAll("'/thoughts?'","'"+prefix+"/thoughts/?'").replaceAll("reset.href='/thoughts'","reset.href='"+prefix+"/thoughts/'");
  html=html.replace(`const search=id!==null?'?id='+encodeURIComponent(id):searchParams.size?'?'+searchParams.toString():'';`,`const search=slug!==null?'?slug='+encodeURIComponent(slug)+'&'+localeQuery:id!==null?'?id='+encodeURIComponent(id)+'&'+localeQuery:'?'+localeQuery+(searchParams.size?'&'+searchParams.toString():'');`);
  html=html.replace(`...(searchParams.size?[]:['/api/thoughts'])`,`...[]`);
  html=html.replace("const heading=make('h2',post.title);","if(post.content_locale==='uk')card.lang='uk'; const heading=make('h2',post.title);");
  html=html.replace("heading.textContent=post.title;","heading.textContent=post.title;if(post.content_locale==='uk')reader.lang='uk';");
  html=html.replace(`const post=ptr.test(id)?items.find(p=>p.id===id):null;`,`const post=slug!==null?items.find(p=>p.slug===slug):ptr.test(id)?items.find(p=>p.id===id):null;`);
  html=html.replace(`?'/'+kind+'/'+t.slug:`, `?'${prefix}/topics/?kind='+kind+'&term='+encodeURIComponent(t.slug):`);
  html=html.replace(`?'/topic/'+topic.slug:`, `?'${prefix}/topics/?kind=topic&term='+encodeURIComponent(topic.slug):`);
 }
 if(page==='topics'){
  html=html.replace(`fetch('/api/site-content/thought-articles'`,`fetch('/api/site-content/thought-articles?lang=${code}'`);
  html=html.replace(`a.href='/topic/'+t.slug;`,`a.href='${prefix}/topics/?kind=topic&term='+encodeURIComponent(t.slug);`);
  html=html.replace(`const countLabel=n=>n+' '+({one:'стаття',few:'статті',many:'статей'}[plural.select(n)]||'статті');`,code==='en'?`const countLabel=n=>n+' '+(n===1?'post':'posts');`:`const countLabel=n=>n+' '+({one:'статья',few:'статьи',many:'статей'}[plural.select(n)]||'статьи');`);
  const archive=`
(async()=>{
 const query=new URLSearchParams(location.search),kind=query.get('kind'),term=query.get('term');
 if(!['topic','tag'].includes(kind)||!term||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(term))return;
 const list=document.getElementById('topic-directory'), status=document.getElementById('topic-directory-status');
 const result=await fetch('/api/site-content/thought-articles?'+new URLSearchParams({kind,term,lang:'${code}',page:query.get('page')||'1'}),{headers:{Accept:'application/json'}}).then(r=>r.ok?r.json():null).catch(()=>null);
 const main=document.querySelector('main'), h1=main?.querySelector('h1'), header=h1?.closest('header');
 list.replaceChildren(); list.hidden=true;
 if(!result||!Array.isArray(result.items)){status.hidden=false;status.textContent=${JSON.stringify(code==="en"?"This archive is unavailable.":"Архив недоступен.")};return;}
 if(typeof result.term?.label==='string'){h1.textContent=result.term.label;document.title=result.term.label+' | Nyarłathøtep';}
 if(result.term?.description){const p=header.querySelector('p:not(.kicker)');if(p)p.textContent=result.term.description;}
 for(const item of result.items){const a=document.createElement('a'), t=document.createElement('h2');a.className='topic-tile';
  a.href='${prefix}/thoughts/?'+new URLSearchParams(item.slug?{slug:item.slug}:{post:item.id});t.textContent=item.title;a.append(t);
  if(item.lead){const p=document.createElement('p');p.textContent=item.lead;a.append(p);}list.append(a);}
 const nav=document.createElement('nav');
 for(const [delta,label] of [[-1,${JSON.stringify(code==="en"?"Previous page":"Предыдущая страница")}],[1,${JSON.stringify(code==="en"?"Next page":"Следующая страница")}]]){if(delta<0&&result.page<2||delta>0&&!result.has_next)continue;
  const a=document.createElement('a');a.href='?'+new URLSearchParams({kind,term,page:String(result.page+delta)});a.textContent=label;nav.append(a);}
 if(nav.children.length)list.after(nav);
 status.hidden=list.children.length>0;list.hidden=!status.hidden;
 if(!status.hidden)status.textContent=${JSON.stringify(code==="en"?"No published posts in this archive.":"В архиве пока нет опубликованных записей.")};
})();
`;
  html=html.replace(` const list=document.getElementById('topic-directory'),status=`, ` if(new URLSearchParams(location.search).has('term'))return;\n const list=document.getElementById('topic-directory'),status=`);
  html=html.replace("</body>","<script>"+archive+"</script>\n</body>");
  html=html.replace("a.append(make('h2',t.label));","if(t.content_locale==='uk')a.lang='uk'; a.append(make('h2',t.label));");
 }
 if(page==='activity'){
  html=html.replace(`fetch('/api/site-content/activity'`,`fetch('/api/site-content/activity?lang=${code}'`);
  html=html.replace("const demo=item.title.startsWith('ДЕМО · ');","const demo=/^(?:ДЕМО|DEMO) · /i.test(item.title);");
  html=html.replace("demo?item.title.slice('ДЕМО · '.length):item.title","demo?item.title.replace(/^(?:ДЕМО|DEMO) · /i,''):item.title");
  if(code==='en')html=html.replace("'Сайт · '","'Website · '").replace("' · ДЕМО'","' · DEMO'");
  html=html.replace(`card.dataset.feedChannel='site';`,`card.dataset.feedChannel='site';\n   if(item.content_locale==='uk')card.lang='uk';`);
 }
 return html;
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
