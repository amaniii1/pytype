/*
 * PyType Code Lab exercises
 * =========================
 * Each exercise teaches one idea. The learner:
 *   1. reads the idea (concept),
 *   2. types the code,
 *   3. guesses what it will print (quiz),
 *   4. sees the real output and an explanation,
 *   5. can open it in the Playground to change it and run it.
 *
 * Fields:
 *   id         unique short name (don't change it later: progress uses it)
 *   unit       which group it belongs to (an id from LAB_UNITS)
 *   title, title_ar         name in English / Arabic
 *   concept, concept_ar     the idea, explained simply
 *   code       the Python code to type (spaces only, no tabs)
 *   output     exactly what the code prints. `npm test` runs every exercise with
 *              real Python and checks this, so it can't be wrong.
 *   explain, explain_ar     what happened, line by line
 *   quiz       { q, q_ar, options: [...], answer: index of the right option }
 *   challenge, challenge_ar a small change to try in the Playground
 */

const LAB_UNITS = [
  { id: "start", name: "First Steps", ar: "الخطوات الأولى" },
  { id: "decide", name: "Making Decisions", ar: "اتخاذ القرارات" },
  { id: "loops", name: "Loops", ar: "الحلقات" },
  { id: "data", name: "Lists & Dictionaries", ar: "القوائم والقواميس" },
  { id: "functions", name: "Functions & Errors", ar: "الدوال والأخطاء" },
  { id: "ai", name: "AI Building Blocks", ar: "أساسيات الذكاء الاصطناعي" },
];

