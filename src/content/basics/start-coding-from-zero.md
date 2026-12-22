---
title: "Learn to code from zero: your first program in Python"
seoTitle: "Learn to code from zero: your first Python program"
illustration: code-window
description: "A gentle first step into programming: what code is, why Python is a good first language, and how to write a small working program in under an hour."
gist:
  - "Code is instructions a computer follows exactly."
  - "Python is a friendly first language."
  - "Errors are normal: read them, they tell you what’s wrong."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Coding", "Python", "Computers", "Learning"]
level: Beginner
timeToLearn: "45 minutes"
youWillLearn:
  - "What a program actually is"
  - "How to run Python with nothing to install"
  - "Variables, decisions, loops and functions"
  - "How to build a small number-guessing game"
  - "How to keep learning without getting stuck"
sources:
  - title: "The Python Tutorial"
    publisher: "Python Software Foundation"
    url: "https://docs.python.org/3/tutorial/index.html"
  - title: "CS50's Introduction to Programming with Python"
    publisher: "Harvard University"
    url: "https://cs50.harvard.edu/python/"
  - title: "freeCodeCamp curriculum"
    publisher: "freeCodeCamp"
    url: "https://www.freecodecamp.org/learn"
related: ["how-the-internet-works", "how-generative-ai-works"]
recall:
  - q: "What does = mean in Python?"
    a: "Put this value into the variable on the left, not 'equals' as in maths."
  - q: "What does a loop do?"
    a: "Repeats instructions so you don't have to write them out many times."
  - q: "What should you do with an error message?"
    a: "Read it. It tells you what went wrong and usually where."
---

Programming is not magic and it is not only for maths geniuses. A program is a list of precise instructions that a computer follows, one after another. If you can write a recipe, you can learn to code.

## Why Python?

There are hundreds of programming languages. For a first one, **Python** is a strong choice:

- It reads almost like English, with little punctuation to trip over.
- It is used for real work everywhere: websites, data analysis, science, automation and AI.
- It is free, and it has a huge community, so every error you hit has been asked about online.

The ideas you learn in Python (variables, decisions, loops, functions) carry over to every other language.

## Step 1: get somewhere to run code

You do not need to install anything to start. Search for "online Python editor" and use any free one that runs in your browser, or use the official interactive shell linked from python.org.

When you are ready to code on your own computer, download Python from python.org (Windows and Mac) and a free editor such as Visual Studio Code or Thonny, which is designed for beginners.

## Step 2: your first line

Type this and run it:

```python
print("Hello, world!")
```

The computer shows `Hello, world!`. `print` is a **function**, a named action. The text inside the quotes is a **string**, which is what programmers call a piece of text. Programmers have started with this exact line since the 1970s. You are in good company.

## Step 3: variables (labelled boxes)

A **variable** is a name that stores a value so you can use it later.

```python
name = "Amina"
age = 29
print(name, "will be", age + 1, "next year")
```

The `=` sign does not mean "equals" as in maths. It means "put this value into this box". Numbers can be added and multiplied; strings can be joined.

To ask the person running the program for information, use `input`:

```python
name = input("What is your name? ")
print("Nice to meet you,", name)
```

## Step 4: decisions with if

Programs become useful when they react differently to different situations.

```python
temperature = 31
if temperature > 30:
    print("It's hot. Drink water.")
elif temperature < 5:
    print("It's cold. Wear a coat.")
else:
    print("Nice weather.")
```

Notice the colon at the end of each `if` line and the **indentation** (four spaces) underneath. In Python, indentation is not decoration: it shows which lines belong to which decision.

## Step 5: loops (doing things again)

A **loop** repeats instructions so you do not have to write them out many times.

```python
for number in range(1, 6):
    print(number, "squared is", number * number)
```

`range(1, 6)` produces the numbers 1 to 5 (the end number is not included, a classic beginner surprise). A `while` loop keeps going as long as a condition is true, which is useful when you don't know in advance how many times to repeat.

## Step 6: functions (your own commands)

A **function** packages some steps under a name so you can reuse them.

```python
def greet(person):
    return "Hello, " + person + "!"

print(greet("Kenji"))
print(greet("Sofia"))
```

`def` defines the function, `person` is an input (a *parameter*), and `return` sends a result back.

## Step 7: put it together in a small game

This program picks a secret number and gives hints until you guess it. Type it out rather than copying and pasting: your fingers learn too.

```python
import random

secret = random.randint(1, 100)
guesses = 0
print("I'm thinking of a number from 1 to 100.")

while True:
    guess = int(input("Your guess: "))
    guesses = guesses + 1
    if guess < secret:
        print("Higher!")
    elif guess > secret:
        print("Lower!")
    else:
        print("Correct! You took", guesses, "guesses.")
        break
```

New pieces here: `import random` borrows ready-made code from Python's standard library, `int(...)` turns the typed text into a number, and `break` exits the loop.

**Challenge:** change it so the player only has seven tries. (Hint: change the loop condition and check the number of guesses.)

## When you get an error

You will see errors constantly. Professionals do too. An error message is the computer telling you exactly what confused it.

1. Read the **last line** of the message first. It names the problem, such as `NameError` (a misspelt variable) or `IndentationError`.
2. Look at the **line number** it points to, and the line just above it.
3. Check the usual suspects: a missing colon, missing quote mark, wrong indentation, or a capital letter in the wrong place.
4. Still stuck? Paste the error message into a search engine. Somebody has seen it before.

## How to keep going

- **Little and often beats long and rare.** Twenty minutes a day for a month will take you further than one ten-hour weekend.
- **Build tiny things you care about**: a tip calculator, a quiz about your favourite show, a program that renames your holiday photos.
- **Follow one free, structured course** to the end: Harvard's free CS50 Python course, the official Python tutorial or freeCodeCamp are all excellent.
- **Use AI assistants as a tutor, not a crutch.** Ask them to explain an error or a concept, then write the code yourself.

## Key words to remember

- **Program**: a list of instructions for a computer.
- **Variable**: a named box holding a value.
- **String**: text.
- **Loop**: repeated instructions.
- **Function**: a reusable, named set of steps.
- **Bug**: a mistake in a program. Fixing it is *debugging*.
