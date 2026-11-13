// //Performance Tier Classifier
// const score = 84;
// let grade;

// if (score >= 90) {
//   grade = "A+ (Distinction)";
// } else if (score >= 75) {
//   grade = "A (First Class)";
// } else if (score >= 60) {
//   grade = "B (Second Class)";
// } else {
//   grade = "C (Needs Improvement)";
// }

// console.log(`Score: ${score} -> Grade: ${grade}`);

// //if else
// const orderTotal = 1450;
// const isPrimeMember = false;
// let shippingCost;

// if (isPrimeMember || orderTotal >= 1000) {
//   shippingCost = 0;
// } else if (orderTotal >= 500) {
//   shippingCost = 49;
// } else {
//   shippingCost = 99;
// }

// console.log(`Order: INR ${orderTotal}, Shipping: INR ${shippingCost}`);




// //switch case
// const statusCode = 404;
// let statusMessage;

// switch (statusCode) {
//   case 200:
//     statusMessage = "OK: Request succeeded";
//     break;
//   case 201:
//     statusMessage = "Created: Resource initialized";
//     break;
//   case 400:
//     statusMessage = "Bad Request: Invalid payload";
//     break;
//   case 403:
//     statusMessage = "Unauthorized: Access denied";
//     break;
//   case 404:
//     statusMessage = "Not Found: Endpoint does not exist";
//     break;
//   case 500:
//     statusMessage = "Internal Server Error";
//     break;
//   default:
//     statusMessage = "Unhandled HTTP status code";
// }

// console.log(`${statusCode}: ${statusMessage}`);

// //switch with multiple cases
// const dayName = "Saturday";
// let scheduleType;

// switch (dayName) {
//   case "Monday":
//   case "Tuesday":
//   case "Wednesday":
//   case "Thursday":
//   case "Friday":
//     scheduleType = "Core Sprint & Code Review Day";
//     break;
//   case "Saturday":
//   case "Sunday":
//     scheduleType = "Weekend Recovery & Badminton Session";
//     break;
//   default:
//     scheduleType = "Invalid day name";
// }

// console.log(`${dayName}: ${scheduleType}`);

// //for loop
// const baseNumber = 7;
// const multiples = [];

// for (let i = 1; i <= 5; i++) {
//   multiples.push(`${baseNumber} x ${i} = ${baseNumber * i}`);
// }

// console.log(multiples.join(" | "));


// const evenNumbers = [];

// for (let n = 1; n <= 20; n++) {
//   if (n % 2 !== 0) {
//     continue;
//   }
//   if (n > 12) {
//     break;
//   }
//   evenNumbers.push(n);
// }

// console.log("Filtered evens up to 12:", evenNumbers);

// //for of loop
// const dailyExpenses = [250, 420, 180, 610, 340];
// let totalSpent = 0;
// let highestExpense = 0;

// for (const amount of dailyExpenses) {
//   totalSpent += amount;
//   if (amount > highestExpense) {
//     highestExpense = amount;
//   }
// }

// console.log(`Total Spent: INR ${totalSpent}, Highest Single Expense: INR ${highestExpense}`);

// const phrase = "Front-End Engineering Curriculum";
// const vowels = "aeiouAEIOU";
// let vowelCount = 0;

// for (const char of phrase) {
//   if (vowels.includes(char)) {
//     vowelCount++;
//   }
// }

// console.log(`Vowel count in "${phrase}": ${vowelCount}`);

//while Loop
let attempt = 1;
let maxAttempts = 4;
let delayMs = 100;
let connected = false;

while (attempt <= maxAttempts && !connected) {
  console.log(`Attempt ${attempt}: Retrying connection in ${delayMs}ms...`);
  if (attempt === 3) {
    connected = true;
    console.log("Connection established on attempt 3.");
  } else {
    delayMs *= 2;
    attempt++;
  }
}