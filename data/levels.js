/*
 * PyType typing lessons
 * =====================
 * This is the file to edit to add or change typing practice.
 * (The Code Lab exercises live in data/codelab.js.)
 *
 * TRACKS groups the lessons into topics. Every lesson is open: there is no locking.
 *
 * Each lesson has:
 *   id          unique short name (letters, no spaces). Don't change it later:
 *               saved stars and scores use it.
 *   track       which topic it belongs to (an id from TRACKS)
 *   targetWpm   speed needed for 3 stars
 *   name        title shown on the lesson card
 *   description one line under the title
 *   type        "words"    -> items are mixed and joined with spaces
 *               "lines"    -> a few items are typed, one per line
 *               "snippets" -> one multi-line item is typed per round
 *   items       the things to type. Each item is
 *                 ["text to type", "English explanation", "Arabic explanation"]
 *               or, for multi-line code,
 *                 { text: code`...`, info: "English", ar: "Arabic" }
 *
 * `code` (defined below) removes the common indentation from a template string,
 * so snippets can be indented naturally in this file. Backslashes stay as typed.
 */

function code(strings, ...values) {
  let raw = String.raw({ raw: strings.raw }, ...values);
  let lines = raw.replace(/\t/g, "    ").split("\n");
  while (lines.length && lines[0].trim() === "") lines.shift();
  while (lines.length && lines[lines.length - 1].trim() === "") lines.pop();
  const indent = Math.min(
    ...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length)
  );
  return lines.map((l) => l.slice(indent).trimEnd()).join("\n");
}

const TRACKS = [
  { id: "keyboard", name: "Keyboard Basics", ar: "أساسيات لوحة المفاتيح",
    desc: "Learn where every key is, row by row, using Python words." },
  { id: "python", name: "Python", ar: "بايثون",
    desc: "Keywords, built-ins, symbols, vocabulary and real code." },
  { id: "ai", name: "AI & Machine Learning", ar: "الذكاء الاصطناعي وتعلّم الآلة",
    desc: "The words, tools and code used in AI engineering." },
];

