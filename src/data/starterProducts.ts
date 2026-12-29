import heroCuratedDesk from '@/src/assets/images/hero_curated_desk_1798565057480.jpg';
import prodAmazonHeadphones from '@/src/assets/images/prod_amazon_headphones_1798565058452.jpg';
import prodAmazonDeskLamp from '@/src/assets/images/prod_amazon_desk_lamp_1798565058911.jpg';
import prodJvzooSoftware from '@/src/assets/images/prod_jvzoo_software_suite_1798565058091.jpg';
import prodAdcomboWellness from '@/src/assets/images/prod_adcombo_wellness_1798565058205.jpg';
import prodWarriorplusMic from '@/src/assets/images/prod_warriorplus_creator_kit_1798565059253.jpg';
import { ADMIN_EMAIL, type Product, type StoreSettings } from '@/src/types';

export const HERO_IMAGE_URL = heroCuratedDesk;

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  brandName: 'Homairah Select',
  heroTitle: 'Curated tools & essentials from trusted networks.',
  heroSubtitle:
    'Handpicked physical gear and digital products across Amazon, JVZoo, AdCombo, and WarriorPlus — reviewed for quality and direct merchant checkout.',
  announcement: '',
  disclosureText:
    'Transparency notice: Some links on this storefront are affiliate links. If you purchase through them, we may earn a small commission at no additional cost to you.',
  contactEmail: ADMIN_EMAIL,
};

