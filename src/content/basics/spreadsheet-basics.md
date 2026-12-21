---
title: "Spreadsheet basics: cells, formulas and your first useful sheet"
seoTitle: "Spreadsheet basics: cells, formulas and functions"
illustration: spreadsheet
description: "Learn how spreadsheets like Excel and Google Sheets work: cells, references, formulas, the five functions you will use most, sorting, filtering and a simple chart."
gist:
  - "Every formula starts with =."
  - "Cell references let numbers update themselves."
  - "Learn SUM, AVERAGE, COUNT, IF and VLOOKUP first."
pubDate: 2026-12-08
category: tech-and-coding
tags: ["Spreadsheets", "Excel", "Productivity", "Data"]
level: Beginner
timeToLearn: "1 hour"
youWillLearn:
  - "How rows, columns and cell addresses work"
  - "How to write formulas that update themselves"
  - "SUM, AVERAGE, COUNT, IF and simple lookups"
  - "The difference between relative and absolute references"
  - "How to sort, filter and chart your data"
sources:
  - title: "Overview of formulas in Excel"
    publisher: "Microsoft Support"
    url: "https://support.microsoft.com/en-us/office/overview-of-formulas-34519a4e-1e8d-4f4b-84d4-d642c4f63263"
  - title: "Examples of commonly used formulas"
    publisher: "Microsoft Support"
    url: "https://support.microsoft.com/en-au/office/examples-of-commonly-used-formulas-b45a3946-819e-455e-ac20-770ea6aa05da"
related: ["money-basics-budget-save-grow", "reading-numbers-in-the-news", "start-coding-from-zero"]
recall:
  - q: "What must every spreadsheet formula start with?"
    a: "An equals sign (=)."
  - q: "Why point formulas at cells instead of typing numbers?"
    a: "When the numbers in those cells change, the result updates itself."
  - q: "When sorting, why select the whole table, not one column?"
    a: "Otherwise rows get scrambled, because only that column moves."
---

A spreadsheet is a grid that can do maths for you. Budgets, timetables, sports scores, stock lists and science results all fit naturally into one. The ideas here work the same way in Microsoft Excel, Google Sheets, Apple Numbers and the free LibreOffice Calc.

## The grid

- **Columns** run up and down and are named with letters: A, B, C...
- **Rows** run across and are numbered: 1, 2, 3...
- A **cell** is where a column and row meet, and its address combines both. `B3` is column B, row 3.
- A **range** is a block of cells written with a colon. `B2:B10` means B2 down to B10.

Type a label in A1, such as "Item", and a number in B1. Each cell holds one thing: text, a number, a date or a formula.

## Formulas: the magic part

A formula always starts with an equals sign. Type `=2+3` in a cell and press Enter: it shows 5.

The real power comes from pointing at other cells. If B2 holds 12 and B3 holds 30, then `=B2+B3` shows 42. Change B2 to 20 and the answer updates to 50 instantly. You never recalculate by hand again.

Use the usual operators: `+` add, `-` subtract, `*` multiply, `/` divide and `^` for powers. Brackets work as in school maths, so `=(B2+B3)*2` adds first, then doubles.

## Five functions to learn first

Functions are ready-made formulas. Type the name, then the cells it should work on in brackets.

| Function | Example | What it does |
|---|---|---|
| SUM | `=SUM(B2:B10)` | Adds up a range |
| AVERAGE | `=AVERAGE(B2:B10)` | Finds the mean |
| COUNT | `=COUNT(B2:B10)` | Counts cells containing numbers |
| MAX / MIN | `=MAX(B2:B10)` | Finds the largest or smallest |
| IF | `=IF(B2>100,"Over","OK")` | Shows one result if a test is true and another if false |

When you are ready, look up **XLOOKUP** (or VLOOKUP in older versions), which finds a value in one column and returns the matching value from another, like looking up a price from a product code.

## Copying formulas: relative and absolute references

Drag the small square at the bottom right corner of a cell (the **fill handle**) to copy a formula down a column. The spreadsheet adjusts the references automatically: `=B2*C2` in row 2 becomes `=B3*C3` in row 3. These are **relative** references.

Sometimes you want one cell to stay fixed, such as a tax rate in `F1`. Add dollar signs to lock it: `=B2*$F$1`. Now every copied formula still points at F1. This is an **absolute** reference, and mixing them up is the most common beginner mistake.

## A first useful sheet: a monthly budget

1. In A1 to C1 type: **Item**, **Planned**, **Actual**.
2. List your spending categories in column A: rent, food, transport, phone, fun.
3. Fill in planned amounts in column B and real amounts in column C.
4. Below the list, type **Total** and use `=SUM(B2:B6)` and `=SUM(C2:C6)`.
5. In D1 type **Difference** and in D2 type `=B2-C2`, then drag it down.
6. Add an IF in E2: `=IF(C2>B2,"Over budget","OK")`.

Our [money basics guide](/basics/money-basics-budget-save-grow/) explains how to choose the categories.

## Sort, filter and chart

- **Sort**: select your table and use Data, Sort to order rows by any column, for example largest spending first. Select the whole table, not one column, or rows get scrambled.
- **Filter**: Data, Filter adds drop-down arrows to the headings so you can show only some rows, such as one month.
- **Chart**: select the labels and numbers, then Insert, Chart. A bar chart is usually clearest for comparing categories; a line chart suits changes over time.

## Good habits

- Keep one kind of data per column, with a clear heading in row 1.
- Never type a total by hand. Use a formula so it stays right.
- Freeze the top row (View, Freeze) so headings stay visible as you scroll.
- If a cell shows `#DIV/0!` or `#REF!`, the formula is dividing by zero or pointing at a deleted cell. Click it and check the references.

Spreadsheets are also a gentle first step into programming: formulas are tiny programs. If you enjoy them, try our [coding from zero guide](/basics/start-coding-from-zero/).
