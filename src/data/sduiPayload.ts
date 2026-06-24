import { SDUIPayload, ProductItem, CategoryItem, BrandItem } from '../types/sdui';

// Pre-defined set of 55 highly realistic products for a premium Blinkit experience
const RAW_PRODUCTS = [
  // 1-4: The core featured local products
  {
    name: 'Fresh Organic Avocado',
    imageUrl: 'avocado.png',
    brand: 'Organic Farms',
    badge: 'Fresh',
    price: 50,
    originalPrice: 65,
    rating: 4.8,
    reviewsCount: 924,
    description: 'Fresh organic avocados, rich in healthy fats and dietary fiber. Perfectly ripe and ready to serve.'
  },
  {
    name: 'Fresh Almond Milk (1L)',
    imageUrl: 'almond-milk.png',
    brand: 'Amul',
    badge: 'Bestseller',
    price: 120,
    originalPrice: 160,
    rating: 4.9,
    reviewsCount: 142,
    description: 'Creamy and nutritious dairy-free almond milk. Unsweetened, pasteurized, and perfect for smoothies or tea.'
  },
  {
    name: 'Lay\'s Classic Salted Chips',
    imageUrl: 'chips.png',
    brand: 'Lay\'s',
    badge: 'Trending',
    price: 30,
    originalPrice: 35,
    rating: 4.7,
    reviewsCount: 388,
    description: 'The classic crispy potato chips salted to perfection. The ultimate movie night or evening tea companion.'
  },
  {
    name: 'Gerber Organic Baby Food',
    imageUrl: 'baby-food.png',
    brand: 'Gerber',
    badge: 'Kids Special',
    price: 180,
    originalPrice: 220,
    rating: 4.8,
    reviewsCount: 56,
    description: '100% organic carrot and pumpkin baby food puree. Gentle on baby\'s stomach, with no added sugar or starch.'
  },

  // 5-10: School Bags and supplies
  {
    name: 'Ergonomic Orthopedic School Bag',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    badge: 'Top Rated',
    price: 799,
    originalPrice: 999,
    rating: 4.8,
    reviewsCount: 110,
    description: 'Padded orthopedic school bag designed to reduce back strain in growing children. Water-resistant with multiple compartments.'
  },
  {
    name: 'Double-Decker Unicorn Pencil Case',
    imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    badge: 'New',
    price: 249,
    originalPrice: 299,
    rating: 4.6,
    reviewsCount: 45,
    description: 'Fun double-decker storage pouch for pencils, markers, and erasers. Hard-shell cover with durable zippers.'
  },
  {
    name: 'Ultra-Durable Steel Bento Box',
    imageUrl: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    price: 349,
    originalPrice: 399,
    rating: 4.7,
    reviewsCount: 88,
    description: 'Leak-proof stainless steel bento box with 3 compartments. Keeps school lunches fresh and warm for hours.'
  },
  {
    name: 'BPA-Free Tritan Water Bottle (750ml)',
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    price: 199,
    originalPrice: 249,
    rating: 4.8,
    reviewsCount: 125,
    description: 'Heavy-duty Tritan water bottle with flip straw and leak-proof cap. Perfect for sports, school, and outdoor trips.'
  },
  {
    name: '12-Pack Premium Triangular Pencils',
    imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    price: 60,
    originalPrice: 75,
    rating: 4.8,
    reviewsCount: 220,
    description: 'Triangular grip graphite pencils designed to help toddlers learn the correct writing grip. Includes eraser and sharpener.'
  },
  {
    name: 'Dual-Tip Washable Markers (24 Pack)',
    imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400&auto=format&fit=crop&q=60',
    brand: 'TechKiddo School',
    badge: 'Trending',
    price: 299,
    originalPrice: 349,
    rating: 4.7,
    reviewsCount: 65,
    description: 'Bright double-tip markers (fine & broad) containing water-based ink that washes off skin, clothes, and walls easily.'
  },

  // 11-20: Pool Fun
  {
    name: 'High-Pressure Water Gun Blaster',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    badge: 'Popular',
    price: 249,
    originalPrice: 299,
    rating: 4.8,
    reviewsCount: 154,
    description: 'Long-range pump-action water blaster for pool parties. Large 1L capacity tank with quick-fill opening.'
  },
  {
    name: 'Inflatable Rainbow Splash Pool',
    imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    badge: 'Hot Product',
    price: 799,
    originalPrice: 999,
    rating: 4.7,
    reviewsCount: 42,
    description: 'Soft inflatable three-ring backyard pool with fun rainbow arches. Easy to inflate and drain, fits up to 3 kids.'
  },
  {
    name: 'Giant Flamingo Pool Float Ride-on',
    imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 499,
    originalPrice: 599,
    rating: 4.9,
    reviewsCount: 88,
    description: 'Bright pink flamingo float ride-on with heavy-duty handles. Made of premium tear-resistant vinyl.'
  },
  {
    name: 'Anti-Fog Kids Swim Goggles',
    imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 120,
    originalPrice: 150,
    rating: 4.5,
    reviewsCount: 130,
    description: 'Comfortable silicone goggles with UV protection and anti-fog coated lenses. Adjustable strap fits ages 3-10.'
  },
  {
    name: 'Quick-Dry Hooded Microfiber Poncho',
    imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 399,
    originalPrice: 499,
    rating: 4.6,
    reviewsCount: 74,
    description: 'Super absorbent microfiber bath towel poncho with cartoon hood. Keeps kids dry and warm after swimming.'
  },
  {
    name: 'Neoprene Beach Volley Ball',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 199,
    originalPrice: 249,
    rating: 4.4,
    reviewsCount: 52,
    description: 'Soft neoprene volleyball that is 100% waterproof and slip-resistant. Ideal for beach, pool, and garden games.'
  },
  {
    name: 'Sand Castle Sandbox Mold Kit',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 149,
    originalPrice: 199,
    rating: 4.6,
    reviewsCount: 115,
    description: 'Beach kit including buckets, shovels, rakes, and castle molds. High-quality thick plastic for endless sand structures.'
  },
  {
    name: 'Floating Waterproof LED Light Tub',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 299,
    originalPrice: 399,
    rating: 4.5,
    reviewsCount: 28,
    description: 'Fun floating bath/pool light with 7 color-changing light shows. Waterproof housing keeps batteries dry.'
  },
  {
    name: 'Adjustable Swim Fin Flippers',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    price: 349,
    originalPrice: 449,
    rating: 4.7,
    reviewsCount: 93,
    description: 'Short fins designed to build leg strength and speed in young swimmers. Adjustable heel strap grows with the child.'
  },
  {
    name: 'Slip & Slide Outdoor Water Run',
    imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=400&auto=format&fit=crop&q=60',
    brand: 'Summer Splash',
    badge: 'Popular',
    price: 699,
    originalPrice: 899,
    rating: 4.8,
    reviewsCount: 61,
    description: '15-foot water slide with built-in sprinklers. Just connect a garden hose and enjoy sliding in your own lawn.'
  },

  // 21-30: Mystery Gift / Carnival items
  {
    name: 'Gold Carnival Prize Scratch Card',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    badge: 'Guaranteed Win',
    price: 49,
    originalPrice: 99,
    rating: 4.9,
    reviewsCount: 1450,
    description: 'Mystery scratch card with guaranteed coupons, store credits, or free items on your next order.'
  },
  {
    name: 'Mystery Surprise Hatching Egg',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 199,
    originalPrice: 249,
    rating: 4.6,
    reviewsCount: 310,
    description: 'Submerge the egg in water and watch it hatch over 24 hours into a surprise carnival animal plush toy.'
  },
  {
    name: 'Golden Ticket Board Game',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    badge: 'Collector\'s',
    price: 299,
    originalPrice: 399,
    rating: 4.8,
    reviewsCount: 75,
    description: 'Fun family board game of collection and strategy. Race to earn the golden tickets and win the carnival grand prize.'
  },
  {
    name: 'LED Glow Yo-Yo Blaster',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 99,
    originalPrice: 125,
    rating: 4.5,
    reviewsCount: 180,
    description: 'Auto-return responsive Yo-Yo that glows brightly with motion-activated LEDs. Great for learning beginner tricks.'
  },
  {
    name: 'Carnival Popcorn Machine Toy',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 349,
    originalPrice: 449,
    rating: 4.7,
    reviewsCount: 94,
    description: 'Miniature popcorn popper toy with safe popping sounds and visual effects. (Does not cook real popcorn).'
  },
  {
    name: 'Retro Wooden Ring Toss Set',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 190,
    originalPrice: 220,
    rating: 4.6,
    reviewsCount: 112,
    description: 'Classic wooden ring toss set with pegs and rope rings. Enhances hand-eye coordination in children.'
  },
  {
    name: 'Deluxe Magic Trick Box Set',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    badge: 'Kids Favorite',
    price: 280,
    originalPrice: 350,
    rating: 4.8,
    reviewsCount: 220,
    description: 'Contains instructions and props for 25 beginner magic tricks. Perfect for kids to perform at family gatherings.'
  },
  {
    name: 'Face Paint Palette Non-Toxic Kit',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 150,
    originalPrice: 199,
    rating: 4.7,
    reviewsCount: 83,
    description: 'Hypoallergenic water-based face paint palette with brushes. Safe for sensitive skin and washes off with warm water.'
  },
  {
    name: 'Carnival Balloon Darts Set',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 120,
    originalPrice: 150,
    rating: 4.4,
    reviewsCount: 47,
    description: 'Carnival-style balloon popping game. Includes 50 colorful small balloons and 5 safe plastic-tip magnetic darts.'
  },
  {
    name: 'Wind-up Toy Carousel',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=400&auto=format&fit=crop&q=60',
    brand: 'Carnival Magic',
    price: 140,
    originalPrice: 180,
    rating: 4.6,
    reviewsCount: 71,
    description: 'Classic wooden wind-up music box carousel. Plays sweet tunes while horses gently rotate.'
  },

  // 31-36: Fruits additions
  {
    name: 'Cavendish Bananas (1 Dozen)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Fresh',
    badge: 'Daily Need',
    price: 60,
    originalPrice: 70,
    rating: 4.8,
    reviewsCount: 1420,
    description: 'Fresh yellow Cavendish bananas sourced locally. Naturally sweet and rich in potassium.'
  },
  {
    name: 'Shimla Premium Red Apples (4 units)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Fresh',
    price: 110,
    originalPrice: 140,
    rating: 4.7,
    reviewsCount: 520,
    description: 'Crisp and juicy red apples grown in the orchards of Shimla. Loaded with antioxidants and vitamins.'
  },
  {
    name: 'Seedless Green Grapes (500g)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Fresh',
    price: 90,
    originalPrice: 120,
    rating: 4.6,
    reviewsCount: 318,
    description: 'Sweet, seedless, and plump green grapes. Sourced from Nashik vineyards and packed in sanitised conditions.'
  },
  {
    name: 'Nagpur Oranges (6 Pack)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Fresh',
    price: 80,
    originalPrice: 100,
    rating: 4.5,
    reviewsCount: 215,
    description: 'Juicy, tang-filled Nagpur oranges, excellent for fresh morning juice. Rich source of vitamin C.'
  },
  {
    name: 'Fresh Sweet Watermelon (1 unit)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Fresh',
    price: 75,
    originalPrice: 90,
    rating: 4.4,
    reviewsCount: 165,
    description: 'Naturally sweet, water-dense watermelon, perfect for beating the summer heat. Sourced directly from local farmers.'
  },
  {
    name: 'Organic Blueberries (125g)',
    imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=400&auto=format&fit=crop&q=60',
    brand: 'Organic Farms',
    badge: 'Premium',
    price: 250,
    originalPrice: 320,
    rating: 4.9,
    reviewsCount: 88,
    description: 'Handpicked fresh sweet blueberries. High in fiber, vitamin C, and packed with health-promoting antioxidants.'
  },

  // 37-42: Snacks additions
  {
    name: 'Doritos Cheese Nachos (140g)',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Doritos',
    price: 60,
    originalPrice: 70,
    rating: 4.8,
    reviewsCount: 924,
    description: 'Tooth-rattling crunch loaded with explosive cheese flavor. Made from top-grade yellow corn meal.'
  },
  {
    name: 'Oreo Chocolate Sandwich Cookies',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Oreo',
    price: 35,
    originalPrice: 40,
    rating: 4.7,
    reviewsCount: 1802,
    description: 'Crispy chocolate wafer cookies filled with smooth vanilla cream. The perfect dunking snack.'
  },
  {
    name: 'Pringles Sour Cream & Onion (110g)',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Pringles',
    badge: 'Imported',
    price: 110,
    originalPrice: 125,
    rating: 4.8,
    reviewsCount: 654,
    description: 'The iconic stackable potato crisp seasoned with sour cream, onion, and herbs. Zero trans-fat.'
  },
  {
    name: 'Act II Golden Sizzle Popcorn',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Act II',
    price: 20,
    originalPrice: 25,
    rating: 4.5,
    reviewsCount: 1150,
    description: 'Instant microwaveable popcorn pack with butter seasoning. Pops in just 3 minutes.'
  },
  {
    name: 'Kurkure Masala Munch (90g)',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Kurkure',
    price: 20,
    originalPrice: 20,
    rating: 4.6,
    reviewsCount: 2240,
    description: 'Crunchy kurkure snacks with authentic spicy Indian masalas. Made of high-quality rice, corn, and gram meal.'
  },
  {
    name: 'Premium Roasted Cashews (200g)',
    imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=400&auto=format&fit=crop&q=60',
    brand: 'Blinkit Select',
    price: 189,
    originalPrice: 220,
    rating: 4.7,
    reviewsCount: 420,
    description: 'Crispy salted cashews roasted in clean environments. Perfect high-protein snack for midday cravings.'
  },

  // 43-48: Baby Care additions
  {
    name: 'Nestle Cerelac Wheat Apple (400g)',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Nestle',
    price: 260,
    originalPrice: 280,
    rating: 4.9,
    reviewsCount: 424,
    description: 'Pre-cooked infant cereal enriched with milk, wheat, and real apple flakes. Suitable for babies above 8 months.'
  },
  {
    name: 'Johnson\'s Soft Baby Powder (200g)',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Johnson\'s',
    price: 145,
    originalPrice: 165,
    rating: 4.8,
    reviewsCount: 933,
    description: 'Mild baby powder that absorbs sweat and keeps baby skin cool, dry, and smelling fresh.'
  },
  {
    name: 'Huggies Soft Wipes (80 Sheets)',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Huggies',
    badge: 'Buy 1 Get 1',
    price: 120,
    originalPrice: 180,
    rating: 4.7,
    reviewsCount: 512,
    description: 'Thick, triple-clean baby wipes containing organic Aloe Vera extracts. Alcohol-free and hypoallergenic.'
  },
  {
    name: 'Pampers Premium Pants (Medium, 34s)',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Pampers',
    badge: 'Top Rated',
    price: 549,
    originalPrice: 649,
    rating: 4.9,
    reviewsCount: 1109,
    description: 'Soft diaper pants with bubble-bed technology. Provides up to 12 hours of absorption to prevent rashes.'
  },
  {
    name: 'Baby Glass Feeding Bottle (240ml)',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Philips Avent',
    price: 399,
    originalPrice: 499,
    rating: 4.8,
    reviewsCount: 114,
    description: 'Premium heat-resistant borosilicate glass feeding bottle with anti-colic silicone nipple.'
  },
  {
    name: 'Gerber Baby Teething Biscuits',
    imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=400&auto=format&fit=crop&q=60',
    brand: 'Gerber',
    price: 140,
    originalPrice: 160,
    rating: 4.6,
    reviewsCount: 92,
    description: 'Gently baked teething wafers that dissolve easily, soothing baby\'s gums during teething phase.'
  },

  // 49-54: Milk & Dairy additions
  {
    name: 'Amul Taaza Toned Milk (1L)',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Amul',
    badge: 'Daily Needs',
    price: 54,
    originalPrice: 56,
    rating: 4.8,
    reviewsCount: 5120,
    description: 'Homogenized toned cow\'s milk. Pasteurized and packed in clean containers to keep fresh for 2 days.'
  },
  {
    name: 'Mother Dairy Fresh Curd (400g)',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Mother Dairy',
    price: 35,
    originalPrice: 40,
    rating: 4.7,
    reviewsCount: 1890,
    description: 'Thick and creamy curd set under hygienic conditions. Rich source of calcium and healthy gut bacteria.'
  },
  {
    name: 'Amul Pasteurized Butter (100g)',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Amul',
    price: 56,
    originalPrice: 58,
    rating: 4.9,
    reviewsCount: 4220,
    description: 'The iconic salted butter made of fresh milk cream. Indispensable for toast, parathas, and baking.'
  },
  {
    name: 'Epigamia Strawberry Greek Yogurt',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Epigamia',
    price: 45,
    originalPrice: 50,
    rating: 4.7,
    reviewsCount: 310,
    description: 'Thick, high-protein Greek yogurt flavored with real strawberry chunks. Zero preservatives.'
  },
  {
    name: 'Fresh Paneer Block (200g)',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Amul',
    price: 90,
    originalPrice: 100,
    rating: 4.8,
    reviewsCount: 1540,
    description: 'Soft cottage cheese paneer block. Retains moisture and softness, making it perfect for paneer butter masala.'
  },
  {
    name: 'Yakult Probiotic Drink (5 Pack)',
    imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&auto=format&fit=crop&q=60',
    brand: 'Yakult',
    price: 80,
    originalPrice: 90,
    rating: 4.9,
    reviewsCount: 654,
    description: 'Delicious probiotic milk beverage containing billions of Lactobacillus casei strain Shirota to support gut health.'
  },

  // 55: Staples
  {
    name: 'Fortune Super Basmati Rice (1kg)',
    imageUrl: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=400&auto=format&fit=crop&q=60',
    brand: 'Fortune',
    price: 110,
    originalPrice: 130,
    rating: 4.7,
    reviewsCount: 944,
    description: 'Aromatic, long-grain basmati rice. Aged to perfection to ensure non-sticky grains after cooking.'
  }
];

