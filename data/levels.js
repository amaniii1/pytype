/*
 * PyType level data
 * =================
 * This is the ONLY file you need to edit to add or change practice content.
 *
 * Each level has:
 *   id          unique short name (letters, no spaces)
 *   track       "basics" (Touch Typing Basics) or "python" (Python & Tech).
 *               Levels unlock one after another inside their own track.
 *   targetWpm   speed needed for 3 stars (optional, default 25)
 *   name        title shown on the level card
 *   description one line shown under the title
 *   type        "words"    -> items are mixed and joined with spaces
 *               "lines"    -> a few items are typed, one per line
 *               "snippets" -> one multi-line item is typed per round
 *   items       the things to type. Each item is either
 *                 ["text to type", "short explanation shown in Learn mode"]
 *               or, for multi-line code,
 *                 { text: code`...`, info: "explanation" }
 *
 * `code` (defined below) removes the common indentation from a template
 * string, so you can indent snippets naturally inside this file.
 * Backslashes are kept as typed, so code`print("\n")` types a real \n.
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

const LEVELS = [
  // ================================================================
  // TRACK 1: TOUCH TYPING BASICS (learn the keyboard row by row)
  // ================================================================
  {
    id: "homerow",
    track: "basics",
    targetWpm: 18,
    name: "Home Row",
    description: "Rest your fingers on A S D F and J K L ;. Feel the bumps on F and J.",
    type: "words",
    items: [
      ["as", "Python keyword that gives something a nickname: import numpy as np."],
      ["all", "all() is True when every item is true."],
      ["add", "set.add() puts one item into a set."],
      ["has", "Common start of names like has_errors (True or False)."],
      ["hash", "hash() turns a value into a number. Dictionaries use it to find keys fast."],
      ["flask", "Flask is a popular Python tool for building websites."],
      ["dash", "Dash is a Python library for making data dashboards."],
      ["dask", "Dask is a Python library for working with very big data."],
      ["kafka", "Apache Kafka sends streams of messages between programs."],
      ["flag", "A True/False variable that remembers if something happened."],
      ["flags", "Options you add to a command, like --help."],
      ["flash", "Flash memory: storage that keeps data with the power off (USB sticks)."],
      ["lag", "A delay between doing something and seeing the result."],
      ["ssh", "Secure Shell: a safe way to control another computer remotely."],
      ["sha", "SHA: a family of hash methods used in security."],
      ["sdk", "Software Development Kit: a set of tools for building apps."],
      ["ssd", "Solid State Drive: fast storage with no moving parts."],
      ["hdd", "Hard Disk Drive: older storage with a spinning disk."],
      ["js", "Short for JavaScript, the language of web pages."],
      ["ls", "Terminal command that lists the files in a folder."],
      ["df", "Common name for a pandas DataFrame (a table of data)."],
      ["dll", "A Windows file that holds code other programs can share."],
      ["dag", "Directed Acyclic Graph: tasks linked by arrows, with no loops."],
      ["glsl", "The language used to write graphics shaders for games."],
      ["sh", "Short for shell: the program that runs terminal commands."],
    ],
  },
  {
    id: "toprow",
    track: "basics",
    targetWpm: 20,
    name: "Top Row",
    description: "Reach up to Q W E R T Y U I O P, then return to the home row.",
    type: "words",
    items: [
      ["pip", "pip installs Python packages: pip install requests."],
      ["type", "type() tells you what kind of object something is."],
      ["tuple", "An ordered collection that can't be changed: (1, 2)."],
      ["write", "file.write() saves text to a file."],
      ["query", "A request for data, often to a database."],
      ["route", "A URL path in a web app, e.g. /home."],
      ["true", "Lowercase true is JSON. Python writes True."],
      ["false", "Lowercase false is JSON. Python writes False."],
      ["retry", "Try an action again after it fails."],
      ["yield", "Gives one value from a generator, then pauses."],
      ["sqlite", "SQLite: a small database built into Python (sqlite3)."],
      ["while", "Loop while a condition is true."],
      ["keys", "dict.keys() gives all the keys of a dictionary."],
      ["split", "str.split() breaks text into a list."],
      ["strip", "str.strip() removes spaces from the ends."],
      ["upper", "str.upper() makes text UPPERCASE."],
      ["path", "Where a file lives, e.g. docs/notes.txt."],
      ["request", "A message a client sends to a server."],
      ["elif", "Else-if: checks another condition."],
      ["try", "Starts a block that may raise an error."],
      ["iter", "iter() makes an iterator from a collection."],
      ["output", "What a program produces."],
      ["repo", "Short for repository: a project tracked by Git."],
      ["get", "dict.get() looks up a key safely."],
      ["key", "The name used to look up a value in a dict."],
      ["self", "The current object inside a class."],
    ],
  },
  {
    id: "bottomrow",
    track: "basics",
    targetWpm: 20,
    name: "Bottom Row",
    description: "Curl down to Z X C V B N M , . / without looking.",
    type: "words",
    items: [
      ["zip", "zip() pairs items from two lists."],
      ["max", "max() returns the biggest value."],
      ["min", "min() returns the smallest value."],
      ["class", "Defines a blueprint for objects."],
      ["lambda", "A tiny anonymous function."],
      ["number", "A numeric value: int, float or complex."],
      ["boolean", "True or False."],
      ["index", "The position of an item. Python counts from 0."],
      ["except", "Catches an error raised in a try block."],
      ["continue", "Skips to the next loop round."],
      ["break", "Leaves a loop immediately."],
      ["binary", "Base-2 numbers: 0 and 1."],
      ["vector", "A list of numbers with a direction, used in maths and ML."],
      ["matrix", "A grid of numbers in rows and columns."],
      ["numpy", "NumPy: Python's main library for fast number arrays."],
      ["enum", "A set of named constant values."],
      ["json", "Python module for reading and writing JSON data."],
      ["cmd", "Short for command line."],
      ["mean", "The average: sum divided by count."],
      ["column", "A vertical slice of a table."],
      ["compile", "Turn code into a program the computer can run."],
      ["codebase", "All the code that makes up one project."],
      ["a, b", "A comma separates items."],
      ["x.y", "A dot reaches an attribute: obj.name."],
      ["a/b", "Slash is division in Python."],
    ],
  },
  {
    id: "numshift",
    track: "basics",
    targetWpm: 16,
    name: "Numbers & Shift",
    description: "Capital letters, digits and symbols. Shift with the opposite hand.",
    type: "words",
    items: [
      ["True", "Capital T: hold Right Shift and press T with your left index."],
      ["False", "Python's false value."],
      ["None", "Python's 'nothing' value."],
      ["x = 42", "Assign 42 to x."],
      ["range(10)", "The numbers 0 to 9."],
      ["PI = 3.14", "Constants are written in CAPITALS."],
      ["Python 3.12", "A recent Python version."],
      ["HTTP 404", "Status code meaning 'Not Found'."],
      ["HTTP 200", "Status code meaning 'OK'."],
      ["x[0]", "The first item of a list."],
      ["print(\"Hi!\")", "Brackets and quotes need Shift."],
      ["2 ** 8", "2 to the power of 8 is 256."],
      ["@property", "A decorator that makes a method act like an attribute."],
      ["# TODO", "A comment reminding you of unfinished work."],
      ["a != b", "Not equal."],
      ["UTF-8", "The most common text encoding."],
      ["ASCII", "An old 7-bit character code: 'A' is 65."],
      ["CPU", "Central Processing Unit: the computer's brain."],
      ["RAM", "Random Access Memory: fast, temporary storage."],
      ["$HOME", "An environment variable pointing to your home folder."],
      ["100%", "Percent sign: Shift + 5."],
      ["(a + b) * c", "Brackets change the order of operations."],
      ["{1, 2, 3}", "A set of three numbers."],
      ["Guido", "Guido van Rossum created Python in 1991."],
      ["Ada", "Ada Lovelace wrote the first computer program, in the 1840s."],
    ],
  },

  // ================================================================
  // TRACK 2: PYTHON & TECH
  // ================================================================
  {
    id: "basics",
    track: "python",
    targetWpm: 22,
    name: "Python Warm-up",
    description: "Short lowercase Python words to warm up your fingers.",
    type: "words",
    items: [
      ["def", "Starts a function definition: def greet():"],
      ["if", "Runs a block only when a condition is true."],
      ["for", "Loops over each item in a sequence."],
      ["in", "Checks membership, or loops: for x in items."],
      ["and", "True only if both sides are true."],
      ["or", "True if at least one side is true."],
      ["not", "Flips True to False and back."],
      ["is", "Checks if two names point to the same object."],
      ["int", "Whole number type: 42, -7, 0."],
      ["str", "Text type: 'hello'."],
      ["list", "Ordered, changeable collection: [1, 2, 3]."],
      ["dict", "Key-value mapping: {'a': 1}."],
      ["set", "Unordered collection of unique items."],
      ["len", "Returns how many items something has."],
      ["else", "Runs when the if condition was false."],
      ["elif", "Short for 'else if': checks another condition."],
      ["try", "Starts a block that might raise an error."],
      ["pass", "Does nothing. A placeholder for empty blocks."],
      ["del", "Deletes a name or an item: del items[0]."],
      ["as", "Gives something a new name: import numpy as np."],
      ["with", "Opens a context, e.g. a file that closes itself."],
      ["bool", "True/False type."],
      ["self", "The current object inside a class method."],
      ["args", "Common name for extra positional arguments."],
      ["sum", "Adds up all numbers in an iterable."],
      ["max", "Returns the largest item."],
      ["min", "Returns the smallest item."],
      ["map", "Applies a function to every item."],
      ["zip", "Pairs up items from several iterables."],
      ["abs", "Absolute value: abs(-5) is 5."],
      ["bug", "A mistake in code that causes wrong behaviour."],
      ["code", "Instructions written for a computer."],
      ["data", "Information a program works with."],
      ["loop", "Code that repeats."],
      ["file", "Stored data on disk, opened with open()."],
      ["main", "The entry point of a program."],
    ],
  },

  // ------------------------------------------------------------------ 2
  {
    id: "keywords",
    track: "python",
    targetWpm: 24,
    name: "Keyword Cadet",
    description: "Every reserved keyword in Python 3.",
    type: "words",
    items: [
      ["False", "Boolean false value."],
      ["None", "Represents 'no value'. Functions return it by default."],
      ["True", "Boolean true value."],
      ["and", "Logical AND."],
      ["as", "Creates an alias in imports, with and except."],
      ["assert", "Raises AssertionError if a condition is false. Great for tests."],
      ["async", "Declares a coroutine: async def fetch():"],
      ["await", "Waits for a coroutine to finish inside async code."],
      ["break", "Exits the nearest loop immediately."],
      ["class", "Defines a new type of object."],
      ["continue", "Skips to the next loop iteration."],
      ["def", "Defines a function."],
      ["del", "Deletes a variable, list item or dict key."],
      ["elif", "Else-if branch."],
      ["else", "Fallback branch. Also works after loops and try."],
      ["except", "Catches an exception raised in a try block."],
      ["finally", "Always runs after try, error or not."],
      ["for", "Iterates over a sequence."],
      ["from", "Imports specific names: from math import pi."],
      ["global", "Lets a function change a module-level variable."],
      ["if", "Conditional branch."],
      ["import", "Loads a module."],
      ["in", "Membership test or loop target."],
      ["is", "Identity test: x is None."],
      ["lambda", "Small anonymous function: lambda x: x * 2."],
      ["nonlocal", "Changes a variable from the enclosing function."],
      ["not", "Logical NOT."],
      ["or", "Logical OR."],
      ["pass", "Empty statement placeholder."],
      ["raise", "Throws an exception: raise ValueError('bad')."],
      ["return", "Sends a value back from a function."],
      ["try", "Starts error handling."],
      ["while", "Loops while a condition stays true."],
      ["with", "Context manager: handles setup and cleanup."],
      ["yield", "Produces a value from a generator, then pauses."],
      ["match", "Soft keyword: structural pattern matching (3.10+)."],
      ["case", "Soft keyword: one pattern inside a match block."],
    ],
  },

  // ------------------------------------------------------------------ 3
  {
    id: "builtins",
    track: "python",
    targetWpm: 22,
    name: "Built-in Explorer",
    description: "Built-in functions and common methods, with brackets.",
    type: "words",
    items: [
      ["print()", "Shows output on the screen."],
      ["input()", "Reads a line of text typed by the user."],
      ["len()", "Number of items."],
      ["range()", "Sequence of numbers: range(5) is 0..4."],
      ["int()", "Converts to an integer."],
      ["float()", "Converts to a decimal number."],
      ["str()", "Converts to text."],
      ["list()", "Creates a list."],
      ["dict()", "Creates a dictionary."],
      ["tuple()", "Creates an immutable sequence."],
      ["set()", "Creates a set of unique items."],
      ["type()", "Returns the type of an object."],
      ["isinstance()", "Checks if an object is of a given type."],
      ["enumerate()", "Gives (index, item) pairs in a loop."],
      ["zip()", "Combines iterables item by item."],
      ["map()", "Applies a function to each item."],
      ["filter()", "Keeps items where a function returns True."],
      ["sorted()", "Returns a new sorted list."],
      ["reversed()", "Iterates in reverse order."],
      ["sum()", "Adds numbers."],
      ["round()", "Rounds a number: round(3.14159, 2)."],
      ["open()", "Opens a file."],
      ["help()", "Shows documentation in the interpreter."],
      ["dir()", "Lists the attributes of an object."],
      ["any()", "True if at least one item is truthy."],
      ["all()", "True if every item is truthy."],
      ["ord()", "Character to its Unicode number: ord('A') is 65."],
      ["chr()", "Unicode number to character: chr(65) is 'A'."],
      ["super()", "Calls the parent class's methods."],
      ["getattr()", "Gets an attribute by name as a string."],
      ["next()", "Gets the next item from an iterator."],
      [".append()", "Adds one item to the end of a list."],
      [".extend()", "Adds many items to a list."],
      [".pop()", "Removes and returns an item."],
      [".split()", "Breaks a string into a list."],
      [".join()", "Joins a list of strings: ', '.join(names)."],
      [".strip()", "Removes whitespace from both ends."],
      [".upper()", "Converts text to UPPERCASE."],
      [".lower()", "Converts text to lowercase."],
      [".replace()", "Replaces part of a string."],
      [".items()", "Dictionary (key, value) pairs."],
      [".keys()", "Dictionary keys."],
      [".values()", "Dictionary values."],
      [".get()", "Safe dict lookup with a default."],
      [".startswith()", "Checks how a string begins."],
    ],
  },

  // ------------------------------------------------------------------ 4
  {
    id: "symbols",
    track: "python",
    targetWpm: 16,
    name: "Symbol Surgeon",
    description: "Brackets, operators and punctuation that code is made of.",
    type: "words",
    items: [
      ["()", "Parentheses: call functions, group expressions, tuples."],
      ["[]", "Square brackets: lists and indexing."],
      ["{}", "Curly braces: dicts and sets."],
      ["==", "Equal to (comparison). = is assignment!"],
      ["!=", "Not equal to."],
      ["<=", "Less than or equal to."],
      [">=", "Greater than or equal to."],
      ["+=", "Add and assign: x += 1."],
      ["-=", "Subtract and assign."],
      ["*=", "Multiply and assign."],
      ["**", "Power: 2 ** 10 is 1024."],
      ["//", "Floor division: 7 // 2 is 3."],
      ["%", "Modulo (remainder): 7 % 2 is 1."],
      ["->", "Return type hint: def f() -> int:"],
      [":=", "Walrus operator: assign inside an expression."],
      ["@", "Decorator, or matrix multiplication."],
      ["#", "Starts a comment."],
      ["x[0]", "First item."],
      ["x[-1]", "Last item."],
      ["a[1:3]", "Slice: items at index 1 and 2."],
      ["a[::-1]", "Reversed copy using a slice step of -1."],
      ["{k: v}", "A dictionary with one key-value pair."],
      ["*args", "Collects extra positional arguments into a tuple."],
      ["**kwargs", "Collects extra keyword arguments into a dict."],
      ["__init__", "Constructor method of a class."],
      ["__name__", "Module name; '__main__' when run directly."],
      ["__str__", "Defines how print() shows an object."],
      ["'char'", "String in single quotes."],
      ["\"text\"", "String in double quotes."],
      ["f\"{x}\"", "f-string: puts a variable inside text."],
      ["\"\\n\"", "Escape sequence for a new line."],
      ["\"\\t\"", "Escape sequence for a tab."],
      ["x: int", "Type hint for a variable."],
      ["a, b = b, a", "Swap two variables in one line."],
      ["i % 2 == 0", "True when i is even."],
      ["x != None", "Works, but 'x is not None' is the Pythonic way."],
      ["n ** 0.5", "Square root using a power."],
      ["d[\"key\"]", "Dictionary lookup by key."],
    ],
  },

  // ------------------------------------------------------------------ 5
  {
    id: "vocab",
    track: "python",
    targetWpm: 26,
    name: "Tech Vocabulary",
    description: "Computer science and tech terms you will meet at university.",
    type: "words",
    items: [
      ["algorithm", "A step-by-step procedure to solve a problem."],
      ["variable", "A named place that stores a value."],
      ["function", "A reusable block of code with a name."],
      ["parameter", "A name in a function definition that receives a value."],
      ["argument", "The actual value passed into a function call."],
      ["recursion", "A function that calls itself on a smaller problem."],
      ["iteration", "Repeating steps, usually with a loop."],
      ["compiler", "Translates the whole program to machine code before running."],
      ["interpreter", "Runs code line by line. Python uses one."],
      ["syntax", "The grammar rules of a programming language."],
      ["debugging", "Finding and fixing bugs."],
      ["exception", "An error event that interrupts normal flow."],
      ["abstraction", "Hiding details to show only what matters."],
      ["encapsulation", "Bundling data with the methods that use it."],
      ["inheritance", "A class reusing code from a parent class."],
      ["polymorphism", "One interface, many forms: same method, different classes."],
      ["object", "An instance of a class with data and behaviour."],
      ["stack", "Last in, first out (LIFO) data structure."],
      ["queue", "First in, first out (FIFO) data structure."],
      ["array", "Items stored in order, accessed by index."],
      ["hash table", "Fast key-value lookup. Python's dict is one."],
      ["linked list", "Nodes where each points to the next."],
      ["binary tree", "Each node has at most two children."],
      ["graph", "Nodes (vertices) connected by edges."],
      ["complexity", "How time or memory grows with input size."],
      ["Big O", "Notation for complexity, e.g. O(n), O(log n)."],
      ["binary", "Base-2 number system: only 0 and 1."],
      ["boolean", "A value that is either true or false."],
      ["integer", "A whole number."],
      ["string", "A sequence of characters."],
      ["database", "Organised, stored collection of data."],
      ["SQL", "Language for querying relational databases."],
      ["API", "Application Programming Interface: how programs talk."],
      ["JSON", "Text format for data: {\"name\": \"Ada\"}."],
      ["HTTP", "Protocol the web uses to send requests and responses."],
      ["server", "A computer or program that provides a service."],
      ["client", "A program that requests a service from a server."],
      ["protocol", "Agreed rules for communication."],
      ["bandwidth", "How much data can be sent per second."],
      ["latency", "Delay before data starts arriving."],
      ["encryption", "Scrambling data so only allowed people can read it."],
      ["cache", "Fast storage for recently used data."],
      ["kernel", "Core of an operating system."],
      ["thread", "A single sequence of execution inside a process."],
      ["framework", "A structure you build your app inside, e.g. Django."],
      ["library", "Reusable code you call, e.g. NumPy."],
      ["repository", "A project folder tracked by version control."],
      ["commit", "A saved snapshot of changes in Git."],
      ["branch", "A separate line of development in Git."],
      ["merge", "Combining changes from branches."],
      ["refactoring", "Improving code structure without changing behaviour."],
      ["unit test", "Checks one small piece of code works."],
      ["deployment", "Releasing software so people can use it."],
      ["machine learning", "Programs that learn patterns from data."],
      ["open source", "Software whose code anyone can read and improve."],
    ],
  },

  // ------------------------------------------------------------------ 6
  {
    id: "oneliners",
    track: "python",
    targetWpm: 22,
    name: "One-liner Ninja",
    description: "Full lines of real Python code.",
    type: "lines",
    items: [
      ["name = input(\"What is your name? \")", "Read text from the user."],
      ["print(f\"Hello, {name}!\")", "f-string greeting."],
      ["squares = [x ** 2 for x in range(10)]", "List comprehension."],
      ["evens = [n for n in nums if n % 2 == 0]", "Comprehension with a filter."],
      ["ages = {\"ada\": 36, \"alan\": 41}", "Dictionary literal."],
      ["for i, item in enumerate(items):", "Loop with index and item."],
      ["total = sum(prices) / len(prices)", "Average of a list."],
      ["words = text.lower().split()", "Method chaining."],
      ["import numpy as np", "Import with an alias."],
      ["from collections import Counter", "Import one name from a module."],
      ["counts = Counter(words).most_common(3)", "Top 3 most frequent words."],
      ["with open(\"data.txt\") as f:", "Open a file that closes automatically."],
      ["lines = [line.strip() for line in f]", "Clean every line of a file."],
      ["if __name__ == \"__main__\":", "Run only when executed directly."],
      ["def add(a: int, b: int) -> int:", "Function with type hints."],
      ["square = lambda x: x * x", "Lambda function."],
      ["pairs = list(zip(names, scores))", "Pair two lists together."],
      ["best = max(scores, key=scores.get)", "Key with the highest value."],
      ["result = \"even\" if n % 2 == 0 else \"odd\"", "Conditional expression."],
      ["raise ValueError(\"age must be positive\")", "Raise an error."],
      ["except ZeroDivisionError as err:", "Catch a specific error."],
      ["class Dog(Animal):", "Class inheriting from Animal."],
      ["self.name = name", "Store data on the object."],
      ["return sorted(data, key=len, reverse=True)", "Sort by length, longest first."],
      ["matrix = [[0] * cols for _ in range(rows)]", "2D grid of zeros."],
      ["while left <= right:", "Typical binary search loop."],
      ["assert add(2, 3) == 5", "Quick test."],
      ["data = json.loads(response.text)", "Parse JSON text into Python."],
      ["unique = sorted(set(values))", "Unique values in order."],
      ["print(*items, sep=\", \")", "Unpack a list into print()."],
    ],
  },

  // ------------------------------------------------------------------ 7
  {
    id: "snippets",
    track: "python",
    targetWpm: 20,
    name: "Snippet Builder",
    description: "Short functions and classes, with indentation.",
    type: "snippets",
    items: [
      {
        text: code`
          def greet(name):
              return f"Hello, {name}!"
        `,
        info: "A function that returns a greeting string.",
      },
      {
        text: code`
          def is_even(n):
              return n % 2 == 0
        `,
        info: "Modulo 2 tells you if a number is even.",
      },
      {
        text: code`
          for i in range(1, 6):
              print(i * "*")
        `,
        info: "Multiplying a string repeats it. Prints a triangle.",
      },
      {
        text: code`
          total = 0
          for price in prices:
              total += price
          print(total)
        `,
        info: "The accumulator pattern: start at 0, add each item.",
      },
      {
        text: code`
          def factorial(n):
              if n <= 1:
                  return 1
              return n * factorial(n - 1)
        `,
        info: "Recursion: a base case and a smaller call.",
      },
      {
        text: code`
          try:
              age = int(input("Age: "))
          except ValueError:
              print("Please type a number.")
        `,
        info: "Handle bad user input without crashing.",
      },
      {
        text: code`
          class Point:
              def __init__(self, x, y):
                  self.x = x
                  self.y = y
        `,
        info: "A class with a constructor storing two attributes.",
      },
      {
        text: code`
          counts = {}
          for word in words:
              counts[word] = counts.get(word, 0) + 1
        `,
        info: "Count how often each word appears.",
      },
      {
        text: code`
          with open("notes.txt", "w") as f:
              f.write("Study Python daily\n")
        `,
        info: "Write text to a file. 'w' means write mode.",
      },
      {
        text: code`
          while True:
              cmd = input("> ")
              if cmd == "quit":
                  break
        `,
        info: "An input loop that stops on 'quit'.",
      },
      {
        text: code`
          def fib():
              a, b = 0, 1
              while True:
                  yield a
                  a, b = b, a + b
        `,
        info: "A generator that produces Fibonacci numbers forever.",
      },
    ],
  },

  // ------------------------------------------------------------------ 8
  {
    id: "boss",
    track: "python",
    targetWpm: 20,
    name: "Boss Level",
    description: "Longer programs: classic algorithms and classes.",
    type: "snippets",
    items: [
      {
        text: code`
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
        `,
        info: "Binary search: O(log n) lookup in a sorted list.",
      },
      {
        text: code`
          def bubble_sort(nums):
              n = len(nums)
              for i in range(n):
                  for j in range(n - i - 1):
                      if nums[j] > nums[j + 1]:
                          nums[j], nums[j + 1] = nums[j + 1], nums[j]
              return nums
        `,
        info: "Bubble sort: simple but O(n^2). Swaps neighbours.",
      },
      {
        text: code`
          class BankAccount:
              def __init__(self, owner, balance=0):
                  self.owner = owner
                  self.balance = balance

              def deposit(self, amount):
                  if amount <= 0:
                      raise ValueError("amount must be positive")
                  self.balance += amount
                  return self.balance
        `,
        info: "A class with state (balance) and a method that validates input.",
      },
      {
        text: code`
          class Stack:
              def __init__(self):
                  self.items = []

              def push(self, item):
                  self.items.append(item)

              def pop(self):
                  return self.items.pop()

              def is_empty(self):
                  return len(self.items) == 0
        `,
        info: "A stack (LIFO) built on top of a Python list.",
      },
      {
        text: code`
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
        `,
        info: "FizzBuzz: the classic interview warm-up.",
      },
      {
        text: code`
          from collections import Counter

          def top_words(path, k=5):
              with open(path) as f:
                  words = f.read().lower().split()
              return Counter(words).most_common(k)

          if __name__ == "__main__":
              print(top_words("essay.txt"))
        `,
        info: "Read a file, count words, and print the most common ones.",
      },
    ],
  },
];
