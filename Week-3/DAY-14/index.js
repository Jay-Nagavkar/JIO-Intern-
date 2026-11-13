const products = [
  { id: 101, name: "Yonex Arcsaber 11 Play", category: "Sports", price: 4290, rating: 4.8, inStock: true },
  { id: 102, name: "Mechanical Keychron K2", category: "Electronics", price: 8499, rating: 4.7, inStock: true },
  { id: 103, name: "Ergonomic Desk Stand", category: "Accessories", price: 1850, rating: 4.3, inStock: false },
  { id: 104, name: "USB-C Multiport Hub", category: "Electronics", price: 2499, rating: 4.5, inStock: true },
  { id: 105, name: "Vector X Court Shoes", category: "Sports", price: 2190, rating: 4.4, inStock: true }
];

const firstItem = products[0];
const dynamicField = "category";

console.log(firstItem.name);
console.log(firstItem[dynamicField]);


const availableElectronics = products.filter(
  item => item.inStock && item.category === "Electronics"
);

console.log(availableElectronics);

const catalogLabels = products.map(
  item => `${item.name} (INR ${item.price})`
);

console.log(catalogLabels);


const targetProduct = products.find(item => item.id === 104);
console.log(targetProduct);

const totalInventoryValue = products.reduce((sum, item) => {
  return item.inStock ? sum + item.price : sum;
}, 0);

console.log(`Total In-Stock Value: INR ${totalInventoryValue}`);

const countByCategory = products.reduce((acc, item) => {
  acc[item.category] = (acc[item.category] || 0) + 1;
  return acc;
}, {});

console.log(countByCategory);

const sortedByPriceAsc = [...products].sort((a, b) => a.price - b.price);
console.log(sortedByPriceAsc.map(p => `${p.name}: ${p.price}`));

const sortedByRatingDesc = [...products].sort((a, b) => b.rating - a.rating);
console.log(sortedByRatingDesc.map(p => `${p.name}: ${p.rating}`));

const [topRatedItem, secondRatedItem] = sortedByRatingDesc;
const { name, price: unitPrice, discount = 10 } = topRatedItem;

console.log(`Top Pick: ${name} at INR ${unitPrice} (Default Promo: ${discount}%)`);

const discountedProduct = {
  ...secondRatedItem,
  price: Math.round(secondRatedItem.price * 0.9),
  tag: "Festival Offer"
};

console.log("Original:", secondRatedItem);
console.log("Cloned & Updated:", discountedProduct);