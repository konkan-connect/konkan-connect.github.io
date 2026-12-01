"use strict";
/* Business types: 10 main categories, each with sub-categories (docs/designs/konkan-next-round.md, step 2).
   Loaded before the main script in index.html. Keep the keys in step with supabase/migrations/0015_categories.sql.
   Marathi names are a first draft: have a Marathi reader check them. */

const CATS_ALL = [
  { k:'hotel', en:'Hotels & Homestays', mr:'हॉटेल व होमस्टे', icon:'bed', color:'#3D50D9', on:'#FFFFFF' },
  { k:'tours', en:'Tours & Trekking', mr:'पर्यटन व ट्रेकिंग', icon:'compass', color:'#9B1C4A', on:'#FFFFFF' },
  { k:'food', en:'Restaurants & Khanaval', mr:'रेस्टॉरंट व खानावळ', icon:'bowl', color:'#E04A2F', on:'#FFFFFF' },
  { k:'goods', en:'Goods & Stores', mr:'दुकाने व वस्तू', icon:'cart', color:'#2E9447', on:'#FFFFFF' },
  { k:'services', en:'Services', mr:'सेवा', icon:'wrench', color:'#64748B', on:'#FFFFFF' },
  { k:'fruits', en:'Fruits & Vegetables', mr:'फळे व भाज्या', icon:'mango', color:'#DB7C00', on:'#FFFFFF' },
  { k:'cars', en:'Car & Auto', mr:'गाडी व रिक्षा', icon:'car', color:'#E5B700', on:'#1F1A00' },
  { k:'medical', en:'Clinics & Medical', mr:'दवाखाने व मेडिकल', icon:'medical', color:'#0284C7', on:'#FFFFFF', hidden: true },
  { k:'programs', en:'Programs & Mandals', mr:'कार्यक्रम व मंडळे', icon:'music', color:'#A21CAF', on:'#FFFFFF' },
  { k:'property', en:'Property Rent & Sale', mr:'मालमत्ता भाडे व विक्री', icon:'home', color:'#8A5A2E', on:'#FFFFFF' },
];
// Clinics and Property were hidden on 27 Oct 2026 (Razorpay) and shown again on 1 Nov 2026 (owner: "unhide the boxes which
// were hidden"). Clinics hidden again on 3 Nov 2026 (owner: "hide clinic tab"); Property stays. Add `hidden: true` to a line above to hide a box again; it stays in the database either way.
const CATS = CATS_ALL.filter(c => !c.hidden);
const CAT = Object.fromEntries(CATS_ALL.map(c => [c.k, c]));

// The 14 types used before this round. Old rows and old saved links are read as the new type.
const OLD_CAT = { kirana: 'goods', toys: 'goods', fish: 'goods', hardware: 'goods', mango: 'fruits', taxi: 'cars', repairs: 'services', tailor: 'services', events: 'services', culture: 'programs' };
const catKey = k => CAT[k] ? k : (OLD_CAT[k] || 'goods');

