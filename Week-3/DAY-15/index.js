import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

const ALLOWED_CATEGORIES = ["Food", "Transport", "Equipment", "Utilities", "Study"];
const MONTHLY_BUDGET_LIMIT = 10000;

const initialSeedJson = `[
  {"id": 1, "title": "Yonex BG80 Stringing", "amount": 950, "category": "Equipment"},
  {"id": 2, "title": "Airoli to Kharghar Commute", "amount": 420, "category": "Transport"},
  {"id": 3, "title": "High-Protein Meal Prep", "amount": 1850, "category": "Food"},
  {"id": 4, "title": "GATE DA Reference Book", "amount": 780, "category": "Study"}
]`;

function validateExpenseInput({ title, amount, category }) {
  if (typeof title !== "string" || title.trim().length < 2) {
    throw new Error("Validation Error: Title must be at least 2 characters long.");
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Validation Error: Amount must be a valid number greater than 0.");
  }

  const normalizedCategory = typeof category === "string" ? category.trim() : "";
  if (!ALLOWED_CATEGORIES.includes(normalizedCategory)) {
    throw new Error(`Validation Error: Category must be one of (${ALLOWED_CATEGORIES.join(", ")}).`);
  }

  return {
    title: title.trim(),
    amount: Number(numericAmount.toFixed(2)),
    category: normalizedCategory
  };
}

function addExpense(expenseList, rawInput) {
  const cleanData = validateExpenseInput(rawInput);
  const nextId = expenseList.length > 0
    ? Math.max(...expenseList.map(item => item.id)) + 1
    : 1;

  const newRecord = {
    id: nextId,
    ...cleanData
  };

  return [...expenseList, newRecord];
}

function filterByCategory(expenseList, category) {
  const target = category.trim();
  if (!ALLOWED_CATEGORIES.includes(target)) {
    throw new Error(`Invalid category "${category}". Allowed: ${ALLOWED_CATEGORIES.join(", ")}`);
  }
  return expenseList.filter(item => item.category === target);
}

function analyzeExpenses(expenseList, budgetLimit) {
  if (!Array.isArray(expenseList) || expenseList.length === 0) {
    return {
      count: 0,
      total: 0,
      average: 0,
      highest: null,
      byCategory: {},
      remainingBudget: budgetLimit
    };
  }

  const total = expenseList.reduce((sum, item) => sum + item.amount, 0);
  const average = Number((total / expenseList.length).toFixed(2));
  const sortedDesc = [...expenseList].sort((a, b) => b.amount - a.amount);
  const highest = sortedDesc[0];

  const byCategory = expenseList.reduce((acc, item) => {
    acc[item.category] = Number(((acc[item.category] || 0) + item.amount).toFixed(2));
    return acc;
  }, {});

  return {
    count: expenseList.length,
    total: Number(total.toFixed(2)),
    average,
    highest,
    byCategory,
    remainingBudget: Number((budgetLimit - total).toFixed(2))
  };
}

function printSummary(summary) {
  console.log("\n--- EXPENSE ANALYTICS SUMMARY ---");
  console.log(`Total Transactions : ${summary.count}`);
  console.log(`Total Spent        : INR ${summary.total}`);
  console.log(`Average Expense    : INR ${summary.average}`);
  console.log(`Remaining Budget   : INR ${summary.remainingBudget}`);

  if (summary.highest) {
    console.log(`Highest Expense    : ${summary.highest.title} (INR ${summary.highest.amount})`);
  }

  console.log("Category Breakdown :");
  for (const [cat, val] of Object.entries(summary.byCategory)) {
    console.log(`  - ${cat}: INR ${val}`);
  }
  console.log("---------------------------------\n");
}

async function runExpenseAnalyzer() {
  let expenses = [];

  try {
    const parsedSeed = JSON.parse(initialSeedJson);
    for (const entry of parsedSeed) {
      expenses = addExpense(expenses, entry);
    }
    console.log("Loaded initial expense records successfully.");
  } catch (error) {
    console.error("Failed to initialize seed data:", error.message);
  }

  const rl = readline.createInterface({ input, output });
  let isRunning = true;

  while (isRunning) {
    console.log("Choose an option:");
    console.log("1. View All Expenses");
    console.log("2. Add New Expense");
    console.log("3. Filter by Category");
    console.log("4. View Analytics Report");
    console.log("5. Exit");

    const choice = await rl.question("\nEnter choice (1-5): ");

    try {
      switch (choice.trim()) {
        case "1": {
          console.log("\n--- ALL EXPENSES ---");
          for (const { id, title, amount, category } of expenses) {
            console.log(`[#${id}] ${title} | ${category} | INR ${amount}`);
          }
          console.log("--------------------\n");
          break;
        }

        case "2": {
          const title = await rl.question("Enter expense title: ");
          const amount = await rl.question("Enter amount (INR): ");
          const category = await rl.question(`Enter category (${ALLOWED_CATEGORIES.join(", ")}): `);

          expenses = addExpense(expenses, { title, amount, category });
          console.log("\nExpense added successfully.\n");
          break;
        }

        case "3": {
          const category = await rl.question(`Enter category to filter (${ALLOWED_CATEGORIES.join(", ")}): `);
          const matches = filterByCategory(expenses, category);
          console.log(`\nFound ${matches.length} record(s) in ${category.trim()}:`);
          for (const item of matches) {
            console.log(`  - ${item.title}: INR ${item.amount}`);
          }
          console.log("");
          break;
        }

        case "4": {
          const report = analyzeExpenses(expenses, MONTHLY_BUDGET_LIMIT);
          printSummary(report);
          break;
        }

        case "5": {
          isRunning = false;
          console.log("Exiting Expense Analyzer.");
          break;
        }

        default: {
          throw new Error("Invalid menu selection. Please enter a number between 1 and 5.");
        }
      }
    } catch (error) {
      console.error(`\n[ERROR] ${error.message}\n`);
    }
  }

  rl.close();
}

runExpenseAnalyzer();