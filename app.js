/* =============================================
   NutriRecipe — Calorie Calculator App
   ============================================= */

// ── State ──────────────────────────────────────
let recipes = JSON.parse(localStorage.getItem('nutrirecipe_recipes') || '[]');
let editingId = null;
let currentIngredients = [];
let pendingDeleteId = null;

// ── Common Food Database (per 100g/ml unless noted) ──
const FOOD_DB = [
  // Proteins (p, c, f are grams per 100g)
  { name: 'Cooked Chicken Breast', cal: 165, p: 31, c: 0, f: 3.6, unit: 'g' },
  { name: 'Raw Chicken Breast', cal: 120, p: 23, c: 0, f: 2.6, unit: 'g' },
  { name: 'Cooked Chicken Thigh', cal: 209, p: 26, c: 0, f: 10.9, unit: 'g' },
  { name: 'Raw Chicken Thigh', cal: 119, p: 20, c: 0, f: 4.3, unit: 'g' },
  { name: 'Cooked Chicken Wing', cal: 203, p: 23, c: 0, f: 12, unit: 'g' },
  { name: 'Ground Beef 80/20', cal: 250, p: 17, c: 0, f: 20, unit: 'g' },
  { name: 'Ground Beef 90/10', cal: 176, p: 20, c: 0, f: 10, unit: 'g' },
  { name: 'Ground Beef 95/5', cal: 137, p: 21, c: 0, f: 5, unit: 'g' },
  { name: 'Lean Ground Turkey', cal: 148, p: 20, c: 0, f: 7, unit: 'g' },
  { name: 'Extra Lean Ground Turkey', cal: 112, p: 22, c: 0, f: 1.5, unit: 'g' },
  { name: 'Sirloin Steak', cal: 244, p: 27, c: 0, f: 15, unit: 'g' },
  { name: 'Ribeye Steak', cal: 291, p: 24, c: 0, f: 22, unit: 'g' },
  { name: 'Filet Mignon Steak', cal: 267, p: 26, c: 0, f: 18, unit: 'g' },
  { name: 'Pork Chop', cal: 231, p: 24, c: 0, f: 14, unit: 'g' },
  { name: 'Pork Loin', cal: 198, p: 26, c: 0, f: 10, unit: 'g' },
  { name: 'Pork Belly', cal: 518, p: 9, c: 0, f: 53, unit: 'g' },
  { name: 'Cooked Bacon', cal: 541, p: 37, c: 1.4, f: 42, unit: 'g' },
  { name: 'Pork Sausage', cal: 301, p: 12, c: 1.1, f: 27, unit: 'g' },
  { name: 'Turkey Sausage', cal: 196, p: 14, c: 1.2, f: 14, unit: 'g' },
  { name: 'Lamb Chop', cal: 294, p: 25, c: 0, f: 21, unit: 'g' },
  { name: 'Ground Lamb', cal: 282, p: 17, c: 0, f: 23, unit: 'g' },
  { name: 'Venison', cal: 158, p: 30, c: 0, f: 3, unit: 'g' },
  { name: 'Duck Breast', cal: 337, p: 19, c: 0, f: 28, unit: 'g' },
  { name: 'Cooked Salmon', cal: 208, p: 20, c: 0, f: 13, unit: 'g' },
  { name: 'Canned Tuna in Water', cal: 116, p: 26, c: 0, f: 0.8, unit: 'g' },
  { name: 'Fresh Yellowfin Tuna', cal: 108, p: 24, c: 0, f: 0.9, unit: 'g' },
  { name: 'Cooked Shrimp', cal: 99, p: 24, c: 0, f: 0.3, unit: 'g' },
  { name: 'Cooked Cod', cal: 105, p: 23, c: 0, f: 0.9, unit: 'g' },
  { name: 'Cooked Tilapia', cal: 128, p: 26, c: 0, f: 2.7, unit: 'g' },
  { name: 'Lobster Meat', cal: 89, p: 19, c: 0, f: 0.9, unit: 'g' },
  { name: 'Crab Meat', cal: 84, p: 18, c: 0, f: 1.1, unit: 'g' },
  { name: 'Scallops', cal: 111, p: 20, c: 3.9, f: 0.8, unit: 'g' },
  { name: 'Trout', cal: 141, p: 20, c: 0, f: 6, unit: 'g' },
  { name: 'Mackerel', cal: 205, p: 19, c: 0, f: 14, unit: 'g' },
  { name: 'Whole Egg', cal: 143, p: 13, c: 1.1, f: 11, unit: 'piece' },
  { name: 'Egg White', cal: 52, p: 11, c: 0.7, f: 0.2, unit: 'g' },
  { name: 'Egg Yolk', cal: 322, p: 16, c: 3.6, f: 27, unit: 'g' },
  { name: 'Firm Tofu', cal: 76, p: 8, c: 1.9, f: 4.8, unit: 'g' },
  { name: 'Extra Firm Tofu', cal: 94, p: 10, c: 2, f: 5, unit: 'g' },
  { name: 'Tempeh', cal: 193, p: 19, c: 9, f: 11, unit: 'g' },
  { name: 'Seitan', cal: 370, p: 75, c: 14, f: 1.9, unit: 'g' },
  { name: 'Silken Tofu', cal: 61, p: 6.5, c: 1.8, f: 3.3, unit: 'g' },
  { name: 'Paneer Cheese', cal: 296, p: 18, c: 1.2, f: 25, unit: 'g' },

  // Dairy & Alternatives
  { name: 'Whole Milk', cal: 61, p: 3.2, c: 4.8, f: 3.3, unit: 'ml' },
  { name: '2% Milk', cal: 50, p: 3.3, c: 4.8, f: 2, unit: 'ml' },
  { name: 'Skim Milk', cal: 34, p: 3.4, c: 5, f: 0.1, unit: 'ml' },
  { name: 'Unsweetened Almond Milk', cal: 15, p: 0.5, c: 0.3, f: 1.1, unit: 'ml' },
  { name: 'Unsweetened Soy Milk', cal: 33, p: 2.8, c: 1.6, f: 1.7, unit: 'ml' },
  { name: 'Oat Milk', cal: 50, p: 1, c: 7, f: 2, unit: 'ml' },
  { name: 'Heavy Cream', cal: 340, p: 2.1, c: 2.8, f: 36, unit: 'ml' },
  { name: 'Half and Half', cal: 123, p: 2.9, c: 4.3, f: 10, unit: 'ml' },
  { name: 'Salted Butter', cal: 717, p: 0.9, c: 0.1, f: 81, unit: 'g' },
  { name: 'Unsalted Butter', cal: 717, p: 0.9, c: 0.1, f: 81, unit: 'g' },
  { name: 'Ghee', cal: 900, p: 0, c: 0, f: 100, unit: 'g' },
  { name: 'Cream Cheese', cal: 342, p: 6, c: 4, f: 34, unit: 'g' },
  { name: 'Non-Fat Greek Yogurt', cal: 59, p: 10, c: 3.6, f: 0.4, unit: 'g' },
  { name: 'Whole Milk Greek Yogurt', cal: 97, p: 9, c: 4, f: 5, unit: 'g' },
  { name: '2% Cottage Cheese', cal: 81, p: 10, c: 4, f: 2.3, unit: 'g' },
  { name: 'Sour Cream', cal: 193, p: 2.1, c: 4.6, f: 19, unit: 'g' },
  { name: 'Cheddar Cheese', cal: 403, p: 25, c: 1.3, f: 33, unit: 'g' },
  { name: 'Mozzarella Cheese', cal: 280, p: 22, c: 2.2, f: 17, unit: 'g' },
  { name: 'Parmesan Cheese', cal: 431, p: 38, c: 4.1, f: 29, unit: 'g' },
  { name: 'Feta Cheese', cal: 264, p: 14, c: 4, f: 21, unit: 'g' },
  { name: 'Swiss Cheese', cal: 393, p: 27, c: 1.5, f: 31, unit: 'g' },
  { name: 'Ricotta Cheese', cal: 174, p: 11, c: 3, f: 13, unit: 'g' },
  { name: 'Mascarpone', cal: 429, p: 3.6, c: 3.6, f: 46, unit: 'g' },
  { name: 'Soft Goat Cheese', cal: 268, p: 19, c: 0.9, f: 21, unit: 'g' },
  { name: 'Canned Coconut Milk', cal: 197, p: 2, c: 3, f: 21, unit: 'ml' },
  { name: 'Labneh', cal: 160, p: 5, c: 5, f: 14, unit: 'g' },
  { name: 'Cotija Cheese', cal: 366, p: 23, c: 3, f: 30, unit: 'g' },
  { name: 'Halloumi', cal: 313, p: 23, c: 1.5, f: 24, unit: 'g' },

  // Grains & Legumes
  { name: 'Cooked White Rice', cal: 130, p: 2.7, c: 28, f: 0.3, unit: 'g' },
  { name: 'Cooked Brown Rice', cal: 112, p: 2.6, c: 23, f: 0.9, unit: 'g' },
  { name: 'Cooked Basmati Rice', cal: 121, p: 3.5, c: 25, f: 0.4, unit: 'g' },
  { name: 'Cooked Pasta', cal: 158, p: 5.8, c: 31, f: 0.9, unit: 'g' },
  { name: 'Dry Pasta', cal: 371, p: 13, c: 75, f: 1.5, unit: 'g' },
  { name: 'White Bread', cal: 265, p: 9, c: 49, f: 3.2, unit: 'g' },
  { name: 'Whole Wheat Bread', cal: 247, p: 13, c: 41, f: 3.4, unit: 'g' },
  { name: 'Sourdough Bread', cal: 289, p: 12, c: 56, f: 1.2, unit: 'g' },
  { name: 'All-Purpose Flour', cal: 364, p: 10, c: 76, f: 1, unit: 'g' },
  { name: 'Whole Wheat Flour', cal: 339, p: 13, c: 72, f: 2.5, unit: 'g' },
  { name: 'Almond Flour', cal: 571, p: 21, c: 21, f: 50, unit: 'g' },
  { name: 'Coconut Flour', cal: 443, p: 18, c: 59, f: 15, unit: 'g' },
  { name: 'Cooked Quinoa', cal: 120, p: 4.4, c: 21, f: 1.9, unit: 'g' },
  { name: 'Dry Oats', cal: 389, p: 17, c: 66, f: 7, unit: 'g' },
  { name: 'Cooked Couscous', cal: 112, p: 3.8, c: 23, f: 0.2, unit: 'g' },
  { name: 'Cooked Barley', cal: 123, p: 2.3, c: 28, f: 0.4, unit: 'g' },
  { name: 'Canned Black Beans', cal: 91, p: 6, c: 16, f: 0.5, unit: 'g' },
  { name: 'Canned Chickpeas', cal: 164, p: 8.9, c: 27, f: 2.6, unit: 'g' },
  { name: 'Cooked Lentils', cal: 116, p: 9, c: 20, f: 0.4, unit: 'g' },
  { name: 'Canned Kidney Beans', cal: 87, p: 6, c: 15, f: 0.5, unit: 'g' },
  { name: 'Cooked Jasmine Rice', cal: 129, p: 2.7, c: 28, f: 0.3, unit: 'g' },
  { name: 'Cooked Rice Noodles', cal: 109, p: 0.9, c: 25, f: 0.2, unit: 'g' },
  { name: 'Cooked Udon Noodles', cal: 131, p: 4, c: 28, f: 0.5, unit: 'g' },
  { name: 'Cooked Soba Noodles', cal: 99, p: 5, c: 21, f: 0.1, unit: 'g' },
  { name: 'Naan Bread', cal: 310, p: 9, c: 53, f: 6, unit: 'piece' },
  { name: 'Pita Bread', cal: 275, p: 9, c: 56, f: 1.2, unit: 'piece' },
  { name: 'Masa Harina', cal: 365, p: 9, c: 76, f: 4, unit: 'g' },
  { name: 'Cooked Bulgur', cal: 83, p: 3, c: 18, f: 0.2, unit: 'g' },
  { name: 'Cooked Farro', cal: 165, p: 6, c: 34, f: 1, unit: 'g' },
  { name: 'Cooked Polenta', cal: 70, p: 2, c: 15, f: 0, unit: 'g' },
  { name: 'Raw Edamame', cal: 122, p: 11, c: 10, f: 5, unit: 'g' },
  { name: 'Canned Pinto Beans', cal: 114, p: 7, c: 21, f: 0.5, unit: 'g' },

  // Vegetables
  { name: 'Yellow Onion', cal: 40, p: 1.1, c: 9, f: 0.1, unit: 'g' },
  { name: 'Red Onion', cal: 40, p: 1.1, c: 9, f: 0.1, unit: 'g' },
  { name: 'Garlic', cal: 149, p: 6.4, c: 33, f: 0.5, unit: 'g' },
  { name: 'Russet Potato', cal: 77, p: 2, c: 17, f: 0.1, unit: 'g' },
  { name: 'Sweet Potato', cal: 86, p: 1.6, c: 20, f: 0.1, unit: 'g' },
  { name: 'Carrot', cal: 41, p: 0.9, c: 10, f: 0.2, unit: 'g' },
  { name: 'Celery', cal: 16, p: 0.7, c: 3, f: 0.2, unit: 'g' },
  { name: 'Broccoli', cal: 34, p: 2.8, c: 7, f: 0.4, unit: 'g' },
  { name: 'Cauliflower', cal: 25, p: 1.9, c: 5, f: 0.3, unit: 'g' },
  { name: 'Fresh Spinach', cal: 23, p: 2.9, c: 3.6, f: 0.4, unit: 'g' },
  { name: 'Kale', cal: 49, p: 4.3, c: 9, f: 0.9, unit: 'g' },
  { name: 'Arugula', cal: 25, p: 2.6, c: 3.7, f: 0.7, unit: 'g' },
  { name: 'Brussels Sprouts', cal: 43, p: 3.4, c: 9, f: 0.3, unit: 'g' },
  { name: 'Asparagus', cal: 20, p: 2.2, c: 3.9, f: 0.1, unit: 'g' },
  { name: 'Red Bell Pepper', cal: 31, p: 1, c: 6, f: 0.3, unit: 'g' },
  { name: 'Green Bell Pepper', cal: 20, p: 0.9, c: 4.6, f: 0.2, unit: 'g' },
  { name: 'Fresh Tomato', cal: 18, p: 0.9, c: 3.9, f: 0.2, unit: 'g' },
  { name: 'Canned Tomato', cal: 32, p: 1.6, c: 7, f: 0.3, unit: 'g' },
  { name: 'Zucchini', cal: 17, p: 1.2, c: 3.1, f: 0.3, unit: 'g' },
  { name: 'Fresh Ginger', cal: 80, p: 1.8, c: 18, f: 0.8, unit: 'g' },
  { name: 'Lemongrass', cal: 99, p: 1.8, c: 25, f: 0.5, unit: 'g' },
  { name: 'Galangal', cal: 71, p: 1, c: 15, f: 1, unit: 'g' },
  { name: 'Yucca Cassava', cal: 160, p: 1.4, c: 38, f: 0.3, unit: 'g' },
  { name: 'Raw Plantain', cal: 122, p: 1.3, c: 32, f: 0.4, unit: 'g' },
  { name: 'Jicama', cal: 38, p: 0.7, c: 9, f: 0.1, unit: 'g' },
  { name: 'Tomatillo', cal: 32, p: 1, c: 6, f: 1, unit: 'g' },
  { name: 'Bok Choy', cal: 13, p: 1.5, c: 2, f: 0.2, unit: 'g' },
  { name: 'Okra', cal: 33, p: 1.9, c: 7, f: 0.2, unit: 'g' },
  { name: 'Daikon Radish', cal: 18, p: 0.6, c: 4, f: 0.1, unit: 'g' },
  { name: 'Artichoke', cal: 47, p: 3.3, c: 11, f: 0.2, unit: 'g' },
  { name: 'Fennel', cal: 31, p: 1.2, c: 7, f: 0.2, unit: 'g' },
  { name: 'Cucumber', cal: 15, p: 0.7, c: 3.6, f: 0.1, unit: 'g' },
  { name: 'Eggplant', cal: 25, p: 1, c: 6, f: 0.2, unit: 'g' },
  { name: 'Mushroom (white)', cal: 22, p: 3.1, c: 3.3, f: 0.3, unit: 'g' },
  { name: 'Avocado', cal: 160, p: 2, c: 9, f: 15, unit: 'g' },
  { name: 'Green Beans', cal: 31, p: 1.8, c: 7, f: 0.1, unit: 'g' },
  { name: 'Corn (sweet)', cal: 86, p: 3.2, c: 19, f: 1.2, unit: 'g' },
  { name: 'Peas (green)', cal: 81, p: 5, c: 14, f: 0.4, unit: 'g' },

  // Fruits
  { name: 'Apple', cal: 52, p: 0.3, c: 14, f: 0.2, unit: 'g' },
  { name: 'Banana', cal: 89, p: 1.1, c: 23, f: 0.3, unit: 'g' },
  { name: 'Orange', cal: 47, p: 0.9, c: 12, f: 0.1, unit: 'g' },
  { name: 'Strawberries', cal: 32, p: 0.7, c: 8, f: 0.3, unit: 'g' },
  { name: 'Blueberries', cal: 57, p: 0.7, c: 14, f: 0.3, unit: 'g' },
  { name: 'Raspberries', cal: 52, p: 1.2, c: 12, f: 0.7, unit: 'g' },
  { name: 'Mango', cal: 60, p: 0.8, c: 15, f: 0.4, unit: 'g' },
  { name: 'Pineapple', cal: 50, p: 0.5, c: 13, f: 0.1, unit: 'g' },
  { name: 'Kiwi', cal: 61, p: 1.1, c: 15, f: 0.5, unit: 'g' },
  { name: 'Grapes', cal: 69, p: 0.7, c: 18, f: 0.2, unit: 'g' },
  { name: 'Peach', cal: 39, p: 0.9, c: 10, f: 0.3, unit: 'g' },
  { name: 'Pear', cal: 57, p: 0.4, c: 15, f: 0.1, unit: 'g' },
  { name: 'Pomegranate (seeds)', cal: 83, p: 1.7, c: 19, f: 1.2, unit: 'g' },
  { name: 'Dates (Medjool)', cal: 277, p: 1.8, c: 75, f: 0.2, unit: 'piece' },
  { name: 'Guava Paste', cal: 260, p: 0.5, c: 65, f: 0.1, unit: 'g' },
  { name: 'Lemon (juice)', cal: 22, p: 0.4, c: 7, f: 0.2, unit: 'ml' },
  { name: 'Lime (juice)', cal: 30, p: 0.7, c: 11, f: 0.2, unit: 'ml' },
  { name: 'Chicken Broth', cal: 10, p: 1, c: 0, f: 0.5, unit: 'ml' },
  { name: 'Beef Broth', cal: 12, p: 1.2, c: 0, f: 0.6, unit: 'ml' },
  { name: 'Vegetable Broth', cal: 10, p: 0.5, c: 1.5, f: 0.2, unit: 'ml' },
  { name: 'Beef Consomme (consumme)', cal: 26, p: 3, c: 3, f: 0.1, unit: 'ml' },
  { name: 'Chicken Consomme (consumme)', cal: 22, p: 2.5, c: 2.5, f: 0.1, unit: 'ml' },
  { name: 'Chicken Stock', cal: 36, p: 2.5, c: 0, f: 2.9, unit: 'ml' },
  { name: 'Beef Stock', cal: 31, p: 2.1, c: 0, f: 2.5, unit: 'ml' },
  { name: 'Bouillon Cube', cal: 5, p: 0.5, c: 1, f: 0.1, unit: 'piece' },
  { name: 'Miso Paste', cal: 199, p: 12, c: 26, f: 6, unit: 'g' },

  // Nuts & Seeds
  { name: 'Almonds', cal: 579, p: 21, c: 22, f: 50, unit: 'g' },
  { name: 'Walnuts', cal: 654, p: 15, c: 14, f: 65, unit: 'g' },
  { name: 'Peanuts', cal: 567, p: 26, c: 16, f: 49, unit: 'g' },
  { name: 'Cashews', cal: 553, p: 18, c: 30, f: 44, unit: 'g' },
  { name: 'Pistachios', cal: 562, p: 20, c: 28, f: 45, unit: 'g' },
  { name: 'Chia Seeds', cal: 486, p: 17, c: 42, f: 31, unit: 'g' },
  { name: 'Flax Seeds', cal: 534, p: 18, c: 29, f: 42, unit: 'g' },
  { name: 'Pumpkin Seeds', cal: 559, p: 30, c: 11, f: 49, unit: 'g' },
  { name: 'Sunflower Seeds', cal: 584, p: 21, c: 20, f: 51, unit: 'g' },

  // Oils & Condiments
  { name: 'Olive Oil', cal: 884, p: 0, c: 0, f: 100, unit: 'ml' },
  { name: 'Vegetable Oil', cal: 884, p: 0, c: 0, f: 100, unit: 'ml' },
  { name: 'Sesame Oil', cal: 884, p: 0, c: 0, f: 100, unit: 'ml' },
  { name: 'Coconut Oil', cal: 862, p: 0, c: 0, f: 100, unit: 'ml' },
  { name: 'Soy Sauce', cal: 53, p: 8, c: 4.9, f: 0.6, unit: 'ml' },
  { name: 'Ketchup', cal: 112, p: 1, c: 26, f: 0.1, unit: 'g' },
  { name: 'Mayonnaise', cal: 680, p: 1, c: 0.6, f: 75, unit: 'g' },
  { name: 'Mustard', cal: 66, p: 4, c: 8, f: 3, unit: 'g' },
  { name: 'Peanut Butter', cal: 588, p: 25, c: 20, f: 50, unit: 'g' },
  { name: 'Honey', cal: 304, p: 0.3, c: 82, f: 0, unit: 'g' },
  { name: 'Maple Syrup', cal: 260, p: 0, c: 67, f: 0, unit: 'ml' },
  { name: 'Sugar (white)', cal: 387, p: 0, c: 100, f: 0, unit: 'g' },
  { name: 'Sugar (brown)', cal: 380, p: 0, c: 98, f: 0, unit: 'g' },
  { name: 'Balsamic Vinegar', cal: 88, p: 0.5, c: 17, f: 0, unit: 'ml' },
  { name: 'Apple Cider Vinegar', cal: 21, p: 0, c: 0.9, f: 0, unit: 'ml' },
  { name: 'Fish Sauce', cal: 35, p: 5, c: 4, f: 0, unit: 'ml' },
  { name: 'Oyster Sauce', cal: 51, p: 1.4, c: 11, f: 0.1, unit: 'ml' },
  { name: 'Mirin', cal: 243, p: 0, c: 53, f: 0, unit: 'ml' },
  { name: 'Rice Vinegar', cal: 18, p: 0, c: 0, f: 0, unit: 'ml' },
  { name: 'Gochujang', cal: 200, p: 4, c: 45, f: 1, unit: 'g' },
  { name: 'Sriracha', cal: 100, p: 2, c: 18, f: 1, unit: 'g' },
  { name: 'Tahini', cal: 595, p: 17, c: 21, f: 54, unit: 'g' },
  { name: 'Harissa', cal: 120, p: 2, c: 10, f: 8, unit: 'g' },
  { name: 'Pomegranate Molasses', cal: 250, p: 0, c: 63, f: 0, unit: 'ml' },

  // Baking & Spices
  { name: 'Salt', cal: 0, p: 0, c: 0, f: 0, unit: 'g' },
  { name: 'Black Pepper', cal: 251, p: 10, c: 64, f: 3.3, unit: 'g' },
  { name: 'Cinnamon', cal: 247, p: 4, c: 81, f: 1.2, unit: 'g' },
  { name: 'Paprika', cal: 282, p: 14, c: 54, f: 13, unit: 'g' },
  { name: 'Cumin', cal: 375, p: 18, c: 44, f: 22, unit: 'g' },
  { name: 'Turmeric', cal: 354, p: 8, c: 65, f: 10, unit: 'g' },
  { name: 'Chili Powder', cal: 282, p: 13, c: 50, f: 14, unit: 'g' },
  { name: 'Oregano (dry)', cal: 265, p: 9, c: 69, f: 4.3, unit: 'g' },
  { name: 'Basil (dry)', cal: 233, p: 23, c: 48, f: 4, unit: 'g' },
  { name: 'Thyme (dry)', cal: 276, p: 9, c: 64, f: 7, unit: 'g' },
  { name: 'Rosemary (dry)', cal: 331, p: 5, c: 64, f: 15, unit: 'g' },
  { name: 'Coriander (ground)', cal: 298, p: 12, c: 55, f: 18, unit: 'g' },
  { name: 'Cardamom (ground)', cal: 311, p: 11, c: 68, f: 7, unit: 'g' },
  { name: 'Garam Masala', cal: 350, p: 12, c: 50, f: 15, unit: 'g' },
  { name: 'Curry Powder', cal: 325, p: 14, c: 55, f: 14, unit: 'g' },
  { name: 'Zaatar', cal: 340, p: 10, c: 40, f: 20, unit: 'g' },
  { name: 'Sumac', cal: 250, p: 5, c: 40, f: 10, unit: 'g' },
  { name: 'Cocoa Powder', cal: 228, p: 20, c: 58, f: 14, unit: 'g' },
  { name: 'Vanilla Extract', cal: 288, p: 0, c: 13, f: 0, unit: 'ml' },
  { name: 'Baking Powder', cal: 53, p: 0, c: 28, f: 0, unit: 'g' },
  { name: 'Baking Soda', cal: 0, p: 0, c: 0, f: 0, unit: 'g' },
  { name: 'Yeast (dry)', cal: 325, p: 40, c: 41, f: 7.6, unit: 'g' },
];