// Words people type for each main category (English, Marathi, common spellings). A trailing * marks a weak word.
const CAT_WORDS = {
  hotel: ['hotel', 'lodge', 'lodging', 'homestay', 'home stay', 'stay*', 'room*', 'resort', 'cottage', 'guest house', 'dormitory', 'dharamshala', 'हॉटेल', 'होमस्टे', 'लॉज', 'रूम', 'निवास'],
  tours: ['tour', 'package', 'tour package', 'trip', 'sightseeing', 'guide', 'darshan', 'scuba', 'snorkelling', 'snorkeling', 'boat ride', 'dolphin', 'trek', 'trekking', 'kayak', 'kayaking', 'camping', 'paragliding', 'water sports', 'पर्यटन', 'टूर', 'सहल', 'पॅकेज', 'ट्रेकिंग'],
  food: ['restaurant', 'food', 'khanaval', 'khanawal', 'thali', 'dhaba', 'mess', 'lunch', 'dinner', 'breakfast', 'misal', 'modak', 'vada pav', 'cafe', 'bakery', 'malvani', 'खानावळ', 'जेवण', 'रेस्टॉरंट', 'थाळी'],
  goods: ['kirana', 'grocery', 'groceries', 'general store', 'provision', 'store*', 'shop*', 'supermarket', 'toy', 'gift', 'khelni', 'fish', 'seafood', 'surmai', 'pomfret', 'paplet', 'prawn', 'bangda', 'machhi', 'hardware', 'cement', 'paint', 'building material', 'pipe', 'stationery', 'किराणा', 'दुकान*', 'खेळणी', 'भेटवस्तू', 'मासे', 'मच्छी', 'सुरमई', 'कोळंबी', 'हार्डवेअर', 'सिमेंट'],
  services: ['repair', 'mechanic', 'garage*', 'electrician', 'plumber', 'carpenter', 'painter', 'mason', 'builder', 'contractor', 'tailor', 'stitching', 'boutique', 'salon', 'parlour', 'parlor', 'haircut', 'barber', 'catering', 'caterer', 'mandap', 'decoration', 'decorator', 'event*', 'wedding', 'photographer', 'laundry', 'mobile repair', 'दुरुस्ती', 'इलेक्ट्रिशियन', 'प्लंबर', 'सुतार', 'गवंडी', 'शिंपी', 'टेलर', 'सलून', 'पार्लर', 'केटरिंग', 'मंडप', 'लग्न', 'सजावट'],
  fruits: ['mango', 'hapus', 'alphonso', 'kaju', 'cashew', 'kokum', 'amba', 'coconut', 'nariyal', 'banana', 'jackfruit', 'phanas', 'fruit', 'fruits', 'vegetable', 'vegetables', 'bhaji', 'आंबा', 'हापूस', 'काजू', 'कोकम', 'नारळ', 'फणस', 'फळे', 'भाज्या', 'भाजी'],
  cars: ['taxi', 'cab', 'rickshaw', 'auto', 'tempo', 'tumtum', 'tum tum', 'pickup*', 'car rental', 'bike rental', 'scooter rental', 'driver', 'टॅक्सी', 'रिक्षा', 'गाडी', 'टमटम'],
  medical: ['doctor', 'clinic', 'hospital', 'medical', 'medicine', 'chemist', 'pharmacy', 'dentist', 'ayurveda', 'vaidya', 'ambulance', 'डॉक्टर', 'दवाखाना', 'औषध', 'मेडिकल', 'वैद्य'],
  programs: ['bhajan', 'kirtan', 'kirtankar', 'mandal*', 'mahila mandal', 'ladies mandal', 'haldi kunku', 'mangalagaur', 'fugdi', 'jakhadi', 'dindi', 'pravachan', 'natak', 'dashavatar', 'dhol tasha', 'programme', 'program', 'भजन', 'कीर्तन', 'महिला मंडळ', 'मंडळ*', 'मंगळागौर', 'हळदीकुंकू', 'नाटक', 'दशावतार'],
  property: ['property', 'flat', 'house', 'rent', 'rental', 'sale', 'plot', 'land', 'farmhouse', 'bungalow', 'room for rent', 'घर', 'जमीन', 'भाडे', 'भाड्याने', 'प्लॉट', 'फ्लॅट'],
};