// Generate mockProducts and map properties correctly
export const mockProducts: ProductItem[] = Array.from({ length: 55 }, (_, idx) => {
  const p = RAW_PRODUCTS[idx] || RAW_PRODUCTS[0];
  const idNum = idx + 1;
  return {
    id: `prod_${idNum.toString().padStart(3, '0')}`,
    name: p.name,
    imageUrl: p.imageUrl,
    brand: p.brand,
    badge: p.badge,
    price: p.price,
    originalPrice: p.originalPrice,
    discountPercentage: p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : undefined,
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    description: p.description,
  };
});

// Category definition items
export const mockCategories: CategoryItem[] = [
  { id: 'cat_fruits', name: 'Fruits', imageUrl: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=100&auto=format&fit=crop&q=60', badge: 'Fresh' },
  { id: 'cat_snacks', name: 'Snacks', imageUrl: 'https://images.unsplash.com/photo-1621447509374-f4396dc1e6a8?w=100&auto=format&fit=crop&q=60', badge: 'New' },
  { id: 'cat_baby', name: 'Baby Food', imageUrl: 'https://images.unsplash.com/photo-1601004890684-d8cbf643f5f2?w=100&auto=format&fit=crop&q=60' },
  { id: 'cat_milk', name: 'Milk & Dairy', imageUrl: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=100&auto=format&fit=crop&q=60' },
  { id: 'cat_staples', name: 'Staples', imageUrl: 'https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=100&auto=format&fit=crop&q=60' },
  { id: 'cat_school', name: 'Bags', imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=100&auto=format&fit=crop&q=60' },
  { id: 'cat_writing', name: 'Pencils', imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=100&auto=format&fit=crop&q=60' },
  { id: 'cat_pool', name: 'Pool Fun', imageUrl: 'https://images.unsplash.com/photo-1519225495810-7512c696505a?w=100&auto=format&fit=crop&q=60', badge: 'Hot' },
];

// Brands definitions
export const mockBrands: BrandItem[] = [
  {
    id: 'brand_lego',
    name: 'LEGO Creator',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=300&auto=format&fit=crop&q=60',
    logoUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=100&auto=format&fit=crop&q=60',
    discountText: 'UP TO 30% OFF',
    action: { type: 'DEEP_LINK', payload: { url: '/brand/lego' } }
  },
  {
    id: 'brand_hasbro',
    name: 'Hasbro Gaming',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=300&auto=format&fit=crop&q=60',
    logoUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=100&auto=format&fit=crop&q=60',
    discountText: 'FLAT 15% OFF',
    action: { type: 'DEEP_LINK', payload: { url: '/brand/hasbro' } }
  },
  {
    id: 'brand_fisher',
    name: 'Fisher-Price',
    imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=300&auto=format&fit=crop&q=60',
    logoUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=100&auto=format&fit=crop&q=60',
    discountText: 'MIN. 20% OFF',
    action: { type: 'DEEP_LINK', payload: { url: '/brand/fisher-price' } }
  }
];

export const mockPayload: SDUIPayload = {
  campaign: 'MYSTERY_GIFT_CARNIVAL',
  theme: {
    primary: '#EF4444',
    secondary: '#F59E0B',
    accent: '#10B981',
    background: '#FFF5F5',
    borderRadius: 16,
    darkMode: false
  },
  overlay: {
    type: 'FULL_SCREEN_OVERLAY',
    animation_url: 'https://assets.mixkit.co/lotties/2345-confetti.json'
  },
  blocks: [
    {
      type: 'CAMPAIGN_HEADER',
      id: 'block_header_001',
      title: '🎪 Mystery Gift Carnival',
      subtitle: 'Unlock golden tickets & earn mystery coupons!',
      deliveryText: 'Express Delivery in 12 Mins ⚡'
    },
    {
      type: 'BANNER_HERO',
      id: 'block_banner_002',
      imageUrl: 'https://images.unsplash.com/photo-1515488042361-404e9250afef?w=800&auto=format&fit=crop&q=80',
      title: 'Mega Carnival Rewards',
      subtitle: 'Spin & win guaranteed items on orders above ₹499.',
      action: {
        type: 'APPLY_MYSTERY_GIFT_COUPON',
        payload: { code: 'MYSTERY50' }
      }
    },
    {
      type: 'CATEGORY_STRIP',
      id: 'block_categories_003',
      items: mockCategories
    },
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_trending',
      title: '🔥 Trending Now',
      themeLabel: 'Best Sellers',
      items: mockProducts.slice(0, 4)
    },
    {
      type: 'DEAL_TIMER',
      id: 'block_deal_004',
      title: '⚡ Flash Carnival Deals',
      endsAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      items: mockProducts.slice(20, 24)
    },
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_005',
      title: '🎪 Carnival Special Snacks',
      themeLabel: 'Under ₹99',
      items: mockProducts.slice(24, 30)
    },
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'block_grid_006',
      title: '⭐ Top Carnival Games',
      items: mockProducts.slice(20, 24)
    },
    {
      type: 'FEATURED_BRAND',
      id: 'block_brands_008',
      title: '🎖️ Featured Carnival Brands',
      items: mockBrands
    },
    {
      type: 'DYNAMIC_COLLECTION',
      id: 'block_collection_009',
      title: '🎒 Back to School Bundles',
      themeLabel: 'Flat 30% Off',
      items: mockProducts.slice(0, 6)
    },
    {
      type: 'PRODUCT_GRID_2X2',
      id: 'block_grid_010',
      title: '🌊 Poolside Adventures',
      items: mockProducts.slice(10, 14)
    }
  ]
};
