/* ===== COURSES — কোর্সের কাঠামো =====
 * প্রতিটি কোর্সে: id, name(en/bn), description, thumbnail, category, level, planAccess(free|basic|pro), lessons[], status
 * status: 'coming-soon' | 'published' | 'draft'. 'published' না হলে কোর্স চালু হিসেবে দেখানো হয় না।
 * lessons[]: { id, title:{en,bn}, type:'article'|'video', url } — ভিডিও/লেখা তৈরি হলে এখানে যোগ করুন। এখন কোনো লেসন বানানো হয়নি।
 */
MB.data.courses = [
  { id: 'basics', name: { en: 'Mushroom Cultivation Basics', bn: 'মাশরুম চাষের মূল বিষয়' }, description: { en: 'Course content is being prepared.', bn: 'কোর্সের কনটেন্ট প্রস্তুত হচ্ছে।' }, thumbnail: 'assets/hero/hero-farm.jpg', category: 'basics', level: 'beginner', planAccess: 'free', lessons: [], status: 'coming-soon' },
  { id: 'oyster', name: { en: 'Oyster Mushroom Farming', bn: 'ঝিনুক মাশরুম চাষ' }, description: { en: 'Course content is being prepared.', bn: 'কোর্সের কনটেন্ট প্রস্তুত হচ্ছে।' }, thumbnail: 'assets/hero/hero-farm.jpg', category: 'oyster', level: 'beginner', planAccess: 'basic', lessons: [], status: 'coming-soon' },
  { id: 'commercial', name: { en: 'Commercial Mushroom Farming', bn: 'বাণিজ্যিক মাশরুম চাষ' }, description: { en: 'Course content is being prepared.', bn: 'কোর্সের কনটেন্ট প্রস্তুত হচ্ছে।' }, thumbnail: 'assets/hero/hero-farm.jpg', category: 'commercial', level: 'advanced', planAccess: 'pro', lessons: [], status: 'coming-soon' }
];
