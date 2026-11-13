// //Function Declarations vs. Function Expressions
//  console.log(calculateArea(12, 5));

// function calculateArea(width, height) {
//   return width * height;
// }

// const formatCurrency = function(amount) {
//   return `INR ${amount.toFixed(2)}`;
// };

// console.log(formatCurrency(1450.5));

//Arrow Functions
const computeTax = (amount, rate) => {
  const tax = amount * (rate / 100);
  return amount + tax;
};

const doubleValue = n => n * 2;

const createTaskItem = (id, title) => ({
  id: id,
  title: title,
  completed: true
});

console.log(computeTax(1000, 18));
console.log(doubleValue(16));
console.log(createTaskItem(101, "Complete Day 13 Functions"));

// Default Parameters, Rest Parameters & Return Values
function generateInvoice(basePrice, taxRate = 18, ...discounts) {
  if (basePrice <= 0) {
    return 0;
  }

  let discountTotal = 0;
  for (const d of discounts) {
    discountTotal += d;
  }

  const netPrice = basePrice - discountTotal;
  const finalAmount = netPrice + (netPrice * taxRate) / 100;
  return finalAmount;
}

console.log(generateInvoice(2000));
console.log(generateInvoice(2000, 12, 100, 50));
console.log(generateInvoice(0, 18, 50));

//Callbacks & Higher-Order Functions
function processTransactions(amounts, callback) {
  const results = [];
  for (const amount of amounts) {
    results.push(callback(amount));
  }
  return results;
}

const applyGst = value => Math.round(value * 1.18);
const applyDiscount = value => value - 50;

const rawCart = [500, 1200, 850];

console.log(processTransactions(rawCart, applyGst));
console.log(processTransactions(rawCart, applyDiscount));


//Function Scope, Block Scope & Lexical Closure
const globalEnvironment = "Production";

function runAudit(projectName) {
  const auditId = "AUD-2026";
  let status = "Pending";

  if (projectName.length > 0) {
    const verifiedBadge = "VERIFIED";
    status = `${verifiedBadge}: ${projectName}`;
  }

  function buildReport() {
    return `[${globalEnvironment}] ${auditId} -> ${status}`;
  }

  return buildReport();
}

console.log(runAudit("Portfolio v2"));