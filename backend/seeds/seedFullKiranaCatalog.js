const mongoose = require("mongoose");
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const Product = require("../models/Product");
const User = require("../models/User");

// Distinct, verified Unsplash URLs matched to specific grocery items
const IMG = {
  // Atta, Flour & Grains
  atta: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
  grains: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=500&q=80",
  poha: "https://images.unsplash.com/photo-1586201375761-83865001e31b?auto=format&fit=crop&w=500&q=80",
  // Rice
  basmati: "https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=500&q=80",
  rice: "https://images.unsplash.com/photo-1586201375761-83865001e31b?auto=format&fit=crop&w=500&q=80",
  // Dal & Pulses
  dal: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?auto=format&fit=crop&w=500&q=80",
  rajma: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80",
  // Cooking Oil & Ghee
  oil: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80",
  ghee: "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=500&q=80",
  // Spices & Masalas
  spices: "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=500&q=80",
  chilli: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=500&q=80",
  turmeric: "https://images.unsplash.com/photo-1615485500704-8e990f9900f7?auto=format&fit=crop&w=500&q=80",
  // Salt & Sugar
  salt: "https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=500&q=80",
  sugar: "https://images.unsplash.com/photo-1581441363689-1f3c3c414635?auto=format&fit=crop&w=500&q=80",
  // Biscuits & Cookies
  biscuit: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80",
  cookies: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=500&q=80",
  // Namkeen & Snacks
  chips: "https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=500&q=80",
  namkeen: "https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=500&q=80",
  // Chocolates & Sweets
  chocolate: "https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=500&q=80",
  sweets: "https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=500&q=80",
  // Tea & Coffee
  tea: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=500&q=80",
  coffee: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=500&q=80",
  // Cold Drinks & Beverages
  soda: "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=500&q=80",
  juice: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=500&q=80",
  coldCoffee: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=500&q=80",
  water: "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=500&q=80",
  // Dairy Products
  milk: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80",
  butter: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=500&q=80",
  paneer: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80",
  curd: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80",
  // Bread & Bakery
  bread: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80",
  pav: "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=500&q=80",
  // Instant Food & Noodles
  noodles: "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=500&q=80",
  oats: "https://images.unsplash.com/photo-1517093700140-5421d3f9b2d8?auto=format&fit=crop&w=500&q=80",
  cornflakes: "https://images.unsplash.com/photo-1521483451569-e33803c0330c?auto=format&fit=crop&w=500&q=80",
  // Dry Fruits & Nuts
  almonds: "https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=500&q=80",
  cashews: "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=500&q=80",
  // Personal Care
  soap: "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=500&q=80",
  shampoo: "https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?auto=format&fit=crop&w=500&q=80",
  toothpaste: "https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=500&q=80",
  // Household Cleaning & Home Essentials
  cleaning: "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=500&q=80",
  detergent: "https://images.unsplash.com/photo-1585421514738-01798e348b17?auto=format&fit=crop&w=500&q=80",
  // Pooja Essentials
  pooja: "https://images.unsplash.com/photo-1605649487212-47bdab064df7?auto=format&fit=crop&w=500&q=80",
  // Packaged Food
  ketchup: "https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?auto=format&fit=crop&w=500&q=80",
  jam: "https://images.unsplash.com/photo-1568471173242-461f0a730452?auto=format&fit=crop&w=500&q=80",
  // Fresh Fruits
  apple: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80",
  banana: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80",
  mango: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80",
  orange: "https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80",
  // Fresh Vegetables
  tomato: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80",
  potato: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80",
  onion: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=500&q=80",
  spinach: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80",
};

