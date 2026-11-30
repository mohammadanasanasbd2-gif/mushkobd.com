/* ===== PRODUCTS — সব পণ্যের তথ্য এক জায়গায় =====
 * এই ফাইল প্রথমবার ডেটাবেস ভরার (seed) এবং ব্যাকএন্ড ছাড়া চালানোর জন্য।
 * ব্যাকএন্ড চালু থাকলে Admin Dashboard থেকে পণ্য বদলান — তখন data/db.json-এ সেভ হয়।
 * নতুন পণ্য: নিচের একটি { ... } ব্লক কপি করে id, নাম, দাম, ছবি বদলান।
 */
MB.data.products = [
  { id: 'fresh-250', category: 'fresh', name: { en: 'Fresh Oyster Mushroom 250g', bn: 'তাজা ঝিনুক মাশরুম ২৫০ গ্রাম' },
    price: 100, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '250g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/fresh-oyster.jpg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Fresh oyster mushroom from the Mushko BD farm.', bn: 'মুশকো বিডি খামারের তাজা ঝিনুক মাশরুম।' },
    stock: 50, active: true, featured: true, brand: 'Mushko BD', sku: 'MB-FRESH-250' },
  { id: 'fresh-500', category: 'fresh', name: { en: 'Fresh Oyster Mushroom 500g', bn: 'তাজা ঝিনুক মাশরুম ৫০০ গ্রাম' },
    price: 190, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '500g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/fresh-oyster.jpg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Fresh oyster mushroom from the Mushko BD farm.', bn: 'মুশকো বিডি খামারের তাজা ঝিনুক মাশরুম।' },
    stock: 50, active: true, featured: true, brand: 'Mushko BD', sku: 'MB-FRESH-500' },
  { id: 'fresh-1kg', category: 'fresh', name: { en: 'Fresh Oyster Mushroom 1kg', bn: 'তাজা ঝিনুক মাশরুম ১ কেজি' },
    price: 360, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '1kg',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/fresh-oyster.jpg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Fresh oyster mushroom from the Mushko BD farm.', bn: 'মুশকো বিডি খামারের তাজা ঝিনুক মাশরুম।' },
    stock: 50, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-FRESH-1KG' },
  { id: 'spawn-300', category: 'spawn', name: { en: 'Sawdust Mushroom Spawn 300g', bn: 'করাতের গুঁড়া মাশরুম স্পন ৩০০ গ্রাম' },
    price: 60, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '300g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/spawn-bag.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Sawdust-based spawn for mushroom cultivation.', bn: 'মাশরুম চাষের জন্য করাতের গুঁড়ার স্পন।' },
    stock: 30, active: true, featured: true, brand: 'Mushko BD', sku: 'MB-SPAWN-300' },
  { id: 'spawn-500', category: 'spawn', name: { en: 'Sawdust Mushroom Spawn 500g', bn: 'করাতের গুঁড়া মাশরুম স্পন ৫০০ গ্রাম' },
    price: 90, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '500g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/spawn-bag.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Sawdust-based spawn for mushroom cultivation.', bn: 'মাশরুম চাষের জন্য করাতের গুঁড়ার স্পন।' },
    stock: 30, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-SPAWN-500' },
  { id: 'spawn-800', category: 'spawn', name: { en: 'Sawdust Mushroom Spawn 800g', bn: 'করাতের গুঁড়া মাশরুম স্পন ৮০০ গ্রাম' },
    price: 130, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '800g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/spawn-bag.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Sawdust-based spawn for mushroom cultivation.', bn: 'মাশরুম চাষের জন্য করাতের গুঁড়ার স্পন।' },
    stock: 30, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-SPAWN-800' },
  { id: 'pickle-spicy', category: 'pickle', name: { en: 'Spicy Mushroom Pickle', bn: 'ঝাল মাশরুমের আচার' },
    price: 250, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '250g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/pickle-jar.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Spicy mushroom pickle.', bn: 'ঝাল মাশরুমের আচার।' },
    stock: 20, active: true, featured: true, brand: 'Mushko BD', sku: 'MB-PICKLE-SPICY' },
  { id: 'pickle-trad', category: 'pickle', name: { en: 'Traditional Mushroom Pickle', bn: 'ঐতিহ্যবাহী মাশরুমের আচার' },
    price: 250, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '250g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/pickle-jar.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Traditional mushroom pickle.', bn: 'ঐতিহ্যবাহী মাশরুমের আচার।' },
    stock: 20, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-PICKLE-TRAD' },
  { id: 'pickle-spec', category: 'pickle', name: { en: 'Special Mushroom Pickle', bn: 'স্পেশাল মাশরুমের আচার' },
    price: 280, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '250g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/pickle-jar.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Special mushroom pickle.', bn: 'স্পেশাল মাশরুমের আচার।' },
    stock: 20, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-PICKLE-SPEC' },
  { id: 'dried-oyster', category: 'dried', name: { en: 'Dried Oyster Mushroom', bn: 'শুকনো ঝিনুক মাশরুম' },
    price: 400, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '100g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/dried-mushroom.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Dried oyster mushroom.', bn: 'শুকনো ঝিনুক মাশরুম।' },
    stock: 15, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-DRIED-OYSTER' },
  { id: 'dried-premium', category: 'dried', name: { en: 'Premium Dried Mushroom', bn: 'প্রিমিয়াম শুকনো মাশরুম' },
    price: 500, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '100g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/dried-mushroom.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Premium dried mushroom.', bn: 'প্রিমিয়াম শুকনো মাশরুম।' },
    stock: 15, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-DRIED-PREMIUM' },
  { id: 'powder-pure', category: 'powder', name: { en: 'Pure Mushroom Powder', bn: 'খাঁটি মাশরুম পাউডার' },
    price: 450, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '100g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/mushroom-powder.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Pure mushroom powder.', bn: 'খাঁটি মাশরুম পাউডার।' },
    stock: 15, active: true, featured: true, brand: 'Mushko BD', sku: 'MB-POWDER-PURE' },
  { id: 'powder-premium', category: 'powder', name: { en: 'Premium Mushroom Powder', bn: 'প্রিমিয়াম মাশরুম পাউডার' },
    price: 550, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: '100g',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/mushroom-powder.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Premium mushroom powder.', bn: 'প্রিমিয়াম মাশরুম পাউডার।' },
    stock: 15, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-POWDER-PREMIUM' },
  { id: 'supply-cult', category: 'supply', name: { en: 'Mushroom Cultivation Supplies', bn: 'মাশরুম চাষের সামগ্রী' },
    price: 300, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: 'Set',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/farming-supplies.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Supplies for mushroom cultivation.', bn: 'মাশরুম চাষের সামগ্রী।' },
    stock: 10, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-SUPPLY-CULT' },
  { id: 'supply-grow', category: 'supply', name: { en: 'Mushroom Growing Materials', bn: 'মাশরুম গ্রোয়িং ম্যাটেরিয়াল' },
    price: 300, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: 'Set',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/farming-supplies.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Growing materials for mushroom farming.', bn: 'মাশরুম চাষের উপকরণ।' },
    stock: 10, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-SUPPLY-GROW' },
  { id: 'supply-other', category: 'supply', name: { en: 'Other Farming Products', bn: 'অন্যান্য চাষের পণ্য' },
    price: 300, sample: true,                      // এখানে দাম পরিবর্তন করুন (sample:true = নমুনা দাম)
    weight: 'Set',                                  // এখানে ওজন পরিবর্তন করুন
    images: ['assets/products/farming-supplies.svg'],             // এখানে ছবির path পরিবর্তন করুন
    description: { en: 'Other relevant farming products.', bn: 'অন্যান্য প্রয়োজনীয় চাষের পণ্য।' },
    stock: 10, active: true, featured: false, brand: 'Mushko BD', sku: 'MB-SUPPLY-OTHER' },
];