const LEVELS = [
  // ================================================================
  // KEYBOARD BASICS
  // ================================================================
  {
    id: "homerow",
    track: "keyboard",
    targetWpm: 18,
    name: "Home Row",
    description: "Rest your fingers on A S D F and J K L ;. Feel the bumps on F and J.",
    type: "words",
    items: [
      ["as", "Keyword that gives something a nickname: import numpy as np.", "كلمة محجوزة تعطي اسماً مختصراً لشيء ما، مثل: import numpy as np."],
      ["all", "all() is True when every item is true.", "الدالة all() تُرجع True إذا كانت كل العناصر صحيحة."],
      ["add", "set.add() puts one item into a set.", "الدالة set.add() تضيف عنصراً واحداً إلى المجموعة."],
      ["hash", "hash() turns a value into a number. Dictionaries use it to find keys fast.", "الدالة hash() تحوّل القيمة إلى رقم، وتستخدمه القواميس للعثور على المفاتيح بسرعة."],
      ["has", "Common start of True/False names, like has_errors.", "بداية شائعة لأسماء المتغيرات المنطقية مثل has_errors."],
      ["df", "The usual name for a pandas DataFrame (a table of data).", "الاسم المعتاد لجدول بيانات pandas (DataFrame)."],
      ["dfs", "A list of several DataFrames.", "قائمة تحتوي على عدة جداول بيانات."],
      ["dd", "Usual nickname for dask.dataframe: import dask.dataframe as dd.", "الاسم المختصر المعتاد لمكتبة dask.dataframe."],
      ["ssl", "Python module for secure (encrypted) internet connections.", "وحدة في بايثون للاتصالات الآمنة والمشفّرة عبر الإنترنت."],
      ["flask", "Flask is a popular Python tool for building websites.", "Flask أداة مشهورة في بايثون لبناء المواقع."],
      ["dask", "Dask is a Python library for working with very big data.", "Dask مكتبة بايثون للتعامل مع البيانات الضخمة جداً."],
      ["dash", "Dash is a Python library for making data dashboards.", "Dash مكتبة بايثون لصنع لوحات عرض البيانات."],
      ["flag", "A True/False variable that remembers if something happened.", "متغير منطقي (صح/خطأ) يتذكّر إن حدث شيء ما."],
      ["flags", "Extra options, e.g. the flags argument in the re module.", "خيارات إضافية، مثل المعامل flags في وحدة re."],
      ["dag", "A graph of tasks with arrows and no loops, used by Airflow.", "رسم بياني للمهام بأسهم ومن دون حلقات، تستخدمه أداة Airflow."],
      ["hdf", "HDF5: a file format for big data. pandas can save to it.", "HDF5 صيغة ملفات للبيانات الكبيرة، ويمكن لـ pandas الحفظ بها."],
      ["half", "np.half is a small 16-bit decimal number type in NumPy.", "النوع np.half رقم عشري صغير بحجم 16 بت في NumPy."],
      ["dl", "Short for deep learning.", "اختصار لـ التعلّم العميق."],
      ["sdk", "Software Development Kit: a set of tools, e.g. the AWS SDK boto3.", "حزمة أدوات تطوير البرمجيات، مثل boto3 الخاصة بـ AWS."],
      ["a; d", "A semicolon puts two statements on one line (rarely used).", "الفاصلة المنقوطة تضع أمرين في سطر واحد (نادراً ما تُستخدم)."],
    ],
  },
  {
    id: "toprow",
    track: "keyboard",
    targetWpm: 20,
    name: "Top Row",
    description: "Reach up to Q W E R T Y U I O P, then return to the home row.",
    type: "words",
    items: [
      ["def", "Starts a function definition.", "تبدأ تعريف دالة."],
      ["for", "Loops over each item.", "تكرار على كل عنصر."],
      ["if", "Runs code only when a condition is true.", "تنفّذ الكود فقط إذا كان الشرط صحيحاً."],
      ["try", "Starts a block that may raise an error.", "تبدأ جزءاً من الكود قد يحدث فيه خطأ."],
      ["elif", "Else-if: checks another condition.", "وإلا إذا: تفحص شرطاً آخر."],
      ["yield", "Gives one value from a generator, then pauses.", "تعطي قيمة واحدة من المولّد ثم تتوقف مؤقتاً."],
      ["while", "Loops while a condition stays true.", "تكرار ما دام الشرط صحيحاً."],
      ["await", "Waits for async code to finish.", "تنتظر انتهاء الكود غير المتزامن."],
      ["assert", "Stops with an error if a condition is false. Used in tests.", "توقف البرنامج بخطأ إذا كان الشرط خاطئاً، وتُستخدم في الاختبارات."],
      ["type", "type() tells you what kind of value something is.", "الدالة type() تخبرك بنوع القيمة."],
      ["tuple", "An ordered collection that can't be changed: (1, 2).", "مجموعة مرتبة لا يمكن تعديلها: (1, 2)."],
      ["str", "The text type.", "نوع البيانات النصية."],
      ["float", "The decimal number type: 3.14.", "نوع الأرقام العشرية: 3.14."],
      ["split", "str.split() breaks text into a list of words.", "الدالة split() تقسم النص إلى قائمة كلمات."],
      ["strip", "str.strip() removes spaces from both ends.", "الدالة strip() تحذف المسافات من الطرفين."],
      ["upper", "str.upper() makes text UPPERCASE.", "الدالة upper() تحوّل النص إلى أحرف كبيرة."],
      ["title", "str.title() Makes Each Word Start With A Capital.", "الدالة title() تجعل أول حرف من كل كلمة كبيراً."],
      ["isdigit", "str.isdigit() checks if text is only numbers.", "الدالة isdigit() تتحقق إن كان النص أرقاماً فقط."],
      ["update", "dict.update() adds keys from another dictionary.", "الدالة update() تضيف مفاتيح من قاموس آخر."],
      ["sorted", "sorted() returns a new sorted list.", "الدالة sorted() تُرجع قائمة جديدة مرتبة."],
      ["filter", "filter() keeps only the items that pass a test.", "الدالة filter() تُبقي العناصر التي تنجح في الاختبار فقط."],
      ["repr", "repr() shows a value the way a programmer would write it.", "الدالة repr() تعرض القيمة كما يكتبها المبرمج."],
      ["pip", "pip installs Python packages: pip install requests.", "الأداة pip تثبّت حزم بايثون، مثل: pip install requests."],
      ["pytest", "pytest is the most popular tool for testing Python code.", "pytest أشهر أداة لاختبار كود بايثون."],
      ["requests", "requests is a library for getting data from websites.", "requests مكتبة لجلب البيانات من المواقع."],
      ["jupyter", "Jupyter notebooks mix code, results and notes. Popular in AI.", "دفاتر Jupyter تجمع الكود والنتائج والملاحظات، وهي شائعة في الذكاء الاصطناعي."],
      ["dataset", "A collection of data used to train or test a model.", "مجموعة بيانات تُستخدم لتدريب النموذج أو اختباره."],
      ["dtype", "The data type of a NumPy array, e.g. float64.", "نوع بيانات مصفوفة NumPy، مثل float64."],
      ["shape", "The size of an array, e.g. (3, 4) = 3 rows, 4 columns.", "أبعاد المصفوفة، مثل (3, 4) أي 3 صفوف و4 أعمدة."],
      ["reshape", "Changes an array's shape without changing its data.", "تغيّر أبعاد المصفوفة دون تغيير بياناتها."],
      ["fit", "model.fit() trains a model on data.", "الدالة fit() تدرّب النموذج على البيانات."],
      ["relu", "ReLU: a common activation function. Negatives become 0.", "دالة تفعيل شائعة تحوّل القيم السالبة إلى صفر."],
      ["keras", "Keras is an easy library for building neural networks.", "Keras مكتبة سهلة لبناء الشبكات العصبية."],
    ],
  },
  {
    id: "bottomrow",
    track: "keyboard",
    targetWpm: 20,
    name: "Bottom Row",
    description: "Curl down to Z X C V B N M , . / without looking.",
    type: "words",
    items: [
      ["print", "print() shows output on the screen.", "الدالة print() تعرض النتيجة على الشاشة."],
      ["input", "input() reads text typed by the user.", "الدالة input() تقرأ نصاً يكتبه المستخدم."],
      ["range", "range(5) gives the numbers 0, 1, 2, 3, 4.", "الدالة range(5) تعطي الأرقام 0 و1 و2 و3 و4."],
      ["len", "len() counts the items in something.", "الدالة len() تعدّ العناصر."],
      ["import", "Loads a module so you can use it.", "تحمّل وحدة لتتمكن من استخدامها."],
      ["class", "Defines a blueprint for creating objects.", "تعرّف قالباً لإنشاء الكائنات."],
      ["lambda", "A tiny function without a name.", "دالة صغيرة من دون اسم."],
      ["zip", "zip() pairs items from two lists.", "الدالة zip() تجمع عناصر قائمتين على شكل أزواج."],
      ["max", "max() returns the biggest value.", "الدالة max() تُرجع أكبر قيمة."],
      ["min", "min() returns the smallest value.", "الدالة min() تُرجع أصغر قيمة."],
      ["index", "The position of an item. Python counts from 0.", "موقع العنصر، وبايثون يبدأ العدّ من صفر."],
      ["except", "Catches an error raised in a try block.", "تلتقط الخطأ الذي حدث داخل try."],
      ["continue", "Skips to the next round of a loop.", "تنتقل إلى الدورة التالية من الحلقة."],
      ["break", "Leaves a loop immediately.", "تخرج من الحلقة فوراً."],
      ["bool", "The True/False type.", "نوع البيانات المنطقية: صح أو خطأ."],
      ["enumerate", "enumerate() gives each item with its number.", "الدالة enumerate() تعطي كل عنصر مع رقمه."],
      ["isinstance", "Checks if a value is of a certain type.", "تتحقق إن كانت القيمة من نوع معيّن."],
      ["numpy", "NumPy: Python's main library for fast number arrays.", "NumPy المكتبة الأساسية في بايثون للمصفوفات الرقمية السريعة."],
      ["pandas", "pandas: the library for tables of data.", "pandas مكتبة التعامل مع جداول البيانات."],
      ["sklearn", "scikit-learn: the classic machine learning library.", "scikit-learn المكتبة الكلاسيكية لتعلّم الآلة."],
      ["matplotlib", "matplotlib draws charts and graphs.", "matplotlib مكتبة لرسم المخططات والرسوم البيانية."],
      ["predict", "model.predict() makes guesses on new data.", "الدالة predict() تجعل النموذج يتنبأ بنتائج بيانات جديدة."],
      ["epoch", "One full pass of training over the whole dataset.", "دورة تدريب كاملة على كل البيانات."],
      ["batch", "A small group of examples the model learns from at once.", "مجموعة صغيرة من الأمثلة يتعلّم منها النموذج دفعة واحدة."],
      ["tensor", "A multi-dimensional array of numbers, used in deep learning.", "مصفوفة أرقام متعددة الأبعاد تُستخدم في التعلّم العميق."],
      ["np.mean", "The average of an array.", "المتوسط الحسابي للمصفوفة."],
      ["df.columns", "The column names of a DataFrame.", "أسماء أعمدة جدول البيانات."],
      ["a, b", "A comma separates items.", "الفاصلة تفصل بين العناصر."],
      ["a / b", "Slash is division.", "الشرطة المائلة تعني القسمة."],
    ],
  },
  {
    id: "numshift",
    track: "keyboard",
    targetWpm: 16,
    name: "Numbers & Symbols",
    description: "Capitals, digits and symbols. Press Shift with the opposite hand.",
    type: "words",
    items: [
      ["True", "Python's true value. Capital T!", "قيمة الصح في بايثون، بحرف T كبير."],
      ["False", "Python's false value.", "قيمة الخطأ في بايثون."],
      ["None", "Python's 'nothing' value.", "قيمة 'لا شيء' في بايثون."],
      ["x = 42", "Store 42 in the variable x.", "خزّن الرقم 42 في المتغير x."],
      ["x += 1", "Add 1 to x.", "أضف 1 إلى x."],
      ["range(10)", "The numbers 0 to 9.", "الأرقام من 0 إلى 9."],
      ["PI = 3.14", "Constants are written in CAPITALS.", "الثوابت تُكتب بأحرف كبيرة."],
      ["2 ** 8", "2 to the power of 8 = 256.", "2 أُس 8 يساوي 256."],
      ["7 % 2", "Remainder of 7 divided by 2 = 1.", "باقي قسمة 7 على 2 يساوي 1."],
      ["x[0]", "The first item of a list.", "العنصر الأول في القائمة."],
      ["x[-1]", "The last item of a list.", "العنصر الأخير في القائمة."],
      ["print(\"Hi!\")", "Brackets and quotes need Shift.", "الأقواس وعلامات التنصيص تحتاج إلى Shift."],
      ["f\"{name}!\"", "An f-string puts a variable inside text.", "نص f يضع قيمة متغير داخل النص."],
      ["@property", "A decorator that makes a method act like a value.", "مُزخرف يجعل الدالة تعمل كأنها قيمة."],
      ["# TODO", "A comment reminding you of unfinished work.", "تعليق يذكّرك بعمل لم يكتمل."],
      ["a != b", "Not equal.", "لا يساوي."],
      ["a >= b", "Greater than or equal.", "أكبر من أو يساوي."],
      ["{1, 2, 3}", "A set of three numbers.", "مجموعة من ثلاثة أرقام."],
      ["{\"a\": 1}", "A dictionary with one key and value.", "قاموس فيه مفتاح واحد وقيمته."],
      ["(a + b) * c", "Brackets change the order of maths.", "الأقواس تغيّر ترتيب العمليات الحسابية."],
      ["__init__", "The method that sets up a new object.", "الدالة التي تجهّز الكائن الجديد."],
      ["*args", "Collects extra arguments into a tuple.", "تجمع المعاملات الإضافية في tuple."],
      ["**kwargs", "Collects extra named arguments into a dict.", "تجمع المعاملات المسمّاة الإضافية في قاموس."],
      ["Python 3.12", "A recent version of Python.", "إصدار حديث من بايثون."],
      ["round(3.14159, 2)", "Rounds to 2 decimal places: 3.14.", "تقرّب الرقم إلى منزلتين عشريتين: 3.14."],
    ],
  },

  // ================================================================
  // PYTHON
  // ================================================================
  {
    id: "basics",
    track: "python",
    targetWpm: 22,
    name: "Python Warm-up",
    description: "Short Python words to warm up your fingers.",
    type: "words",
    items: [
      ["def", "Defines a function: def greet():", "تعرّف دالة: def greet():"],
      ["if", "Runs code only when a condition is true.", "تنفّذ الكود فقط إذا كان الشرط صحيحاً."],
      ["for", "Loops over each item in a sequence.", "تكرار على كل عنصر في سلسلة."],
      ["in", "Checks membership, or loops: for x in items.", "تفحص وجود عنصر، أو تُستخدم في الحلقات."],
      ["and", "True only if both sides are true.", "صحيحة فقط إذا كان الطرفان صحيحين."],
      ["or", "True if at least one side is true.", "صحيحة إذا كان أحد الطرفين صحيحاً على الأقل."],
      ["not", "Flips True to False and False to True.", "تعكس الصح إلى خطأ والخطأ إلى صح."],
      ["is", "Checks if two names point to the same object.", "تتحقق إن كان اسمان يشيران إلى الكائن نفسه."],
      ["int", "The whole number type: 42, -7, 0.", "نوع الأعداد الصحيحة: 42 و-7 و0."],
      ["str", "The text type: 'hello'.", "نوع النصوص: 'hello'."],
      ["list", "An ordered, changeable collection: [1, 2, 3].", "مجموعة مرتبة قابلة للتعديل: [1, 2, 3]."],
      ["dict", "Key-value pairs: {'a': 1}.", "أزواج مفتاح وقيمة: {'a': 1}."],
      ["set", "A collection of unique items.", "مجموعة من العناصر غير المكررة."],
      ["len", "Returns how many items something has.", "تُرجع عدد العناصر."],
      ["else", "Runs when the if condition was false.", "تُنفَّذ عندما يكون شرط if خاطئاً."],
      ["elif", "Short for 'else if'.", "اختصار لـ 'وإلا إذا'."],
      ["try", "Starts error handling.", "تبدأ معالجة الأخطاء."],
      ["pass", "Does nothing. A placeholder.", "لا تفعل شيئاً، وتُستخدم كمكان مؤقت."],
      ["with", "Opens something that closes itself, like a file.", "تفتح شيئاً يُغلق تلقائياً، مثل الملف."],
      ["self", "The current object inside a class.", "الكائن الحالي داخل الصنف."],
      ["sum", "Adds up all the numbers.", "تجمع كل الأرقام."],
      ["max", "Returns the largest item.", "تُرجع أكبر عنصر."],
      ["abs", "Absolute value: abs(-5) is 5.", "القيمة المطلقة: abs(-5) تساوي 5."],
      ["map", "Applies a function to every item.", "تطبّق دالة على كل عنصر."],
      ["open", "Opens a file.", "تفتح ملفاً."],
      ["print", "Shows output on the screen.", "تعرض النتيجة على الشاشة."],
      ["return", "Sends a value back from a function.", "تُرجع قيمة من الدالة."],
      ["import", "Loads a module.", "تحمّل وحدة برمجية."],
    ],
  },
  {
    id: "keywords",
    track: "python",
    targetWpm: 24,
    name: "Keywords",
    description: "Every reserved keyword in Python 3.",
    type: "words",
    items: [
      ["False", "The Boolean false value.", "القيمة المنطقية خطأ."],
      ["None", "Means 'no value'. Functions return it by default.", "تعني 'لا قيمة'، وتُرجعها الدوال افتراضياً."],
      ["True", "The Boolean true value.", "القيمة المنطقية صح."],
      ["and", "Logical AND.", "العملية المنطقية 'و'."],
      ["as", "Gives a nickname in imports, with and except.", "تعطي اسماً مختصراً في import وwith وexcept."],
      ["assert", "Raises an error if a condition is false.", "تُطلق خطأً إذا كان الشرط خاطئاً."],
      ["async", "Declares code that can wait without blocking.", "تعرّف كوداً يمكنه الانتظار دون إيقاف البرنامج."],
      ["await", "Waits for async code to finish.", "تنتظر انتهاء الكود غير المتزامن."],
      ["break", "Exits the nearest loop now.", "تخرج من أقرب حلقة فوراً."],
      ["class", "Defines a new type of object.", "تعرّف نوعاً جديداً من الكائنات."],
      ["continue", "Skips to the next loop round.", "تنتقل إلى دورة الحلقة التالية."],
      ["def", "Defines a function.", "تعرّف دالة."],
      ["del", "Deletes a variable, list item or dict key.", "تحذف متغيراً أو عنصراً من قائمة أو مفتاحاً من قاموس."],
      ["elif", "Else-if branch.", "فرع 'وإلا إذا'."],
      ["else", "The fallback branch.", "الفرع البديل."],
      ["except", "Catches an error from a try block.", "تلتقط خطأً من جزء try."],
      ["finally", "Always runs after try, error or not.", "تُنفَّذ دائماً بعد try سواء حدث خطأ أم لا."],
      ["for", "Loops over a sequence.", "تكرار على سلسلة."],
      ["from", "Imports specific names: from math import pi.", "تستورد أسماء محددة: from math import pi."],
      ["global", "Lets a function change a variable outside it.", "تسمح للدالة بتعديل متغير خارجها."],
      ["if", "A conditional branch.", "فرع شرطي."],
      ["import", "Loads a module.", "تحمّل وحدة برمجية."],
      ["in", "Membership test or loop target.", "فحص وجود عنصر أو هدف الحلقة."],
      ["is", "Identity test: x is None.", "فحص التطابق: x is None."],
      ["lambda", "A small function without a name: lambda x: x * 2.", "دالة صغيرة بلا اسم: lambda x: x * 2."],
      ["nonlocal", "Changes a variable from the outer function.", "تعدّل متغيراً من الدالة الخارجية."],
      ["not", "Logical NOT.", "النفي المنطقي."],
      ["or", "Logical OR.", "العملية المنطقية 'أو'."],
      ["pass", "An empty statement placeholder.", "جملة فارغة تُستخدم كمكان مؤقت."],
      ["raise", "Throws an error: raise ValueError('bad').", "تُطلق خطأً: raise ValueError('bad')."],
      ["return", "Sends a value back from a function.", "تُرجع قيمة من الدالة."],
      ["try", "Starts error handling.", "تبدأ معالجة الأخطاء."],
      ["while", "Loops while a condition stays true.", "تكرار ما دام الشرط صحيحاً."],
      ["with", "Handles setup and cleanup automatically.", "تتولّى التجهيز والتنظيف تلقائياً."],
      ["yield", "Produces a value from a generator, then pauses.", "تُنتج قيمة من المولّد ثم تتوقف مؤقتاً."],
      ["match", "Pattern matching (Python 3.10+).", "مطابقة الأنماط (من بايثون 3.10)."],
      ["case", "One pattern inside a match block.", "نمط واحد داخل كتلة match."],
    ],
  },
  {
    id: "builtins",
    track: "python",
    targetWpm: 22,
    name: "Built-in Functions",
    description: "Functions and methods you'll use every day, with brackets.",
    type: "words",
    items: [
      ["print()", "Shows output on the screen.", "تعرض النتيجة على الشاشة."],
      ["input()", "Reads a line typed by the user.", "تقرأ سطراً يكتبه المستخدم."],
      ["len()", "Number of items.", "عدد العناصر."],
      ["range()", "A sequence of numbers.", "سلسلة من الأرقام."],
      ["int()", "Converts to a whole number.", "تحوّل إلى عدد صحيح."],
      ["float()", "Converts to a decimal number.", "تحوّل إلى عدد عشري."],
      ["str()", "Converts to text.", "تحوّل إلى نص."],
      ["list()", "Creates a list.", "تنشئ قائمة."],
      ["dict()", "Creates a dictionary.", "تنشئ قاموساً."],
      ["type()", "Returns the type of a value.", "تُرجع نوع القيمة."],
      ["isinstance()", "Checks a value's type.", "تتحقق من نوع القيمة."],
      ["enumerate()", "Gives (number, item) pairs in a loop.", "تعطي أزواج (رقم، عنصر) في الحلقة."],
      ["zip()", "Combines lists item by item.", "تدمج القوائم عنصراً بعنصر."],
      ["map()", "Applies a function to each item.", "تطبّق دالة على كل عنصر."],
      ["filter()", "Keeps items that pass a test.", "تُبقي العناصر التي تنجح في الاختبار."],
      ["sorted()", "Returns a new sorted list.", "تُرجع قائمة جديدة مرتبة."],
      ["reversed()", "Goes through items backwards.", "تمرّ على العناصر بالعكس."],
      ["sum()", "Adds numbers together.", "تجمع الأرقام."],
      ["round()", "Rounds a number.", "تقرّب الرقم."],
      ["abs()", "Absolute value.", "القيمة المطلقة."],
      ["open()", "Opens a file.", "تفتح ملفاً."],
      ["help()", "Shows documentation.", "تعرض التوثيق والشرح."],
      ["any()", "True if at least one item is true.", "تُرجع True إذا كان عنصر واحد على الأقل صحيحاً."],
      ["all()", "True if every item is true.", "تُرجع True إذا كانت كل العناصر صحيحة."],
      [".append()", "Adds one item to the end of a list.", "تضيف عنصراً إلى نهاية القائمة."],
      [".pop()", "Removes and returns an item.", "تحذف عنصراً وتُرجعه."],
      [".split()", "Breaks text into a list.", "تقسم النص إلى قائمة."],
      [".join()", "Joins a list of texts: ', '.join(names).", "تدمج قائمة نصوص: ', '.join(names)."],
      [".strip()", "Removes spaces from both ends.", "تحذف المسافات من الطرفين."],
      [".lower()", "Converts text to lowercase.", "تحوّل النص إلى أحرف صغيرة."],
      [".replace()", "Replaces part of the text.", "تستبدل جزءاً من النص."],
      [".items()", "Dictionary (key, value) pairs.", "أزواج (مفتاح، قيمة) في القاموس."],
      [".keys()", "Dictionary keys.", "مفاتيح القاموس."],
      [".get()", "Safe dictionary lookup with a default.", "بحث آمن في القاموس مع قيمة افتراضية."],
    ],
  },
  {
    id: "symbols",
    track: "python",
    targetWpm: 16,
    name: "Symbols & Operators",
    description: "Brackets, operators and punctuation that code is made of.",
    type: "words",
    items: [
      ["()", "Parentheses: call functions and group maths.", "الأقواس الدائرية: لاستدعاء الدوال وتجميع العمليات."],
      ["[]", "Square brackets: lists and indexing.", "الأقواس المربعة: للقوائم والفهرسة."],
      ["{}", "Curly braces: dictionaries and sets.", "الأقواس المعقوصة: للقواميس والمجموعات."],
      ["==", "Equal to (compare). A single = means 'store'.", "يساوي (مقارنة)، أما = وحدها فتعني التخزين."],
      ["!=", "Not equal to.", "لا يساوي."],
      ["<=", "Less than or equal to.", "أصغر من أو يساوي."],
      [">=", "Greater than or equal to.", "أكبر من أو يساوي."],
      ["+=", "Add and store: x += 1.", "أضف وخزّن: x += 1."],
      ["-=", "Subtract and store.", "اطرح وخزّن."],
      ["**", "Power: 2 ** 10 = 1024.", "الأُس: 2 ** 10 = 1024."],
      ["//", "Whole-number division: 7 // 2 = 3.", "القسمة الصحيحة: 7 // 2 = 3."],
      ["%", "Remainder: 7 % 2 = 1.", "باقي القسمة: 7 % 2 = 1."],
      ["->", "Return type hint: def f() -> int:", "تلميح نوع القيمة المُرجعة: def f() -> int:"],
      [":=", "Walrus operator: store a value inside an expression.", "عامل الفظ: يخزّن قيمة داخل تعبير."],
      ["@", "Decorator, or matrix multiplication in NumPy.", "مُزخرف، أو ضرب المصفوفات في NumPy."],
      ["#", "Starts a comment.", "يبدأ تعليقاً."],
      ["x[0]", "First item.", "العنصر الأول."],
      ["x[-1]", "Last item.", "العنصر الأخير."],
      ["a[1:3]", "Slice: the items at positions 1 and 2.", "شريحة: العنصران في الموقعين 1 و2."],
      ["a[::-1]", "A reversed copy.", "نسخة معكوسة."],
      ["{k: v}", "A dictionary with one pair.", "قاموس فيه زوج واحد."],
      ["*args", "Extra arguments as a tuple.", "المعاملات الإضافية على شكل tuple."],
      ["**kwargs", "Extra named arguments as a dict.", "المعاملات المسمّاة الإضافية على شكل قاموس."],
      ["__init__", "The constructor of a class.", "دالة البناء في الصنف."],
      ["__name__", "The module name: '__main__' when run directly.", "اسم الوحدة، ويكون '__main__' عند التشغيل المباشر."],
      ["f\"{x}\"", "f-string: put a variable inside text.", "نص f: ضع متغيراً داخل النص."],
      ["\"\\n\"", "Escape code for a new line.", "رمز السطر الجديد."],
      ["x: int", "Type hint for a variable.", "تلميح نوع المتغير."],
      ["a, b = b, a", "Swap two variables.", "تبديل قيمتي متغيرين."],
      ["i % 2 == 0", "True when i is even.", "صحيحة عندما يكون i زوجياً."],
      ["d[\"key\"]", "Dictionary lookup by key.", "البحث في القاموس باستخدام المفتاح."],
    ],
  },
  {
    id: "vocab",
    track: "python",
    targetWpm: 26,
    name: "Python Vocabulary",
    description: "The words teachers and books use to describe Python.",
    type: "words",
    items: [
      ["variable", "A name that stores a value: age = 18.", "اسم يخزّن قيمة: age = 18."],
      ["value", "A piece of data, like 5 or 'hello'.", "معلومة واحدة، مثل 5 أو 'hello'."],
      ["function", "A named block of code you can reuse.", "جزء من الكود له اسم ويمكن إعادة استخدامه."],
      ["parameter", "A name in a function definition that receives a value.", "اسم في تعريف الدالة يستقبل قيمة."],
      ["argument", "The actual value passed into a function.", "القيمة الفعلية التي تُمرَّر إلى الدالة."],
      ["return value", "What a function gives back.", "ما تُرجعه الدالة."],
      ["loop", "Code that repeats.", "كود يتكرر."],
      ["condition", "A True/False test, like x > 5.", "اختبار نتيجته صح أو خطأ، مثل x > 5."],
      ["indentation", "Spaces at the start of a line. Python uses them to group code.", "المسافات في بداية السطر، وتستخدمها بايثون لتجميع الكود."],
      ["comment", "A note for humans, starting with #. Python ignores it.", "ملاحظة للبشر تبدأ بـ #، وبايثون يتجاهلها."],
      ["string", "Text in quotes.", "نص بين علامتي تنصيص."],
      ["integer", "A whole number.", "عدد صحيح."],
      ["boolean", "True or False.", "صح أو خطأ."],
      ["list", "An ordered collection in [ ].", "مجموعة مرتبة بين [ ]."],
      ["tuple", "A collection in ( ) that can't change.", "مجموعة بين ( ) لا يمكن تغييرها."],
      ["dictionary", "Key-value pairs in { }.", "أزواج مفتاح وقيمة بين { }."],
      ["index", "The position of an item, starting at 0.", "موقع العنصر، ويبدأ من صفر."],
      ["slice", "Part of a list or string: s[0:3].", "جزء من قائمة أو نص: s[0:3]."],
      ["module", "A Python file you can import.", "ملف بايثون يمكن استيراده."],
      ["package", "A folder of modules.", "مجلد يحتوي على وحدات."],
      ["library", "Ready-made code you can use, like NumPy.", "كود جاهز يمكنك استخدامه، مثل NumPy."],
      ["class", "A blueprint for objects.", "قالب لإنشاء الكائنات."],
      ["object", "A thing made from a class, with data and actions.", "شيء مصنوع من صنف، له بيانات وأفعال."],
      ["method", "A function that belongs to an object: name.upper().", "دالة تابعة لكائن: name.upper()."],
      ["attribute", "A value stored on an object: point.x.", "قيمة مخزّنة في كائن: point.x."],
      ["exception", "An error that happens while the program runs.", "خطأ يحدث أثناء تشغيل البرنامج."],
      ["traceback", "The error report showing where the error happened.", "تقرير الخطأ الذي يوضّح مكان حدوثه."],
      ["syntax error", "Code written with wrong grammar, so Python can't read it.", "كود مكتوب بقواعد خاطئة فلا يستطيع بايثون قراءته."],
      ["interpreter", "The program that runs Python code line by line.", "البرنامج الذي يشغّل كود بايثون سطراً بسطر."],
      ["virtual environment", "A separate space for a project's packages.", "مساحة منفصلة لحزم مشروع معيّن."],
      ["recursion", "A function that calls itself.", "دالة تستدعي نفسها."],
      ["iteration", "One pass of a loop.", "دورة واحدة من الحلقة."],
      ["comprehension", "A short way to build a list: [x * 2 for x in nums].", "طريقة مختصرة لبناء قائمة: [x * 2 for x in nums]."],
      ["decorator", "@something above a function, which adds behaviour to it.", "@شيء فوق الدالة يضيف لها سلوكاً."],
      ["mutable", "Can be changed after creation, like a list.", "يمكن تغييره بعد إنشائه، مثل القائمة."],
      ["immutable", "Can't be changed, like a tuple or string.", "لا يمكن تغييره، مثل tuple أو النص."],
    ],
  },
  {
    id: "oneliners",
    track: "python",
    targetWpm: 22,
    name: "One-liners",
    description: "Full lines of real Python code.",
    type: "lines",
    items: [
      ["name = input(\"What is your name? \")", "Read text from the user.", "اقرأ نصاً من المستخدم."],
      ["print(f\"Hello, {name}!\")", "Greet the user with an f-string.", "رحّب بالمستخدم باستخدام نص f."],
      ["squares = [x ** 2 for x in range(10)]", "List comprehension: squares of 0 to 9.", "بناء قائمة مختصر: مربعات الأرقام من 0 إلى 9."],
      ["evens = [n for n in nums if n % 2 == 0]", "Keep only even numbers.", "احتفظ بالأرقام الزوجية فقط."],
      ["ages = {\"amani\": 19, \"ali\": 20}", "A dictionary of names and ages.", "قاموس فيه أسماء وأعمار."],
      ["for i, item in enumerate(items):", "Loop with a counter.", "حلقة مع عدّاد."],
      ["total = sum(prices) / len(prices)", "The average of a list.", "متوسط القائمة."],
      ["words = text.lower().split()", "Lowercase text, then split into words.", "حوّل النص إلى أحرف صغيرة ثم قسّمه إلى كلمات."],
      ["from collections import Counter", "Import one tool from a module.", "استورد أداة واحدة من وحدة."],
      ["with open(\"data.txt\") as f:", "Open a file that closes automatically.", "افتح ملفاً يُغلق تلقائياً."],
      ["if __name__ == \"__main__\":", "Run only when the file is started directly.", "نفّذ فقط عند تشغيل الملف مباشرة."],
      ["def add(a: int, b: int) -> int:", "A function with type hints.", "دالة مع تلميحات الأنواع."],
      ["square = lambda x: x * x", "A small nameless function.", "دالة صغيرة بلا اسم."],
      ["pairs = list(zip(names, scores))", "Pair two lists together.", "اجمع قائمتين في أزواج."],
      ["best = max(scores, key=scores.get)", "The key with the highest value.", "المفتاح صاحب أعلى قيمة."],
      ["result = \"even\" if n % 2 == 0 else \"odd\"", "A one-line if/else.", "جملة if/else في سطر واحد."],
      ["raise ValueError(\"age must be positive\")", "Raise your own error.", "أطلق خطأً خاصاً بك."],
      ["except ZeroDivisionError as err:", "Catch a specific error.", "التقط خطأً محدداً."],
      ["class Student(Person):", "A class that inherits from another.", "صنف يرث من صنف آخر."],
      ["self.name = name", "Store data on the object.", "خزّن البيانات في الكائن."],
      ["unique = sorted(set(values))", "Unique values in order.", "القيم غير المكررة مرتبة."],
      ["assert add(2, 3) == 5", "A quick test.", "اختبار سريع."],
    ],
  },
  {
    id: "snippets",
    track: "python",
    targetWpm: 20,
    name: "Short Programs",
    description: "Small functions and classes, with indentation.",
    type: "snippets",
    items: [
      { text: code`
          def greet(name):
              return f"Hello, {name}!"
        `, info: "A function that returns a greeting.", ar: "دالة تُرجع رسالة ترحيب." },
      { text: code`
          def is_even(n):
              return n % 2 == 0
        `, info: "Remainder 0 when divided by 2 means even.", ar: "إذا كان باقي القسمة على 2 صفراً فالعدد زوجي." },
      { text: code`
          for i in range(1, 6):
              print(i * "*")
        `, info: "Multiplying a string repeats it. This prints a triangle.", ar: "ضرب النص في رقم يكرره، وهذا يرسم مثلثاً." },
      { text: code`
          total = 0
          for price in prices:
              total += price
          print(total)
        `, info: "Start at 0 and add each item.", ar: "ابدأ من الصفر وأضف كل عنصر." },
      { text: code`
          def factorial(n):
              if n <= 1:
                  return 1
              return n * factorial(n - 1)
        `, info: "Recursion: a base case and a smaller call.", ar: "الاستدعاء الذاتي: حالة أساسية واستدعاء أصغر." },
      { text: code`
          try:
              age = int(input("Age: "))
          except ValueError:
              print("Please type a number.")
        `, info: "Handle bad input without crashing.", ar: "تعامل مع الإدخال الخاطئ دون أن يتوقف البرنامج." },
      { text: code`
          class Point:
              def __init__(self, x, y):
                  self.x = x
                  self.y = y
        `, info: "A class that stores two values.", ar: "صنف يخزّن قيمتين." },
      { text: code`
          counts = {}
          for word in words:
              counts[word] = counts.get(word, 0) + 1
        `, info: "Count how often each word appears.", ar: "عُدّ كم مرة تظهر كل كلمة." },
      { text: code`
          while True:
              cmd = input("> ")
              if cmd == "quit":
                  break
        `, info: "Keep asking until the user types quit.", ar: "استمر في السؤال حتى يكتب المستخدم quit." },
    ],
  },
  {
    id: "boss",
    track: "python",
    targetWpm: 20,
    name: "Algorithms",
    description: "Longer programs: classic algorithms and classes.",
    type: "snippets",
    items: [
      { text: code`
          def binary_search(items, target):
              left, right = 0, len(items) - 1
              while left <= right:
                  mid = (left + right) // 2
                  if items[mid] == target:
                      return mid
                  elif items[mid] < target:
                      left = mid + 1
                  else:
                      right = mid - 1
              return -1
        `, info: "Binary search: find an item fast in a sorted list.", ar: "البحث الثنائي: إيجاد عنصر بسرعة في قائمة مرتبة." },
      { text: code`
          def bubble_sort(nums):
              n = len(nums)
              for i in range(n):
                  for j in range(n - i - 1):
                      if nums[j] > nums[j + 1]:
                          nums[j], nums[j + 1] = nums[j + 1], nums[j]
              return nums
        `, info: "Bubble sort: swap neighbours until the list is sorted.", ar: "ترتيب الفقاعات: بدّل العناصر المتجاورة حتى تترتب القائمة." },
      { text: code`
          class BankAccount:
              def __init__(self, owner, balance=0):
                  self.owner = owner
                  self.balance = balance

              def deposit(self, amount):
                  if amount <= 0:
                      raise ValueError("amount must be positive")
                  self.balance += amount
                  return self.balance
        `, info: "A class with data and a method that checks its input.", ar: "صنف فيه بيانات ودالة تتحقق من المدخلات." },
      { text: code`
          def fizzbuzz(n):
              for i in range(1, n + 1):
                  if i % 15 == 0:
                      print("FizzBuzz")
                  elif i % 3 == 0:
                      print("Fizz")
                  elif i % 5 == 0:
                      print("Buzz")
                  else:
                      print(i)
        `, info: "FizzBuzz: a classic programming exercise.", ar: "FizzBuzz: تمرين برمجي كلاسيكي." },
      { text: code`
          def is_prime(n):
              if n < 2:
                  return False
              for d in range(2, int(n ** 0.5) + 1):
                  if n % d == 0:
                      return False
              return True
        `, info: "Check if a number is prime by testing divisors.", ar: "تحقّق إن كان العدد أولياً باختبار قواسمه." },
    ],
  },

  // ================================================================
  // AI & MACHINE LEARNING
  // ================================================================
  {
    id: "ai_vocab",
    track: "ai",
    targetWpm: 24,
    name: "AI Vocabulary",
    description: "Key words from your AI and machine learning lectures.",
    type: "words",
    items: [
      ["artificial intelligence", "Computers doing tasks that normally need human thinking.", "قيام الحاسوب بمهام تحتاج عادةً إلى تفكير بشري."],
      ["machine learning", "Programs that learn patterns from data instead of fixed rules.", "برامج تتعلّم الأنماط من البيانات بدلاً من قواعد ثابتة."],
      ["deep learning", "Machine learning with neural networks that have many layers.", "تعلّم آلة باستخدام شبكات عصبية ذات طبقات كثيرة."],
      ["neural network", "Layers of connected 'neurons' that learn from data.", "طبقات من 'العصبونات' المتصلة تتعلّم من البيانات."],
      ["neuron", "A unit that multiplies inputs by weights, adds them, then activates.", "وحدة تضرب المدخلات في الأوزان وتجمعها ثم تطبّق دالة التفعيل."],
      ["layer", "A group of neurons. Data flows layer by layer.", "مجموعة من العصبونات، وتنتقل البيانات من طبقة إلى أخرى."],
      ["weight", "A number that says how important an input is. It is learned.", "رقم يحدد أهمية المدخل، ويتعلّمه النموذج."],
      ["bias", "An extra number added in a neuron, also learned.", "رقم إضافي يُضاف في العصبون ويتعلّمه النموذج أيضاً."],
      ["activation function", "Decides a neuron's output, e.g. ReLU or sigmoid.", "تحدد مخرجات العصبون، مثل ReLU أو sigmoid."],
      ["dataset", "The collection of examples a model learns from.", "مجموعة الأمثلة التي يتعلّم منها النموذج."],
      ["feature", "One input column, like age or height.", "عمود مدخلات واحد، مثل العمر أو الطول."],
      ["label", "The correct answer for an example.", "الإجابة الصحيحة لمثال ما."],
      ["training", "Teaching the model by showing it examples.", "تعليم النموذج بعرض الأمثلة عليه."],
      ["testing", "Checking the model on data it has never seen.", "فحص النموذج على بيانات لم يرها من قبل."],
      ["validation", "Data used to tune the model during training.", "بيانات تُستخدم لضبط النموذج أثناء التدريب."],
      ["model", "The learned program that makes predictions.", "البرنامج المُتعلَّم الذي يقوم بالتنبؤات."],
      ["prediction", "The model's answer for new data.", "إجابة النموذج على بيانات جديدة."],
      ["accuracy", "The percentage of predictions that are correct.", "نسبة التنبؤات الصحيحة."],
      ["loss", "A number showing how wrong the model is. Lower is better.", "رقم يبيّن مقدار خطأ النموذج، وكلما قلّ كان أفضل."],
      ["overfitting", "Memorising the training data instead of learning.", "حفظ بيانات التدريب بدلاً من التعلّم منها."],
      ["underfitting", "The model is too simple to learn the pattern.", "النموذج بسيط جداً فلا يتعلّم النمط."],
      ["epoch", "One full pass over the training data.", "مرور كامل واحد على بيانات التدريب."],
      ["batch", "A small group of examples processed together.", "مجموعة صغيرة من الأمثلة تُعالَج معاً."],
      ["gradient descent", "The method that slowly adjusts weights to reduce the loss.", "الطريقة التي تعدّل الأوزان تدريجياً لتقليل الخطأ."],
      ["learning rate", "How big each weight adjustment step is.", "حجم خطوة تعديل الأوزان في كل مرة."],
      ["classification", "Predicting a category, like cat or dog.", "التنبؤ بفئة، مثل قطة أو كلب."],
      ["regression", "Predicting a number, like a house price.", "التنبؤ برقم، مثل سعر منزل."],
      ["clustering", "Grouping similar items without labels.", "تجميع العناصر المتشابهة دون تسميات."],
      ["supervised learning", "Learning from examples that have correct answers.", "التعلّم من أمثلة معها إجابات صحيحة."],
      ["unsupervised learning", "Finding patterns in data without answers.", "إيجاد الأنماط في بيانات بلا إجابات."],
      ["reinforcement learning", "Learning by trial, error and rewards.", "التعلّم بالتجربة والخطأ والمكافآت."],
      ["computer vision", "AI that understands images and video.", "ذكاء اصطناعي يفهم الصور والفيديو."],
      ["natural language processing", "AI that understands human language. NLP for short.", "ذكاء اصطناعي يفهم لغة البشر، ويُختصر NLP."],
      ["large language model", "A huge model trained on text that can write and answer.", "نموذج ضخم مُدرَّب على النصوص يستطيع الكتابة والإجابة."],
      ["tensor", "A multi-dimensional array of numbers.", "مصفوفة أرقام متعددة الأبعاد."],
      ["GPU", "A graphics chip that makes AI training much faster.", "معالج رسوميات يجعل تدريب الذكاء الاصطناعي أسرع بكثير."],
      ["inference", "Using a trained model to make predictions.", "استخدام نموذج مُدرَّب لعمل التنبؤات."],
    ],
  },
  {
    id: "ai_data",
    track: "ai",
    targetWpm: 18,
    name: "Data with NumPy & pandas",
    description: "The code you write to load and explore data.",
    type: "lines",
    items: [
      ["import numpy as np", "Load NumPy with its usual nickname.", "حمّل NumPy باسمها المختصر المعتاد."],
      ["import pandas as pd", "Load pandas with its usual nickname.", "حمّل pandas باسمها المختصر المعتاد."],
      ["import matplotlib.pyplot as plt", "Load the charting library.", "حمّل مكتبة الرسوم البيانية."],
      ["a = np.array([1, 2, 3])", "Make a NumPy array.", "أنشئ مصفوفة NumPy."],
      ["z = np.zeros((3, 3))", "A 3 x 3 grid of zeros.", "شبكة 3 × 3 من الأصفار."],
      ["x = np.arange(10)", "The numbers 0 to 9 as an array.", "الأرقام من 0 إلى 9 كمصفوفة."],
      ["print(a.shape)", "Show the array's size.", "اعرض أبعاد المصفوفة."],
      ["b = a.reshape(2, 3)", "Change the shape to 2 rows, 3 columns.", "غيّر الأبعاد إلى صفين و3 أعمدة."],
      ["m = np.mean(scores)", "The average of the scores.", "متوسط الدرجات."],
      ["c = a @ b", "Matrix multiplication.", "ضرب المصفوفات."],
      ["r = np.random.rand(5)", "5 random numbers between 0 and 1.", "خمسة أرقام عشوائية بين 0 و1."],
      ["df = pd.read_csv(\"students.csv\")", "Load a table from a CSV file.", "حمّل جدولاً من ملف CSV."],
      ["df.head()", "Show the first 5 rows.", "اعرض أول 5 صفوف."],
      ["df.describe()", "Quick statistics for each column.", "إحصاءات سريعة لكل عمود."],
      ["df.info()", "Column names, types and missing values.", "أسماء الأعمدة وأنواعها والقيم المفقودة."],
      ["ages = df[\"age\"]", "Pick one column.", "اختر عموداً واحداً."],
      ["adults = df[df[\"age\"] >= 18]", "Keep rows where age is 18 or more.", "احتفظ بالصفوف التي يكون فيها العمر 18 أو أكثر."],
      ["df = df.dropna()", "Remove rows with missing values.", "احذف الصفوف التي فيها قيم مفقودة."],
      ["df[\"score\"] = df[\"score\"].fillna(0)", "Replace missing scores with 0.", "استبدل الدرجات المفقودة بصفر."],
      ["avg = df.groupby(\"city\")[\"score\"].mean()", "The average score for each city.", "متوسط الدرجات لكل مدينة."],
      ["top = df.sort_values(\"score\", ascending=False)", "Sort from highest to lowest score.", "رتّب من أعلى درجة إلى أقلها."],
      ["plt.plot(x, y)", "Draw a line chart.", "ارسم مخططاً خطياً."],
      ["plt.show()", "Show the chart on screen.", "اعرض المخطط على الشاشة."],
    ],
  },
  {
    id: "ai_code",
    track: "ai",
    targetWpm: 18,
    name: "Machine Learning Code",
    description: "Real lines from scikit-learn and PyTorch projects.",
    type: "lines",
    items: [
      ["from sklearn.model_selection import train_test_split", "The tool that splits data into training and testing parts.", "الأداة التي تقسم البيانات إلى جزء للتدريب وجزء للاختبار."],
      ["X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)", "Keep 20% of the data for testing.", "احتفظ بـ 20% من البيانات للاختبار."],
      ["from sklearn.linear_model import LinearRegression", "Import a simple model for predicting numbers.", "استورد نموذجاً بسيطاً للتنبؤ بالأرقام."],
      ["model = LinearRegression()", "Create the model.", "أنشئ النموذج."],
      ["model.fit(X_train, y_train)", "Train the model.", "درّب النموذج."],
      ["y_pred = model.predict(X_test)", "Make predictions on test data.", "تنبّأ بنتائج بيانات الاختبار."],
      ["from sklearn.metrics import accuracy_score", "Import the accuracy measure.", "استورد مقياس الدقة."],
      ["print(accuracy_score(y_test, y_pred))", "Show how many predictions were right.", "اعرض نسبة التنبؤات الصحيحة."],
      ["clf = KNeighborsClassifier(n_neighbors=3)", "A classifier that looks at the 3 closest examples.", "مصنِّف ينظر إلى أقرب 3 أمثلة."],
      ["tree = DecisionTreeClassifier(max_depth=4)", "A decision tree with up to 4 levels of questions.", "شجرة قرار بأربعة مستويات من الأسئلة كحد أقصى."],
      ["scaler = StandardScaler()", "A tool that puts features on the same scale.", "أداة تجعل الخصائص على المقياس نفسه."],
      ["X_scaled = scaler.fit_transform(X)", "Learn the scale and apply it.", "تعلّم المقياس وطبّقه."],
      ["import torch", "Load PyTorch, a deep learning library.", "حمّل PyTorch، مكتبة التعلّم العميق."],
      ["import torch.nn as nn", "Load PyTorch's neural network tools.", "حمّل أدوات الشبكات العصبية في PyTorch."],
      ["x = torch.tensor([1.0, 2.0, 3.0])", "Make a tensor.", "أنشئ Tensor."],
      ["layer = nn.Linear(4, 2)", "A layer with 4 inputs and 2 outputs.", "طبقة بأربعة مدخلات ومخرجين."],
      ["optimizer = torch.optim.Adam(model.parameters(), lr=0.001)", "The optimiser that updates the weights.", "المُحسِّن الذي يحدّث الأوزان."],
      ["loss = loss_fn(output, target)", "Measure how wrong the output is.", "قِس مقدار خطأ المخرجات."],
      ["optimizer.zero_grad()", "Clear the old gradients.", "امسح قيم التدرج القديمة."],
      ["loss.backward()", "Work out how each weight affects the loss.", "احسب تأثير كل وزن على الخطأ."],
      ["optimizer.step()", "Update the weights a little.", "حدّث الأوزان قليلاً."],
      ["model.eval()", "Switch the model to prediction mode.", "حوّل النموذج إلى وضع التنبؤ."],
    ],
  },
  {
    id: "ai_snippets",
    track: "ai",
    targetWpm: 18,
    name: "AI Programs",
    description: "Small AI building blocks written in plain Python.",
    type: "snippets",
    items: [
      { text: code`
          import math

          def sigmoid(x):
              return 1 / (1 + math.exp(-x))
        `, info: "Sigmoid squashes any number into a value between 0 and 1.", ar: "دالة sigmoid تضغط أي رقم إلى قيمة بين 0 و1." },
      { text: code`
          def relu(x):
              return max(0, x)
        `, info: "ReLU keeps positive numbers and turns negatives into 0.", ar: "دالة ReLU تُبقي الأرقام الموجبة وتحوّل السالبة إلى صفر." },
      { text: code`
          def neuron(inputs, weights, bias):
              total = sum(i * w for i, w in zip(inputs, weights))
              return relu(total + bias)
        `, info: "One artificial neuron: weighted sum, plus bias, then activation.", ar: "عصبون اصطناعي واحد: مجموع موزون ثم إضافة الانحياز ثم التفعيل." },
      { text: code`
          def mse(y_true, y_pred):
              errors = [(t - p) ** 2 for t, p in zip(y_true, y_pred)]
              return sum(errors) / len(errors)
        `, info: "Mean squared error: the average of the squared mistakes.", ar: "متوسط مربع الخطأ: متوسط مربعات الأخطاء." },
      { text: code`
          def accuracy(y_true, y_pred):
              correct = sum(t == p for t, p in zip(y_true, y_pred))
              return correct / len(y_true)
        `, info: "Accuracy: the share of predictions that match the answers.", ar: "الدقة: نسبة التنبؤات المطابقة للإجابات." },
      { text: code`
          def normalize(values):
              low, high = min(values), max(values)
              return [(v - low) / (high - low) for v in values]
        `, info: "Min-max scaling: turn values into the range 0 to 1.", ar: "التطبيع: تحويل القيم إلى المدى من 0 إلى 1." },
      { text: code`
          class TinyNet(nn.Module):
              def __init__(self):
                  super().__init__()
                  self.hidden = nn.Linear(4, 8)
                  self.out = nn.Linear(8, 3)

              def forward(self, x):
                  x = torch.relu(self.hidden(x))
                  return self.out(x)
        `, info: "A small PyTorch neural network with one hidden layer.", ar: "شبكة عصبية صغيرة في PyTorch بطبقة مخفية واحدة." },
      { text: code`
          for epoch in range(10):
              optimizer.zero_grad()
              output = model(X)
              loss = loss_fn(output, y)
              loss.backward()
              optimizer.step()
              print(epoch, loss.item())
        `, info: "A training loop: predict, measure the loss, update, repeat.", ar: "حلقة التدريب: تنبّأ، قِس الخطأ، حدّث الأوزان، كرّر." },
    ],
  },
];