// Sub-categories: [key, English, Marathi, extra search words]. A seller who finds none can type their own.
const SUBS = {
  hotel: [
    ['hotel', 'Hotel', 'हॉटेल', 'lodge lodging'],
    ['homestay', 'Homestay', 'होमस्टे', 'home stay family stay'],
    ['resort', 'Resort', 'रिसॉर्ट', ''],
    ['beach-cottage', 'Beach cottage & hut', 'बीच कॉटेज', 'cottage hut sea facing'],
    ['agro-tourism', 'Agro tourism & farm stay', 'कृषी पर्यटन', 'farm stay mango orchard'],
    ['dharamshala', 'Dharamshala & dormitory', 'धर्मशाळा', 'dormitory bhakta niwas'],
  ],
  tours: [
    ['trekking', 'Trekking & hiking', 'ट्रेकिंग', 'trek hike fort trek'],
    ['kayaking', 'Kayaking', 'कयाकिंग', 'kayak'],
    ['scuba', 'Scuba & snorkelling', 'स्कूबा व स्नॉर्कलिंग', 'scuba diving snorkeling'],
    ['water-sports', 'Water sports', 'वॉटर स्पोर्ट्स', 'jet ski banana ride parasailing'],
    ['boat-ride', 'Boat ride & dolphin trip', 'बोट सफर व डॉल्फिन', 'boating dolphin'],
    ['tour-package', 'Tour package', 'टूर पॅकेज', 'package holiday trip'],
    ['local-guide', 'Local guide', 'स्थानिक गाईड', 'guide'],
    ['temple-tour', 'Temple & darshan tour', 'देवदर्शन सहल', 'darshan pilgrimage'],
    ['camping', 'Camping & adventure', 'कॅम्पिंग', 'tent adventure paragliding'],
    ['fishing-trip', 'Fishing trip', 'मासेमारी सहल', 'fishing'],
  ],
  food: [
    ['restaurant', 'Restaurant', 'रेस्टॉरंट', ''],
    ['khanaval', 'Khanaval & mess', 'खानावळ', 'mess thali home food'],
    ['malvani', 'Malvani & seafood', 'मालवणी व सीफूड', 'fish thali seafood'],
    ['veg-thali', 'Veg thali', 'शाकाहारी थाळी', 'vegetarian'],
    ['snacks', 'Snacks & vada pav', 'नाश्ता व वडापाव', 'misal tea stall'],
    ['cafe', 'Cafe & juice', 'कॅफे व ज्यूस', 'coffee sol kadhi'],
    ['bakery', 'Bakery & sweets', 'बेकरी व मिठाई', 'mithai sweet shop'],
  ],
  goods: [
    ['kirana', 'Kirana & general store', 'किराणा दुकान', 'grocery provision'],
    ['food-stall', 'Food stall & local seller', 'खाद्य स्टॉल', 'stall hawker local people selling'],
    ['fish', 'Fish & seafood', 'मासे व सीफूड', 'surmai pomfret prawn'],
    ['meat', 'Chicken & mutton', 'चिकन व मटण', 'meat'],
    ['konkan-products', 'Kaju, kokum & Maharashtra products', 'काजू, कोकम व महाराष्ट्र मेवा', 'cashew pickle papad spices'],
    ['toys-gifts', 'Toys & gifts', 'खेळणी व भेटवस्तू', 'toy gift'],
    ['hardware', 'Hardware & building material', 'हार्डवेअर व बांधकाम साहित्य', 'cement paint pipe sand'],
    ['clothes', 'Clothes & footwear', 'कपडे व चप्पल', 'garments saree'],
    ['mobile-electronics', 'Mobile & electronics', 'मोबाईल व इलेक्ट्रॉनिक्स', 'tv fridge'],
    ['farm-supplies', 'Farm & garden supplies', 'शेती साहित्य', 'seeds fertiliser plants nursery'],
    ['stationery', 'Stationery & books', 'स्टेशनरी व पुस्तके', ''],
  ],
  services: [
    ['electrician', 'Electrician', 'इलेक्ट्रिशियन', 'wiring'],
    ['plumber', 'Plumber', 'प्लंबर', 'pipe tap'],
    ['builder', 'Builder & contractor', 'बिल्डर व कंत्राटदार', 'construction'],
    ['mason', 'Mason & laborer', 'गवंडी व मजूर', 'labour'],
    ['carpenter', 'Carpenter', 'सुतार', 'furniture'],
    ['painter', 'Painter', 'रंगारी', 'painting'],
    ['repair', 'Repair (mobile, appliance, AC)', 'दुरुस्ती', 'mobile repair ac fridge washing machine'],
    ['tailor', 'Tailor & boutique', 'शिंपी व बुटीक', 'stitching'],
    ['salon', 'Salon & beauty parlour', 'सलून व ब्युटी पार्लर', 'parlour haircut barber'],
    ['catering', 'Catering', 'केटरिंग', 'caterer cook'],
    ['event-decor', 'Mandap, sound & decoration', 'मंडप, साउंड व सजावट', 'decorator wedding lights'],
    ['photographer', 'Photographer & videographer', 'फोटोग्राफर', 'photo video'],
    ['agent', 'Agent & broker', 'एजंट', 'broker'],
    ['tutor', 'Tutor & classes', 'शिकवणी वर्ग', 'tuition coaching'],
    ['cyber-cafe', 'Cyber cafe & printing', 'सायबर कॅफे व प्रिंटिंग', 'xerox online form'],
    ['cleaning', 'Cleaning & pest control', 'सफाई व कीटक नियंत्रण', 'laundry'],
  ],
  fruits: [
    ['mango', 'Mango (Hapus)', 'हापूस आंबा', 'alphonso amba'],
    ['cashew-kokum', 'Kaju & kokum', 'काजू व कोकम', 'cashew'],
    ['coconut', 'Coconut', 'नारळ', 'tender coconut'],
    ['jackfruit', 'Jackfruit & banana', 'फणस व केळी', 'phanas'],
    ['vegetables', 'Vegetables', 'भाज्या', 'bhaji'],
    ['fruits', 'Other fruits', 'इतर फळे', 'fruit'],
  ],
  cars: [
    ['taxi', 'Taxi & cab', 'टॅक्सी', 'cab car'],
    ['auto', 'Auto rickshaw', 'रिक्षा', 'rickshaw'],
    ['tumtum', 'Tumtum & six-seater', 'टमटम', 'tum tum'],
    ['tempo-traveller', 'Tempo traveller & bus', 'टेम्पो ट्रॅव्हलर व बस', 'bus group'],
    ['rental', 'Car & bike rental', 'भाड्याची गाडी', 'self drive scooter'],
    ['pickup', 'Pickup & goods transport', 'मालवाहतूक', 'tempo truck'],
    ['driver', 'Driver', 'ड्रायव्हर', ''],
    ['vehicle-repair', 'Garage & vehicle repair', 'गॅरेज', 'mechanic tyre puncture'],
  ],
  medical: [
    ['doctor', 'Doctor', 'डॉक्टर', 'physician'],
    ['clinic', 'Clinic', 'दवाखाना', ''],
    ['hospital', 'Hospital', 'हॉस्पिटल', ''],
    ['medical-store', 'Medicine store', 'मेडिकल स्टोअर', 'chemist pharmacy'],
    ['dentist', 'Dentist', 'दंतवैद्य', 'dental'],
    ['ayurveda', 'Ayurveda & vaidya', 'आयुर्वेद व वैद्य', ''],
    ['lab', 'Pathology lab', 'पॅथॉलॉजी लॅब', 'test blood'],
    ['vet', 'Animal doctor', 'पशुवैद्य', 'veterinary'],
    ['ambulance', 'Ambulance', 'रुग्णवाहिका', ''],
  ],
  programs: [
    ['bhajan', 'Bhajan mandal', 'भजन मंडळ', 'bhajani'],
    ['kirtan', 'Kirtan & pravachan', 'कीर्तन व प्रवचन', 'kirtankar'],
    ['mahila-mandal', 'Mahila mandal', 'महिला मंडळ', 'ladies haldi kunku mangalagaur'],
    ['natak', 'Natak & drama', 'नाटक', 'theatre'],
    ['dashavatar', 'Dashavatar & folk art', 'दशावतार', 'folk jakhadi fugdi'],
    ['band', 'Band & dhol-tasha', 'बँड व ढोल-ताशा', 'dhol tasha pathak'],
    ['festival', 'Festival & puja programme', 'उत्सव व पूजा', 'ganpati navratri'],
    ['entertainer', 'Singer & entertainer', 'गायक व कलाकार', 'orchestra music'],
  ],
  property: [
    ['house-rent', 'House & flat for rent', 'घर भाड्याने', 'rental flat'],
    ['house-sale', 'House & flat for sale', 'घर विक्रीसाठी', 'buy flat'],
    ['land-sale', 'Land & plot for sale', 'जमीन व प्लॉट विक्रीसाठी', 'plot farm land'],
    ['farmhouse', 'Farmhouse & bungalow', 'फार्महाउस व बंगला', 'bungalow villa'],
    ['commercial', 'Shop & office', 'दुकान व ऑफिस गाळा', 'gala commercial'],
    ['room-rent', 'Room & PG', 'खोली भाड्याने', 'pg paying guest'],
    ['property-agent', 'Property agent', 'प्रॉपर्टी एजंट', 'broker'],
  ],
};
const SUB_BY_KEY = {};
Object.entries(SUBS).forEach(([cat, list]) => list.forEach(([k, en, mr, words]) => { SUB_BY_KEY[k] = { k, cat, en, mr, words }; }));

// A listing stores either one of the keys above or the words its seller typed.
const subLabel = (sub, lang) => !sub ? '' : SUB_BY_KEY[sub] ? (lang === 'mr' ? SUB_BY_KEY[sub].mr : SUB_BY_KEY[sub].en) : sub;