export const STARTER_PRODUCTS: Product[] = [
  {
    id: 'starter-studio-headphones',
    title: 'QuietForm Wireless Over-Ear Headphones',
    network: 'Amazon',
    category: 'Audio & Tech',
    price: 189.0,
    originalPrice: 249.0,
    currency: '$',
    affiliateUrl: 'https://www.amazon.com/dp/B000000001?tag=homairah-20',
    imageUrl: prodAmazonHeadphones,
    summary:
      'Active noise cancellation tuned for deep focus and long travel days. Soft memory-foam cushions and 40-hour battery life make this our top audio pick for remote workspaces.',
    highlights: [
      'Up to 40 hours wireless playback on a single USB-C charge',
      'Hybrid active noise cancellation with ambient transparency mode',
      'Multipoint Bluetooth pairing for laptop and phone switching',
      'Folds flat into a compact travel case',
    ],
    rating: 4.8,
    badgeText: 'Editor Pick',
    featured: true,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
  {
    id: 'starter-architect-lamp',
    title: 'Meridian Articulated LED Desk Lamp',
    network: 'Amazon',
    category: 'Workspace',
    price: 79.0,
    originalPrice: 109.0,
    currency: '$',
    affiliateUrl: 'https://www.amazon.com/dp/B000000002?tag=homairah-20',
    imageUrl: prodAmazonDeskLamp,
    summary:
      'Precision-balanced aluminum task lamp with glare-free warm-to-daylight dimming. Designed to keep your desk illuminated through evening reading and video calls.',
    highlights: [
      '5 color temperature presets from 2700K warm to 6500K crisp daylight',
      'Zero-flicker CRI 95+ illumination reduces eye strain',
      'Three-axis counterbalanced arm with weighted steel base',
      'Touch-sensitive dimmer bar along the light head',
    ],
    rating: 4.7,
    featured: true,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
  {
    id: 'starter-jvzoo-funnel-suite',
    title: 'PageCraft AI Landing & Funnel Suite',
    network: 'JVZoo',
    category: 'Digital Software',
    price: 47.0,
    originalPrice: 97.0,
    currency: '$',
    affiliateUrl: 'https://www.jvzoo.com/',
    imageUrl: prodJvzooSoftware,
    summary:
      'All-in-one cloud builder for affiliate bridge pages, product comparisons, and opt-in funnels. Includes mobile-ready templates and commercial rights.',
    highlights: [
      'One-time launch license with no recurring monthly fee',
      '40+ conversion-tested bridge page and review templates',
      'Built-in split testing and email autoresponder integration',
      '30-day vendor refund guarantee via JVZoo',
    ],
    rating: 4.6,
    badgeText: 'Best Value',
    featured: true,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
  {
    id: 'starter-adcombo-botanical-serum',
    title: 'Verdant Botanical Recovery Serum & Cream Duo',
    network: 'AdCombo',
    category: 'Wellness & Beauty',
    price: 39.0,
    originalPrice: 68.0,
    currency: '$',
    affiliateUrl: 'https://adcombo.com/',
    imageUrl: prodAdcomboWellness,
    summary:
      'Lightweight plant-derived hydration duo formulated for daily barrier repair and calm, balanced skin. Ships worldwide through verified AdCombo fulfillment partners.',
    highlights: [
      'Cold-pressed botanical extracts free from synthetic fragrance',
      'Paired dropper serum and ceramic moisturizer jar',
      'Cash-on-delivery available in supported AdCombo regions',
      'Dermatologist-tested gentle daily routine',
    ],
    rating: 4.5,
    featured: false,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
  {
    id: 'starter-warriorplus-creator-mic',
    title: 'CreatorVoice Broadcast Kit & Launch Playbook',
    network: 'WarriorPlus',
    category: 'Creator Tools',
    price: 27.0,
    originalPrice: 67.0,
    currency: '$',
    affiliateUrl: 'https://warriorplus.com/',
    imageUrl: prodWarriorplusMic,
    summary:
      'Practical audio checklist and video-review publishing playbook tailored for affiliate marketers recording product walkthroughs, YouTube reviews, and short demos.',
    highlights: [
      'Step-by-step script frameworks for high-converting product reviews',
      'Low-budget microphone setup and room acoustic tuning guide',
      'Ready-to-use disclosure overlays and description templates',
      'Instant digital access after WarriorPlus checkout',
    ],
    rating: 4.7,
    featured: false,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
  {
    id: 'starter-warriorplus-traffic-blueprint',
    title: 'Organic Affiliate SEO & Pinterest Blueprint',
    network: 'WarriorPlus',
    category: 'Digital Guides',
    price: 19.0,
    originalPrice: 49.0,
    currency: '$',
    affiliateUrl: 'https://warriorplus.com/',
    imageUrl: '',
    summary:
      'A concise field guide covering keyword selection, evergreen review structures, and visual pinning schedules to send consistent buyer traffic without paid ads.',
    highlights: [
      '90-day content calendar for Amazon and digital offers',
      'Exact review outline that answers buyer objections clearly',
      'Compliance checklist for Amazon Associates disclosures',
      'Lifetime updates included with purchase',
    ],
    rating: 4.6,
    badgeText: 'Digital Guide',
    featured: false,
    active: true,
    ownerEmail: ADMIN_EMAIL,
    isStarterDemo: true,
  },
];

export const FIRESTORE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if false;
    }

    function isSignedIn() {
      return request.auth != null;
    }

    function isAdmin() {
      return isSignedIn()
        && request.auth.token.email_verified == true
        && request.auth.token.email.lower() == '${ADMIN_EMAIL}';
    }

    function incoming() { return request.resource.data; }
    function existing() { return resource.data; }

    function isValidId(id) {
      return id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\\\-]+$');
    }

    function isAllowedNetwork(network) {
      return network in ['Amazon', 'JVZoo', 'AdCombo', 'WarriorPlus', 'Other'];
    }

    function isAllowedCurrency(currency) {
      return currency in ['$', '৳', '€', '£'];
    }

    function isHttpsUrl(url) {
      return url is string && url.size() >= 10 && url.size() <= 1000 && url.matches('^https://.+');
    }

    function isOptionalImageUrl(url) {
      return url is string && url.size() <= 1000 && (url == '' || url.matches('^https://.+'));
    }

    function isValidHighlights(listVal) {
      return listVal is list && listVal.size() <= 8
        && (listVal.size() == 0 || (listVal[0] is string && listVal[0].size() <= 160));
    }

    function isValidProductFields(data) {
      return data.title is string && data.title.size() >= 2 && data.title.size() <= 140
        && isAllowedNetwork(data.network)
        && data.category is string && data.category.size() >= 2 && data.category.size() <= 60
        && data.price is number && data.price >= 0 && data.price <= 1000000
        && (!('originalPrice' in data) || (data.originalPrice is number && data.originalPrice >= 0 && data.originalPrice <= 1000000))
        && isAllowedCurrency(data.currency)
        && isHttpsUrl(data.affiliateUrl)
        && (!('imageUrl' in data) || isOptionalImageUrl(data.imageUrl))
        && data.summary is string && data.summary.size() >= 5 && data.summary.size() <= 800
        && isValidHighlights(data.highlights)
        && (!('rating' in data) || (data.rating is number && data.rating >= 1 && data.rating <= 5))
        && (!('badgeText' in data) || (data.badgeText is string && data.badgeText.size() <= 32))
        && data.featured is bool
        && data.active is bool
        && data.ownerEmail is string && data.ownerEmail.lower() == '${ADMIN_EMAIL}'
        && data.createdAt is timestamp
        && data.updatedAt is timestamp;
    }

    function isValidProductCreate(data) {
      return data.keys().hasAll([
          'title', 'network', 'category', 'price', 'currency',
          'affiliateUrl', 'summary', 'highlights', 'featured',
          'active', 'ownerEmail', 'createdAt', 'updatedAt'
        ])
        && data.keys().hasOnly([
          'title', 'network', 'category', 'price', 'originalPrice',
          'currency', 'affiliateUrl', 'imageUrl', 'summary',
          'highlights', 'rating', 'badgeText', 'featured',
          'active', 'ownerEmail', 'createdAt', 'updatedAt'
        ])
        && isValidProductFields(data)
        && data.createdAt == request.time
        && data.updatedAt == request.time;
    }

    function isValidSettings(data) {
      return data.keys().hasAll(['brandName', 'heroTitle', 'heroSubtitle', 'disclosureText', 'updatedAt'])
        && data.keys().hasOnly(['brandName', 'heroTitle', 'heroSubtitle', 'announcement', 'disclosureText', 'contactEmail', 'updatedAt'])
        && data.brandName is string && data.brandName.size() >= 2 && data.brandName.size() <= 60
        && data.heroTitle is string && data.heroTitle.size() >= 5 && data.heroTitle.size() <= 140
        && data.heroSubtitle is string && data.heroSubtitle.size() >= 10 && data.heroSubtitle.size() <= 360
        && (!('announcement' in data) || (data.announcement is string && data.announcement.size() <= 160))
        && data.disclosureText is string && data.disclosureText.size() >= 10 && data.disclosureText.size() <= 600
        && (!('contactEmail' in data) || (data.contactEmail is string && data.contactEmail.size() <= 120))
        && data.updatedAt is timestamp && data.updatedAt == request.time;
    }

    function isValidClick(data) {
      return data.keys().hasAll(['productId', 'productTitle', 'network', 'createdAt'])
        && data.keys().hasOnly(['productId', 'productTitle', 'network', 'createdAt'])
        && isValidId(data.productId)
        && data.productTitle is string && data.productTitle.size() >= 1 && data.productTitle.size() <= 140
        && isAllowedNetwork(data.network)
        && data.createdAt is timestamp && data.createdAt == request.time;
    }

    match /products/{productId} {
      allow get: if isValidId(productId) && (existing().active == true || isAdmin());
      allow list: if existing().active == true || isAdmin();
      allow create: if isAdmin() && isValidId(productId) && isValidProductCreate(incoming());
      allow update: if isAdmin()
        && isValidId(productId)
        && isValidProductFields(incoming())
        && incoming().createdAt == existing().createdAt
        && incoming().ownerEmail == existing().ownerEmail
        && incoming().updatedAt == request.time
        && incoming().diff(existing()).affectedKeys().hasOnly([
          'title', 'network', 'category', 'price', 'originalPrice',
          'currency', 'affiliateUrl', 'imageUrl', 'summary',
          'highlights', 'rating', 'badgeText', 'featured',
          'active', 'updatedAt'
        ]);
      allow delete: if isAdmin() && isValidId(productId);
    }

    match /settings/{settingId} {
      allow get: if settingId == 'storefront';
      allow list: if isAdmin();
      allow create, update: if isAdmin() && settingId == 'storefront' && isValidSettings(incoming());
      allow delete: if false;
    }

    match /clicks/{clickId} {
      allow get, list: if isAdmin();
      allow create: if isValidId(clickId)
        && isValidClick(incoming())
        && exists(/databases/$(database)/documents/products/$(incoming().productId))
        && get(/databases/$(database)/documents/products/$(incoming().productId)).data.active == true;
      allow update: if false;
      allow delete: if isAdmin() && isValidId(clickId);
    }
  }
}`;
