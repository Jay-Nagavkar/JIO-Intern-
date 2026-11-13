// Const,let, var
const developerName = "Jay Nagavkar";
let currentDay = 10;
currentDay = 11;

console.log(developerName);
console.log(currentDay);

{
  let innerBlockLet = "Scoped to block";
  const innerBlockConst = "Also scoped to block";
  var leakedVar = "Escapes block scope";
}

console.log(leakedVar);



// Primitives and type of operator
const courseTitle = "Front-End Engineering";
const taskCount = 11;
const largeId = 9007199254740991n;
const isCompleted = true;
let unassignedValue;
const emptyValue = null;
const sessionToken = Symbol("session");

console.log(typeof courseTitle);
console.log(typeof taskCount);
console.log(typeof largeId);
console.log(typeof isCompleted);
console.log(typeof unassignedValue);
console.log(typeof emptyValue);
console.log(typeof sessionToken);



// Type conversion
const rawPrice = "250";
const tax = 45;

const totalAmount = Number(rawPrice) + tax;
const priceLabel = String(totalAmount);
const hasValidInput = Boolean(rawPrice);

console.log(totalAmount, typeof totalAmount);
console.log(priceLabel, typeof priceLabel);
console.log(hasValidInput, typeof hasValidInput);

console.log("250" + 45);
console.log("250" - 45);
console.log("12" * "3");
console.log(Number("invalid-number"));

// Template literals
const internName = "Jay Nagavkar";
const company = "Jio Platforms";
const weekNumber = 3;
const completedModules = 10;

const statusReport = `
Daily Progress Log
------------------
Engineer: ${internName}
Organization: ${company}
Current Phase: Week ${weekNumber}, Day ${completedModules + 1}
`;

console.log(statusReport);


// Operators
const numericScore = 100;
const stringScore = "100";

console.log(numericScore === stringScore);
console.log(numericScore == stringScore);

console.log(0 === false);
console.log(0 == false);

console.log(null === undefined);
console.log(null == undefined);


// Logical operators
const isAuthenticated = true;
const role = "intern";
const canPushCode = isAuthenticated && role === "intern";
const canPush = isAuthenticated && role === "full time employee";
console.log(canPushCode);
console.log(canPush);

const configuredPort = "";
const activePort = configuredPort || 3000;
console.log(activePort);

const pendingBugs = 0;
console.log(pendingBugs || 5);
console.log(pendingBugs ?? 5);