/* ===== PRICING CONFIG — ডেলিভারি চার্জ ===== */
MB.pricing = {
  // null = ডেলিভারি চার্জ এখনও নির্ধারিত নয় (চেকআউটে "ফোনে জানানো হবে" দেখাবে এবং মোটে যোগ হবে না)
  // সংখ্যা দিলে (যেমন 60) মোটের সাথে যোগ হবে। সার্ভারেও একই মান লাগে: server/settings.json এর deliveryCharge
  deliveryCharge: null,
  freeDeliveryOver: null   // যেমন 1500 দিলে ১৫০০ টাকার বেশি অর্ডারে ডেলিভারি ফ্রি
};
