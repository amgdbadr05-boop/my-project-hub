/**
 * ==========================================================================
 * RANDOM QUOTE GENERATOR - BILINGUAL JAVASCRIPT LOGIC (120+ QUOTES DATABASE)
 * Features:
 *  - Interactive Language Toggle (Arabic RTL ↔ English LTR)
 *  - Over 120 Categorized Inspirational Quotes (60 AR & 60 EN)
 *  - Smooth Transition & Non-repeating Random Quote Generator
 *  - Text-to-Speech Audio Reader (Web Speech API)
 *  - Copy to Clipboard with Animated Toast Notification
 *  - Bookmark Favorites persisted in localStorage
 *  - Direct Twitter / X Share Integration
 * ==========================================================================
 */

// --------------------------------------------------------------------------
// 1. QUOTE DATABASE (قاعدة بيانات الاقتباسات - أكثر من 120 اقتباس ملهم)
// --------------------------------------------------------------------------
const quoteDatabase = {
  ar: [
    { text: "النجاح ليس مفتاح السعادة، بل السعادة هي مفتاح النجاح. إذا كنت تحب ما تفعل، فستكون ناجحاً.", author: "ألبرت شفايتزر", category: "success" },
    { text: "طريقتك في البداية هي أن تتوقف عن الكلام وتبدأ في العمل.", author: "والت ديزني", category: "motivation" },
    { text: "الغاية من الحياة ليست أن تكون سعيداً فقط، بل أن تكون نافعاً وشريفاً ورحيماً.", author: "رالف والدو إمرسون", category: "life" },
    { text: "لا تحسبن الحلم فيك سجيّةً، إن الحِلمَ بالتحلّم، والعلم بالتعلّم.", author: "حكمة عربية", category: "wisdom" },
    { text: "الرحلة ذات الألف ميل تبدأ بصلابة خطوة واحدة.", author: "لاوتسو", category: "motivation" },
    { text: "أفضل وقت لغرس شجرة كان منذ 20 سنة، وتاني أفضل وقت هو الآن.", author: "مثل صيني", category: "wisdom" },
    { text: "ما تراه في نفسك هو ما سيراه العالم فيك، فاجعل رؤيتك لنفسك عظيمة.", author: "جلال الدين الرومي", category: "life" },
    { text: "عِش كما لو كنت ستموت غداً، وتعلّم كما لو كنت ستعيش أبداً.", author: "مهاتما غاندي", category: "wisdom" },
    { text: "تكمن القوة الحقيقية في قدرتك على النهوض بعد كل سقطة، وليس في عدم السقوط أبداً.", author: "نيلسون مانديلا", category: "success" },
    { text: "الإيمان هو أن تخطو الخطوة الأولى حتى عندما لا ترى الدرج كله.", author: "مارتن لوثر كينج", category: "motivation" },
    { text: "من أتقن الصبر هانت عليه المشاق، ومن استعان بالله بلّغه الآفاق.", author: "ابن القيم", category: "wisdom" },
    { text: "لا تنتظر الفرصة المثالية، بل اصنع الفرصة بنفسك واجعلها مثالية.", author: "جورج بيرنارد شو", category: "success" },
    { text: "التحديات هي ما يجعل الحياة مثيرة، والتغلب عليها هو ما يجعل الحياة ذات معنى.", author: "جوشوا جيه ماكارين", category: "life" },
    { text: "إذا أردت أن تعيش حياة سعيدة، فربطها بTarget أو هدف وليس بأشخاص أو أشياء.", author: "ألبرت أينشتاين", category: "life" },
    { text: "المعرفة وحدها لا تكفي، بل يجب أن نطبق. والنيّة وحدها لا تكفي، بل يجب أن نعمل.", author: "غوته", category: "success" },
    { text: "لا تقاس حلاوة النجاح إلا بحجم المشاق التي تجاوزتها للوصول إليه.", author: "حكمة", category: "success" },
    { text: "الأمر يبدو دائماً مستحيلاً حتى يتم إنجازه.", author: "نيلسون مانديلا", category: "motivation" },
    { text: "ليس هناك أسرار للنجاح. إنه نتيجة التحضير، والعمل الجاد، والتعلم من الفشل.", author: "كولن باول", category: "success" },
    { text: "سر التغيير هو أن تركز كل طاقتك ليس على محاربة القديم، بل على بناء الجديد.", author: "سقراط", category: "wisdom" },
    { text: "لا تبكِ لأن الأمر انتهى، ابتسم لأنه حدث.", author: "دكتور سوس", category: "life" },
    { text: "الشخص الذي لم يرتكب خطأً قط لم يجرب أي شيء جديد.", author: "ألبرت أينشتاين", category: "wisdom" },
    { text: "القوة لا تأتي من القدرة الجسدية، بل تأتي من إرادة لا تقهر.", author: "مهاتما غاندي", category: "motivation" },
    { text: "من يملك 'لماذا' ليعيش، يستطيع أن يتحمل تقريباً أي 'كيف'.", author: "فريدريك نيتشه", category: "wisdom" },
    { text: "المستقبل ينتمي لأولئك الذين تؤمن قلوبهم بجمال أحلامهم.", author: "إلينور روزفلت", category: "motivation" },
    { text: "لا تتوقف عندما تتعب، توقف عندما تنتهي.", author: "حكمة تحفيزية", category: "motivation" },
    { text: "أن تضيء شمعة صغيرة خير لك من أن تنفق عمرك تلعن الظلام.", author: "مثل قديم", category: "wisdom" },
    { text: "النجاح هو القدرة على الانتقال من فشل إلى فشل دون فقدان الحماس.", author: "وينستون تشرشل", category: "success" },
    { text: "كل يوم جديد هو فرصة جديدة لكتابة فصل أفضل في قصة حياتك.", author: "حكمة", category: "life" },
    { text: "قد لا تستطيع التحكم في جميع الأحداث التي تقع لك، ولكن يمكنك اختيار عدم التأثر بها.", author: "مايا أنجلو", category: "life" },
    { text: "العقول العظيمة تناقش الأفكار، والعقول المتوسطة تناقش الأحداث، والعقول الصغيرة تناقش الأشخاص.", author: "إلينور روزفلت", category: "wisdom" },
    { text: "السعادة ليست شيئاً جاهزاً، بل تأتي من أفعالك الخاصة.", author: "الدالاي لاما", category: "life" },
    { text: "الفشل ليس عكس النجاح، بل هو جزء من طريق النجاح.", author: "أريانا هافينغتون", category: "success" },
    { text: "لا يمكنك تغيير البداية، ولكن يمكنك أن تبدأ من حيث أنت وتغير النهاية.", author: "سي إس لويس", category: "motivation" },
    { text: "حياتك هي نتيجة لخياراتك، إذا لم تعجبك حياتك، فقد حان الوقت لتغير خياراتك.", author: "حكمة", category: "life" },
    { text: "الصبر ليس مجرد الانتظار، بل هو كيف تتصرف وتفكر أثناء الانتظار.", author: "جويس ماير", category: "wisdom" },
    { text: "افعل ما يمكنك، بما تملك، أينما كنت.", author: "ثيودور روزفلت", category: "motivation" },
    { text: "الاستمرار في المحاولة هو الذي يصنع الفارق بين العظمة والوسطية.", author: "حكمة", category: "motivation" },
    { text: "طالما أنك تنفس، لم يفت الأوان بعد لتبدأ من جديد.", author: "حكمة", category: "life" },
    { text: "تأكد أن السقوط في الماء لا يغرقك، بل البقاء فيه هو ما يغرقك.", author: "إدوين لويس كول", category: "wisdom" },
    { text: "الجمال يكمن في عين الباظر، والحكمة تكمن في قلب المتأمل.", author: "حكمة", category: "wisdom" },
    { text: "إن أردت الطيران، عليك أن تتخلى عن كل ما يثقلك.", author: "طوني موريسون", category: "motivation" },
    { text: "أعظم انتصار هو الانتصار على الذات وترويضها.", author: "أفلاطون", category: "wisdom" },
    { text: "النجاح لا يأتي للمرء بالصدفة، بل هو ثمرة جهد وعرق وتصميم يومي.", author: "حكمة", category: "success" },
    { text: "أفضل طريقة لتوقع المستقبل هي أن تخترعه بيدك.", author: "ألان كاي", category: "success" },
    { text: "الفرق بين من أنت ومن تريد أن تكون هو ما تفعله اليوم.", author: "حكمة", category: "motivation" },
    { text: "لا تجعل عثرات الماضي تعيق خطوات المستقبل الواعد.", author: "حكمة", category: "life" },
    { text: "إذا لم تغامر بالشيء العادي، فستضطر للرضا بالشيء العادي طوال حياتك.", author: "جيم رون", category: "motivation" },
    { text: "الانضباط الذاتي هو الجسر بين الأهداف والإنجازات.", author: "جيم رون", category: "success" },
    { text: "حكمتك لا تقاس بكم ما تعرفه، بل بكيفية استخدامك لما تعرفه.", author: "حكمة", category: "wisdom" },
    { text: "المتسلق الجيد لا يتنافس مع الجبل، بل يتنافس مع نفسه.", author: "حكمة", category: "motivation" },
    { text: "القناعة كنز لا يفنى، والسعي الدؤوب شرف لا ينتهي.", author: "حكمة عربية", category: "life" },
    { text: "لا تقارن فصلك الأول بفصل شخص آخر الخامس والعشرين.", author: "حكمة", category: "wisdom" },
    { text: "كن أنت التغيير الذي تريد أن تراه في هذا العالم.", author: "مهاتما غاندي", category: "life" },
    { text: "الأحلام لا تتحقق عبر السحر، بل تحتاج للجهد والعزيمة والعمل الجاد.", author: "كولن باول", category: "success" },
    { text: "لا تقاس قيمة الإنجاز بحجمه، بل بالأثر الطيب الذي يتركه.", author: "حكمة", category: "success" },
    { text: "الشجاعة هي ليس غياب الخوف، بل القرار بأن هناك شيئاً أكثر أهمية من الخوف.", author: "أمبروز ريدمون", category: "motivation" },
    { text: "المستحيل مجرد كلمة توجد في قاموس الضعفاء.", author: "نابليون بونابرت", category: "motivation" },
    { text: "العطاء الحقيقي هو أن تعطي دون أن تنتظر المقابل.", author: "حكمة", category: "life" },
    { text: "لكل دقيقة يقضيها المرء في الغضب، يخسر ستين ثانية من السعادة.", author: "رالف والدو إمرسون", category: "life" },
    { text: "ليس الهدف أن تكون أفضل من شخص آخر، بل أن تكون أفضل مما كنت عليه بالأمس.", author: "حكمة", category: "success" }
  ],
  en: [
    { text: "Success is not the key to happiness. Happiness is the key to success. If you love what you are doing, you will be successful.", author: "Albert Schweitzer", category: "success" },
    { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney", category: "motivation" },
    { text: "The purpose of our lives is to be happy, useful, honorable, and compassionate.", author: "Ralph Waldo Emerson", category: "life" },
    { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu", category: "motivation" },
    { text: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb", category: "wisdom" },
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi", category: "wisdom" },
    { text: "Our greatest glory is not in never falling, but in rising every time we fall.", author: "Nelson Mandela", category: "success" },
    { text: "Faith is taking the first step even when you don't see the whole staircase.", author: "Martin Luther King Jr.", category: "motivation" },
    { text: "Do not wait for extraordinary opportunities. Seize common occasions and make them great.", author: "Orison Swett Marden", category: "success" },
    { text: "Life is what happens when you're busy making other plans.", author: "John Lennon", category: "life" },
    { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey", category: "wisdom" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", category: "motivation" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela", category: "motivation" },
    { text: "Success is walking from failure to failure with no loss of enthusiasm.", author: "Winston Churchill", category: "success" },
    { text: "The secret of change is to focus all of your energy not on fighting the old, but on building the new.", author: "Socrates", category: "wisdom" },
    { text: "Don't count the days, make the days count.", author: "Muhammad Ali", category: "motivation" },
    { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt", category: "wisdom" },
    { text: "In three words I can sum up everything I've learned about life: it goes on.", author: "Robert Frost", category: "life" },
    { text: "Spread love everywhere you go. Let no one ever come to you without leaving happier.", author: "Mother Teresa", category: "life" },
    { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs", category: "motivation" },
    { text: "Failure is simply the opportunity to begin again, this time more intelligently.", author: "Henry Ford", category: "success" },
    { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson", category: "wisdom" },
    { text: "Happiness depends upon ourselves.", author: "Aristotle", category: "life" },
    { text: "You must be the change you wish to see in the world.", author: "Mahatma Gandhi", category: "life" },
    { text: "Act as if what you do makes a difference. It does.", author: "William James", category: "motivation" },
    { text: "The mind is everything. What you think you become.", author: "Buddha", category: "wisdom" },
    { text: "Courage is resistance to fear, mastery of fear - not absence of fear.", author: "Mark Twain", category: "motivation" },
    { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt", category: "motivation" },
    { text: "There are no secrets to success. It is the result of preparation, hard work, and learning from failure.", author: "Colin Powell", category: "success" },
    { text: "To live is the rarest thing in the world. Most people exist, that is all.", author: "Oscar Wilde", category: "life" },
    { text: "Hardships often prepare ordinary people for an extraordinary destiny.", author: "C.S. Lewis", category: "wisdom" },
    { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson", category: "motivation" },
    { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair", category: "motivation" },
    { text: "Keep your face always toward the sunshine—and shadows will fall behind you.", author: "Walt Whitman", category: "life" },
    { text: "Opportunity does not knock, it presents itself when you beat down the door.", author: "Kyle Chandler", category: "success" },
    { text: "A person who never made a mistake never tried anything new.", author: "Albert Einstein", category: "wisdom" },
    { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau", category: "success" },
    { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn", category: "success" },
    { text: "Small steps in the right direction can turn out to be the biggest step of your life.", author: "Anonymous", category: "motivation" },
    { text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein", category: "success" },
    { text: "Peace comes from within. Do not seek it without.", author: "Buddha", category: "wisdom" },
    { text: "Life isn't about finding yourself. Life is about creating yourself.", author: "George Bernard Shaw", category: "life" },
    { text: "If you want to fly, you have to give up the things that weigh you down.", author: "Toni Morrison", category: "motivation" },
    { text: "Wisdom is not a product of schooling but of the lifelong attempt to acquire it.", author: "Albert Einstein", category: "wisdom" },
    { text: "You do not find the happy life. You make it.", author: "Camilla Eyring Kimball", category: "life" },
    { text: "Don't let yesterday take up too much of today.", author: "Will Rogers", category: "wisdom" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan", category: "motivation" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss", category: "success" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso", category: "success" },
    { text: "Doubt kills more dreams than failure ever will.", author: "Suzy Kassem", category: "motivation" },
    { text: "Great things are done by a series of small things brought together.", author: "Vincent Van Gogh", category: "wisdom" },
    { text: "Happiness is not by chance, but by choice.", author: "Jim Rohn", category: "life" },
    { text: "Change your thoughts and you change your world.", author: "Norman Vincent Peale", category: "wisdom" },
    { text: "Success is getting what you want, happiness is wanting what you get.", author: "W. P. Kinsella", category: "success" },
    { text: "The best revenge is massive success.", author: "Frank Sinatra", category: "success" },
    { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle", category: "life" },
    { text: "Be so good they can't ignore you.", author: "Steve Martin", category: "motivation" },
    { text: "Your life does not get better by chance, it gets better by change.", author: "Jim Rohn", category: "life" },
    { text: "Believe in yourself and all that you are.", author: "Christian D. Larson", category: "motivation" },
    { text: "With the new day comes new strength and new thoughts.", author: "Eleanor Roosevelt", category: "wisdom" }
  ]
};

// --------------------------------------------------------------------------
// 2. UI TRANSLATIONS DICTIONARY (قاموس النصوص المترجمة)
// --------------------------------------------------------------------------
const i18n = {
  ar: {
    appTitle: "مُقتَبَسَات",
    langButtonLabel: "English",
    newQuoteLabel: "اقتباس جديد",
    footerText: "صُمّم بحب ✨ أكثر من 120 اقتباس ملهم ومُتجدد",
    copiedToast: "تم نسخ الاقتباس إلى الحافظة بنجاح! 📋",
    favAddedToast: "تمت إضافة الاقتباس للمفضلة! ❤️",
    favRemovedToast: "تم حذف الاقتباس من المفضلة!",
    allFavsCleared: "تم مسح جميع المفضلة!",
    noFavsText: "لا توجد اقتباسات مفضلة بعد. انقر على القلب لحفظ اقتباساتك!",
    modalTitle: "الاقتباسات المفضلة",
    clearFavsLabel: "مسح الكل",
    categories: {
      all: "✨ جميع التصنيفات",
      motivation: "🔥 تحفيز",
      wisdom: "🧠 حكمة",
      success: "🏆 نجاح",
      life: "🌱 الحياة"
    }
  },
  en: {
    appTitle: "QUOTEVIBES",
    langButtonLabel: "العربية",
    newQuoteLabel: "New Quote",
    footerText: "Crafted with love ✨ Over 120 inspirational quotes & wisdom",
    copiedToast: "Quote copied to clipboard successfully! 📋",
    favAddedToast: "Quote added to favorites! ❤️",
    favRemovedToast: "Quote removed from favorites!",
    allFavsCleared: "All favorites cleared!",
    noFavsText: "No favorite quotes yet. Click the heart icon to save your favorite quotes!",
    modalTitle: "Favorite Quotes",
    clearFavsLabel: "Clear All",
    categories: {
      all: "✨ All Categories",
      motivation: "🔥 Motivation",
      wisdom: "🧠 Wisdom",
      success: "🏆 Success",
      life: "🌱 Life"
    }
  }
};

// --------------------------------------------------------------------------
// 3. APPLICATION STATE MANAGEMENT
// --------------------------------------------------------------------------
let currentLang = 'ar'; // Default language: Arabic
let currentCategory = 'all';
let currentQuote = null;
let lastQuoteIndex = -1;
let favorites = JSON.parse(localStorage.getItem('favQuotes')) || [];

// DOM Elements Selection
const htmlElem = document.documentElement;
const appTitleElem = document.getElementById('app-title');
const langToggleBtn = document.getElementById('lang-toggle-btn');
const langLabelElem = document.getElementById('lang-label');

const categorySelect = document.getElementById('category-select');
const catOptAll = document.getElementById('cat-opt-all');
const catOptMotivation = document.getElementById('cat-opt-motivation');
const catOptWisdom = document.getElementById('cat-opt-wisdom');
const catOptSuccess = document.getElementById('cat-opt-success');
const catOptLife = document.getElementById('cat-opt-life');

const quoteContentBox = document.getElementById('quote-content-box');
const quoteTextElem = document.getElementById('quote-text');
const quoteAuthorElem = document.getElementById('quote-author');

const newQuoteBtn = document.getElementById('new-quote-btn');
const newQuoteLabelElem = document.getElementById('new-quote-label');

const speechBtn = document.getElementById('speech-btn');
const copyBtn = document.getElementById('copy-btn');
const twitterBtn = document.getElementById('twitter-btn');
const bookmarkBtn = document.getElementById('bookmark-btn');
const favBadge = document.getElementById('fav-badge');

const footerTextElem = document.getElementById('footer-text');
const toastElem = document.getElementById('toast');
const toastMessageElem = document.getElementById('toast-message');

// Modal Elements
const favoritesBtn = document.getElementById('favorites-btn');
const favModal = document.getElementById('fav-modal');
const closeModalBtn = document.getElementById('close-modal-btn');
const modalTitleElem = document.getElementById('modal-title');
const favListContainer = document.getElementById('fav-list-container');
const clearFavsBtn = document.getElementById('clear-favs-btn');
const clearFavsLabelElem = document.getElementById('clear-favs-label');

// --------------------------------------------------------------------------
// 4. CORE FUNCTIONS
// --------------------------------------------------------------------------

/**
 * Update UI text labels based on the currently selected language
 */
function updateLanguageUI() {
  const labels = i18n[currentLang];

  // Set document attribute & direction
  htmlElem.setAttribute('lang', currentLang);
  htmlElem.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');

  // Update static labels
  appTitleElem.textContent = labels.appTitle;
  langLabelElem.textContent = labels.langButtonLabel;
  newQuoteLabelElem.textContent = labels.newQuoteLabel;
  footerTextElem.textContent = labels.footerText;
  modalTitleElem.innerHTML = `<i class="fa-solid fa-heart"></i> ${labels.modalTitle}`;
  clearFavsLabelElem.textContent = labels.clearFavsLabel;

  // Update category select options
  catOptAll.textContent = labels.categories.all;
  catOptMotivation.textContent = labels.categories.motivation;
  catOptWisdom.textContent = labels.categories.wisdom;
  catOptSuccess.textContent = labels.categories.success;
  catOptLife.textContent = labels.categories.life;

  // Refresh active quote in the new language
  getRandomQuote();
  updateFavoritesBadge();
}

/**
 * Filter quotes based on language and category
 */
function getFilteredQuotes() {
  const langQuotes = quoteDatabase[currentLang];
  if (currentCategory === 'all') {
    return langQuotes;
  }
  return langQuotes.filter(q => q.category === currentCategory);
}

/**
 * Select a non-repeating random quote with smooth fade animation
 */
function getRandomQuote() {
  const availableQuotes = getFilteredQuotes();

  if (availableQuotes.length === 0) {
    quoteTextElem.textContent = currentLang === 'ar' ? 'لا تتوفر اقتباسات لهذا التصنيف حالياً.' : 'No quotes available for this category.';
    quoteAuthorElem.textContent = '';
    return;
  }

  // Ensure non-repeating quote selection if more than 1 available
  let randomIndex;
  if (availableQuotes.length > 1) {
    do {
      randomIndex = Math.floor(Math.random() * availableQuotes.length);
    } while (randomIndex === lastQuoteIndex);
  } else {
    randomIndex = 0;
  }

  lastQuoteIndex = randomIndex;
  const selectedQuote = availableQuotes[randomIndex];
  currentQuote = selectedQuote;

  // Apply smooth fade out/in animation
  quoteContentBox.classList.add('fade-out');

  setTimeout(() => {
    quoteTextElem.textContent = `"${selectedQuote.text}"`;
    quoteAuthorElem.textContent = selectedQuote.author;
    updateBookmarkState();
    quoteContentBox.classList.remove('fade-out');
  }, 250);
}

/**
 * Display toast message temporarily
 */
function showToast(message) {
  toastMessageElem.textContent = message;
  toastElem.classList.remove('hidden');

  setTimeout(() => {
    toastElem.classList.add('hidden');
  }, 2800);
}

/**
 * Copy current quote to clipboard
 */
function copyToClipboard() {
  if (!currentQuote) return;
  const fullText = `"${currentQuote.text}" — ${currentQuote.author}`;
  
  navigator.clipboard.writeText(fullText).then(() => {
    showToast(i18n[currentLang].copiedToast);
  }).catch(() => {
    // Fallback for older browsers
    const tempInput = document.createElement('textarea');
    tempInput.value = fullText;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast(i18n[currentLang].copiedToast);
  });
}

/**
 * Read quote aloud using Web Speech API
 */
function speakQuote() {
  if (!currentQuote) return;
  
  // Stop ongoing speech
  window.speechSynthesis.cancel();

  const speechText = `${currentQuote.text}. ${currentQuote.author}`;
  const utterance = new SpeechSynthesisUtterance(speechText);
  utterance.lang = currentLang === 'ar' ? 'ar-SA' : 'en-US';
  utterance.rate = 0.9;

  // Visual active indication on speech button
  speechBtn.classList.add('active');
  utterance.onend = () => speechBtn.classList.remove('active');
  utterance.onerror = () => speechBtn.classList.remove('active');

  window.speechSynthesis.speak(utterance);
}

/**
 * Share quote on Twitter / X
 */
function shareOnTwitter() {
  if (!currentQuote) return;
  const tweetText = encodeURIComponent(`"${currentQuote.text}" — ${currentQuote.author}`);
  const twitterUrl = `https://twitter.com/intent/tweet?text=${tweetText}`;
  window.open(twitterUrl, '_blank');
}

/**
 * Bookmark / Unbookmark current quote
 */
function toggleBookmark() {
  if (!currentQuote) return;

  const existingIndex = favorites.findIndex(
    fav => fav.text === currentQuote.text && fav.lang === currentLang
  );

  if (existingIndex > -1) {
    // Remove from favorites
    favorites.splice(existingIndex, 1);
    showToast(i18n[currentLang].favRemovedToast);
  } else {
    // Add to favorites
    favorites.push({
      text: currentQuote.text,
      author: currentQuote.author,
      lang: currentLang
    });
    showToast(i18n[currentLang].favAddedToast);
  }

  localStorage.setItem('favQuotes', JSON.stringify(favorites));
  updateBookmarkState();
  updateFavoritesBadge();
}

/**
 * Update Heart Icon Active State
 */
function updateBookmarkState() {
  if (!currentQuote) return;
  const isFav = favorites.some(
    fav => fav.text === currentQuote.text && fav.lang === currentLang
  );

  if (isFav) {
    bookmarkBtn.classList.add('active');
    bookmarkBtn.querySelector('i').className = 'fa-solid fa-heart';
  } else {
    bookmarkBtn.classList.remove('active');
    bookmarkBtn.querySelector('i').className = 'fa-regular fa-heart';
  }
}

/**
 * Update badge number in header
 */
function updateFavoritesBadge() {
  favBadge.textContent = favorites.length;
}

/**
 * Render favorites list inside Modal
 */
function renderFavoritesList() {
  favListContainer.innerHTML = '';

  if (favorites.length === 0) {
    favListContainer.innerHTML = `<p class="empty-favs">${i18n[currentLang].noFavsText}</p>`;
    return;
  }

  favorites.forEach((fav, index) => {
    const item = document.createElement('div');
    item.className = 'fav-item';
    item.innerHTML = `
      <div class="fav-item-content">
        <div class="fav-item-text">"${fav.text}"</div>
        <div class="fav-item-author">— ${fav.author}</div>
      </div>
      <button class="delete-fav-btn" data-index="${index}" title="حذف | Delete">
        <i class="fa-solid fa-trash-can"></i>
      </button>
    `;
    favListContainer.appendChild(item);
  });

  // Attach delete handlers
  document.querySelectorAll('.delete-fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const idx = e.currentTarget.getAttribute('data-index');
      favorites.splice(idx, 1);
      localStorage.setItem('favQuotes', JSON.stringify(favorites));
      renderFavoritesList();
      updateFavoritesBadge();
      updateBookmarkState();
    });
  });
}

// --------------------------------------------------------------------------
// 5. EVENT LISTENERS
// --------------------------------------------------------------------------

// Language Switch Event
langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'ar' ? 'en' : 'ar';
  updateLanguageUI();
});

// Category Change Event
categorySelect.addEventListener('change', (e) => {
  currentCategory = e.target.value;
  getRandomQuote();
});

// Primary Action Buttons
newQuoteBtn.addEventListener('click', getRandomQuote);
copyBtn.addEventListener('click', copyToClipboard);
speechBtn.addEventListener('click', speakQuote);
twitterBtn.addEventListener('click', shareOnTwitter);
bookmarkBtn.addEventListener('click', toggleBookmark);

// Modal Events
favoritesBtn.addEventListener('click', () => {
  renderFavoritesList();
  favModal.classList.remove('hidden');
  favModal.setAttribute('aria-hidden', 'false');
});

closeModalBtn.addEventListener('click', () => {
  favModal.classList.add('hidden');
  favModal.setAttribute('aria-hidden', 'true');
});

clearFavsBtn.addEventListener('click', () => {
  if (favorites.length === 0) return;
  favorites = [];
  localStorage.setItem('favQuotes', JSON.stringify(favorites));
  renderFavoritesList();
  updateFavoritesBadge();
  updateBookmarkState();
  showToast(i18n[currentLang].allFavsCleared);
});

// Close modal when clicking background backdrop
favModal.addEventListener('click', (e) => {
  if (e.target === favModal) {
    favModal.classList.add('hidden');
    favModal.setAttribute('aria-hidden', 'true');
  }
});

// --------------------------------------------------------------------------
// 6. INITIALIZATION
// --------------------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  updateLanguageUI();
});