const STOP_WORDS = [
  'chopped', 'diced', 'minced', 'sliced', 'organic', 'fresh', 'large', 'medium', 'small', 
  'prepared', 'toasted', 'frozen', 'thawed', 'extra', 'virgin', 'finely', 'coarsely', 
  'shredded', 'grated', 'peeled', 'seeded', 'dried', 'dry', 'cooked', 'raw', 'can', 'canned',
  'bottle', 'bottled', 'bag', 'bags', 'package', 'pkgs', 'of', 'and', 'with', 'the'
];

// Unit conversion to grams/ml
const UNIT_TO_G = {
  g: 1, ml: 1,
  oz: 28.35,
  lb: 453.59,
  cup: 240,
  tbsp: 15,
  tsp: 5,
  clove: 5,
  piece: 1, // treat as-is
};

// ── Utility ────────────────────────────────────
function saveRecipes() {
  localStorage.setItem('nutrirecipe_recipes', JSON.stringify(recipes));
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.classList.add('hidden'), 300);
  }, 2500);
}

function categoryEmoji(cat) {
  const map = { Breakfast: '🌅', Lunch: '☀️', Dinner: '🌙', Snack: '🍎', Dessert: '🍰', Drink: '🥤' };
  return map[cat] || '🍽️';
}

function getCategoryClass(cat) {
  return 'cat-' + cat.toLowerCase();
}


