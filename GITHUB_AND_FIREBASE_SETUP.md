# Homairah Select — Firebase Security Rules & GitHub Hosting Guide

আপনার ওয়েবসাইটটি **Firebase Project (`homairah-d8341`)** এবং **GitHub Pages**-এ সম্পূর্ণ নিরাপদভাবে হোস্ট করার সহজ নির্দেশিকা নিচে দেওয়া হলো।

---

## ১. Firebase Console সেটআপ (অ্যাডমিন প্যানেল লক করা)

1. [Firebase Console](https://console.firebase.google.com/)-এ গিয়ে আপনার **`homairah-d8341`** প্রজেক্টটি ওপেন করুন।
2. **Authentication → Sign-in method**:
   - **Google** সিলেক্ট করে **Enable** করুন।
   - Support Email হিসেবে `homairahjannat3@gmail.com` দিয়ে Save করুন।
3. **Authentication → Settings → Authorized domains**:
   - **Add domain** এ ক্লিক করে আপনার GitHub Pages ডোমেইনটি যোগ করুন (যেমন: `your-username.github.io`)।
   - লোকাল টেস্টের জন্য `localhost` আগে থেকেই যুক্ত থাকে।
4. **Firestore Database**:
   - যদি এখনো ডাটাবেস তৈরি না করে থাকেন, **Create database** → Production mode → কাছাকাছি লোকেশন (যেমন `asia-southeast1` বা `us-central1`) সিলেক্ট করুন।
5. **Firestore Database → Rules**:
   - এই প্রজেক্টের `firestore.rules` ফাইলের পুরো কোড কপি করে Rules এডিটরে পেস্ট করুন এবং **Publish** করুন।
   - এই রুল অনুযায়ী শুধুমাত্র ভেরিফায়েড **`homairahjannat3@gmail.com`** অ্যাকাউন্ট থেকেই প্রোডাক্ট যোগ, সম্পাদনা, ডিলিট ও ক্লিক রিপোর্ট দেখা যাবে। অন্য কোনো ইউজার বা জিমেইল অ্যাকাউন্ট অ্যাডমিন প্যানেলে প্রবেশ করতে পারবে না।

---

## ২. অ্যাডমিন প্যানেলে লগইন করার নিয়ম

- আপনার ওয়েবসাইটের ফুটারের নিচে থাকা **Owner Sign-In / অ্যাডমিন পোর্টাল** লিংকে ক্লিক করুন অথবা সরাসরি URL-এর শেষে `#/admin` যোগ করুন (যেমন: `https://your-username.github.io/repo-name/#/admin`)।
- **Sign in with Google** বাটনে ক্লিক করে **`homairahjannat3@gmail.com`** দিয়ে লগইন করুন।
- অন্য কোনো জিমেইল দিয়ে লগইন করলে সাথে সাথে **Access Restricted** দেখাবে এবং অটোমেটিক সাইন-আউট করে দেবে।
- প্রথমবার লগইন করে **Upload Starter Items** বাটনে ক্লিক করলে ডেমো পণ্যগুলো সরাসরি Firestore-এ সেভ হয়ে যাবে। এরপর আপনি যেকোনো Amazon, JVZoo, AdCombo বা WarriorPlus প্রোডাক্ট যোগ/সম্পাদনা করতে পারবেন।

---

## ৩. GitHub Pages-এ হোস্ট করার নিয়ম

এই প্রজেক্টে আগে থেকেই GitHub Pages-এর জন্য `vite.config.ts` (`base: './'`) এবং `.github/workflows/deploy.yml` যুক্ত করা আছে।

1. প্রজেক্টটি আপনার একটি GitHub Repository-তে পুশ করুন (`main` ব্রাঞ্চে)।
2. GitHub Repository-এর **Settings → Pages** এ যান।
3. **Build and deployment → Source** থেকে **GitHub Actions** সিলেক্ট করুন।
4. কিছুক্ষণের মধ্যেই **Actions** ট্যাবে বিল্ড ও ডিপ্লয় সম্পন্ন হয়ে আপনার লাইভ ওয়েবসাইট লিংক তৈরি হবে।
5. সেই GitHub Pages ডোমেইনটি (`username.github.io`) Firebase Authentication-এর **Authorized domains** তালিকায় যোগ করতে ভুলবেন না!

---

## ৪. নিরাপত্তা নোট

- আপনার প্রদত্ত `firebaseConfig` কেবল ক্লায়েন্ট-সাইড SDK কানেকশনের জন্য ব্যবহৃত হয়; আসল নিরাপত্তা নিয়ন্ত্রণ করে **`firestore.rules`**।
- সাইটটি সবার জন্য পাবলিক করার আগে `firestore.rules` একবার যাচাই করে নিন।