const CODELAB = [
  // ---------------- First Steps ----------------
  {
    id: "hello",
    unit: "start",
    title: "Hello, World!",
    title_ar: "مرحباً بالعالم!",
    concept: "print() shows a message on the screen. Text goes inside quote marks.",
    concept_ar: "الدالة print() تعرض رسالة على الشاشة، ويُكتب النص بين علامتي تنصيص.",
    code: `print("Hello, World!")`,
    output: "Hello, World!",
    explain: "This is the first program almost every programmer writes. print() takes the text between the brackets and shows it. The quote marks are not shown: they only tell Python where the text starts and ends.",
    explain_ar: "هذا أول برنامج يكتبه كل مبرمج تقريباً. تأخذ print() النص الموجود بين القوسين وتعرضه. علامات التنصيص لا تظهر، فهي فقط تخبر بايثون أين يبدأ النص وأين ينتهي.",
    quiz: {
      q: "What will this program print?",
      q_ar: "ماذا سيطبع هذا البرنامج؟",
      options: ["Hello, World!", "\"Hello, World!\"", "print(Hello, World!)"],
      answer: 0,
    },
    challenge: "Change the message to print your own name.",
    challenge_ar: "غيّر الرسالة لتطبع اسمك.",
  },
  {
    id: "print_many",
    unit: "start",
    title: "Text and numbers",
    title_ar: "النصوص والأرقام",
    concept: "Each print() shows one line. Python can also do maths inside print().",
    concept_ar: "كل print() تعرض سطراً واحداً، ويمكن لبايثون أيضاً إجراء العمليات الحسابية داخل print().",
    code: `print("I am learning Python")
print(1 + 2)
print("1 + 2")`,
    output: "I am learning Python\n3\n1 + 2",
    explain: "Without quotes, 1 + 2 is maths, so Python works it out and prints 3. With quotes, \"1 + 2\" is just text, so it is printed exactly as written.",
    explain_ar: "من دون علامات تنصيص، 1 + 2 عملية حسابية، فيحسبها بايثون ويطبع 3. ومع علامات التنصيص، \"1 + 2\" مجرد نص، فيُطبع كما هو تماماً.",
    quiz: {
      q: "What will the second line print?",
      q_ar: "ماذا سيطبع السطر الثاني؟",
      options: ["1 + 2", "3", "12"],
      answer: 1,
    },
    challenge: "Print the result of 12 * 12.",
    challenge_ar: "اطبع ناتج 12 * 12.",
  },
  {
    id: "variables",
    unit: "start",
    title: "Variables",
    title_ar: "المتغيرات",
    concept: "A variable is a name that stores a value, like a labelled box. = means 'store this'.",
    concept_ar: "المتغير اسم يخزّن قيمة، مثل صندوق عليه ملصق. الرمز = يعني 'خزّن هذا'.",
    code: `name = "Amani"
course = "AI Engineering"
print(name)
print(course)`,
    output: "Amani\nAI Engineering",
    explain: "The first two lines store text in two variables. print(name) has no quote marks, so Python prints the value stored in name, not the word 'name'.",
    explain_ar: "السطران الأولان يخزّنان نصاً في متغيرين. لا توجد علامات تنصيص في print(name)، لذلك يطبع بايثون القيمة المخزّنة في name وليس كلمة 'name'.",
    quiz: {
      q: "What does print(name) show?",
      q_ar: "ماذا تعرض print(name)؟",
      options: ["name", "Amani", "\"Amani\""],
      answer: 1,
    },
    challenge: "Add a variable called city and print it.",
    challenge_ar: "أضف متغيراً اسمه city واطبعه.",
  },
  {
    id: "maths",
    unit: "start",
    title: "Maths operators",
    title_ar: "العمليات الحسابية",
    concept: "Python has + - * / for maths, plus // (whole division), % (remainder) and ** (power).",
    concept_ar: "في بايثون الرموز + - * / للحساب، بالإضافة إلى // (القسمة الصحيحة) و% (باقي القسمة) و** (الأُس).",
    code: `a = 7
b = 2
print(a + b)
print(a / b)
print(a // b)
print(a % b)
print(a ** b)`,
    output: "9\n3.5\n3\n1\n49",
    explain: "7 / 2 gives 3.5 (a decimal). 7 // 2 drops the decimal part and gives 3. 7 % 2 is the remainder, 1. 7 ** 2 is 7 times 7, which is 49.",
    explain_ar: "7 / 2 تعطي 3.5 (عدد عشري). و7 // 2 تحذف الجزء العشري فتعطي 3. و7 % 2 هو باقي القسمة أي 1. و7 ** 2 تعني 7 ضرب 7 أي 49.",
    quiz: {
      q: "What does print(a % b) show when a is 7 and b is 2?",
      q_ar: "ماذا تعرض print(a % b) عندما تكون a تساوي 7 وb تساوي 2؟",
      options: ["3.5", "3", "1"],
      answer: 2,
    },
    challenge: "Work out how many whole weeks are in 30 days, and how many days are left over.",
    challenge_ar: "احسب كم أسبوعاً كاملاً في 30 يوماً، وكم يوماً يتبقى.",
  },
  {
    id: "strings",
    unit: "start",
    title: "Working with text",
    title_ar: "التعامل مع النصوص",
    concept: "Text (a string) has handy tools: .upper(), len(), and [ ] to get one letter. Counting starts at 0.",
    concept_ar: "للنص أدوات مفيدة: ‎.upper()‎ وlen() والأقواس [ ] للحصول على حرف واحد. ويبدأ العدّ من صفر.",
    code: `word = "python"
print(word.upper())
print(len(word))
print(word[0])
print(word[-1])`,
    output: "PYTHON\n6\np\nn",
    explain: ".upper() makes capital letters. len() counts the letters: 6. word[0] is the first letter, because Python starts counting at 0. word[-1] counts from the end, so it is the last letter.",
    explain_ar: "‎.upper()‎ تحوّل الحروف إلى كبيرة. وlen() تعدّ الحروف: 6. وword[0] هو الحرف الأول لأن بايثون يبدأ العدّ من صفر. وword[-1] يعدّ من النهاية فهو الحرف الأخير.",
    quiz: {
      q: "What is word[0]?",
      q_ar: "ما قيمة word[0]؟",
      options: ["y", "p", "n"],
      answer: 1,
    },
    challenge: "Print the second letter of the word.",
    challenge_ar: "اطبع الحرف الثاني من الكلمة.",
  },
  {
    id: "fstrings",
    unit: "start",
    title: "f-strings",
    title_ar: "نصوص f",
    concept: "Put f before the quotes, and anything inside { } is replaced with its value.",
    concept_ar: "ضع الحرف f قبل علامات التنصيص، وأي شيء داخل { } يُستبدل بقيمته.",
    code: `name = "Amani"
score = 95
print(f"{name} scored {score}%")
print(f"Next year: {score + 3}")`,
    output: "Amani scored 95%\nNext year: 98",
    explain: "f-strings are the easiest way to mix text and values. Python replaces {name} with Amani and {score} with 95. You can even do maths inside the braces.",
    explain_ar: "نصوص f أسهل طريقة لدمج النصوص مع القيم. يستبدل بايثون {name} بـ Amani و{score} بـ 95. ويمكنك حتى إجراء عمليات حسابية داخل الأقواس.",
    quiz: {
      q: "What does the last line print?",
      q_ar: "ماذا يطبع السطر الأخير؟",
      options: ["Next year: {score + 3}", "Next year: 98", "Next year: 953"],
      answer: 1,
    },
    challenge: "Add a variable for your university and print a sentence that uses it.",
    challenge_ar: "أضف متغيراً لاسم جامعتك واطبع جملة تستخدمه.",
  },
  {
    id: "types",
    unit: "start",
    title: "Text vs numbers",
    title_ar: "النص مقابل الرقم",
    concept: "\"21\" (text) and 21 (a number) are different. int() turns text into a number.",
    concept_ar: "\"21\" (نص) و21 (رقم) مختلفان. الدالة int() تحوّل النص إلى رقم.",
    code: `text = "21"
number = int(text)
print(number + 1)
print(text + "1")
print(type(number))`,
    output: "22\n211\n<class 'int'>",
    explain: "number is a real number, so + adds: 21 + 1 = 22. text is a string, so + joins the texts together: \"21\" + \"1\" = \"211\". type() tells you what kind of value something is.",
    explain_ar: "number رقم حقيقي، لذا فإن + تجمع: 21 + 1 = 22. أما text فهو نص، لذا فإن + تلصق النصين: \"21\" + \"1\" = \"211\". والدالة type() تخبرك بنوع القيمة.",
    quiz: {
      q: "What does print(text + \"1\") show?",
      q_ar: "ماذا تعرض print(text + \"1\")؟",
      options: ["22", "211", "An error"],
      answer: 1,
    },
    challenge: "Use float() to turn \"2.5\" into a number and multiply it by 2.",
    challenge_ar: "استخدم float() لتحويل \"2.5\" إلى رقم ثم اضربه في 2.",
  },

  // ---------------- Making Decisions ----------------
  {
    id: "if_else",
    unit: "decide",
    title: "if and else",
    title_ar: "if وelse",
    concept: "if runs code only when something is true. else runs when it is false. The indented lines belong to the if.",
    concept_ar: "تنفّذ if الكود فقط عندما يكون الشرط صحيحاً، وتنفّذ else عندما يكون خاطئاً. والأسطر المزاحة تابعة لـ if.",
    code: `temperature = 30
if temperature > 25:
    print("It is hot")
else:
    print("It is cool")
print("Done")`,
    output: "It is hot\nDone",
    explain: "30 > 25 is True, so Python runs the indented line under if and skips the else part. The last line is not indented, so it always runs.",
    explain_ar: "30 > 25 صحيح، لذلك ينفّذ بايثون السطر المزاح تحت if ويتخطى جزء else. السطر الأخير غير مزاح، لذا يُنفَّذ دائماً.",
    quiz: {
      q: "What would print if temperature was 10?",
      q_ar: "ماذا سيُطبع لو كانت temperature تساوي 10؟",
      options: ["It is hot, then Done", "It is cool, then Done", "Only Done"],
      answer: 1,
    },
    challenge: "Change the temperature to 10 and run it.",
    challenge_ar: "غيّر درجة الحرارة إلى 10 وشغّل البرنامج.",
  },
  {
    id: "elif",
    unit: "decide",
    title: "Grades with elif",
    title_ar: "الدرجات باستخدام elif",
    concept: "elif means 'else if'. Python checks each condition from top to bottom and runs only the first one that is true.",
    concept_ar: "elif تعني 'وإلا إذا'. يفحص بايثون الشروط من الأعلى إلى الأسفل وينفّذ أول شرط صحيح فقط.",
    code: `score = 72
if score >= 90:
    print("A")
elif score >= 75:
    print("B")
elif score >= 60:
    print("C")
else:
    print("Try again")`,
    output: "C",
    explain: "72 is not >= 90, and not >= 75, but it is >= 60, so Python prints C and skips the rest.",
    explain_ar: "72 ليست أكبر من أو تساوي 90، ولا 75، لكنها أكبر من أو تساوي 60، لذلك يطبع بايثون C ويتخطى الباقي.",
    quiz: {
      q: "What would print for a score of 95?",
      q_ar: "ماذا سيُطبع للدرجة 95؟",
      options: ["A", "A, B and C", "B"],
      answer: 0,
    },
    challenge: "Add a grade D for scores of 50 or more.",
    challenge_ar: "أضف التقدير D للدرجات من 50 فأكثر.",
  },
  {
    id: "and_or",
    unit: "decide",
    title: "and, or, not",
    title_ar: "and وor وnot",
    concept: "and needs both sides to be true. or needs at least one. not flips True and False.",
    concept_ar: "and تحتاج أن يكون الطرفان صحيحين، وor تحتاج طرفاً واحداً على الأقل، وnot تعكس الصح والخطأ.",
    code: `age = 19
has_id = True
print(age >= 18 and has_id)
print(age < 18 or has_id)
print(not has_id)`,
    output: "True\nTrue\nFalse",
    explain: "Both age >= 18 and has_id are True, so 'and' gives True. For 'or', only one side needs to be True. not True is False.",
    explain_ar: "الشرطان age >= 18 وhas_id صحيحان، لذا تعطي and القيمة True. وفي or يكفي أن يكون طرف واحد صحيحاً. وnot True تساوي False.",
    quiz: {
      q: "What does not has_id print?",
      q_ar: "ماذا تطبع not has_id؟",
      options: ["True", "False", "has_id"],
      answer: 1,
    },
    challenge: "Set has_id to False and predict all three lines before running.",
    challenge_ar: "اجعل has_id تساوي False وتوقّع الأسطر الثلاثة قبل التشغيل.",
  },

  // ---------------- Loops ----------------
  {
    id: "for_range",
    unit: "loops",
    title: "for loops",
    title_ar: "حلقات for",
    concept: "A for loop repeats code. range(1, 4) gives 1, 2, 3: it stops before the second number.",
    concept_ar: "حلقة for تكرّر الكود. وrange(1, 4) تعطي 1 و2 و3، أي تتوقف قبل الرقم الثاني.",
    code: `for i in range(1, 4):
    print("Step", i)
print("Finished")`,
    output: "Step 1\nStep 2\nStep 3\nFinished",
    explain: "The indented line runs once for each number. print() puts a space between the things you give it. 4 is not included.",
    explain_ar: "السطر المزاح يُنفَّذ مرة لكل رقم. وتضع print() مسافة بين الأشياء التي تعطيها لها. والرقم 4 غير مشمول.",
    quiz: {
      q: "How many times does \"Step\" get printed?",
      q_ar: "كم مرة تُطبع كلمة \"Step\"؟",
      options: ["3", "4", "1"],
      answer: 0,
    },
    challenge: "Print the 5 times table, from 5 x 1 to 5 x 10.",
    challenge_ar: "اطبع جدول ضرب العدد 5 من 5 × 1 إلى 5 × 10.",
  },
  {
    id: "while",
    unit: "loops",
    title: "while loops",
    title_ar: "حلقات while",
    concept: "A while loop keeps repeating as long as its condition is true. Something inside must change, or it never stops.",
    concept_ar: "حلقة while تستمر في التكرار ما دام الشرط صحيحاً، ويجب أن يتغيّر شيء بداخلها وإلا فلن تتوقف أبداً.",
    code: `count = 3
while count > 0:
    print(count)
    count -= 1
print("Go!")`,
    output: "3\n2\n1\nGo!",
    explain: "count -= 1 makes count smaller each time. When count reaches 0, the condition count > 0 is False, so the loop stops and \"Go!\" is printed.",
    explain_ar: "السطر count -= 1 يُنقص count في كل مرة. وعندما تصل count إلى صفر يصبح الشرط count > 0 خاطئاً، فتتوقف الحلقة وتُطبع \"Go!\".",
    quiz: {
      q: "What is the last number printed before Go!?",
      q_ar: "ما آخر رقم يُطبع قبل Go!؟",
      options: ["0", "1", "3"],
      answer: 1,
    },
    challenge: "Make it count down from 10.",
    challenge_ar: "اجعله يعدّ تنازلياً من 10.",
  },
  {
    id: "loop_total",
    unit: "loops",
    title: "Adding up with a loop",
    title_ar: "الجمع باستخدام حلقة",
    concept: "A common pattern: start a total at 0, then add each item in a loop.",
    concept_ar: "نمط شائع: ابدأ المجموع من صفر، ثم أضف كل عنصر داخل حلقة.",
    code: `marks = [80, 90, 70]
total = 0
for mark in marks:
    total += mark
print(total)
print(total / len(marks))`,
    output: "240\n80.0",
    explain: "The loop adds 80, then 90, then 70, so total is 240. Dividing by the number of marks (3) gives the average. / always gives a decimal, so it shows 80.0.",
    explain_ar: "تضيف الحلقة 80 ثم 90 ثم 70، فيصبح المجموع 240. والقسمة على عدد الدرجات (3) تعطي المتوسط. والرمز / يعطي دائماً عدداً عشرياً، لذلك يظهر 80.0.",
    quiz: {
      q: "What is the average printed on the last line?",
      q_ar: "ما المتوسط الذي يُطبع في السطر الأخير؟",
      options: ["80", "80.0", "240"],
      answer: 1,
    },
    challenge: "Add a fourth mark and check the new average.",
    challenge_ar: "أضف درجة رابعة وتحقّق من المتوسط الجديد.",
  },

  // ---------------- Lists & Dictionaries ----------------
  {
    id: "lists",
    unit: "data",
    title: "Lists",
    title_ar: "القوائم",
    concept: "A list keeps many values in order, inside [ ]. .append() adds one to the end.",
    concept_ar: "القائمة تحفظ قيماً كثيرة بالترتيب داخل [ ]، والدالة ‎.append()‎ تضيف عنصراً إلى نهايتها.",
    code: `fruits = ["apple", "banana"]
fruits.append("cherry")
print(fruits)
print(len(fruits))
print(fruits[1])`,
    output: "['apple', 'banana', 'cherry']\n3\nbanana",
    explain: "After .append(), the list has 3 items. fruits[1] is the second item, because counting starts at 0.",
    explain_ar: "بعد ‎.append()‎ تحتوي القائمة على 3 عناصر. وfruits[1] هو العنصر الثاني لأن العدّ يبدأ من صفر.",
    quiz: {
      q: "What is fruits[1]?",
      q_ar: "ما قيمة fruits[1]؟",
      options: ["apple", "banana", "cherry"],
      answer: 1,
    },
    challenge: "Remove \"apple\" with fruits.remove(\"apple\") and print the list.",
    challenge_ar: "احذف \"apple\" باستخدام fruits.remove(\"apple\") واطبع القائمة.",
  },
  {
    id: "dicts",
    unit: "data",
    title: "Dictionaries",
    title_ar: "القواميس",
    concept: "A dictionary stores pairs: a key and its value, inside { }. You look things up by key, not by position.",
    concept_ar: "القاموس يخزّن أزواجاً: مفتاحاً وقيمته داخل { }، وتبحث فيه باستخدام المفتاح وليس الموقع.",
    code: `student = {"name": "Amani", "year": 1}
print(student["name"])
student["year"] = 2
print(student)`,
    output: "Amani\n{'name': 'Amani', 'year': 2}",
    explain: "student[\"name\"] looks up the value for the key \"name\". Giving a key a new value replaces the old one, so year becomes 2.",
    explain_ar: "student[\"name\"] تبحث عن القيمة الخاصة بالمفتاح \"name\". وإعطاء المفتاح قيمة جديدة يستبدل القديمة، فتصبح year تساوي 2.",
    quiz: {
      q: "What does print(student[\"name\"]) show?",
      q_ar: "ماذا تعرض print(student[\"name\"])؟",
      options: ["name", "Amani", "{'name': 'Amani'}"],
      answer: 1,
    },
    challenge: "Add a new key \"college\" with your college's name.",
    challenge_ar: "أضف مفتاحاً جديداً \"college\" باسم كليتك.",
  },
  {
    id: "comprehension",
    unit: "data",
    title: "List comprehensions",
    title_ar: "بناء القوائم المختصر",
    concept: "A list comprehension builds a whole list in one line: [what for item in something].",
    concept_ar: "بناء القائمة المختصر ينشئ قائمة كاملة في سطر واحد: [ماذا for عنصر in شيء].",
    code: `squares = [n ** 2 for n in range(5)]
print(squares)
evens = [n for n in range(10) if n % 2 == 0]
print(evens)`,
    output: "[0, 1, 4, 9, 16]\n[0, 2, 4, 6, 8]",
    explain: "The first line squares every number from 0 to 4. The second keeps only the numbers where the condition n % 2 == 0 is true, which means even numbers.",
    explain_ar: "السطر الأول يربّع كل رقم من 0 إلى 4. والثاني يحتفظ فقط بالأرقام التي يتحقق فيها الشرط n % 2 == 0، أي الأرقام الزوجية.",
    quiz: {
      q: "What is the last number in squares?",
      q_ar: "ما آخر رقم في squares؟",
      options: ["25", "16", "4"],
      answer: 1,
    },
    challenge: "Make a list of the odd numbers from 1 to 9.",
    challenge_ar: "أنشئ قائمة بالأرقام الفردية من 1 إلى 9.",
  },

  // ---------------- Functions & Errors ----------------
  {
    id: "functions",
    unit: "functions",
    title: "Functions",
    title_ar: "الدوال",
    concept: "def creates a function: a named piece of code you can use again. return sends the answer back.",
    concept_ar: "الكلمة def تنشئ دالة: جزءاً من الكود له اسم ويمكن استخدامه مرة أخرى، وreturn تُرجع الإجابة.",
    code: `def square(n):
    return n * n

print(square(4))
print(square(10))`,
    output: "16\n100",
    explain: "Defining the function doesn't print anything. Each call, like square(4), runs the function with n = 4 and returns 16, which print() then shows.",
    explain_ar: "تعريف الدالة لا يطبع شيئاً. وكل استدعاء مثل square(4) يشغّل الدالة مع n = 4 فتُرجع 16، ثم تعرضها print().",
    quiz: {
      q: "What does square(10) return?",
      q_ar: "ماذا تُرجع square(10)؟",
      options: ["20", "100", "1010"],
      answer: 1,
    },
    challenge: "Write a function cube(n) that returns n * n * n.",
    challenge_ar: "اكتب دالة cube(n) تُرجع n * n * n.",
  },
  {
    id: "default_args",
    unit: "functions",
    title: "Function inputs",
    title_ar: "مدخلات الدوال",
    concept: "A function can take several inputs (parameters). A parameter can have a default value that is used when you leave it out.",
    concept_ar: "يمكن للدالة أن تأخذ عدة مدخلات (معاملات)، ويمكن أن يكون للمعامل قيمة افتراضية تُستخدم عند عدم إعطائه.",
    code: `def greet(name, greeting="Hello"):
    return f"{greeting}, {name}!"

print(greet("Amani"))
print(greet("Sara", "Welcome"))`,
    output: "Hello, Amani!\nWelcome, Sara!",
    explain: "The first call gives only a name, so greeting uses its default, \"Hello\". The second call gives both, so \"Welcome\" is used instead.",
    explain_ar: "الاستدعاء الأول يعطي الاسم فقط، فيستخدم greeting قيمته الافتراضية \"Hello\". والاستدعاء الثاني يعطي القيمتين، فتُستخدم \"Welcome\" بدلاً منها.",
    quiz: {
      q: "What does greet(\"Amani\") return?",
      q_ar: "ماذا تُرجع greet(\"Amani\")؟",
      options: ["Amani", "Hello, Amani!", "greeting, Amani!"],
      answer: 1,
    },
    challenge: "Greet someone in Arabic: greet(\"Amani\", \"Marhaba\").",
    challenge_ar: "رحّب بشخص بالعربية: greet(\"Amani\", \"Marhaba\").",
  },
  {
    id: "try_except",
    unit: "functions",
    title: "Handling errors",
    title_ar: "معالجة الأخطاء",
    concept: "Some code can fail, like dividing by zero. try/except catches the error so the program doesn't crash.",
    concept_ar: "بعض الأكواد قد تفشل، مثل القسمة على صفر. وتلتقط try/except الخطأ حتى لا يتوقف البرنامج.",
    code: `try:
    print(10 / 0)
except ZeroDivisionError:
    print("You can't divide by zero!")
print("The program keeps going")`,
    output: "You can't divide by zero!\nThe program keeps going",
    explain: "10 / 0 raises a ZeroDivisionError. Instead of crashing, Python jumps to the except block, prints the friendly message, then carries on.",
    explain_ar: "10 / 0 تُطلق خطأ ZeroDivisionError. وبدلاً من التوقف، ينتقل بايثون إلى جزء except ويطبع الرسالة اللطيفة ثم يكمل.",
    quiz: {
      q: "What is printed first?",
      q_ar: "ما الذي يُطبع أولاً؟",
      options: ["0", "An error and the program stops", "You can't divide by zero!"],
      answer: 2,
    },
    challenge: "Try int(\"hello\") inside try, and catch ValueError.",
    challenge_ar: "جرّب int(\"hello\") داخل try والتقط الخطأ ValueError.",
  },

  // ---------------- AI Building Blocks ----------------
  {
    id: "ai_mean",
    unit: "ai",
    title: "Mean and centring data",
    title_ar: "المتوسط وتوسيط البيانات",
    concept: "Before training, AI engineers often prepare data. A common step is to subtract the mean (average) from every value.",
    concept_ar: "قبل التدريب يجهّز مهندسو الذكاء الاصطناعي البيانات غالباً، ومن الخطوات الشائعة طرح المتوسط من كل قيمة.",
    code: `data = [2, 4, 6, 8]
mean = sum(data) / len(data)
print(mean)
centred = [x - mean for x in data]
print(centred)`,
    output: "5.0\n[-3.0, -1.0, 1.0, 3.0]",
    explain: "sum(data) is 20 and len(data) is 4, so the mean is 5.0. Subtracting 5.0 from each value centres the data around 0, which helps many models learn faster.",
    explain_ar: "مجموع البيانات 20 وعددها 4، فالمتوسط 5.0. وطرح 5.0 من كل قيمة يجعل البيانات متمركزة حول الصفر، وهذا يساعد كثيراً من النماذج على التعلّم أسرع.",
    quiz: {
      q: "What is the mean of [2, 4, 6, 8]?",
      q_ar: "ما متوسط [2, 4, 6, 8]؟",
      options: ["5.0", "20", "4"],
      answer: 0,
    },
    challenge: "Also print the biggest centred value with max().",
    challenge_ar: "اطبع أيضاً أكبر قيمة بعد التوسيط باستخدام max().",
  },
  {
    id: "ai_neuron",
    unit: "ai",
    title: "An artificial neuron",
    title_ar: "عصبون اصطناعي",
    concept: "A neuron multiplies each input by a weight, adds them up, adds a bias, then applies an activation function such as ReLU.",
    concept_ar: "العصبون يضرب كل مدخل في وزن، ويجمع النتائج، ويضيف الانحياز، ثم يطبّق دالة تفعيل مثل ReLU.",
    code: `inputs = [1.0, 2.0, 3.0]
weights = [0.5, -1.0, 1.0]
bias = 0.5
total = sum(i * w for i, w in zip(inputs, weights)) + bias
print(total)
print(max(0, total))`,
    output: "2.0\n2.0",
    explain: "1.0 x 0.5 + 2.0 x -1.0 + 3.0 x 1.0 = 1.5, plus the bias 0.5 = 2.0. ReLU, written max(0, total), keeps positive values, so the output is 2.0. Neural networks are made of many neurons like this one.",
    explain_ar: "1.0 × 0.5 + 2.0 × -1.0 + 3.0 × 1.0 = 1.5، ومع إضافة الانحياز 0.5 يصبح 2.0. ودالة ReLU المكتوبة max(0, total) تُبقي القيم الموجبة، فالمخرج 2.0. والشبكات العصبية مكوّنة من عصبونات كثيرة مثل هذا.",
    quiz: {
      q: "If total was -3.0, what would max(0, total) give?",
      q_ar: "لو كانت total تساوي -3.0، ماذا ستعطي max(0, total)؟",
      options: ["-3.0", "3.0", "0"],
      answer: 2,
    },
    challenge: "Change the bias to -5.0 and see what ReLU outputs.",
    challenge_ar: "غيّر الانحياز إلى -5.0 وشاهد مخرج ReLU.",
  },
  {
    id: "ai_accuracy",
    unit: "ai",
    title: "Measuring accuracy",
    title_ar: "قياس الدقة",
    concept: "To see how good a model is, compare its predictions with the correct answers (labels). Accuracy = correct / total.",
    concept_ar: "لمعرفة جودة النموذج، قارن تنبؤاته بالإجابات الصحيحة (التسميات). الدقة = عدد الصحيح ÷ العدد الكلي.",
    code: `y_true = [1, 0, 1, 1]
y_pred = [1, 0, 0, 1]
correct = 0
for t, p in zip(y_true, y_pred):
    if t == p:
        correct += 1
print(correct)
print(correct / len(y_true))`,
    output: "3\n0.75",
    explain: "zip() pairs each answer with its prediction. 3 of the 4 pairs match, so the accuracy is 3 / 4 = 0.75, which is 75%.",
    explain_ar: "تجمع zip() كل إجابة مع تنبؤها. و3 من الأزواج الأربعة متطابقة، فالدقة 3 ÷ 4 = 0.75، أي 75%.",
    quiz: {
      q: "What accuracy is printed?",
      q_ar: "ما الدقة التي تُطبع؟",
      options: ["0.75", "3", "0.25"],
      answer: 0,
    },
    challenge: "Print the accuracy as a percentage with an f-string, like 75.0%.",
    challenge_ar: "اطبع الدقة كنسبة مئوية باستخدام نص f، مثل 75.0%.",
  },
  {
    id: "ai_predict",
    unit: "ai",
    title: "A tiny prediction model",
    title_ar: "نموذج تنبؤ صغير",
    concept: "A simple model is a line: prediction = weight x input + bias. Training means finding good values for the weight and bias.",
    concept_ar: "أبسط نموذج هو خط مستقيم: التنبؤ = الوزن × المدخل + الانحياز. والتدريب يعني إيجاد قيم جيدة للوزن والانحياز.",
    code: `weight = 2.0
bias = 1.0

def predict(x):
    return weight * x + bias

for hours in [1, 2, 3]:
    print(hours, predict(hours))`,
    output: "1 3.0\n2 5.0\n3 7.0",
    explain: "For 1 hour: 2.0 x 1 + 1.0 = 3.0. Each extra hour adds the weight, 2.0. Libraries like scikit-learn find the best weight and bias for you from data.",
    explain_ar: "لساعة واحدة: 2.0 × 1 + 1.0 = 3.0، وكل ساعة إضافية تضيف قيمة الوزن 2.0. ومكتبات مثل scikit-learn تجد لك أفضل وزن وانحياز من البيانات.",
    quiz: {
      q: "What would predict(10) return?",
      q_ar: "ماذا ستُرجع predict(10)؟",
      options: ["20.0", "21.0", "12.0"],
      answer: 1,
    },
    challenge: "Change the weight to 3.0 and predict the score for 5 hours.",
    challenge_ar: "غيّر الوزن إلى 3.0 وتنبّأ بالنتيجة لخمس ساعات.",
  },
];