// ── Navigation ─────────────────────────────────
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

  document.getElementById('page-' + name).classList.remove('hidden');
  const navBtn = document.getElementById('nav-' + name);
  if (navBtn) navBtn.classList.add('active');

  if (name === 'recipes') renderRecipes();
  if (name === 'add' && !editingId) resetForm();
}

// ── Recipes Page ────────────────────────────────
function renderRecipes(list) {
  const all = list !== undefined ? list : recipes;
  const grid = document.getElementById('recipes-grid');
  const empty = document.getElementById('empty-state');

  if (all.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  grid.innerHTML = all.map(r => {
    const totalCal = r.ingredients.reduce((s, i) => s + i.totalCal, 0);
    const perServing = r.servings > 0 ? Math.round(totalCal / r.servings) : totalCal;
    return `
      <div class="recipe-card" onclick="viewRecipe('${r.id}')">
        <div class="card-top">
          <span class="card-category ${getCategoryClass(r.category)}">${categoryEmoji(r.category)} ${r.category}</span>
          <div class="card-actions">

            <button class="card-action-btn" onclick="event.stopPropagation(); editRecipe('${r.id}')" title="Edit">✏️</button>
            <button class="card-action-btn del" onclick="event.stopPropagation(); confirmDelete('${r.id}')" title="Delete">🗑️</button>
          </div>
        </div>
        <div class="card-name">${r.name}</div>
        <div class="card-meta">${r.ingredients.length} ingredient${r.ingredients.length !== 1 ? 's' : ''} · ${r.servings} serving${r.servings !== 1 ? 's' : ''}</div>
        <div class="card-calories">
          <div class="cal-pill">
            <div class="cal-pill-label">Total</div>
            <div class="cal-pill-value">${Math.round(totalCal)}</div>
          </div>
          <div class="cal-pill">
            <div class="cal-pill-label">Per Serving</div>
            <div class="cal-pill-value purple">${perServing}</div>
          </div>
        </div>
      </div>`;
  }).join('');
}

function filterRecipes() {
  const q = document.getElementById('search-input').value.toLowerCase();
  const filtered = recipes.filter(r =>
    r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
  );
  renderRecipes(filtered);
}

// ── View Recipe Detail ──────────────────────────
function viewRecipe(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  const totalCal = r.ingredients.reduce((s, i) => s + (i.totalCal || 0), 0);
  const perServingCal = r.servings > 0 ? Math.round(totalCal / r.servings) : Math.round(totalCal);

  document.getElementById('detail-content').innerHTML = `
    <div class="detail-header">
      <div>
        <div class="card-category ${getCategoryClass(r.category)}" style="display:inline-block;margin-bottom:8px">${categoryEmoji(r.category)} ${r.category}</div>
        <div class="detail-title">${r.name}</div>

        <div class="detail-meta">${r.ingredients.length} ingredients · ${r.servings} serving${r.servings !== 1 ? 's' : ''}</div>
      </div>
      <div class="detail-actions">
        <button class="btn-secondary" onclick="editRecipe('${r.id}')">✏️ Edit</button>
        <button class="btn-danger" style="padding:10px 18px" onclick="confirmDelete('${r.id}')">🗑️</button>
      </div>
    </div>

    <div class="stats-row">
      <div class="stat-card">
        <div class="stat-val">${Math.round(totalCal)}</div>
        <div class="stat-label">Total Calories</div>
      </div>
      <div class="stat-card">
        <div class="stat-val purple">${Math.round(perServingCal)}</div>
        <div class="stat-label">Per Serving (kcal)</div>
      </div>
      <div class="stat-card">
        <div class="stat-val orange">${r.servings}</div>
        <div class="stat-label">Servings</div>
      </div>
    </div>

    <div class="detail-ingredients-card" style="margin-bottom: 24px;">
      <div class="detail-ingredients-title">Macros Per Serving</div>
      <div class="macro-bar-container" style="margin: 0 0 12px 0;">
        <div class="macro-segment seg-p" style="width: ${(r.p/r.totalMacros)*100 || 0}%"></div>
        <div class="macro-segment seg-c" style="width: ${(r.c/r.totalMacros)*100 || 0}%"></div>
        <div class="macro-segment seg-f" style="width: ${(r.f/r.totalMacros)*100 || 0}%"></div>
      </div>
      <div class="macro-legend">
        <span><span class="macro-dot dot-p"></span> Protein: ${Math.round(r.p/r.servings || 0)}g</span>
        <span><span class="macro-dot dot-c"></span> Carbs: ${Math.round(r.c/r.servings || 0)}g</span>
        <span><span class="macro-dot dot-f"></span> Fat: ${Math.round(r.f/r.servings || 0)}g</span>
      </div>
    </div>


    <div class="detail-ingredients-card">
      <div class="detail-ingredients-title">Ingredients</div>
      ${r.ingredients.map(i => `
        <div class="detail-ing-row">
          <span class="detail-ing-name">${i.name}</span>
          <div class="detail-ing-right">
            <span class="detail-ing-amount">${i.amount} ${i.unit}</span>
            <span class="detail-ing-cal">${Math.round(i.totalCal)} kcal</span>
          </div>
        </div>`).join('')}
    </div>
    ${r.notes ? `<div class="detail-notes">📝 ${r.notes}</div>` : ''}
  `;

  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('page-detail').classList.remove('hidden');
}

// ── Add / Edit Form ────────────────────────────
function resetForm() {
  editingId = null;
  currentIngredients = [];
  document.getElementById('form-title').textContent = 'New Recipe';
  document.getElementById('save-btn').textContent = 'Save Recipe';
  document.getElementById('recipe-name').value = '';
  document.getElementById('recipe-servings').value = '';
  document.getElementById('recipe-category').value = 'Dinner';
  document.getElementById('recipe-notes').value = '';
  document.getElementById('ingredient-search').value = '';
  document.getElementById('manual-name').value = '';
  document.getElementById('manual-amount').value = '';
  document.getElementById('manual-calories').value = '';
  document.getElementById('manual-protein').value = '';
  document.getElementById('manual-carbs').value = '';
  document.getElementById('manual-fat').value = '';
  document.getElementById('ingredient-dropdown').classList.add('hidden');
  renderIngredientList();
  updateSummary();
}

function editRecipe(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  editingId = id;
  currentIngredients = r.ingredients.map(i => ({ ...i }));
  document.getElementById('form-title').textContent = 'Edit Recipe';
  document.getElementById('save-btn').textContent = 'Update Recipe';
  document.getElementById('recipe-name').value = r.name;
  document.getElementById('recipe-servings').value = r.servings;
  document.getElementById('recipe-category').value = r.category;
  document.getElementById('recipe-notes').value = r.notes || '';
  renderIngredientList();
  updateSummary();
  showPage('add');
}

function cancelForm() {
  editingId = null;
  showPage('recipes');
}

function saveRecipe() {
  const name = document.getElementById('recipe-name').value.trim();
  const servings = parseFloat(document.getElementById('recipe-servings').value);
  const category = document.getElementById('recipe-category').value;
  const notes = document.getElementById('recipe-notes').value.trim();

  if (!name) { showToast('⚠️ Please enter a recipe name'); return; }
  if (!servings || servings < 1) { showToast('⚠️ Enter a valid number of servings'); return; }
  if (currentIngredients.length === 0) { showToast('⚠️ Add at least one ingredient'); return; }

  if (editingId) {
    const idx = recipes.findIndex(r => r.id === editingId);
    recipes[idx] = { 
      id: editingId, name, servings, category, notes, ingredients: currentIngredients,
      cal: currentIngredients.reduce((s, i) => s + (i.totalCal || 0), 0),
      p: currentIngredients.reduce((s, i) => s + (i.p || 0), 0),
      c: currentIngredients.reduce((s, i) => s + (i.c || 0), 0),
      f: currentIngredients.reduce((s, i) => s + (i.f || 0), 0),
      totalMacros: currentIngredients.reduce((s, i) => s + (i.p || 0) + (i.c || 0) + (i.f || 0), 0)
    };
    showToast('✅ Recipe updated!');
  } else {
    recipes.push({ 
      id: uid(), name, servings, category, notes, ingredients: currentIngredients,
      cal: currentIngredients.reduce((s, i) => s + (i.totalCal || 0), 0),
      p: currentIngredients.reduce((s, i) => s + (i.p || 0), 0),
      c: currentIngredients.reduce((s, i) => s + (i.c || 0), 0),
      f: currentIngredients.reduce((s, i) => s + (i.f || 0), 0),
      totalMacros: currentIngredients.reduce((s, i) => s + (i.p || 0) + (i.c || 0) + (i.f || 0), 0)
    });
    showToast('✅ Recipe saved!');
  }


  saveRecipes();
  editingId = null;
  showPage('recipes');
}

// ── Ingredient Search ───────────────────────────
function searchIngredients() {
  const q = document.getElementById('ingredient-search').value.toLowerCase().trim();
  const dd = document.getElementById('ingredient-dropdown');

  if (!q) { dd.classList.add('hidden'); return; }

  const foodMatches = FOOD_DB.filter(f => f.name.toLowerCase().includes(q)).slice(0, 10);
  const recipeMatches = recipes.filter(r => r.name.toLowerCase().includes(q) && r.id !== editingId).slice(0, 5);
  
  if (foodMatches.length === 0 && recipeMatches.length === 0) {
    dd.innerHTML = '<div class="dropdown-no-results">No results — add manually below</div>';
  } else {
    let html = '';
    if (recipeMatches.length > 0) {
      html += '<div class="dropdown-section-label">My Recipes</div>';
      html += recipeMatches.map(r => `
        <div class="dropdown-item" onclick="selectSubRecipe('${r.id}')">
          <span class="dropdown-item-name">📦 ${r.name}</span>
          <span class="dropdown-item-cal">${Math.round(r.cal)} kcal / recipe</span>
        </div>`).join('');
    }
    if (foodMatches.length > 0) {
      html += '<div class="dropdown-section-label">Ingredients</div>';
      html += foodMatches.map(f => `
        <div class="dropdown-item" onclick="selectIngredient('${encodeURIComponent(JSON.stringify(f))}')">
          <span class="dropdown-item-name">${f.name}</span>
          <span class="dropdown-item-cal">${f.cal} kcal / 100${f.unit}</span>
        </div>`).join('');
    }
    dd.innerHTML = html;
  }
  dd.classList.remove('hidden');
}

function selectSubRecipe(id) {
  const r = recipes.find(x => x.id === id);
  if (!r) return;
  const amount = parseFloat(prompt(`How many servings of ${r.name}?\n(Total servings in recipe: ${r.servings})`, '1'));
  if (!amount || amount <= 0) return;

  const ratio = amount / r.servings;
  currentIngredients.push({ 
    name: r.name, amount, unit: 'serv', 
    totalCal: r.cal * ratio, 
    p: r.p * ratio, 
    c: r.c * ratio, 
    f: r.f * ratio 
  });
  
  document.getElementById('ingredient-search').value = '';
  document.getElementById('ingredient-dropdown').classList.add('hidden');
  renderIngredientList();
  updateSummary();
}


function selectIngredient(encoded) {
  const f = JSON.parse(decodeURIComponent(encoded));
  const amount = parseFloat(prompt(`How much ${f.name}?\n(in ${f.unit === 'piece' ? 'pieces' : f.unit})`, f.unit === 'piece' ? '1' : '100'));
  if (!amount || amount <= 0) return;

  let totalCal, totalP = 0, totalC = 0, totalF = 0;
  if (f.unit === 'piece') {
    totalCal = f.cal * amount;
    totalP = (f.p || 0) * amount;
    totalC = (f.c || 0) * amount;
    totalF = (f.f || 0) * amount;
  } else {
    const ratio = amount / 100;
    totalCal = f.cal * ratio;
    totalP = (f.p || 0) * ratio;
    totalC = (f.c || 0) * ratio;
    totalF = (f.f || 0) * ratio;
  }

  currentIngredients.push({ name: f.name, amount, unit: f.unit === 'piece' ? 'pc' : f.unit, totalCal, p: totalP, c: totalC, f: totalF });
  document.getElementById('ingredient-search').value = '';
  document.getElementById('ingredient-dropdown').classList.add('hidden');
  renderIngredientList();
  updateSummary();
}

// ── Manual Ingredient Add ───────────────────────
function addManualIngredient() {
  const name = document.getElementById('manual-name').value.trim();
  const amount = parseFloat(document.getElementById('manual-amount').value);
  const unit = document.getElementById('manual-unit').value;
  const calPer100 = parseFloat(document.getElementById('manual-calories').value);
  const pPer100 = parseFloat(document.getElementById('manual-protein').value) || 0;
  const cPer100 = parseFloat(document.getElementById('manual-carbs').value) || 0;
  const fPer100 = parseFloat(document.getElementById('manual-fat').value) || 0;

  if (!name) { showToast('⚠️ Enter ingredient name'); return; }
  if (!amount || amount <= 0) { showToast('⚠️ Enter a valid amount'); return; }
  if (isNaN(calPer100) || calPer100 < 0) { showToast('⚠️ Enter calories per 100g/ml'); return; }

  let totalCal, totalP, totalC, totalF;
  if (unit === 'piece') {
    totalCal = calPer100 * amount;
    totalP = pPer100 * amount;
    totalC = cPer100 * amount;
    totalF = fPer100 * amount;
  } else {
    const ratio = (amount * (UNIT_TO_G[unit] || 1)) / 100;
    totalCal = calPer100 * ratio;
    totalP = pPer100 * ratio;
    totalC = cPer100 * ratio;
    totalF = fPer100 * ratio;
  }

  currentIngredients.push({ name, amount, unit, totalCal, p: totalP, c: totalC, f: totalF });

  document.getElementById('manual-name').value = '';
  document.getElementById('manual-amount').value = '';
  document.getElementById('manual-calories').value = '';
  document.getElementById('manual-protein').value = '';
  document.getElementById('manual-carbs').value = '';
  document.getElementById('manual-fat').value = '';
  renderIngredientList();
  updateSummary();
}


// ── Render Ingredient List ──────────────────────
function renderIngredientList() {
  const list = document.getElementById('ingredient-list');
  const noIng = document.getElementById('no-ingredients');

  if (currentIngredients.length === 0) {
    list.innerHTML = '';
    noIng.classList.remove('hidden');
    return;
  }
  noIng.classList.add('hidden');

  list.innerHTML = currentIngredients.map((ing, i) => `
    <div class="ingredient-row">
      <span class="ing-name">${ing.name}</span>
      <span class="ing-amount">${ing.amount} ${ing.unit}</span>
      <span class="ing-cal">${Math.round(ing.totalCal)} kcal</span>
      <button class="ing-remove" onclick="removeIngredient(${i})" title="Remove">✕</button>
    </div>`).join('');
}

function removeIngredient(idx) {
  currentIngredients.splice(idx, 1);
  renderIngredientList();
  updateSummary();
}

// ── Calorie Summary ─────────────────────────────
function updateSummary() {
  const totalCal = currentIngredients.reduce((s, i) => s + (i.totalCal || 0), 0);
  const totalP = currentIngredients.reduce((s, i) => s + (i.p || 0), 0);
  const totalC = currentIngredients.reduce((s, i) => s + (i.c || 0), 0);
  const totalF = currentIngredients.reduce((s, i) => s + (i.f || 0), 0);
  
  const servings = parseFloat(document.getElementById('recipe-servings').value) || 1;
  const perServingCal = totalCal / servings;
  const perServingP = totalP / servings;
  const perServingC = totalC / servings;
  const perServingF = totalF / servings;

  document.getElementById('total-cal').textContent = Math.round(totalCal) + ' kcal';
  document.getElementById('total-protein').textContent = Math.round(totalP) + 'g';
  document.getElementById('total-carbs').textContent = Math.round(totalC) + 'g';
  document.getElementById('total-fat').textContent = Math.round(totalF) + 'g';
  
  document.getElementById('per-serving-cal').textContent = Math.round(perServingCal) + ' kcal';
  document.getElementById('per-serving-macros').innerHTML = `
    <span>P: ${Math.round(perServingP)}g</span> · 
    <span>C: ${Math.round(perServingC)}g</span> · 
    <span>F: ${Math.round(perServingF)}g</span>`;

  // Update Macro Bar
  const totalMacros = totalP + totalC + totalF;
  if (totalMacros > 0) {
    const pWidth = (totalP / totalMacros) * 100;
    const cWidth = (totalC / totalMacros) * 100;
    const fWidth = (totalF / totalMacros) * 100;
    
    const bar = document.getElementById('macro-bar');
    bar.children[0].style.width = pWidth + '%';
    bar.children[1].style.width = cWidth + '%';
    bar.children[2].style.width = fWidth + '%';
  } else {
    const bar = document.getElementById('macro-bar');
    Array.from(bar.children).forEach(s => s.style.width = '0%');
  }
}


// ── Import Functions ───────────────────────────
function smartImport() {
  const text = document.getElementById('import-text').value.trim();
  if (!text) { showToast('⚠️ Please paste some ingredients'); return; }

  const lines = text.split('\n');
  let count = 0;

  lines.forEach(line => {
    // Basic cleaning of the line
    let cleanLine = line.toLowerCase().trim()
      .replace(/[^a-z0-9\. \/]/g, '') // Keep fractions
      .replace(/\s+/g, ' ');

    if (!cleanLine) return;

    // Robust parsing logic
    let amount = 1;
    let unit = 'piece';
    let rawName = cleanLine;

    // Try multiple patterns to find quantity and unit
    let amountStr = '1';
    let unitStr = 'piece';
    let nameStr = cleanLine;

    // Pattern 1: Quantity at the start (1 1/2 cups water)
    const startMatch = cleanLine.match(/^(\d+\s+[\d\/]+|[\d\-\/]+|[\d\.]+)\s*(grams|gram|g|ml|milliliters|milliliter|oz|ounces|ounce|lb|lbs|pounds|pound|cups|cup|tbsp|tablespoons|tablespoon|tsp|teaspoons|teaspoon|piece|pc|pieces|servings|serving|serv|can|cans|clove|cloves|stick|sticks|pkg|package)?\s*(?:of)?\s*(.*)/);
    
    // Pattern 2: Quantity at the end (Chicken breast 1 1/2 lbs)
    const endMatch = cleanLine.match(/(.*?)\s*,?\s*(\d+\s+[\d\/]+|[\d\-\/]+|[\d\.]+)\s*(grams|gram|g|ml|milliliters|milliliter|oz|ounces|ounce|lb|lbs|pounds|pound|cups|cup|tbsp|tablespoons|tablespoon|tsp|teaspoons|teaspoon|piece|pc|pieces|servings|serving|serv|can|cans|clove|cloves|stick|sticks|pkg|package)$/);

    if (startMatch) {
      amountStr = startMatch[1].replace('-', ' ');
      unitStr = startMatch[2] || 'piece';
      nameStr = startMatch[3].trim();
    } else if (endMatch) {
      nameStr = endMatch[1].trim();
      amountStr = endMatch[2].replace('-', ' ');
      unitStr = endMatch[3];
    }

    // Process amount (handle fractions and mixed numbers)
    if (amountStr.includes(' ')) {
      const parts = amountStr.split(/\s+/);
      let whole = parseFloat(parts[0]);
      let frac = 0;
      if (parts[1].includes('/')) {
        const fParts = parts[1].split('/');
        frac = parseFloat(fParts[0]) / parseFloat(fParts[1]);
      }
      amount = whole + frac;
    } else if (amountStr.includes('/')) {
      const parts = amountStr.split('/');
      amount = parseFloat(parts[0]) / parseFloat(parts[1]);
    } else {
      amount = parseFloat(amountStr) || 1;
    }
    unit = unitStr;
    rawName = nameStr;

    // Clean units to standard keys
    const unitMap = {
      'grams': 'g', 'gram': 'g', 'g': 'g',
      'ml': 'ml', 'milliliters': 'ml', 'milliliter': 'ml',
      'oz': 'oz', 'ounces': 'oz', 'ounce': 'oz',
      'lb': 'lb', 'lbs': 'lb', 'pounds': 'lb', 'pound': 'lb',
      'cups': 'cup', 'cup': 'cup',
      'tbsp': 'tbsp', 'tablespoons': 'tbsp', 'tablespoon': 'tbsp',
      'tsp': 'tsp', 'teaspoons': 'tsp', 'teaspoon': 'tsp',
      'piece': 'piece', 'pieces': 'piece', 'pc': 'piece',
      'servings': 'serv', 'serving': 'serv', 'serv': 'serv',
      'can': 'piece', 'cans': 'piece',
      'clove': 'clove', 'cloves': 'clove',
      'stick': 'piece', 'sticks': 'piece',
      'pkg': 'piece', 'package': 'piece'
    };
    unit = unitMap[unit] || 'piece';

    if (!rawName) return;

    // Find best match in FOOD_DB using keyword scoring
    let bestMatch = null;
    let highestScore = 0;

    // Filter rawName to focus on core words
    const filteredInput = rawName.split(' ')
      .filter(w => !STOP_WORDS.includes(w))
      .join(' ');

    FOOD_DB.forEach(food => {
      const foodLower = food.name.toLowerCase();
      const filteredDB = foodLower.split(' ')
        .filter(w => !STOP_WORDS.includes(w))
        .join(' ');

      let score = 0;
      
      // Exact match (highest priority)
      if (filteredInput === filteredDB) score += 100;
      if (rawName === foodLower) score += 50;

      // Partial exact match
      if (filteredInput.includes(filteredDB)) score += 40;
      if (filteredDB.includes(filteredInput)) score += 20;

      // Keyword matching
      const inputWords = filteredInput.split(' ');
      const dbWords = filteredDB.split(' ');
      
      inputWords.forEach(iw => {
        if (iw.length < 3) return;
        dbWords.forEach(dw => {
          if (dw === iw) score += 25;
          else if (dw.includes(iw) || iw.includes(dw)) score += 10;
        });
      });

      if (score > highestScore) {
        highestScore = score;
        bestMatch = food;
      }
    });

    // Special case for sub-recipes
    recipes.forEach(r => {
      const rName = r.name.toLowerCase();
      if (rawName.includes(rName) || rName.includes(rawName)) {
        let rScore = 60;
        if (rawName === rName) rScore = 110;
        if (rScore > highestScore) {
          highestScore = rScore;
          bestMatch = { ...r, isSub: true };
        }
      }
    });
    
    // Fallback: If no good match, we still want to keep the name if the user pasted it
    if (highestScore < 10) {
      // We don't add it as a "matched" ingredient if we can't find macros, 
      // but we could at least show a warning or try a very loose match.
    }

    if (bestMatch && highestScore >= 10) {
      if (bestMatch.isSub) {
        const ratio = amount / bestMatch.servings;
        currentIngredients.push({
          name: bestMatch.name, amount, unit: 'serv',
          totalCal: bestMatch.cal * ratio,
          p: (bestMatch.p || 0) * ratio, 
          c: (bestMatch.c || 0) * ratio, 
          f: (bestMatch.f || 0) * ratio
        });
      } else {
        const ratio = (unit === 'piece' || bestMatch.unit === 'piece' || unit === 'clove') 
          ? amount 
          : (amount * (UNIT_TO_G[unit] || 1)) / 100;
          
        currentIngredients.push({
          name: bestMatch.name, amount, unit,
          totalCal: bestMatch.cal * ratio,
          p: (bestMatch.p || 0) * ratio,
          c: (bestMatch.c || 0) * ratio,
          f: (bestMatch.f || 0) * ratio
        });
      }
      count++;
    } else if (rawName) {
      // Fallback for unmatched items
      currentIngredients.push({
        name: `[Unknown] ${rawName}`,
        amount, unit,
        totalCal: 0, p: 0, c: 0, f: 0
      });
      count++;
    }
  });

  if (count > 0) {
    showToast(`✅ Successfully imported ${count} ingredients`);
    document.getElementById('import-text').value = '';
    renderIngredientList();
    updateSummary();
  } else {
    showToast('⚠️ Could not match ingredients. Try searching manually.');
  }
}


// ── Delete Modal ────────────────────────────────
function confirmDelete(id) {
  pendingDeleteId = id;
  document.getElementById('modal-overlay').classList.remove('hidden');
  document.getElementById('confirm-delete-btn').onclick = () => {
    recipes = recipes.filter(r => r.id !== pendingDeleteId);
    saveRecipes();
    closeModal();
    showToast('🗑️ Recipe deleted');
    showPage('recipes');
  };
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
  pendingDeleteId = null;
}

// Close ingredient dropdown when clicking outside
document.addEventListener('click', (e) => {
  if (!e.target.closest('.ingredient-search-wrapper')) {
    document.getElementById('ingredient-dropdown').classList.add('hidden');
  }
});

// ── Init ────────────────────────────────────────
try {
  renderRecipes();
} catch (e) {
  console.error('Initialization error:', e);
  localStorage.removeItem('nutrirecipe_recipes'); // Reset if corrupted
  recipes = [];
  renderRecipes();
}
