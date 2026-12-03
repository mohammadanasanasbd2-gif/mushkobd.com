/* ===== ORDER DELIVERY CONFIG (Web3Forms) — Vercel/স্ট্যাটিক হোস্টিংয়ে অর্ডার ইমেইলে পাঠানোর সেটিং =====
 * ১) https://web3forms.com এ যান, আপনার ইমেইল দিন → Access Key ইমেইলে আসবে (বিনামূল্যে প্ল্যানে মাসে ২৫০টি সাবমিশন)
 * ২) নিচের web3formsKey-তে সেই key বসান। এটা গোপন পাসওয়ার্ড নয়, ব্রাউজারে থাকা স্বাভাবিক (Web3Forms নিজেই তাই বলে)।
 * এই কী খালি থাকলে এবং Node সার্ভার না থাকলে অর্ডার জমা নেওয়া হবে না, ক্রেতাকে পরিষ্কার জানানো হবে।
 * Node সার্ভার (server/) চালু থাকলে অর্ডার সেখানেই সেভ হয়, এই সেটিং লাগে না। */
window.MB = window.MB || {};
MB.orders = {
  web3formsKey: 'e77a194a-7788-42f1-90a8-c7b09a183ffc',                                   // এখানে আপনার Web3Forms Access Key বসান
  endpoint: 'https://api.web3forms.com/submit',
  subject: 'New Mushko BD order'                      // ইমেইলের বিষয়ের শুরু
};
