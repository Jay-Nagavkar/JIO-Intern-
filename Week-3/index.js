// var x = y,
//   y = "A";
// console.log(x, y); 

// var x = 0;
// function f() {
//   var x = y = 1; // Declares x locally; declares y globally.
// }
// f();

// console.log(x, y); // 0 1

// In non-strict mode:
// x is the global one as expected;
// y is leaked outside of the function, though!
// var x = 0; // Declares x within file scope, then assigns it a value of 0.

// console.log(typeof z); // "undefined", since z doesn't exist yet

// function a() {
//   var y = 2; // Declares y within scope of function a, then assigns it a value of 2.

//   console.log(x, y); // 0 2

//   function b() {
//     x = 3; // Assigns 3 to existing file scoped x.
//     y = 4; // Assigns 4 to existing outer y.
//     z = 5; // Creates a new global variable z, and assigns it a value of 5.
//     // (Throws a ReferenceError in strict mode.)
//   }

//   b(); // Creates z as a global variable.
//   console.log(x, y, z); // 3 4 5
// }

// a(); // Also calls b.
// console.log(x, z); // 3 5
// console.log(typeof y); // "undefined", as y is local to function a

// const result = /(a+)(b+)(c+)/.exec("aaabcc");
// var [, a, b, c] = result;
// console.log(a, b, c); // "aaa" "b" "cc"

// let x = 1;

// if (x === 1) {
//   let x = 2;

//   console.log(x);
//   // Expected output: 2
// }

// console.log(x);
// // Expected output: 1

// let x = 1;

// switch (x) {
//   case 0: {
//     let foo;
//     break;
//   }
//   case 1: {
//     let foo;
//     break;
//   }
// }

// function varTest() {
//   var x = 1;
//   {
//     var x = 2; // same variable!
//     console.log(x); // 2
//   }
//   console.log(x); // 2
// }
// varTest();
// function letTest() {
//   let x = 1;
//   {
//     let x = 2; // different variable
//     console.log(x); // 2
//   }
//   console.log(x); // 1
// }
// letTest();
// var x = "global";
// let y = "global";
// console.log(this.x); // "global"
// console.log(this.y); // undefined
// var a = 1;
// var b = 2;

// {
//   var a = 11; // the scope is global
//   let b = 22; // the scope is inside the block

//   console.log(a); // 11
//   console.log(b); // 22
// }

// console.log(a); // 11
// console.log(b); // 2
// define MY_FAV as a constant and give it the value 7
// const MY_FAV = 7;

// console.log(`my favorite number is: ${MY_FAV}`);

// const MY_FAV = 7;

// if (MY_FAV === 7) {
//   // This is fine because it's in a new block scope
//   const MY_FAV = 20;
//   console.log(MY_FAV); // 20

//   // var declarations are not scoped to blocks so this throws an error
//   var MY_FAV = 20; // SyntaxError: Identifier 'MY_FAV' has already been declared
// }

// console.log(MY_FAV); // 7
// class Resource {
//   value = Math.random();
//   #isDisposed = false;

//   getValue() {
//     if (this.#isDisposed) {
//       throw new Error("Resource is disposed");
//     }
//     return this.value;
//   }

//   [Symbol.dispose]() {
//     this.#isDisposed = true;
//     console.log("Resource disposed");
//   }
// }
// {
//   using resource = new Resource();
//   console.log(resource.getValue());
//   // resource disposed here
// }
// function example() {
//   using resource = new Resource();
//   return resource.getValue();
// }

// function example() {
//   using resource = new Resource();
//   return () => resource.getValue();
// }
// function example() {
//   const resource = new Resource();
//   return () => {
//     using resource2 = resource;
//     return resource2.getValue();
//   };
// }
// using resource = new Resource();
// export const value = resource.getValue();
// // resource disposed here
// using resource = new Resource();
// export { resource };
// const resources = [new Resource(), new Resource(), new Resource()];
// for (using resource of resources) {
//   console.log(resource.getValue());
//   // resource disposed here
// }
// using resource1 = new Resource(),
//   resource2 = new Resource();

// // OR

// using resource1 = new Resource();
// using resource2 = new Resource();

// let useResource;
// {
//   useResource = () => resource.getValue();
//   useResource(); // Error: Cannot access 'resource' before initialization
//   using resource = new Resource();
//   useResource(); // Valid
// }
// useResource(); // Error: Resource is disposed
// class CantDisposeMe {
//   #name;
//   constructor(name) {
//     this.#name = name;
//   }
//   [Symbol.dispose]() {
//     throw new Error(`Can't dispose ${this.#name}`);
//   }
// }

// let error;

// try {
//   using resource1 = new CantDisposeMe("resource1");
//   using resource2 = new CantDisposeMe("resource2");
//   throw new Error("Error in main block");
// } catch (e) {
//   error = e;
// }

import fs from "node:fs/promises";

async function example() {
  await using file = await fs.open("example.txt", "r");
  console.log(await file.read());
  // Before `file` goes out of scope, it is disposed by calling `file[Symbol.asyncDispose]()` and awaited.
}const syncIterableOfSyncDisposables = [
  stream1.getReader(),
  stream2.getReader(),
];
for (using reader of syncIterableOfSyncDisposables) {
  console.log(reader.read());
}

async function* requestMany(urls) {
  for (const url of urls) {
    const res = await fetch(url);
    yield res.body.getReader();
  }
}
const asyncIterableOfSyncDisposables = requestMany([
  "https://example.com",
  "https://example.org",
]);
for await (using reader of asyncIterableOfSyncDisposables) {
  console.log(reader.read());
}

const syncIterableOfAsyncDisposables = await Promise.all(
  fs.globSync("*.txt").map((path) => fs.open(path, "r")),
);
for (await using file of syncIterableOfAsyncDisposables) {
  console.log(await file.read());
}
async function* globHandles(pattern) {
  for await (const path of fs.glob(pattern)) {
    yield await fs.open(path, "r");
  }
}
const asyncIterableOfAsyncDisposables = globHandles("*.txt");
for await (await using file of asyncIterableOfAsyncDisposables) {
  console.log(await file.read());
}
async function example() {
  await using nothing = null;
  console.log("Example call");
}

example().then(() => console.log("Example done"));
Promise.resolve().then(() => console.log("Microtask done"));
// Output:
// Example call
// Microtask done
// Example done

async function example() {
  using nothing = null;
  console.log("Example call");
}

example().then(() => console.log("Example done"));
Promise.resolve().then(() => console.log("Microtask done"));
// Output:
// Example call
// Example done
// Microtask done


class Resource {
  #name;
  constructor(name) {
    this.#name = name;
  }
  async [Symbol.asyncDispose]() {
    console.log(`Disposing resource ${this.#name}`);
  }
}

async function example(id, createOptionalResource) {
  await using required = new Resource(`required ${id}`);
  await using optional = createOptionalResource
    ? new Resource("optional")
    : null;
  await using another = new Resource(`another ${id}`);
}

example(1, true);
example(2, false);
// Output:
// Disposing resource another 1
// Disposing resource another 2
// Disposing resource optional
// Disposing resource required 1
// Disposing resource required 2
