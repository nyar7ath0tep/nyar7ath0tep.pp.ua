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
  .replace(/<script[^>]+src="[^"]*idea-essay-content\.js[^"]*"[^>]*><\/script>\r?\n?/g,"")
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
