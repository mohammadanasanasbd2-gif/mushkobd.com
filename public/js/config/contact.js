/* ===== CONTACT & SOCIAL CONFIG — সব যোগাযোগের তথ্য শুধু এই একটি ফাইলে =====
 * ওয়েবসাইট (header, footer, checkout, contact page, WhatsApp বাটন) এবং সার্ভার (অর্ডার নোটিফিকেশন) দুজনেই এই ফাইল পড়ে।
 * তাই এখানে বদলালেই সব জায়গায় বদলে যায়। বদলানোর পর সার্ভার আবার চালু করুন। */
window.MB = window.MB || {};
MB.contact = {
  email: 'mushkobd@gmail.com',        // ⚠ আপনার দেওয়া ঠিকানা হুবহু বসানো। "gmail.com" সম্ভবত "gmail.com" হবে — ভুল হলে এখানে ঠিক করুন 
  phone: '01330494527',              // স্থানীয় ফরম্যাট
  whatsapp: '8801330494527',         // আন্তর্জাতিক ফরম্যাট, + ও শুরুর 0 ছাড়া (wa.me লিংকের জন্য)
  facebook: 'https://www.facebook.com/profile.php?id=61563679961359',
  youtube: 'https://www.youtube.com/@Mushkobd',
  address: { en: 'Saral, Ward No. 4, Paschim Kahargola, Banshkhali, Chattogram, Bangladesh',
             bn: 'সরল, ওয়ার্ড নং ৪, পশ্চিম কাহারগোলা, বাঁশখালী, চট্টগ্রাম, বাংলাদেশ' }
};
MB.contact.phoneIntl = '+880' + MB.contact.phone.replace(/^0/, '');   // +8801330494527 (tel: লিংকের জন্য)
MB.contact.phones = [MB.contact.phoneIntl];                           // পুরোনো কোডের সাথে সামঞ্জস্য
MB.contact.waUrl = 'https://wa.me/' + MB.contact.whatsapp;