const KIRANA_PRODUCTS = [
  // 1. Fresh Vegetables
  { name: "Fresh Red Tomatoes (500g)", brand: "FarmFresh", unit: "500 g", category: "Fresh Vegetables", price: 24, mrp: 32, stock: 120, image: IMG.tomato, description: "Farm-fresh ripe red tomatoes, ideal for daily Indian curries and salads." },
  { name: "Fresh Potatoes / Aloo (1kg)", brand: "FarmFresh", unit: "1 kg", category: "Fresh Vegetables", price: 32, mrp: 40, stock: 180, image: IMG.potato, description: "Clean, medium-sized Indian potatoes for sabzi, paratha, and snacks." },
  { name: "Fresh Onions / Pyaz (1kg)", brand: "FarmFresh", unit: "1 kg", category: "Fresh Vegetables", price: 38, mrp: 48, stock: 160, image: IMG.onion, description: "Crisp red onions sourced from local mandis." },
  { name: "Fresh Palak / Spinach (250g)", brand: "FarmFresh", unit: "250 g", category: "Fresh Vegetables", price: 20, mrp: 28, stock: 80, image: IMG.spinach, description: "Tender green spinach leaves, cleaned and packed fresh." },

  // 2. Fresh Fruits
  { name: "Shimla Red Apples (1kg)", brand: "FreshHarvest", unit: "1 kg", category: "Fresh Fruits", price: 145, mrp: 180, stock: 75, image: IMG.apple, description: "Sweet, crunchy Shimla apples rich in fiber and antioxidants." },
  { name: "Fresh Yelakki Bananas (6 pcs)", brand: "FreshHarvest", unit: "6 pcs", category: "Fresh Fruits", price: 42, mrp: 52, stock: 140, image: IMG.banana, description: "Naturally ripened sweet bananas for daily energy." },
  { name: "Nagpur Oranges (1kg)", brand: "FreshHarvest", unit: "1 kg", category: "Fresh Fruits", price: 85, mrp: 110, stock: 90, image: IMG.orange, description: "Juicy vitamin-C rich Nagpur oranges." },
  { name: "Kesar Mangoes (1kg)", brand: "FreshHarvest", unit: "1 kg", category: "Fresh Fruits", price: 160, mrp: 210, stock: 60, image: IMG.mango, description: "Sweet aromatic Kesar mangoes." },

  // 3. Dairy Products
  { name: "Amul Taaza Toned Milk (1L)", brand: "Amul", unit: "1 L", category: "Dairy Products", price: 54, mrp: 56, stock: 200, image: IMG.milk, description: "Pasteurized toned milk, rich in calcium and protein." },
  { name: "Amul Pasteurised Butter (100g)", brand: "Amul", unit: "100 g", category: "Dairy Products", price: 58, mrp: 60, stock: 150, image: IMG.butter, description: "Classic creamy salted Amul butter." },
  { name: "Amul Malai Paneer (200g)", brand: "Amul", unit: "200 g", category: "Dairy Products", price: 92, mrp: 98, stock: 95, image: IMG.paneer, description: "Soft, fresh cottage cheese cubes for paneer curries." },
  { name: "Mother Dairy Classic Curd (400g)", brand: "Mother Dairy", unit: "400 g", category: "Dairy Products", price: 38, mrp: 42, stock: 110, image: IMG.curd, description: "Thick and creamy dahi made from pure milk." },

  // 4. Bread and Bakery
  { name: "Harvest Gold White Bread (400g)", brand: "Harvest Gold", unit: "400 g", category: "Bread and Bakery", price: 45, mrp: 50, stock: 100, image: IMG.bread, description: "Soft sandwich bread baked fresh daily." },
  { name: "Britannia Brown Bread (400g)", brand: "Britannia", unit: "400 g", category: "Bread and Bakery", price: 50, mrp: 55, stock: 90, image: IMG.bread, description: "Whole wheat brown bread for a healthy breakfast." },
  { name: "Fresh Ladi Pav (6 pcs)", brand: "Local Bakery", unit: "6 pcs", category: "Bread and Bakery", price: 30, mrp: 35, stock: 85, image: IMG.pav, description: "Soft fluffy Mumbai-style pav for pav bhaji and vada pav." },

  // 5. Atta, Flour and Grains
  { name: "Aashirvaad Shudh Chakki Atta (5kg)", brand: "Aashirvaad", unit: "5 kg", category: "Atta, Flour and Grains", price: 245, mrp: 280, stock: 100, image: IMG.atta, description: "100% whole wheat chakki atta for soft rotis." },
  { name: "Fortune Besan (500g)", brand: "Fortune", unit: "500 g", category: "Atta, Flour and Grains", price: 62, mrp: 75, stock: 120, image: IMG.grains, description: "Pure chana besan for pakoras, kadhi, and sweets." },
  { name: "Indori Thick Poha (500g)", brand: "Rajdhani", unit: "500 g", category: "Atta, Flour and Grains", price: 38, mrp: 45, stock: 130, image: IMG.poha, description: "Light and fluffy flattened rice for morning poha." },

  // 6. Rice
  { name: "India Gate Basmati Rice (1kg)", brand: "India Gate", unit: "1 kg", category: "Rice", price: 145, mrp: 175, stock: 90, image: IMG.basmati, description: "Long-grain aromatic basmati rice for biryani and pulao." },
  { name: "Daawat Rozana Gold Rice (1kg)", brand: "Daawat", unit: "1 kg", category: "Rice", price: 98, mrp: 120, stock: 110, image: IMG.rice, description: "Everyday basmati rice with delicate aroma." },

  // 7. Dal and Pulses
  { name: "Tata Sampann Toor Dal (1kg)", brand: "Tata Sampann", unit: "1 kg", category: "Dal and Pulses", price: 175, mrp: 205, stock: 95, image: IMG.dal, description: "Unpolished high-protein arhar/toor dal." },
  { name: "Tata Sampann Moong Dal (500g)", brand: "Tata Sampann", unit: "500 g", category: "Dal and Pulses", price: 82, mrp: 95, stock: 100, image: IMG.dal, description: "Unpolished yellow moong dal, easy to digest." },
  { name: "Kashmiri Red Rajma (500g)", brand: "Rajdhani", unit: "500 g", category: "Dal and Pulses", price: 95, mrp: 115, stock: 80, image: IMG.rajma, description: "Premium red kidney beans for rich rajma masala." },

  // 8. Cooking Oil and Ghee
  { name: "Fortune Sunlite Sunflower Oil (1L)", brand: "Fortune", unit: "1 L", category: "Cooking Oil and Ghee", price: 142, mrp: 165, stock: 130, image: IMG.oil, description: "Light and healthy refined sunflower cooking oil." },
  { name: "Fortune Kachi Ghani Mustard Oil (1L)", brand: "Fortune", unit: "1 L", category: "Cooking Oil and Ghee", price: 168, mrp: 195, stock: 100, image: IMG.oil, description: "Pure cold-pressed mustard oil with traditional pungency." },
  { name: "Amul Pure Desi Ghee (500ml)", brand: "Amul", unit: "500 ml", category: "Cooking Oil and Ghee", price: 325, mrp: 350, stock: 70, image: IMG.ghee, description: "Rich granular pure cow ghee." },

  // 9. Spices and Masalas
  { name: "Everest Haldi / Turmeric Powder (200g)", brand: "Everest", unit: "200 g", category: "Spices and Masalas", price: 62, mrp: 72, stock: 140, image: IMG.turmeric, description: "Pure aromatic turmeric powder." },
  { name: "Everest Tikhalal Chilli Powder (200g)", brand: "Everest", unit: "200 g", category: "Spices and Masalas", price: 88, mrp: 102, stock: 130, image: IMG.chilli, description: "Vibrant red chilli powder for authentic spice." },
  { name: "MDH Garam Masala (100g)", brand: "MDH", unit: "100 g", category: "Spices and Masalas", price: 84, mrp: 95, stock: 120, image: IMG.spices, description: "Traditional blend of roasted Indian whole spices." },

  // 10. Salt and Sugar
  { name: "Tata Salt Iodized (1kg)", brand: "Tata", unit: "1 kg", category: "Salt and Sugar", price: 28, mrp: 30, stock: 250, image: IMG.salt, description: "Desh ka namak — vacuum evaporated iodized salt." },
  { name: "Madhur Pure Sugar (1kg)", brand: "Madhur", unit: "1 kg", category: "Salt and Sugar", price: 52, mrp: 60, stock: 200, image: IMG.sugar, description: "Sulphur-free hygienic refined sugar." },

  // 11. Biscuits and Cookies
  { name: "Parle-G Original Gluco Biscuits (250g)", brand: "Parle", unit: "250 g", category: "Biscuits and Cookies", price: 25, mrp: 28, stock: 300, image: IMG.biscuit, description: "India's favourite glucose biscuits for chai time." },
  { name: "Britannia Good Day Butter Cookies (200g)", brand: "Britannia", unit: "200 g", category: "Biscuits and Cookies", price: 35, mrp: 40, stock: 180, image: IMG.cookies, description: "Rich, crunchy butter cookies." },

  // 12. Namkeen and Snacks
  { name: "Haldiram's Aloo Bhujia (200g)", brand: "Haldiram's", unit: "200 g", category: "Namkeen and Snacks", price: 55, mrp: 60, stock: 160, image: IMG.namkeen, description: "Crispy spicy potato & gram flour bhujia." },
  { name: "Lay's India's Magic Masala Chips (50g)", brand: "Lay's", unit: "50 g", category: "Namkeen and Snacks", price: 20, mrp: 20, stock: 220, image: IMG.chips, description: "Classic crispy spiced potato chips." },

  // 13. Chocolates and Sweets
  { name: "Cadbury Dairy Milk Silk (60g)", brand: "Cadbury", unit: "60 g", category: "Chocolates and Sweets", price: 80, mrp: 85, stock: 150, image: IMG.chocolate, description: "Smooth and creamy milk chocolate bar." },
  { name: "Haldiram's Soan Papdi (250g)", brand: "Haldiram's", unit: "250 g", category: "Chocolates and Sweets", price: 75, mrp: 85, stock: 90, image: IMG.sweets, description: "Flaky traditional Indian sweet." },

  // 14. Tea and Coffee
  { name: "Tata Tea Gold (250g)", brand: "Tata Tea", unit: "250 g", category: "Tea and Coffee", price: 145, mrp: 165, stock: 130, image: IMG.tea, description: "Rich Assam CTC tea with 15% long leaves." },
  { name: "Nescafe Classic Instant Coffee (50g)", brand: "Nescafe", unit: "50 g", category: "Tea and Coffee", price: 175, mrp: 195, stock: 95, image: IMG.coffee, description: "100% pure instant coffee for rich aroma." },

  // 15. Cold Drinks and Beverages
  { name: "Coca-Cola Soft Drink (750ml)", brand: "Coca-Cola", unit: "750 ml", category: "Cold Drinks and Beverages", price: 40, mrp: 45, stock: 180, image: IMG.soda, description: "Refreshing chilled cola drink." },
  { name: "Real Mixed Fruit Juice (1L)", brand: "Real", unit: "1 L", category: "Cold Drinks and Beverages", price: 110, mrp: 125, stock: 110, image: IMG.juice, description: "Delicious blend of 9 fruits with no added preservatives." },
  { name: "Nescafe Chilled Latte Cold Coffee (180ml)", brand: "Nescafe", unit: "180 ml", category: "Cold Drinks and Beverages", price: 35, mrp: 40, stock: 140, image: IMG.coldCoffee, description: "Ready-to-drink creamy cold coffee." },
  { name: "Bisleri Mineral Water (1L)", brand: "Bisleri", unit: "1 L", category: "Cold Drinks and Beverages", price: 20, mrp: 20, stock: 300, image: IMG.water, description: "Pure packaged drinking water with minerals." },

  // 16. Instant Food and Noodles
  { name: "Maggi 2-Minute Masala Noodles (280g)", brand: "Maggi", unit: "280 g (4-Pack)", category: "Instant Food and Noodles", price: 56, mrp: 60, stock: 220, image: IMG.noodles, description: "India's favourite masala instant noodles." },
  { name: "Quaker Rolled Oats (1kg)", brand: "Quaker", unit: "1 kg", category: "Instant Food and Noodles", price: 185, mrp: 215, stock: 90, image: IMG.oats, description: "100% wholegrain nutritious oats." },
  { name: "Kellogg's Corn Flakes (475g)", brand: "Kellogg's", unit: "475 g", category: "Instant Food and Noodles", price: 175, mrp: 199, stock: 85, image: IMG.cornflakes, description: "Crispy golden corn flakes breakfast cereal." },

  // 17. Dry Fruits and Nuts
  { name: "Happilo California Almonds (200g)", brand: "Happilo", unit: "200 g", category: "Dry Fruits and Nuts", price: 215, mrp: 265, stock: 80, image: IMG.almonds, description: "Crunchy premium whole almonds." },
  { name: "Whole W320 Cashews / Kaju (200g)", brand: "Happilo", unit: "200 g", category: "Dry Fruits and Nuts", price: 235, mrp: 280, stock: 75, image: IMG.cashews, description: "Fresh, creamy whole cashews." },

  // 18. Personal Care
  { name: "Dettol Original Bath Soap (Pack of 4)", brand: "Dettol", unit: "4 × 125g", category: "Personal Care", price: 148, mrp: 165, stock: 120, image: IMG.soap, description: "Trusted germ-protection bathing soap." },
  { name: "Colgate Strong Teeth Toothpaste (200g)", brand: "Colgate", unit: "200 g", category: "Personal Care", price: 112, mrp: 125, stock: 150, image: IMG.toothpaste, description: "Calcium-boost anticavity toothpaste." },
  { name: "Clinic Plus Strong & Long Shampoo (340ml)", brand: "Clinic Plus", unit: "340 ml", category: "Personal Care", price: 195, mrp: 225, stock: 90, image: IMG.shampoo, description: "Milk protein shampoo for strong hair." },

  // 19. Household Cleaning
  { name: "Surf Excel Easy Wash Detergent (1kg)", brand: "Surf Excel", unit: "1 kg", category: "Household Cleaning", price: 132, mrp: 150, stock: 140, image: IMG.detergent, description: "Removes tough stains easily in bucket or machine." },
  { name: "Vim Dishwash Gel Lemon (500ml)", brand: "Vim", unit: "500 ml", category: "Household Cleaning", price: 105, mrp: 120, stock: 130, image: IMG.cleaning, description: "Concentrated lemon power grease remover." },

  // 20. Home Essentials
  { name: "Scotch-Brite Scrub Pad (Pack of 3)", brand: "Scotch-Brite", unit: "3 pcs", category: "Home Essentials", price: 75, mrp: 90, stock: 110, image: IMG.cleaning, description: "Heavy-duty kitchen utensil scrub pads." },

  // 21. Pooja Essentials
  { name: "Mangaldeep Sandalwood Agarbatti (100g)", brand: "Mangaldeep", unit: "100 g", category: "Pooja Essentials", price: 45, mrp: 55, stock: 120, image: IMG.pooja, description: "Long-lasting soothing sandalwood incense sticks." },
  { name: "Pure Cow Ghee Diya Batti & Camphor Pack", brand: "PoojaMart", unit: "1 Pack", category: "Pooja Essentials", price: 65, mrp: 80, stock: 95, image: IMG.pooja, description: "Cotton wicks and pure camphor for daily pooja." },

  // 22. Packaged Food
  { name: "Kissan Fresh Tomato Ketchup (500g)", brand: "Kissan", unit: "500 g", category: "Packaged Food", price: 95, mrp: 110, stock: 130, image: IMG.ketchup, description: "Rich 100% real tomato ketchup." },
  { name: "Kissan Mixed Fruit Jam (500g)", brand: "Kissan", unit: "500 g", category: "Packaged Food", price: 145, mrp: 165, stock: 100, image: IMG.jam, description: "Sweet fruity spread for bread and chapati." },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  let vendor = await User.findOne({ role: "vendor" });
  if (!vendor) {
    vendor = await User.findOne({ role: "admin" });
  }
  if (!vendor) {
    console.error("No vendor or admin user found to own seeded products.");
    process.exit(1);
  }

  let inserted = 0;
  let updated = 0;

  for (const item of KIRANA_PRODUCTS) {
    const existing = await Product.findOne({ name: item.name });
    if (existing) {
      existing.image = item.image;
      existing.brand = item.brand;
      existing.unit = item.unit;
      existing.mrp = item.mrp;
      existing.category = item.category;
      existing.approved = true;
      await existing.save();
      updated++;
    } else {
      await Product.create({
        ...item,
        vendor: vendor._id,
        approved: true,
      });
      inserted++;
    }
  }

  // Also fix mismatched images on legacy seeded products by keyword
  const legacyProducts = await Product.find({});
  let legacyFixed = 0;
  for (const p of legacyProducts) {
    const n = (p.name || "").toLowerCase();
    let betterImg = null;
    if (n.includes("noodle") || n.includes("maggi") || n.includes("yippee")) betterImg = IMG.noodles;
    else if (n.includes("coffee")) betterImg = IMG.coffee;
    else if (n.includes("tea") || n.includes("chai")) betterImg = IMG.tea;
    else if (n.includes("juice")) betterImg = IMG.juice;
    else if (n.includes("soft drink") || n.includes("soda") || n.includes("cola")) betterImg = IMG.soda;
    else if (n.includes("water")) betterImg = IMG.water;
    else if (n.includes("lassi") || n.includes("buttermilk") || n.includes("milkshake")) betterImg = IMG.milk;
    else if (n.includes("ketchup") || n.includes("sauce")) betterImg = IMG.ketchup;
    else if (n.includes("jam") || n.includes("peanut butter")) betterImg = IMG.jam;
    else if (n.includes("chips") || n.includes("kurkure")) betterImg = IMG.chips;
    else if (n.includes("bhujia")) betterImg = IMG.namkeen;
    else if (n.includes("biscuit") || n.includes("marie") || n.includes("good day")) betterImg = IMG.biscuit;
    else if (n.includes("oats")) betterImg = IMG.oats;
    else if (n.includes("cornflakes")) betterImg = IMG.cornflakes;
    else if (n.includes("ghee")) betterImg = IMG.ghee;
    else if (n.includes("oil")) betterImg = IMG.oil;
    else if (n.includes("salt")) betterImg = IMG.salt;
    else if (n.includes("sugar")) betterImg = IMG.sugar;
    else if (n.includes("rice") || n.includes("basmati")) betterImg = IMG.basmati;
    else if (n.includes("dal") || n.includes("rajma") || n.includes("chana")) betterImg = IMG.dal;
    else if (n.includes("atta") || n.includes("maida") || n.includes("besan")) betterImg = IMG.atta;
    else if (n.includes("soap")) betterImg = IMG.soap;
    else if (n.includes("toothpaste")) betterImg = IMG.toothpaste;
    else if (n.includes("detergent") || n.includes("washing")) betterImg = IMG.detergent;

    if (betterImg && p.image !== betterImg) {
      p.image = betterImg;
      await p.save();
      legacyFixed++;
    }
  }

  console.log(`Catalog sync complete: inserted=${inserted}, updated=${updated}, legacyFixed=${legacyFixed}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

