
"use strict";
/* ================= data ================= */
const STATIONS = [
  // key, en, mr, district, lat, lng, pincode, coastal, gaons [name, east-km, north-km]
  ['alibag','Alibag','अलिबाग','Raigad',18.6414,72.8722,'402201',1,[['Alibag Town',0,0],['Nagaon',-.6,-4],['Kihim',-.3,6],['Varsoli',-.5,2],['Chaul',.4,-8],['Kashid',3,-22,1]]],
  ['roha','Roha','रोहा','Raigad',18.4378,73.1192,'402109',0,[['Roha Town',0,0],['Kolad',6,-4],['Dhatav',2,3]]],
  ['mangaon','Mangaon','माणगाव','Raigad',18.2333,73.2833,'402104',0,[['Mangaon Town',0,0],['Indapur',-3,6],['Goregaon',4,-6]]],
  ['mahad','Mahad','महाड','Raigad',18.0833,73.4167,'402301',0,[['Mahad Town',0,0],['Birwadi',3,-2],['Nate',-4,1]]],
  ['shrivardhan','Shrivardhan','श्रीवर्धन','Raigad',18.0333,73.0167,'402110',1,[['Shrivardhan Town',0,0],['Harihareshwar',.5,-6],['Diveagar',.8,7]]],
  ['khed','Khed','खेड','Ratnagiri',17.7196,73.3964,'415709',0,[['Khed Town',0,0],['Bharne',3,-2],['Lote',-4,6]]],
  ['dapoli','Dapoli','दापोली','Ratnagiri',17.7593,73.1858,'415712',1,[['Dapoli Town',0,0],['Harnai',-6.4,-1.5],['Murud',-5.6,-4],['Karde',-5.8,3],['Ladghar',-6.2,-6],['Anjarle',-9.8,9.5,1]]],
  ['chiplun','Chiplun','चिपळूण','Ratnagiri',17.5319,73.5151,'415605',0,[['Chiplun City',0,0],['Bahadurshekh',1.2,1.6],['Kherdi',2,-1],['Sawarde',-2,-10]]],
  ['sangameshwar','Sangameshwar','संगमेश्वर','Ratnagiri',17.1856,73.5528,'415611',0,[['Sangameshwar',0,0],['Devrukh',-4,5]]],
  ['ratnagiri','Ratnagiri','रत्नागिरी','Ratnagiri',16.9902,73.3120,'415612',1,[['Ratnagiri City',0,0],['Mirkarwada',-1.4,.5],['Bhatye',-1.2,-2.5],['Nachane',2.5,1.5],['Kuwarbav',4,2.5],['Aare-Ware',-2.3,8.9,1],['Ganeshgule',.6,-10,1]]],
  ['ganpatipule','Ganpatipule','गणपतीपुळे','Ratnagiri',17.1447,73.2665,'415615',1,[['Ganpatipule',0,0],['Malgund',.5,-1.5],['Nevare',2,2],['Jaigad',-4.8,17,1]]],
  ['rajapur','Rajapur','राजापूर','Ratnagiri',16.6544,73.5181,'416702',0,[['Rajapur Town',0,0],['Pachal',4,1],['Jaitapur',-9,-2]]],
  ['devgad','Devgad','देवगड','Sindhudurg',16.3833,73.3833,'416613',1,[['Devgad Town',0,0],['Jamsande',1.6,.8],['Kunkeshwar',-.2,-5],['Vijaydurg',-5.7,19.6,1]]],
  ['kankavli','Kankavli','कणकवली','Sindhudurg',16.2659,73.7106,'416602',0,[['Kankavli Town',0,0],['Kalmath',1.5,1],['Varavade',-2,-1.2]]],
  ['kudal','Kudal','कुडाळ','Sindhudurg',16.0107,73.6880,'416520',0,[['Kudal Town',0,0],['Pinguli',1.5,-1],['Oros',2,5],['Zarap',-3,-4],['Nerur',-4,2],['Nivati',-18.8,-7.2,1],['Bhogwe',-18.2,-5.4,1]]],
  ['malvan','Malvan','मालवण','Sindhudurg',16.0598,73.4686,'416606',1,[['Malvan Town',0,0],['Dandi',-.5,.6],['Tarkarli',.4,-5],['Devbag',.3,-8],['Chivla',-.2,1.8],['Achara',-1,15,1]]],
  ['vengurla','Vengurla','वेंगुर्ला','Sindhudurg',15.8667,73.6333,'416516',1,[['Vengurla Town',0,0],['Ubhadanda',-.5,1],['Shiroda',1.2,-9]]],
  ['sawantwadi','Sawantwadi','सावंतवाडी','Sindhudurg',15.9050,73.8213,'416510',0,[['Sawantwadi Town',0,0],['Charathe',1,1.3],['Majgaon',-1.5,-1],['Insuli',4,-6],['Amboli',18,6]]],
  ['pernem','Pernem','पेडणे','Goa',15.709,73.8168,'403512',1,[['Pernem Town',0,0],['Arambol',-11.9,-2.3,1],['Mandrem',-10.4,-6,1],['Morjim',-8.7,-8.8,1],['Ashwem',-10.4,-7.6,1],['Querim (Keri)',-12.2,0.6,1],['Tiracol',-13.7,1.7,1]]],
  ['thivim','Thivim','थिवी','Goa',15.6295,73.877,'403502',1,[['Mapusa',-7.2,-4.3],['Siolim',-11.9,-0.3],['Assagao',-11.2,-3.5],['Anjuna',-14.5,-4.9,1],['Vagator',-14.6,-3.4,1],['Baga',-13.2,-7.8,1],['Calangute',-12,-9.3,1],['Candolim',-11.9,-12.1,1]]],
  ['karmali','Karmali','करमळी','Goa',15.4905,73.9246,'403402',1,[['Old Goa',-1.4,1.3],['Panaji',-10.3,0.9],['Ribandar',-6.3,1.4],['Divar',-1.8,3.8],['Miramar',-12.4,-0.9,1],['Dona Paula',-13,-4.4,1],['Ponda',9.2,-9.6]]],
  ['madgaon','Madgaon','मडगाव','Goa',15.2673,73.9703,'403601',1,[['Margao',-1.3,0.6],['Colva',-5.4,1.1,1],['Benaulim',-4.6,-0.8,1],['Varca',-2.9,-4,1],['Betalbatim',-5.4,3.7,1],['Majorda',-6.4,5.1,1],['Cavelossim',-2.6,-9.1,1],['Vasco da Gama',-16.9,14.5]]],
  ['canacona','Canacona','काणकोण','Goa',15.0068,74.0395,'403702',1,[['Canacona (Chaudi)',0,0],['Palolem',-1.9,0.7,1],['Patnem',-0.3,-0.9,1],['Agonda',-5.5,3.8,1],['Galgibaga',3,-3.9,1],['Cabo de Rama',-12.7,9,1]]],
  // Maharashtra hub towns (tools/import_research.py; researched and checked from Wikidata, OpenStreetMap, India Post)
  ['mumbai','Mumbai','मुंबई','Mumbai City',18.9333,72.8345,'400001',1,[['Mumbai Town',0,0],['Colaba',-0.9,-2,1],['Fort',0,0],['Kalbadevi',-0.7,1.8],['Girgaon',-1.7,2.3,1],['Malabar Hill',-3.3,2.8,1],['Byculla',-0.2,4.8]]],
  ['dadar','Dadar','दादर','Mumbai City',19.0210,72.8410,'400014',1,[['Dadar Town',0,0],['Prabhadevi',-1.4,-0.7],['Worli',-2.4,-1,1],['Mahim',-0.1,2.4,1],['Parel',0.2,-1.4],['Sewri',1.4,-2.2,1],['Matunga',1,0.7]]],
  ['bandra','Bandra','वांद्रे','Mumbai Suburban',19.0544,72.8406,'400050',1,[['Bandra Town',0,0],['Khar Danda',-1.7,2.4,1],['Pali Hill',-1.4,1.2],['Kalanagar',0.8,0],['Santacruz West',-0.3,3.3]]],
  ['andheri','Andheri','अंधेरी','Mumbai Suburban',19.1192,72.8469,'400053',1,[['Andheri Town',0,0],['Juhu',-2,-1.3,1],['Versova',-3,1.3,1],['Vile Parle',-0.3,-2.1],['Jogeshwari',0.2,1.9]]],
  ['borivali','Borivali','बोरिवली','Mumbai Suburban',19.2300,72.8600,'400091',1,[['Borivali Town',0,0],['Kandivali',-0.9,-2.9],['Malad',-1.2,-4.8],['Dahisar East',0.4,2.1],['Gorai',-8.2,1.2,1]]],
  ['thane','Thane','ठाणे','Thane',19.1972,72.9722,'400601',0,[['Thane Town',0,0],['Kalwa',2.7,-0.1],['Majiwada',1.9,1.4],['Upvan (Shivai Nagar)',-1.7,2.7]]],
  ['kalyan','Kalyan','कल्याण','Thane',19.2400,73.1300,'421301',0,[['Kalyan Town',0,0],['Titwala',9.8,6.5],['Dombivli',-4.6,-2.4],['Ulhasnagar',2.1,-2.6],['Badlapur',13.9,-10]]],
  ['bhiwandi','Bhiwandi','भिवंडी','Thane',19.3000,73.0667,'421302',0,[['Bhiwandi Town',0,0],['Vajreshwari',-4.1,20.8],['Padgha',12.2,7.4],['Anjur',-2.1,-9.9],['Kalher',-5.7,-6.2]]],
  ['shahapur','Shahapur','शहापूर','Thane',19.4500,73.3300,'421601',0,[['Shahapur Town',0,0],['Asangaon',-2.3,-1.2],['Vashind',-6.6,-3.7],['Khardi',5.4,15.1],['Kasara',14.9,21.8]]],
  ['murbad','Murbad','मुरबाड','Thane',19.2571,73.3907,'421401',0,[['Murbad Town',0,0],['Mhasa',6,-9.9],['Saralgaon',10.8,3.3],['Dhasai',21.8,1]]],
  ['palghar','Palghar','पालघर','Palghar',19.6980,72.7725,'401404',0,[['Palghar Town',0,0],['Satpati',-7,2.7,1],['Shirgaon',-6,-0.1,1],['Mahim',-5.5,-5.7,1],['Boisar',-1.2,11.1],['Manor',14.4,2.7]]],
  ['vasai','Vasai','वसई','Palghar',19.3428,72.8054,'401201',1,[['Vasai Town',0,0],['Virar',0.7,11.8],['Navghar-Manikpur',1.9,4.2],['Bhuigaon',-3.3,4.5,1],['Agashi',-3,13.2],['Arnala',-6.2,12.9,1]]],
  ['dahanu','Dahanu','डहाणू','Palghar',19.9887,72.7338,'401601',1,[['Dahanu Town',0,0],['Dahanu Road',1,0.3],['Gholvad',-0.5,10.8],['Bordi',0.6,14.1,1],['Vangaon',3,-11.6],['Talasari',19.1,14.8]]],
  ['jawhar','Jawhar','जव्हार','Palghar',19.9125,73.2252,'401603',0,[['Jawhar Town',0,0],['Jamsar',1.2,6.3],['Hiradpada',-0.1,9.4],['Mokhada',12.1,2.5],['Vikramgad',-13.6,-12.8]]],
  ['panvel','Panvel','पनवेल','Raigad',18.9895,73.1222,'410206',0,[['Panvel Town',0,0],['New Panvel',0.2,1.1],['Kharghar',-5.1,7],['Kamothe',-2.7,3],['Kalamboli',-2,5.1],['Taloja',-3.2,9.5]]],
  ['karjat','Karjat','कर्जत','Raigad',18.9128,73.3228,'410201',0,[['Karjat Town',0,0],['Neral',-0.5,12.6],['Bhivpuri Road',0.9,6.4],['Kadav',5.4,5.5],['Kashele',10.3,10.8]]],
  ['guhagar','Guhagar','गुहागर','Ratnagiri',17.4838,73.1911,'415703',1,[['Guhagar Town',0,0],['Velneshwar',2.4,-11.5,1],['Hedavi',4.1,-13.7,1],['Palshet',1.7,-5,1],['Shringartali',7.5,0.8],['Anjanvel',-3.6,9.1,1],['Veldur',-2.2,10.2,1]]],
  ['sindhudurgnagari','Sindhudurgnagari (Oros)','सिंधुदुर्गनगरी (ओरोस)','Sindhudurg',16.1089,73.6908,'416812',0,[['Sindhudurgnagari (Oros) Town',0,0],['Oros',1.8,0.8],['Kasal',-1,5.1],['Osargaon',1,9.1],['Kusbe',5.9,5.3],['Talgaon',-2.6,-2.9]]],
  ['vaibhavwadi','Vaibhavwadi','वैभववाडी','Sindhudurg',16.4964,73.7458,'416810',0,[['Vaibhavwadi Town',0,0],['Sangulwadi',3.9,-2.4],['Sadure',8.1,-3.5],['Karul',6.8,1.4],['Kharepatan',-13.6,6.9]]],
  ['pune','Pune','पुणे','Pune',18.5214,73.8545,'411001',0,[['Pune Town',0,0],['Kothrud',-5.2,-1.6],['Hadapsar',8.8,-2.3],['Aundh',-4.7,4.5],['Katraj',0.2,-7.5],['Hinjawadi',-12.3,7.9],['Pimpri',-5.5,11.2]]],
  ['lonavala','Lonavala','लोणावळा','Pune',18.7549,73.4017,'410401',0,[['Lonavala Town',0,0],['Khandala',-2.6,-0],['Karla',8.3,0.5],['Malavli',8.4,-0.8],['Kamshet',16.4,0.9]]],
  ['baramati','Baramati','बारामती','Pune',18.1479,74.5734,'413102',0,[['Baramati Town',0,0],['Morgaon',-27.1,14.3],['Supe',-20.7,20.7],['Pandare',-11.8,-0.9],['Malegaon',-6.6,-1.6],['Bhigwan',19.2,16.6]]],
  ['junnar','Junnar','जुन्नर','Pune',19.2094,73.8772,'410502',0,[['Junnar Town',0,0],['Narayangaon',10.1,-9.9],['Otur',10.9,6],['Ozar',8.8,-2.4],['Belsar',-6.5,-2.4]]],
  ['jejuri','Jejuri','जेजुरी','Pune',18.2769,74.1602,'412303',0,[['Jejuri Town',0,0],['Saswad',-13.8,7.5],['Nira',5.7,-19.5],['Narayanpur',-19.6,2.7],['Morgaon',16.5,0]]],
  ['satara','Satara','सातारा','Satara',17.6883,74.0042,'415001',0,[['Satara Town',0,0],['Shahupuri',-2.4,0.7],['Godoli',1.1,-1.4],['Sangam Mahuli',4.7,0.2],['Karanje Turf',-1.6,0.8],['Limb',1,11.1]]],
  ['karad','Karad','कराड','Satara',17.2852,74.1822,'415110',0,[['Karad Town',0,0],['Malkapur',-0.9,-2.9],['Tembhu',5,-0.2],['Jakhinwadi (Agashiv)',-3.2,-5.5]]],
  ['wai','Wai','वाई','Satara',17.9520,73.8913,'412803',0,[['Wai Town',0,0],['Dhom',-7.3,3.6],['Bavdhan',0.5,-4.3],['Kavathe',9,-1],['Bhuinj',8.4,-7.6]]],
  ['mahabaleshwar','Mahabaleshwar','महाबळेश्वर','Satara',17.9243,73.6576,'412806',0,[['Mahabaleshwar Town',0,0],['Panchgani',15,-0],['Kshetra Mahabaleshwar',0.6,4.4],['Bhilar',11.1,-1.2],['Tapola',9,-17.7]]],
  ['phaltan','Phaltan','फलटण','Satara',17.9908,74.4299,'415523',0,[['Phaltan Town',0,0],['Sakharwadi',-10,7.2],['Jinti',-4.7,8.3],['Girvi',2.2,-11.8],['Taradgaon',-19.3,4.2]]],
  ['sangli','Sangli','सांगली','Sangli',16.8667,74.5667,'416416',0,[['Sangli Town',0,0],['Kupwad',5.9,0.3],['Madhavnagar',2.1,1.1],['Budhgaon',3.5,4.6],['Haripur',-3.1,-2.1]]],
  ['miraj','Miraj','मिरज','Sangli',16.8190,74.6432,'416410',0,[['Miraj Town',0,0],['Malgaon',7.8,5.3],['Mhaisal',6.5,-8],['Arag',17.3,-3.1],['Bedag',10.3,-2.4]]],
  ['islampur','Islampur','इस्लामपूर','Sangli',17.0502,74.2662,'415409',0,[['Islampur Town',0,0],['Peth',-4.5,0.6],['Kameri',-0.5,-4.7],['Bahe',1.5,6.6],['Nerle',-4.4,4.6],['Ashta',15,-11.6]]],
  ['vita','Vita','विटा','Sangli',17.2720,74.5373,'415311',0,[['Vita Town',0,0],['Khanapur',18.9,-1.1],['Kadegaon',-21.8,2.9],['Atpadi',42.7,16.7]]],
  ['kolhapur','Kolhapur','कोल्हापूर','Kolhapur',16.7000,74.2333,'416003',0,[['Kolhapur Town',0,0],['Rajarampuri',1.3,-0.6],['Shahupuri',0.3,0],['Tarabai Park',0.8,2],['Kasaba Bawada',1.1,3.7],['Uchgaon',4.4,-0.1]]],
  ['ichalkaranji','Ichalkaranji','इचलकरंजी','Kolhapur',16.7000,74.4700,'416115',0,[['Ichalkaranji Town',0,0],['Kabnur',-3.1,0.3],['Korochi',-2.9,2.1],['Hupari',-6.8,-9.1],['Jaysingpur',9.2,8.7]]],
  ['gadhinglaj','Gadhinglaj','गडहिंग्लज','Kolhapur',16.2300,74.3500,'416502',0,[['Gadhinglaj Town',0,0],['Mahagaon',-1.8,-9.3],['Nesari',-2.7,-19],['Kadgaon',-4.8,0.8]]],
  ['panhala','Panhala','पन्हाळा','Kolhapur',16.8067,74.1126,'416201',0,[['Panhala Town',0,0],['Wadi Ratnagiri (Jotiba)',6.8,-1.3],['Kodoli',8.3,7.6],['Waghbeel',3.9,-1],['Pohale',9.5,-3],['Kerle',5.1,-3.8]]],
  ['solapur','Solapur','सोलापूर','Solapur',17.6700,75.9008,'413001',0,[['Solapur Town',0,0],['Hotgi',9.5,-11.8],['Kumbhari',9.4,-2.2],['Kegaon',-5.5,5.2],['Nannaj',-5.3,18.5],['Mohol',-27.2,15.4]]],
  ['pandharpur','Pandharpur','पंढरपूर','Solapur',17.6769,75.3327,'413304',0,[['Pandharpur Town',0,0],['Wakhari',-5.2,1.1],['Kasegaon',-0.4,-6.7],['Gursale',-1.8,6.1],['Mangalwedha',12.3,-18.1],['Sangole',-14.8,-26.6]]],
  ['akkalkot','Akkalkot','अक्कलकोट','Solapur',17.5261,76.2059,'413216',0,[['Akkalkot Town',0,0],['Maindargi',9.4,-7.7],['Dudhani',17.4,-18.4],['Nagansur',-4.2,-14.8]]],
  ['barshi','Barshi','बार्शी','Solapur',18.2341,75.6875,'413401',0,[['Barshi Town',0,0],['Vairag',12.1,-19.3],['Agalgaon',6.3,9.4],['Balewadi',-0.1,-5.3],['Uplai Thadi',-8.3,-2.2]]],
  ['akluj','Akluj','अकलूज','Solapur',17.8930,75.0204,'413101',0,[['Akluj Town',0,0],['Malinagar',3.5,0.6],['Mahalung',7.9,-2.5],['Velapur',3.9,-11.4],['Malshiras',-11.8,-3.4],['Natepute',-28.4,0.8]]],
  ['nashik','Nashik','नाशिक','Nashik',20.0000,73.7833,'422001',0,[['Nashik Town',0,0],['Panchavati',1.1,0.7],['Nashik Road',5.8,-5.5],['Deolali Camp',4.5,-12.2],['Satpur',-4.8,0.1],['CIDCO',-2.4,-3.5]]],
  ['malegaon','Malegaon','मालेगाव','Nashik',20.5497,74.5347,'423203',0,[['Malegaon Town',0,0],['Soyagaon',-2.9,0.2],['Dyane',-2.6,3.2],['Dabhadi',-6.8,0.8],['Kashti',-5.4,8]]],
  ['trimbak','Trimbak','त्र्यंबकेश्वर','Nashik',19.9328,73.5292,'422212',0,[['Trimbak Town',0,0],['Anjaneri',6,1.5],['Pahine',2.5,-3.7],['Ambai',-6,4.5],['Wadholi',8.3,0.4],['Harsul',-7.9,20.2]]],
  ['igatpuri','Igatpuri','इगतपुरी','Nashik',19.6953,73.5651,'422403',0,[['Igatpuri Town',0,0],['Talegaon',-1.9,-1.1],['Ghoti',6.2,2.4],['Mundhegaon',10.2,8.5],['Wadiwarhe',11.5,18.3]]],
  ['manmad','Manmad','मनमाड','Nashik',20.2520,74.4392,'423104',0,[['Manmad Town',0,0],['Ankai',1.6,-7.6],['Hisvahal',12.7,3.4],['Nagarsol',11.8,-16.5],['Nandgaon',22.7,6.1]]],
  ['ahilyanagar','Ahilyanagar','अहिल्यानगर','Ahilyanagar',19.0930,74.7493,'414001',0,[['Ahilyanagar Town',0,0],['Savedi',-1.5,3.7],['Bhingar',2.5,0.7],['Kedgaon',-4.7,-3.2],['Chas',-10.5,-6.5],['Meherabad (Arangaon)',-3.2,-7]]],
  ['shirdi','Shirdi','शिर्डी','Ahilyanagar',19.7668,74.4754,'423109',0,[['Shirdi Town',0,0],['Rahata',0.5,-5.5],['Sakori',0.3,-4.6],['Kopargaon',0.1,13.1]]],
  ['sangamner','Sangamner','संगमनेर','Ahilyanagar',19.5663,74.2113,'422605',0,[['Sangamner Town',0,0],['Ghulewadi',-1.9,3.9],['Jorwe',6.8,-2.5],['Ashwi Khurd',15.5,-5.6]]],
  ['shrirampur','Shrirampur','श्रीरामपूर','Ahilyanagar',19.6200,74.6547,'413709',0,[['Shrirampur Town',0,0],['Belapur',-0.7,-6.1],['Takalibhan',15,-0.8],['Harigaon',5,5],['Undirgaon',5.4,6.5]]],
  ['akole','Akole','अकोले','Ahilyanagar',19.5419,74.0093,'422601',0,[['Akole Town',0,0],['Rajur',-14.7,-2.2],['Kotul',-4.4,-11.8],['Samsherpur',-4.3,10.6],['Bhandardara',-26.6,1.5],['Ratanwadi',-30,-2.9]]],
  ['dhule','Dhule','धुळे','Dhule',20.8980,74.7732,'424001',0,[['Dhule Town',0,0],['Deopur',0.9,2.2],['Nakane',-3.2,1.3],['Laling',-2.9,-9],['Nagaon Budruk',1.1,8.1],['Kapadne',3.7,14.8],['Arvi',-6.2,-16.7]]],
  ['shirpur','Shirpur','शिरपूर','Dhule',21.3528,74.8842,'425405',0,[['Shirpur Town',0,0],['Thalner',7.3,-10.7],['Sangvi',11.9,13.5],['Boradi',1,18.5],['Hisale',22.5,-9.4]]],
  ['sakri','Sakri','साक्री','Dhule',20.9911,74.3154,'424304',0,[['Sakri Town',0,0],['Pimpalner',-20.1,-4.3],['Nijampur',1.6,13.6],['Bhamer',2,8.2],['Kasare',-5.8,-4.7],['Malpur',-5.4,-4.4]]],
  ['nandurbar','Nandurbar','नंदुरबार','Nandurbar',21.3638,74.2411,'425412',0,[['Nandurbar Town',0,0],['Kolde',4.3,8.4],['Kondamali',9.1,8.9],['Gujar Jambholi',-6.6,4.9],['Dhekwad',-7.4,-2.6],['Khairale',-9.7,-5.9]]],
  ['shahada','Shahada','शहादा','Nandurbar',21.5409,74.4717,'425409',0,[['Shahada Town',0,0],['Prakasha',-12,-3],['Sarangkheda',5.7,-11.9],['Lonkheda',1.6,3],['Purushottamnagar',4.7,3.2],['Mandane',15.8,5.7],['Kalsadi',-4.6,4]]],
  ['navapur','Navapur','नवापूर','Nandurbar',21.1599,73.7941,'425418',0,[['Navapur Town',0,0],['Visarwadi',17.8,2.4],['Chinchpada',1.3,-1],['Khandbara',26,16.2],['Karanji Khurd',-2.6,-0.4]]],
  ['jalgaon','Jalgaon','जळगाव','Jalgaon',21.0101,75.5696,'425001',0,[['Jalgaon Town',0,0],['Nashirabad',9,-0.8],['Mohadi',-3.6,-5.1],['Shirsoli',-4.6,-10],['Kandari',12.7,-10.2]]],
  ['bhusawal','Bhusawal','भुसावळ','Jalgaon',21.0458,75.7874,'425201',0,[['Bhusawal Town',0,0],['Varangaon',12.3,-3.5],['Sakegaon',-5.2,-0.4],['Hatnur',16.1,2.1],['Kurhe',-1,-9.1]]],
  ['chalisgaon','Chalisgaon','चाळीसगाव','Jalgaon',20.4626,75.0069,'424101',0,[['Chalisgaon Town',0,0],['Mehunbare',-6.2,12],['Talegaon',-10.3,-6.8],['Hirapur',-8.3,-4.6]]],
  ['amalner','Amalner','अमळनेर','Jalgaon',21.0400,75.0704,'425401',0,[['Amalner Town',0,0],['Marwad',-4.5,10.1],['Dhar',-3.2,5.5],['Janave',-10.2,-6.8],['Kurhe Kh',7.1,-0.1]]],
  ['sambhajinagar','Chhatrapati Sambhajinagar','छत्रपती संभाजीनगर','Chhatrapati Sambhajinagar',19.8773,75.3390,'431001',0,[['Chhatrapati Sambhajinagar Town',0,0],['Cidco',2.5,0.1],['Harsul',1.2,4.3],['Waluj',-10.1,-3.5],['Daulatabad',-12.5,6.8],['Khuldabad',-15.3,14.2]]],
  ['paithan','Paithan','पैठण','Chhatrapati Sambhajinagar',19.4734,75.3868,'431107',0,[['Paithan Town',0,0],['Bidkin',-8.9,25.5],['Pachod',25.2,11.1],['Dhorkin',-2.1,15.6]]],
  ['sillod','Sillod','सिल्लोड','Chhatrapati Sambhajinagar',20.2997,75.6525,'431112',0,[['Sillod Town',0,0],['Ajanta',10.3,25.7],['Soegaon',-3.6,32.5],['Fardapur',7.6,31.5],['Shivna',15.5,19.6],['Andhari',-17,-3.7]]],
  ['kannad','Kannad','कन्नड','Chhatrapati Sambhajinagar',20.2654,75.1322,'431103',0,[['Kannad Town',0,0],['Pishor',21.6,3.3],['Nagad',4.3,21.6],['Hatnoor',0.6,-11.3],['Chikalthan',6.5,-8.2]]],
  ['jalna','Jalna','जालना','Jalna',19.8393,75.8819,'431203',0,[['Jalna Town',0,0],['Mastgarh',1.2,0.4],['Nariman Nagar',1.2,-0.8],['Rahmangunj',1.4,0.9],['Anand Nagar',1.1,-1.4],['Indewadi',-1.8,-4],['Badnapur',-16.3,3.1]]],
  ['ambad','Ambad','अंबड','Jalna',19.6146,75.7947,'431204',0,[['Ambad Town',0,0],['Jamkhed',-14.8,3.4],['Rohilagad',-14,9.3],['Wadigodri',-8.9,-17.7],['Shahagad',-8.8,-28.2],['Tirthpuri',13.6,-19.3],['Ghansawangi',20.3,-10.4]]],
  ['bhokardan','Bhokardan','भोकरदन','Jalna',20.2570,75.7703,'431114',0,[['Bhokardan Town',0,0],['Rajur',8.6,-21.9],['Kedarkheda',5.1,-12.6],['Hasnabad',-7.7,-14.1],['Anwa',1.2,17.5],['Pimpalgaon Renukai',12.5,14.4]]],
  ['beed','Beed','बीड','Beed',18.9904,75.7542,'431122',0,[['Beed Town',0,0],['Pali',-0.9,-7.8],['Neknoor',2.7,-20.1],['Limbaganesh',-11.3,-21.2],['Nalwandi',10.5,0.8],['Chausala',-6.7,-31.1]]],
  ['ambajogai','Ambajogai','अंबाजोगाई','Beed',18.7318,76.3855,'431517',0,[['Ambajogai Town',0,0],['Lokhandi Sawargaon',-7.2,-4.3],['Bardapur',11.5,-10.3],['Yelda',-4.1,8.4],['Mamdapur',-5.3,-12.1]]],
  ['parli','Parli Vaijnath','परळी वैजनाथ','Beed',18.8506,76.5317,'431515',0,[['Parli Vaijnath Town',0,0],['Dharmapuri',10.7,-13.1],['Nagapur',-9.6,3.1],['Sirsala',-16.1,13.6],['Pohner',-13.9,27.5]]],
  ['majalgaon','Majalgaon','माजलगाव','Beed',19.1551,76.2099,'431131',0,[['Majalgaon Town',0,0],['Manur',2.7,1.6],['Talkhed',-18.5,3],['Dindrud',4.2,-17.8],['Telgaon',-18.1,-1.3]]],
  ['dharashiv','Dharashiv','धाराशिव','Dharashiv',18.1854,76.0420,'413501',0,[['Dharashiv Town',0,0],['Ter',10.5,14.9],['Upla',1.6,7.4],['Bembli',16.3,-4.9],['Keshegaon',12.4,-10],['Yedshi',-8.5,14.4]]],
  ['tuljapur','Tuljapur','तुळजापूर','Dharashiv',18.0087,76.0708,'413601',0,[['Tuljapur Town',0,0],['Dhakta Tuljapur',1.1,0.9],['Sindphal',-2.6,-1.3],['Apsinga',-3,5.7],['Naldurg',22.1,-21.4],['Tamalwadi',-11.5,-18.5],['Kati',-19.2,-5]]],
  ['umarga','Umarga','उमरगा','Dharashiv',17.8365,76.6250,'413606',0,[['Umarga Town',0,0],['Murum',-16.3,-5.4],['Gunjoti',-3,-2.9],['Yenegur',-19.1,2.1],['Dalimb',-15.6,3.1],['Balsur',-8.8,6.9]]],
  ['latur','Latur','लातूर','Latur',18.3982,76.5626,'413512',0,[['Latur Town',0,0],['Ganj Golai',2.3,0.1],['Harangul Bk',-6.7,1.8],['Gangapur',-5.2,-6.1],['Kasarkheda',8.5,5.7],['Bhatangali',12,5.8]]],
  ['udgir','Udgir','उदगीर','Latur',18.3961,77.1175,'413517',0,[['Udgir Town',0,0],['Lohara',-9.9,-0.7],['Tondar',-6.9,2.9],['Devarjan',-12.7,-7.7]]],
  ['ausa','Ausa','औसा','Latur',18.2510,76.5010,'413520',0,[['Ausa Town',0,0],['Killari',9.7,-19.6],['Lamjana',9.9,-12.9],['Kharosa',17.8,-10.1],['Ujani',-20.7,-14.6],['Matola',-10.4,-18.3],['Bhada',-18.1,6.2]]],
  ['nanded','Nanded','नांदेड','Nanded',19.1500,77.3333,'431601',0,[['Nanded Town',0,0],['Waghala',-0.9,-4.2],['Ardhapur',4.4,15.2],['Mudkhed',18.1,-0.2],['Loha',-22,-21.4],['Kandhar',-14.8,-30.8]]],
  ['kinwat','Kinwat','किनवट','Nanded',19.6212,78.2003,'431804',0,[['Kinwat Town',0,0],['Islapur',-19.9,-23],['Bodhadi Bk',-0.7,-13.6],['Malborgaon',-10.9,6.4],['Mandvi',8.2,19.3],['Unkeshwar',5.2,26]]],
  ['mahur','Mahur','माहूर','Nanded',19.8478,77.9239,'431721',0,[['Mahur Town',0,0],['Lakhmapur',2.1,1.9],['Mandva Mahur',7.3,-6],['Wanola',9.4,-10.5],['Karanji Sindkhed',19.2,-1.6]]],
  ['deglur','Deglur','देगलूर','Nanded',18.5497,77.5791,'431717',0,[['Deglur Town',0,0],['Markhel',-11.3,-13.2],['Khanapur',-1.7,5.5],['Shelgaon',15.5,7.1],['Mukhed',-22.2,17.2],['Biloli',15,24.9]]],
  ['parbhani','Parbhani','परभणी','Parbhani',19.2625,76.7718,'431401',0,[['Parbhani Town',0,0],['Asola',8.9,0.6],['Pingali',8.7,-5.6],['Pedgaon',-11.6,6.5],['Pokharni',-6.8,-16.3],['Zari',-0.2,16.2]]],
  ['gangakhed','Gangakhed','गंगाखेड','Parbhani',18.9693,76.7504,'431514',0,[['Gangakhed Town',0,0],['Isad',2.1,-6.6],['Mahatpuri',-5.3,3.2],['Rani Sawargaon',12,-11.9],['Kodri',-6.1,-14.7]]],
  ['jintur','Jintur','जिंतूर','Parbhani',19.6060,76.6890,'431509',0,[['Jintur Town',0,0],['Charthana',-15.8,2.3],['Bori',4.4,-12.6],['Bhogaon',7.5,-1.8],['Yeldari',3.8,12.2]]],
  ['hingoli','Hingoli','हिंगोली','Hingoli',19.7158,77.1388,'431513',0,[['Hingoli Town',0,0],['Narsi',-13.2,4.4],['Goregaon',-11.2,23],['Kalamnuri',18.2,-4.6],['Sengaon',-26,8.6],['Warud Chakrapan',-30.5,9.9]]],
  ['basmat','Basmath','वसमत','Hingoli',19.3267,77.1575,'431512',0,[['Basmath Town',0,0],['Kurunda',7.1,9.3],['Hatta',-22.6,0.5],['Aral',-17,0.9]]],
  ['aundha','Aundha Nagnath','औंढा नागनाथ','Hingoli',19.5346,77.0396,'431705',0,[['Aundha Nagnath Town',0,0],['Siddheshwar',-10.1,5.6],['Jawala Bazar',-5.7,-7.5],['Takalgavhan Tarf Shahapur',2.2,-8]]],
  ['nagpur','Nagpur','नागपूर','Nagpur',21.1497,79.0806,'440001',0,[['Nagpur Town',0,0],['Dharampeth',-1.9,-1],['Itwari',3.1,0.8],['Wadi',-10.7,-0.1],['Hingna',-11.7,-8.2]]],
  ['kamptee','Kamptee','कामठी','Nagpur',21.2190,79.1912,'441001',0,[['Kamptee Town',0,0],['Kamptee Cantonment',1.6,2.2],['Kanhan',5,1.1],['Bhilgaon',-4.8,-2.7],['Mauda',21.2,-8.3]]],
  ['ramtek','Ramtek','रामटेक','Nagpur',21.3958,79.3257,'441106',0,[['Ramtek Town',0,0],['Nagardhan',-0.9,-5.9],['Mansar',-6.5,0.1],['Deolapar',4.5,21],['Sillari',-3.9,20.3],['Parshivni',-18.1,-2.4]]],
  ['umred','Umred','उमरेड','Nagpur',20.8473,79.3248,'441203',0,[['Umred Town',0,0],['Makardhokda',-11.4,2.8],['Bhiwapur',20.3,-9.2],['Kuhi',4.3,18.4],['Bela',-31.5,-7.7],['Pachgaon',-16.4,19.4]]],
  ['wardha','Wardha','वर्धा','Wardha',20.7465,78.5998,'442001',0,[['Wardha Town',0,0],['Sevagram',6.4,-2.3],['Pavnar',7.3,3.9],['Borgaon Meghe',0.2,-2.4],['Waifad',-16.5,1.3]]],
  ['hinganghat','Hinganghat','हिंगणघाट','Wardha',20.5484,78.8411,'442301',0,[['Hinganghat Town',0,0],['Wani',-5.1,0.2],['Allipur',-15.2,-0.2],['Wadner',-10.1,-12.1],['Kanholi',-20,-12.6]]],
  ['arvi','Arvi','आर्वी','Wardha',20.9986,78.2301,'442201',0,[['Arvi Town',0,0],['Dhanodi',-4.4,-0.5],['Kharangana',25.6,-9.3]]],
  ['bhandara','Bhandara','भंडारा','Bhandara',21.1667,79.6500,'441904',0,[['Bhandara Town',0,0],['Shahapur',-8.3,-1.3],['Warthi',-0.6,7.9],['Jawaharnagar',-10.3,-5.9],['Rawanwadi',6.6,-13.3],['Koka',14.5,3.9]]],
  ['tumsar','Tumsar','तुमसर','Bhandara',21.3820,79.7500,'441912',0,[['Tumsar Town',0,0],['Dewhadi',0.3,-4.4],['Mohadi',-7.8,-8.1],['Ambagad',-8.5,6.1],['Chandpur',7.4,14.2],['Andhalgaon',-13.6,-2.9]]],
  ['pauni','Pauni','पवनी','Bhandara',20.7926,79.6360,'441910',0,[['Pauni Town',0,0],['Gose Khurd',-1.3,9.8],['Sindpuri',0.4,1.4],['Brahmi',12.6,5.2],['Adyal',6.7,16.7]]],
  ['gondia','Gondia','गोंदिया','Gondia',21.4552,80.1963,'441601',0,[['Gondia Town',0,0],['Kudwa',-1.2,2.4],['Fulchur',1.3,-2.2],['Khamari',4,-4.6],['Chandanitola',0.2,4.8],['Dawaniwada',-14.6,5.7],['Ekodi',-18.2,-0.3]]],
  ['tiroda','Tiroda','तिरोडा','Gondia',21.4066,79.9287,'441911',0,[['Tiroda Town',0,0],['Kachewani',5.4,2.8],['Mundikota',-8.9,-4.3],['Thanegaon',3.7,-4.6],['Birsi',-1.2,-4.7],['Bodalkasa',8.4,-5.7]]],
  ['arjunimorgaon','Arjuni Morgaon','अर्जुनी मोरगाव','Gondia',20.8188,80.0226,'441701',0,[['Arjuni Morgaon Town',0,0],['Navegaon Bandh',7.1,11.6],['Bondgaon Devi',-3.1,7.8],['Mahagaon',2.6,-9.2],['Pratapgad',10.4,-3.1]]],
  ['chandrapur','Chandrapur','चंद्रपूर','Chandrapur',19.9508,79.2987,'442401',0,[['Chandrapur Town',0,0],['Babupeth',1.8,-2.9],['Durgapur',0.7,6.1],['Padoli',-5.3,5.4],['Ghugus',-19,-0.9]]],
  ['ballarpur','Ballarpur','बल्लारपूर','Chandrapur',19.8568,79.3480,'442701',0,[['Ballarpur Town',0,0],['Visapur',-2.2,3],['Bamni',3.1,-2.2],['Kothari',15.2,-7.1],['Rajura',2,-8.1]]],
  ['warora','Warora','वरोरा','Chandrapur',20.2343,79.0028,'442907',0,[['Warora Town',0,0],['Anandwan',2.9,1.6],['Bhadravati',12.4,-13.7],['Majri',4.2,-10.5],['Shegaon Bk',15.2,10.5]]],
  ['brahmapuri','Brahmapuri','ब्रह्मपुरी','Chandrapur',20.6084,79.8559,'441206',0,[['Brahmapuri Town',0,0],['Mendki',-2.7,-15.3],['Gangalwadi',6.4,-13.8],['Nagbhid',-18.1,-2.7],['Talodhi',-20,-18.5]]],
  ['gadchiroli','Gadchiroli','गडचिरोली','Gadchiroli',20.1854,80.0035,'442605',0,[['Gadchiroli Town',0,0],['Navegaon',-3.2,-2.8],['Porla',-2.7,14.1],['Chatgaon',17.6,2.4],['Ambeshivani',10.7,4.9]]],
  ['desaiganj','Desaiganj (Wadsa)','देसाईगंज (वडसा)','Gadchiroli',20.6238,79.9626,'441207',0,[['Desaiganj (Wadsa) Town',0,0],['Kurud',-0.6,-4.6],['Kondhala',0.5,-7.4],['Visora',5.6,0.6],['Shankarpur',8,0.2],['Kokadi',6.2,-3.5]]],
  ['aheri','Aheri','अहेरी','Gadchiroli',19.4132,80.0040,'442705',0,[['Aheri Town',0,0],['Allapalli',6,1.8],['Nagepalli',4.5,2],['Mahagaon',-4.1,5.2],['Deolmari',-3.1,-11.9],['Rajaram',15.8,-15.3]]],
  ['amravati','Amravati','अमरावती','Amravati',20.9333,77.7500,'444601',0,[['Amravati Town',0,0],['Badnera',-2.2,-8.7],['Walgaon',-4.5,7.3],['Bhatkuli',-15.2,-3.2]]],
  ['achalpur','Achalpur','अचलपूर','Amravati',21.2547,77.5086,'444806',0,[['Achalpur Town',0,0],['Paratwada',1.1,4.7],['Chandur Bazar',24.8,-1.8],['Anjangaon Surji',-20.7,-9.9]]],
  ['chikhaldara','Chikhaldara','चिखलदरा','Amravati',21.4016,77.3289,'444807',0,[['Chikhaldara Town',0,0],['Semadoh',-1.1,11.2],['Kolkas',-13.1,10.7],['Dharni',-45.5,16.7]]],
  ['morshi','Morshi','मोर्शी','Amravati',21.3417,78.0140,'444905',0,[['Morshi Town',0,0],['Simbhora',4.3,-7.6],['Warud',26.2,13.8],['Shendurjana Ghat',28.8,19.7],['Riddhapur',-21.5,-11.2]]],
  ['akola','Akola','अकोला','Akola',20.7333,77.0000,'444001',0,[['Akola Town',0,0],['Dabki',-4.7,-1.7],['Umari',2.6,-2.9],['Shivani',5.4,-6],['Balapur',-23.6,-7.2],['Barshitakli',6.9,-17.1],['Patur',-6.5,-30.2]]],
  ['akot','Akot','अकोट','Akola',21.0949,77.0526,'444101',0,[['Akot Town',0,0],['Popatkhed',2.4,12.4],['Akoli Jahangir',6.7,6.6],['Mundgaon',-6.3,-4.9],['Warur',2.8,-10.1],['Telhara',-21.5,-7.5],['Hiwarkhed',-20.4,3.8]]],
  ['murtizapur','Murtizapur','मुर्तिजापूर','Akola',20.7346,77.3699,'444107',0,[['Murtizapur Town',0,0],['Sirso',-0.3,3.5],['Hatgaon',1.9,-2.9],['Kanzara',-1.2,-7.8],['Mana',11.4,3.7],['Kurum',20.7,3.2]]],
  ['washim','Washim','वाशिम','Washim',20.1029,77.1354,'444505',0,[['Washim Town',0,0],['Kata',-2.3,6.7],['Ansing',18.7,-7],['Pardi Ekburgi',-5,-4.8],['Malegaon',-14.2,14.8],['Shirpur',-18.5,7.4]]],
  ['karanja','Karanja Lad','कारंजा लाड','Washim',20.4857,77.4867,'444105',0,[['Karanja Lad Town',0,0],['Poha',-8.1,1.2],['Kamargaon',1.4,14.6],['Shelu Bazar',-24.6,-12.7],['Mangrulpir',-15,-18.9],['Manora',7.3,-29.4]]],
  ['risod','Risod','रिसोड','Washim',19.9778,76.7898,'444506',0,[['Risod Town',0,0],['Mop',-14,-2.9],['Chikhali',10.5,3.5],['Gowardhan',4.5,14.2],['Rithad',19.8,8.4],['Kenwad',2,24.2]]],
  ['yavatmal','Yavatmal','यवतमाळ','Yavatmal',20.3903,78.1329,'445001',0,[['Yavatmal Town',0,0],['Lohara',-4.4,0],['Bhosa',1.7,-1.8],['Dorli',2.7,1],['Godhani',0.1,-4.2],['Moha',1.4,4.6],['Kalamb',20,6]]],
  ['pusad','Pusad','पुसद','Yavatmal',19.9081,77.5707,'445204',0,[['Pusad Town',0,0],['Kakaddati',-2.4,-2.3],['Shelu Bk',0.3,-5.2],['Warud',0.7,4.8],['Bhojala',-3.7,5],['Palodi',3.8,1.6]]],
  ['wani','Wani','वणी','Yavatmal',20.0574,78.9565,'445304',0,[['Wani Town',0,0],['Nilapur',4.2,0.4],['Naigaon',3,3.3],['Rajur',-5.2,5.3],['Manki',-2.3,-4.8],['Brahmani',5.7,0.4]]],
  ['pandharkawada','Pandharkawada','पांढरकवडा','Yavatmal',20.0231,78.5477,'445302',0,[['Pandharkawada Town',0,0],['Kelapur',-1.3,-2.5],['Ghonsi',-2.4,0.3],['Tad Umari',2.6,-1.9],['Pahapal',-5.9,-2.8],['Sunna',-1.3,-11.3]]],
  ['buldhana','Buldhana','बुलढाणा','Buldhana',20.5321,76.1799,'443001',0,[['Buldhana Town',0,0],['Sagwan',-1.7,-2],['Malvihir',3.4,-2.3],['Rajur',-0.4,7.9],['Motala',2.9,16],['Chikhli',7.6,-20.2]]],
  ['khamgaon','Khamgaon','खामगाव','Buldhana',20.7053,76.5670,'444303',0,[['Khamgaon Town',0,0],['Ghatpuri',-2.9,1.2],['Awar',6.1,-7.9],['Pimpalgaon Raja',-13.5,2.2]]],
  ['shegaon','Shegaon','शेगाव','Buldhana',20.7961,76.6931,'444203',0,[['Shegaon Town',0,0],['Jalamb',-10.9,2.1],['Pahurjira',-14.1,-1.9],['Gaigaon Bk',-3.7,-6.6],['Lasura Kh',-7,-4.2]]],
  ['lonar','Lonar','लोणार','Buldhana',19.9851,76.5227,'443302',0,[['Lonar Town',0,0],['Kinhi',-4.4,-1.1],['Deulgaon Kundpal',-3.7,-3.7],['Sultanpur',-0.4,11.3],['Mehkar',4.8,18.3]]],
].map(([k,en,mr,dist,lat,lng,pin,coastal,g]) => ({ k, en, mr, dist, lat, lng, pin, coastal: !!coastal,
  gaons: g.map(([name, dx, dy, coast]) => ({ name, coast: !!coast, ...offset(lat, lng, dx, dy) })) }));
const ST = Object.fromEntries(STATIONS.map(s => [s.k, s]));

const catVars = k => { const c = CAT[catKey(k)]; return `--c:${c.color};--on-c:${c.on}`; };

// name, cat, station, gaon, contact, rating, count, open, close, what they offer, featured
/* ================= helpers ================= */
function offset(lat, lng, dxKm, dyKm) {
  const la = lat + dyKm / 110.57;
  return { lat: la, lng: lng + dxKm / (111.32 * Math.cos(la * Math.PI / 180)) };
}
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem('kb.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('kb.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  clear() { try { Object.keys(localStorage).filter(k => k.startsWith('kb.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} },
};
function km(a, b) {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b.lat - a.lat) * toR, dLng = (b.lng - a.lng) * toR;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * toR) * Math.cos(b.lat * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
function fmtTime(t) { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; }
function ago(ts) {
  const s = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60); if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60); if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24); return d === 1 ? 'yesterday' : `${d} days ago`;
}
const fmtDate = ts => new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
const initials = n => n.replace(/^(Dr\.?\s+)/i, '').split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
const AV_COLORS = ['#C2410C', '#C2410C', '#27704A', '#8E5BB5', '#C98A1B', '#3C7FC0', '#B5654B'];
const avColor = n => AV_COLORS[hash(n) % AV_COLORS.length];
const uid = () => Math.random().toString(36).slice(2, 10);
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* ================= icons ================= */
const ICONS = {
  comic: '<rect x="3" y="6" width="18" height="12" rx="1.5"/><path d="M9 6v12M15 6v12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  wa: '<path d="M20.5 11.8a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.4-4.2a8.5 8.5 0 1 1 15.6-4.5Z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a4.5 4.5 0 0 1-2.2-2.2l.8-1-1-2Z"/>',
  msg: '<path d="M4 5h16v11H9l-5 4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  inbox: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5.5 5h13l1.5 8v6H4v-6Z"/>',
  store: '<path d="M4 9 5.5 4h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4Z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  poll: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7"/><path d="M12 17h.01"/>',
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 16l-2 5M16 16l2 5M7.5 19h9"/><circle cx="9" cy="13" r=".6"/><circle cx="15" cy="13" r=".6"/>',
  bus: '<path d="M6 17V6a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v11Z"/><path d="M6 11h12M8 17v3M16 17v3M3.5 7.5V11M20.5 7.5V11M10 6h4"/><circle cx="9" cy="14" r=".7"/><circle cx="15" cy="14" r=".7"/>',
  swap: '<path d="m17 20 4-4-4-4M21 16H7M7 4l-4 4 4 4M3 8h14"/>',
  send: '<path d="M4 12 20 4l-5 16-3.5-6.5Z"/><path d="M11.5 13.5 20 4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  navi: '<path d="M3 11 21 3l-8 18-2-8Z"/>',
  locate: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6Z"/><path d="m9 12 2 2 4-4"/>',
  map: '<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2Z"/><path d="M9 4v14M15 6v14"/>',
  list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  ban: '<circle cx="12" cy="12" r="9"/><path d="m6 6 12 12"/>',
  bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6Z"/>',
  bed: '<path d="M3 19v-9M3 15h18v4M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="12" r="2"/>',
  bowl: '<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path d="M8 8c0-1.5 1-1.5 1-3M12 8c0-1.5 1-1.5 1-3M16 8c0-1.5 1-1.5 1-3"/>',
  cart: '<path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.7a1 1 0 0 0 1-.8L20 7H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  gift: '<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v7h14v-7M12 8v12M12 8c-2-4-6-4-6-1.5S10 8 12 8Zm0 0c2-4 6-4 6-1.5S14 8 12 8Z"/>',
  fish: '<path d="M3 12c3-4 8-6 13-3l4-3v12l-4-3c-5 3-10 1-13-3Z"/><path d="M8 11v.01"/>',
  mango: '<path d="M12 7c4.5 0 7 3.5 7 7.5S16 21 12 21s-7-2.5-7-6.5S7.5 7 12 7Z"/><path d="M12 7c0-2 1-3.5 3-4.5M12 7C10 4 7 4 6 5c1.5 2 4 2 6 2Z"/>',
  car: '<path d="M5 17h14v-5l-2-5H7l-2 5Z"/><path d="M3 12h18M7 17v2M17 17v2M8 14.5h.01M16 14.5h.01"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/>',
  medical: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
  bricks: '<path d="M3 6h18v12H3zM3 10h18M3 14h18M9 6v4M15 10v4M9 14v4"/>',
  scissors: '<circle cx="6" cy="7" r="3"/><circle cx="6" cy="17" r="3"/><path d="M8.5 8.5 20 18M8.5 15.5 20 6"/>',
  party: '<path d="M4 20 9 7l8 8Z"/><path d="M14 4v2M18 8h2M17 5l-1 1M20 12l-2 .5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>',
  news: '<path d="M4 5h13v14H6a2 2 0 0 1-2-2Z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12.5h7M7 16h4"/>',
  mega: '<path d="M3 10v4h3l7 4V6l-7 4Z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 7a7 7 0 0 1 0 10"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  wave: '<path d="M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="12" cy="6" r="2.5"/>',
  fort: '<path d="M4 21V8h3V5h3v3h4V5h3v3h3v13Z"/><path d="M10 21v-5h4v5"/>',
  temple: '<path d="M12 2v3"/><path d="m7 10 5-5 5 5"/><path d="M5 21v-9h14v9"/><path d="M3 12h18"/><path d="M10 21v-5h4v5"/>',
  tree: '<path d="M12 22v-6"/><path d="M12 3 5 15h14Z"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const starIc = () => `<svg class="ic fill" viewBox="0 0 24 24" aria-hidden="true">${ICONS.star}</svg>`;
function starsRow(v) { let s = ''; for (let i = 1; i <= 5; i++) s += `<span style="opacity:${v >= i - .25 ? 1 : .25}">${starIc()}</span>`; return `<span class="stars" aria-label="${v.toFixed(1)} out of 5">${s}</span>`; }
// App mode: the Android app opens https://maharashtra-connect.example/?source=app (remembered for this visit),
// and a site installed from Chrome runs "standalone". Then the pages look and behave like an app.
const IN_APP = (() => {
  try {
    if (new URLSearchParams(location.search).get('source') === 'app' || document.referrer.startsWith('android-app://')) sessionStorage.setItem('kc.app', '1');
    return sessionStorage.getItem('kc.app') === '1' || navigator.userAgent.includes('KonkanConnectApp') || matchMedia('(display-mode: standalone)').matches;
  } catch (e) { return false; }
})();
if (IN_APP) document.documentElement.classList.add('app');
// The Android app from 19 Nov 2026 registers its window with Google (MobileAds.registerWebView), so AdSense may show
// in the page there too. Older app versions do not say KCWebAds and get no Google ads.
const APP_WEB_ADS = IN_APP && navigator.userAgent.includes('KCWebAds/');
// Login is compulsory (owner, 22 Nov 2026: "like insta facebook"), except on pages Google may list, so search
// rankings stay. The Play app (its own user agent; not IN_APP, which is also true for the website installed from
// Chrome and for visitors coming from Google's Android app) shows only the login screen until login, apart from the
// pages Google Play needs. On the website, the screens Google never lists need a login: they are the noindex app
// pages (APP_PATHS in tools/build_site.py) except /delete-account. Search on the open pages needs one too (the
// Google Places card costs money). Never decide this by the visitor being Google: that would be cloaking.
const APP_LOGIN = navigator.userAgent.includes('KonkanConnectApp');
const APP_OPEN = ['privacy', 'terms', 'refunds', 'delete', 'about', 'contact', 'pricing'];
const WEB_LOCKED = ['list', 'dash', 'enq', 'chat', 'account', 'news', 'newsread', 'post', 'ads', 'map', 'special', 'seller'];
// A login is probably on its way (kept by supabase-js, or ?code= back from Google): draw the app, not "Log in".
const SAVED_LOGIN = (() => { try { return !!localStorage.getItem('sb-YOUR_SUPABASE_PROJECT_REF-auth-token') || /[?&]code=/.test(location.search); } catch (e) { return false; } })();
// The page the server sent says itself whether Google may list it: unchecked places, thin bus stands and thin listings
// carry noindex. app.html's own tag (data-page) is left out: its screens are decided by name (/delete-account stays open).
const FIRST_PATH = location.pathname.replace(/\/+$/, '');
const FIRST_NOINDEX = !!document.querySelector('meta[name="robots"][content~="noindex"]:not([data-page])');
function locked(v = S.view?.name, p = S.view?.p || {}) {
  if (S.user) return false;
  if (APP_LOGIN) return !APP_OPEN.includes(v);
  if (WEB_LOCKED.includes(v) || (v === 'bites' && !!(p.id || p.user)) || (v === 'jobs' && !!p.id)) return true;
  if (location.pathname.replace(/\/+$/, '') === FIRST_PATH) return FIRST_NOINDEX; // Google always opens a page fresh: its own tag decides
  if (v === 'place') return !!CACHE.places && !getPlace(p.slug)?.checked; // after a move inside the site: the server's rules
  if (v === 'biz') { const b = getBiz(p.id); return !!b && !((b.photos || []).length && (b.offer || '').trim().length >= 80); } // isIndexable in functions/[[path]].js
  return false;
}
// Surely logged out (not just waiting for the login check): search is a "Log in" button for them.
function guest() { return !S.user && (AUTH_KNOWN || !SAVED_LOGIN); }
const loginSearch = label => `<div class="lsearch" data-nosnippet><button type="button" class="btn primary" data-act="login">${ic('search')}${esc(label)}</button></div>`;
const LOGO = `<img src="icons/icon-192.png" alt="" width="38" height="38">`; // the app icon (android/icon.svg)

/* ================= i18n ================= */
const T = {
  en: {
    'nav.home': 'Home', 'nav.explore': 'Explore', 'nav.travel': 'Travel', 'nav.cabs': 'Cabs', 'nav.fullMap': 'Full map', 'nav.closeMap': 'Close map', 'nav.showMap': 'Show map', 'nav.search': 'Search', 'nav.list': 'List your business', 'nav.listShort': 'List', 'nav.enq': 'Chats', 'nav.enqShort': 'Chats', 'nav.dash': 'My business', 'nav.account': 'Account', 'nav.login': 'Log in / Sign up', 'nav.loginShort': 'Log in',
    'hero.kicker': "Maharashtra's own local business directory", 'hero.t1': 'Find any shop, hotel or service in Maharashtra.', 'hero.t2': 'Call them directly.',
    'hero.sub': 'From Mumbai to Nagpur. No middleman. See rates and ask the business directly.',
    's.station': 'Station / Taluka', 's.gaon': 'Gaon / Area', 's.cat': 'What do you need?', 's.allGaon': 'All gaons', 's.allCat': 'All categories', 's.btn': 'Search',
    'home.topPlaces': 'Most visited in the last 3 months', 'home.topNote': 'Counted from people opening each place on Maharashtra Connect, once a day each.', 'home.visit': 'visit', 'home.visits': 'visits',
    'home.popular': 'Popular:', 'fy.label': 'For you, from your recent searches', 'fy.clear': 'Clear', 'home.cats': 'Browse by category', 'home.new': 'Newly listed', 'home.seeAll': 'See all', 'pl.top': 'Top 10: {d}',
    'home.owner.t': 'Own a shop, hotel or service in Maharashtra?', 'home.owner.s': 'List it free in 3 minutes. It goes live right away.',
    'r.found': '{n} businesses', 'r.found1': '1 business', 'f.open': 'Open now', 'f.r4': 'Rating 4+', 'f.near': 'Nearest', 'f.top': 'Top rated', 'f.new': 'Newest',
    'b.call': 'Call', 'b.wa': 'WhatsApp', 'b.ask': 'Ask availability', 'b.email': 'Email',
    'd.noprice': 'No rates given. Ask the business directly.', 'd.rates': 'Rates', 'd.ratesNote': 'Given by the business as a guide. Confirm before you book.', 'd.askT': 'Ask if they have it', 'd.send': 'Send in chat',
    'd.contact': 'Contact person', 'd.loc': 'Location', 'd.reviews': 'Ratings & reviews', 'd.hours': 'Opening hours', 'd.offer': 'What they offer',
    'nav.news': 'News', 'nav.newsShort': 'News', 'nav.add': 'Add', 'nav.addLong': 'Post news or ad',
    's.label': 'Search Maharashtra Connect', 's.qPh': 'e.g. kayaking in Kudal', 's.try': 'Try:', 's.tryHd': 'Try searching',
    's.searchSub': 'Search', 'r.localBiz': 'Local businesses', 'r.noBizHere': 'No businesses listed here yet.', 'r.placesHere': '{n} places', 'r.filters': 'Place and type', 's.placesWhat': 'Places to visit', 'r.subWidened': 'No {sub} listed in {where} yet. Showing all {what}.', 'r.noPlaces': 'No places added for {where} yet. We are adding more every week.', 's.openPage': 'Open', 's.typeOfBiz': 'Type of business', 's.wholeDistrict': 'Whole district', 's.district': '{d} district',
    's.allAreas': 'all areas', 's.allKonkan': 'all Maharashtra', 's.everything': 'Everything', 's.allTypes': 'All types',
    'r.title': '{what} in {where}', 'r.widened': 'Nothing for {what} in {g} yet, so here is what is nearby.', 'r.none': 'No {what} found in {where} yet', 'r.noneAny': 'No businesses listed in {where} yet',
    'r.noneSub': 'Try other words, a nearby town, or search all of Maharashtra.', 'r.allKonkan': 'Search all Maharashtra', 'r.anyType': 'Show every type',
    'm.region': 'Simple map: the live OpenStreetMap map cannot load here. Tap a number to see that town.', 'm.town': 'Simple map: the live OpenStreetMap map cannot load here.',
    'm.live': 'Tap a pin to see the business.', 'm.liveRegion': 'Zoom in, or tap a number to see the businesses in that town.', 'm.openOsm': 'Open in OpenStreetMap',
    'home.news': 'News today', 'n.sub': 'Short local news from Maharashtra businesses. Each one takes about 20 seconds to read.', 'n.post': "Post today's news",
    'n.postSub': 'Short and true: about 60 words on the card, the way you would tell a neighbour. Add a full story only if it needs more.', 'n.publish': 'Publish news', 'n.all': 'All Maharashtra', 'n.near': 'Near {p}',
    'n.read': 'Read full story', 'n.viewed': 'Viewed', 'n.like': 'Like', 'n.likeLogin': 'Log in to like news', 'n.filters': 'Choose the place and type of news', 'n.share': 'Share', 'n.back': 'All news', 'n.short': 'Short news (on the card)', 'n.shortPh': 'What happened, where and when, in a few lines.',
    'n.shortHint': 'This is what people read first. Keep it to 60 words.', 'n.full': 'Full story (optional)', 'n.fullPh': 'More details for "Read full story". Up to 300 words.',
    'n.goneT': 'This news is not here any more', 'n.gone': 'It may have been deleted. See the latest news.', 'n.shareText': '{t}. News on Maharashtra Connect:',
    'n.swipe': 'Swipe up for the next news', 'n.by': 'Posted by', 'n.none': 'No new news here', 'n.allRead': "You've read all the news here", 'n.allReadSub': 'New news comes through the day.', 'n.showRead': 'Show the news I have read', 'n.noneSub': 'Local businesses post short updates here every day.',
    'n.sample': 'Sample news', 'n.delete': 'Delete', 'n.report': 'Report', 'n.source': 'Source', 'n.gateLogin': 'Log in to post news for your business.',
    'n.onlyBiz': 'Only registered businesses can post news', 'n.onlyBizSub': 'List your business free first. It goes live right away.',
    'a.title': 'Create an ad', 'a.sub': 'Reach more buyers across Maharashtra. Make your ad here, and Maharashtra Connect will call you to confirm the dates and charges.',
    'a.gateLogin': 'Log in to advertise your business.', 'a.onlyBiz': 'Only registered businesses can advertise',
    'p.list': 'Free. Goes live right away.', 'p.news': 'For registered businesses. Up to 3 a day.', 'p.ads': 'Banner or featured listing.',
    'd.warn': 'Maharashtra Connect does not verify sellers yet. Check reviews and confirm before you pay.', 'd.grow': 'Grow your business',
    's.allKonkan2': 'All Maharashtra', 'pp.ph': 'Type gaon, beach or pincode… e.g. Nivati', 'pp.allSub': 'Every station and gaon', 'pp.gaonOf': 'Gaon in {s}',
    'pp.none': 'No place called “{q}” yet. Try a nearby town or the pincode.', 'pp.picked': '{g} is in {s} station, {d} district.',
    'pp.hint': "Don't know the station? Open Station and type your gaon, beach or pincode.",
    'n.for': 'For {p}', 'n.who': 'Who should see this news?', 'n.whoHint': 'Pick the smallest area that fits. People who choose that place in Maharashtra News will see it.',
    'n.sc.gaon': 'Only {g}', 'n.sc.station': '{s} station area', 'n.sc.dist': 'Whole {d} district', 'n.sc.konkan': 'All Maharashtra',
    'n.edit': 'Edit', 'n.editTitle': 'Edit your news', 'n.save': 'Save changes', 'n.showing': 'News for {p}', 'n.alsoWide': 'includes district and all-Maharashtra news',
    'n.place': 'News for which place', 'n.seeAll': 'See news for all Maharashtra',
  },
  mr: {
    'nav.home': 'मुख्यपृष्ठ', 'nav.explore': 'शोधा', 'nav.travel': 'प्रवास', 'nav.cabs': 'कॅब', 'nav.fullMap': 'पूर्ण नकाशा', 'nav.closeMap': 'नकाशा बंद करा', 'nav.showMap': 'नकाशा दाखवा', 'nav.search': 'शोधा', 'nav.list': 'व्यवसाय नोंदवा', 'nav.listShort': 'नोंदवा', 'nav.enq': 'चॅट', 'nav.enqShort': 'चॅट', 'nav.dash': 'माझा व्यवसाय', 'nav.account': 'खाते', 'nav.login': 'लॉगिन / नोंदणी', 'nav.loginShort': 'लॉगिन',
    'hero.kicker': 'महाराष्ट्राची स्वतःची व्यवसाय सूची', 'hero.t1': 'महाराष्ट्रातील कोणतेही दुकान, हॉटेल किंवा सेवा शोधा.', 'hero.t2': 'थेट फोन करा.',
    'hero.sub': 'मुंबई ते नागपूर. मध्यस्थ नाही. दर पहा आणि व्यावसायिकाला थेट विचारा.',
    's.station': 'स्टेशन / तालुका', 's.gaon': 'गाव / परिसर', 's.cat': 'तुम्हाला काय हवे?', 's.allGaon': 'सर्व गावे', 's.allCat': 'सर्व प्रकार', 's.btn': 'शोधा',
    'home.topPlaces': 'गेल्या ३ महिन्यांत सर्वाधिक भेट दिलेली ठिकाणे', 'home.topNote': 'महाराष्ट्र कनेक्टवर प्रत्येक ठिकाण उघडणाऱ्या लोकांवरून मोजले (एका व्यक्तीची दिवसातून एकदा).', 'home.visit': 'भेट', 'home.visits': 'भेटी',
    'home.popular': 'लोकप्रिय:', 'fy.label': 'तुमच्यासाठी, तुमच्या अलीकडील शोधांवरून', 'fy.clear': 'पुसा', 'home.cats': 'प्रकारानुसार पहा', 'home.new': 'नवीन नोंदणी', 'home.seeAll': 'सर्व पहा', 'pl.top': '{d}: 10 उत्तम स्थळे',
    'home.owner.t': 'महाराष्ट्रात तुमचे दुकान, हॉटेल किंवा सेवा आहे?', 'home.owner.s': '३ मिनिटांत मोफत नोंदवा. लगेच सर्वांना दिसेल.',
    'r.found': '{n} व्यवसाय', 'r.found1': '१ व्यवसाय', 'f.open': 'आता उघडे', 'f.r4': 'रेटिंग ४+', 'f.near': 'जवळचे', 'f.top': 'सर्वोत्तम रेटिंग', 'f.new': 'नवीन',
    'b.call': 'कॉल', 'b.wa': 'व्हॉट्सॲप', 'b.ask': 'उपलब्धता विचारा', 'b.email': 'ईमेल',
    'd.noprice': 'दर दिलेले नाहीत. व्यावसायिकाला थेट विचारा.', 'd.rates': 'दर', 'd.ratesNote': 'व्यावसायिकाने दिलेले अंदाजे दर. बुकिंगपूर्वी खात्री करा.', 'd.askT': 'त्यांच्याकडे आहे का ते विचारा', 'd.send': 'चॅटमध्ये पाठवा',
    'd.contact': 'संपर्क व्यक्ती', 'd.loc': 'पत्ता', 'd.reviews': 'रेटिंग व अभिप्राय', 'd.hours': 'वेळ', 'd.offer': 'काय मिळते',
    'nav.news': 'बातम्या', 'nav.newsShort': 'बातम्या', 'nav.add': 'जोडा', 'nav.addLong': 'बातमी / जाहिरात',
    's.label': 'महाराष्ट्र कनेक्टमध्ये शोधा', 's.qPh': 'उदा. कुडाळमध्ये कयाकिंग', 's.try': 'उदा.:', 's.tryHd': 'असे शोधा',
    's.searchSub': 'शोधा', 'r.localBiz': 'स्थानिक व्यवसाय', 'r.noBizHere': 'येथे अजून व्यवसाय नोंदलेले नाहीत.', 'r.placesHere': '{n} स्थळे', 'r.filters': 'ठिकाण व प्रकार', 's.placesWhat': 'पर्यटन स्थळे', 'r.subWidened': '{where} मध्ये अजून {sub} नोंदलेले नाहीत. सर्व {what} दाखवत आहोत.', 'r.noPlaces': '{where} साठी अजून स्थळे जोडलेली नाहीत. दर आठवड्याला आणखी जोडत आहोत.', 's.openPage': 'उघडा', 's.typeOfBiz': 'व्यवसायाचा प्रकार', 's.wholeDistrict': 'संपूर्ण जिल्हा', 's.district': '{d} जिल्हा',
    's.allAreas': 'सर्व परिसर', 's.allKonkan': 'संपूर्ण महाराष्ट्र', 's.everything': 'सर्व व्यवसाय', 's.allTypes': 'सर्व प्रकार',
    'r.title': '{where} मध्ये {what}', 'r.widened': '{g} मध्ये अजून {what} नाही, म्हणून जवळचे दाखवत आहोत.', 'r.none': '{where} मध्ये अजून {what} सापडले नाही', 'r.noneAny': '{where} मध्ये अजून एकही व्यवसाय नोंदलेला नाही',
    'r.noneSub': 'दुसरे शब्द, जवळचे शहर वापरा किंवा संपूर्ण महाराष्ट्रात शोधा.', 'r.allKonkan': 'संपूर्ण महाराष्ट्रात शोधा', 'r.anyType': 'सर्व प्रकार दाखवा',
    'm.region': 'साधा नकाशा: येथे OpenStreetMap नकाशा उघडू शकत नाही. त्या गावासाठी आकड्यावर टॅप करा.', 'm.town': 'साधा नकाशा: येथे OpenStreetMap नकाशा उघडू शकत नाही.',
    'm.live': 'व्यवसाय पाहण्यासाठी पिनवर टॅप करा.', 'm.liveRegion': 'झूम करा किंवा त्या गावातील व्यवसायांसाठी आकड्यावर टॅप करा.', 'm.openOsm': 'OpenStreetMap मध्ये उघडा',
    'home.news': 'आजच्या बातम्या', 'n.sub': 'महाराष्ट्रातील व्यवसायांच्या छोट्या स्थानिक बातम्या. प्रत्येक बातमी साधारण २० सेकंदांत वाचून होते.', 'n.post': 'आजची बातमी टाका',
    'n.postSub': 'छोटी आणि खरी: कार्डवर सुमारे ६० शब्द, शेजाऱ्याला सांगावी तशी. जास्त सांगायचे असेल तरच पूर्ण बातमी लिहा.', 'n.publish': 'बातमी प्रकाशित करा', 'n.all': 'संपूर्ण महाराष्ट्र', 'n.near': '{p} जवळ',
    'n.read': 'पूर्ण बातमी वाचा', 'n.viewed': 'पाहिलेली', 'n.like': 'आवडली', 'n.likeLogin': 'बातमी आवडल्याचे सांगण्यासाठी लॉगिन करा', 'n.filters': 'भाग आणि बातमीचा प्रकार निवडा', 'n.share': 'शेअर', 'n.back': 'सर्व बातम्या', 'n.short': 'छोटी बातमी (कार्डवर)', 'n.shortPh': 'काय घडले, कुठे आणि कधी, काही ओळींत.',
    'n.shortHint': 'लोक हे आधी वाचतात. ६० शब्दांत ठेवा.', 'n.full': 'पूर्ण बातमी (ऐच्छिक)', 'n.fullPh': '"पूर्ण बातमी वाचा" साठी अधिक माहिती. ३०० शब्दांपर्यंत.',
    'n.goneT': 'ही बातमी आता इथे नाही', 'n.gone': 'ती काढली गेली असेल. नवीन बातम्या पहा.', 'n.shareText': '{t}. महाराष्ट्र कनेक्टवरील बातमी:',
    'n.swipe': 'पुढील बातमीसाठी वर सरकवा', 'n.by': 'प्रकाशक', 'n.none': 'इथे नवीन बातमी नाही', 'n.allRead': 'येथील सर्व बातम्या वाचून झाल्या', 'n.allReadSub': 'दिवसभरात नवीन बातम्या येतात.', 'n.showRead': 'वाचलेल्या बातम्या दाखवा', 'n.noneSub': 'स्थानिक व्यवसाय येथे रोज छोट्या बातम्या टाकतात.',
    'n.sample': 'नमुना बातमी', 'n.delete': 'काढा', 'n.report': 'रिपोर्ट', 'n.source': 'स्रोत', 'n.gateLogin': 'तुमच्या व्यवसायाची बातमी टाकण्यासाठी लॉगिन करा.',
    'n.onlyBiz': 'फक्त नोंदणीकृत व्यवसाय बातमी टाकू शकतात', 'n.onlyBizSub': 'आधी तुमचा व्यवसाय मोफत नोंदवा. तो लगेच दिसू लागेल.',
    'a.title': 'जाहिरात तयार करा', 'a.sub': 'संपूर्ण महाराष्ट्रातील ग्राहकांपर्यंत पोहोचा. येथे जाहिरात तयार करा; तारखा आणि शुल्क ठरवण्यासाठी महाराष्ट्र कनेक्ट तुम्हाला फोन करेल.',
    'a.gateLogin': 'जाहिरात देण्यासाठी लॉगिन करा.', 'a.onlyBiz': 'फक्त नोंदणीकृत व्यवसाय जाहिरात देऊ शकतात',
    'p.list': 'मोफत. लगेच दिसेल.', 'p.news': 'नोंदणीकृत व्यवसायांसाठी. दिवसाला ३ पर्यंत.', 'p.ads': 'बॅनर किंवा फीचर्ड.',
    'd.warn': 'महाराष्ट्र कनेक्ट अजून विक्रेत्यांची पडताळणी करत नाही. पैसे देण्यापूर्वी अभिप्राय तपासा आणि खात्री करा.', 'd.grow': 'व्यवसाय वाढवा',
    's.allKonkan2': 'संपूर्ण महाराष्ट्र', 'pp.ph': 'गाव, किनारा किंवा पिनकोड लिहा… उदा. Nivati', 'pp.allSub': 'सर्व स्टेशन व गावे', 'pp.gaonOf': '{s} मधील गाव',
    'pp.none': '“{q}” नावाचे ठिकाण अजून नाही. जवळचे शहर किंवा पिनकोड लिहा.', 'pp.picked': '{g} हे {d} जिल्ह्यातील {s} स्टेशनमध्ये आहे.',
    'pp.hint': 'स्टेशन माहीत नाही? स्टेशन उघडा आणि तुमचे गाव, किनारा किंवा पिनकोड लिहा.',
    'n.for': '{p} साठी', 'n.who': 'ही बातमी कोणासाठी?', 'n.whoHint': 'योग्य असा सर्वात छोटा भाग निवडा. महाराष्ट्र बातम्यांमध्ये ते ठिकाण निवडणाऱ्यांना ही बातमी दिसेल.',
    'n.sc.gaon': 'फक्त {g}', 'n.sc.station': '{s} परिसर', 'n.sc.dist': 'संपूर्ण {d} जिल्हा', 'n.sc.konkan': 'संपूर्ण महाराष्ट्र',
    'n.edit': 'बदला', 'n.editTitle': 'बातमी बदला', 'n.save': 'बदल जतन करा', 'n.showing': '{p} साठी बातम्या', 'n.alsoWide': 'जिल्हा आणि संपूर्ण महाराष्ट्राच्या बातम्याही',
    'n.place': 'कोणत्या भागाच्या बातम्या', 'n.seeAll': 'संपूर्ण महाराष्ट्राच्या बातम्या पहा',
  },
};
Object.assign(T.en, TRAIN_T.en, BUS_T.en, BITE_T.en, JOB_T.en, SPOT_T.en, MAPP_T.en, ADS_T.en, ITEM_T.en, GH_T.en, PAY_T.en); Object.assign(T.mr, TRAIN_T.mr, BUS_T.mr, BITE_T.mr, JOB_T.mr, SPOT_T.mr, MAPP_T.mr, ADS_T.mr, ITEM_T.mr, GH_T.mr, PAY_T.mr);
const t = (k, v = {}) => (T[S.lang][k] ?? T.en[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x]);
const MR = {...CHAT_MR, ...TRAINS_MR, 'Try again': 'पुन्हा प्रयत्न करा', 'Jatras & festivals': 'जत्रा व उत्सव', 'Delete account': 'खाते हटवा', 'Log in to use Maharashtra Connect': 'महाराष्ट्र कनेक्ट वापरण्यासाठी लॉग इन करा', 'Free for everyone. One tap with Gmail.': 'सगळ्यांसाठी मोफत. Gmail वर एक टॅप.', "I don't have Gmail: use another email": 'माझ्याकडे Gmail नाही: दुसरा ईमेल वापरा', 'By continuing you agree to the Terms of use and the Privacy policy.': 'पुढे जाऊन तुम्ही वापराच्या अटी आणि गोपनीयता धोरण मान्य करता.', 'Signing you in…': 'लॉग इन होत आहे…', 'Taking long? Try again': 'जास्त वेळ लागतोय? पुन्हा प्रयत्न करा', 'List your business free': 'तुमचा व्यवसाय मोफत नोंदवा', 'First create a free seller account. It takes a minute.': 'आधी मोफत विक्रेता खाते तयार करा. एक मिनिट लागतो.', 'Create a seller account': 'विक्रेता खाते तयार करा', "Maharashtra's own app: Katta, news, ST buses, trains and local businesses.": 'महाराष्ट्राचं स्वतःचं ॲप: कट्टा, बातम्या, एसटी बस, रेल्वे आणि स्थानिक व्यवसाय.', 'Log in to search': 'शोधण्यासाठी लॉग इन करा', 'Log in to search buses': 'बस शोधण्यासाठी लॉग इन करा', 'Log in to search trains': 'गाड्या शोधण्यासाठी लॉग इन करा', 'Log in to see where the train is now.': 'गाडी आता कुठे आहे हे पाहण्यासाठी लॉग इन करा.', 'Google sign-in did not finish. Please try again.': 'Google लॉग इन पूर्ण झाले नाही. कृपया पुन्हा प्रयत्न करा.', 'A username cannot be changed.': 'युजरनेम बदलता येत नाही.', 'Choose a username of at least 3 English letters (a-z), numbers, _ or .': 'किमान ३ इंग्रजी अक्षरे (a-z), अंक, _ किंवा . वापरून युजरनेम निवडा.', 'Be the first': 'पहिले व्हा', 'Long enough for Google. With a photo, Google can show your shop.': 'Google साठी पुरेसे लिहिले. फोटो असेल तर Google तुमचे दुकान दाखवू शकेल.', 'Look of the website': 'वेबसाइटचा रंग', 'Automatic': 'आपोआप', 'Light': 'उजळ', 'Dark': 'गडद', 'Automatic follows your phone or computer.': 'आपोआप म्हणजे तुमच्या फोन किंवा संगणकाच्या सेटिंगप्रमाणे.', 'Layers': 'थर',
  'Tap what you have': 'तुमच्याकडे जे आहे त्यावर टॅप करा', 'That is too long. Remove something first.': 'खूप मोठे झाले. आधी काहीतरी काढा.', 'Open 24 hours, every day': 'रोज २४ तास उघडे',
  'Free Wi-Fi': 'मोफत वाय-फाय', 'AC rooms': 'एसी खोल्या', 'Hot water': 'गरम पाणी', 'Washing machine': 'वॉशिंग मशीन', 'Free parking': 'मोफत पार्किंग', 'Power backup': 'वीज बॅकअप', 'Kitchen use': 'स्वयंपाकघर वापर', 'TV': 'टीव्ही', 'Sea view': 'समुद्र दर्शन', 'Breakfast': 'नाश्ता', 'Maharashtrian meals': 'महाराष्ट्रीय जेवण', 'Pets allowed': 'पाळीव प्राणी चालतील',
  'Pure veg': 'शुद्ध शाकाहारी', 'Non-veg': 'मांसाहारी', 'Seafood': 'सी-फूड', 'Home delivery': 'घरपोच सेवा', 'Family seating': 'कुटुंबासाठी बसण्याची सोय', 'Parking': 'पार्किंग', 'AC hall': 'एसी हॉल', 'Thali': 'थाळी', 'Takeaway': 'पार्सल',
  'Local guide': 'स्थानिक गाईड', 'Pickup': 'घेऊन जाण्याची सोय', 'Water': 'पाणी', 'Snacks': 'खाऊ', 'Photos': 'फोटो', 'Insurance': 'विमा', 'Beginners welcome': 'नवशिक्यांचे स्वागत',
  'Driver included': 'चालक सोबत', 'AC': 'एसी', 'Airport pickup': 'विमानतळ पिकअप', 'Luggage space': 'सामानासाठी जागा', 'Child seat': 'लहान मुलांची सीट', 'Places to visit': 'पर्यटन स्थळे', 'Forts, beaches, temples': 'किल्ले, किनारे, मंदिरे', 'Log in to chat': 'चॅटसाठी लॉगिन करा', 'Ask': 'विचारा', 'Directions': 'दिशा', 'Temples': 'मंदिरे', 'Forts & history': 'किल्ले व इतिहास', 'Villages & vadis': 'गावे व वाड्या', 'Other places': 'इतर ठिकाणे', 'Zoom in to see them': 'पाहण्यासाठी नकाशा मोठा करा',
  'Taxis, autos and cars on rent. Call or chat with the driver directly.': 'टॅक्सी, रिक्षा आणि भाड्याच्या गाड्या. चालकाला थेट फोन किंवा चॅट करा.',
  'Where do you need a cab?': 'कॅब कुठे हवी आहे?', 'No cabs listed near {p}': '{p} जवळ अजून कॅब नोंदलेली नाही', 'No cabs listed yet': 'अजून कॅब नोंदलेली नाही',
  'Own a taxi or an auto? List it free and people near you can call you.': 'तुमची टॅक्सी किंवा रिक्षा आहे? मोफत नोंद करा, जवळचे लोक तुम्हाला फोन करतील.',
  'See all Car & Auto on Explore ›': 'शोधा मध्ये सर्व कार व रिक्षा पाहा ›',
  'Pinch, or Ctrl + scroll, to zoom the map': 'नकाशा लहान-मोठा करण्यासाठी दोन बोटांनी पिंच करा, किंवा Ctrl + स्क्रोल वापरा',
  'Show my location': 'माझी जागा दाखवा', 'You are here': 'तुम्ही इथे आहात',
  'Location is blocked for Maharashtra Connect. Allow it in the browser or phone settings.': 'महाराष्ट्र कनेक्टसाठी जागा (लोकेशन) बंद आहे. ब्राउझर किंवा फोनच्या सेटिंगमध्ये परवानगी द्या.',
  'Your location could not be found. Turn on GPS and try again.': 'तुमची जागा सापडली नाही. GPS चालू करून पुन्हा प्रयत्न करा.',
  'Temple': 'मंदिर', 'Fort': 'किल्ला', 'Monument': 'स्मारक', 'Memorial': 'स्मृतिस्थळ', 'Ruins': 'अवशेष', 'Archaeological site': 'पुरातत्व स्थळ', 'Heritage': 'वारसा',
  'Tomb': 'समाधी', 'Old cannon': 'जुनी तोफ', 'Battlefield': 'रणभूमी', 'Old gate': 'जुना दरवाजा', 'Old walls': 'जुनी तटबंदी', 'Village': 'गाव', 'Vadi': 'वाडी', "Places": "स्थळे", "Nature of Maharashtra": "महाराष्ट्राचा निसर्ग", "Birds": "पक्षी", "Animals": "प्राणी", "Reptiles and frogs": "सरपटणारे प्राणी आणि बेडूक", "Butterflies and moths": "फुलपाखरे आणि पतंग", "Fish and sea life": "मासे आणि सागरी जीव", "Fruits": "फळे", "Trees and flowers": "झाडे आणि फुले", "Places to visit": "पर्यटन स्थळे", "All places": "सर्व स्थळे", "Place": "स्थळ", "Beach": "समुद्रकिनारा", "Fort": "किल्ला", "Temple": "मंदिर", "Nature": "निसर्ग", "Activity": "उपक्रम", "Heritage": "वारसा", "Best time to visit": "भेट देण्याची उत्तम वेळ", "How to reach": "कसे पोहोचाल", "Places nearby": "जवळची ठिकाणे", "Map position is approximate (village).": "नकाशावरील जागा अंदाजे आहे (गाव).", "No businesses listed near here yet": "इथे जवळ अजून कोणताही व्यवसाय नोंदलेला नाही", "Place not found": "ठिकाण सापडले नाही", "See all the places to visit.": "सर्व पर्यटन स्थळे पहा.", "Forts, temples, hills, beaches and nature spots across Maharashtra, with the local businesses near each one.": "महाराष्ट्रातील किल्ले, मंदिरे, डोंगर, समुद्रकिनारे आणि निसर्गस्थळे, प्रत्येकाजवळच्या स्थानिक व्यवसायांसह.", "Facts from Wikidata (CC0) and OpenStreetMap. Map data © OpenStreetMap contributors.": "माहिती Wikidata (CC0) आणि OpenStreetMap वरून. नकाशा © OpenStreetMap योगदानकर्ते.","Once sent, a request can't be cancelled here. To change it, tell Maharashtra Connect when they call.": "एकदा पाठवलेली विनंती इथून रद्द करता येत नाही. बदल हवा असल्यास महाराष्ट्र कनेक्टचा फोन आल्यावर सांगा.", "Maharashtra Connect will call you about it. You can send another one after it ends.": "महाराष्ट्र कनेक्ट तुम्हाला याबद्दल फोन करेल. ही संपल्यावर तुम्ही दुसरी पाठवू शकता.","My area (optional)": "माझा भाग (ऐच्छिक)", "News, search and ads open for this area first. You can still search all Maharashtra any time.": "बातम्या, शोध आणि जाहिराती आधी या भागासाठी उघडतील. संपूर्ण महाराष्ट्र कधीही शोधू शकता.", "My area": "माझा भाग", "Show it only in": "फक्त इथे दाखवा", "Your ad shows only to people looking at this place: searching there, opening a business there, or living there. Price depends on the place.": "तुमची जाहिरात फक्त या भागाकडे पाहणाऱ्यांना दिसेल: तिथे शोधणारे, तिथला व्यवसाय उघडणारे किंवा तिथे राहणारे. किंमत भागानुसार ठरेल.", "Whole district": "संपूर्ण जिल्हा","Advertisement": "जाहिरात", "This ad plays a few times a day when the app opens. You can skip it after 5 seconds.": "ही जाहिरात ॲप उघडताना दिवसातून काही वेळा दिसते. ५ सेकंदांनंतर वगळू शकता.","Business": "व्यवसाय", "About Maharashtra Connect": "महाराष्ट्र कनेक्टबद्दल", "Back": "मागे", "Namaskar!": "नमस्कार!", "What are you looking for in Maharashtra today?": "आज महाराष्ट्रात काय शोधताय?","News is posted by approved writers": "बातम्या मंजूर लेखकच टाकतात", "Read Maharashtra News": "महाराष्ट्र बातम्या वाचा", "Where is your business? Buyers search by station and gaon.": "तुमचा व्यवसाय कुठे आहे? ग्राहक स्टेशन आणि गावाने शोधतात.", "More categories": "आणखी प्रकार","Could not load your account. Check your internet and refresh the page.": "तुमचे खाते लोड झाले नाही. इंटरनेट तपासा आणि पान रिफ्रेश करा.", "Switch to a seller account to add a business.": "व्यवसाय जोडण्यासाठी विक्रेता खात्यात बदला.", "Enter your 6-digit pincode.": "तुमचा 6 अंकी पिनकोड लिहा.","This is a buyer account": "हे ग्राहक खाते आहे", "Listing a business needs a seller account. Switch your account to seller, and then list your business. You can still contact other shops as before.": "व्यवसाय नोंदवण्यासाठी विक्रेता खाते लागते. तुमचे खाते विक्रेता खात्यात बदला आणि मग व्यवसाय नोंदवा. तुम्ही इतर दुकानांशी आधीसारखाच संपर्क करू शकता.", "Switch to a seller account": "विक्रेता खात्यात बदला", "Not now": "आत्ता नको", "This is a buyer account. To list a business, switch it to a seller account first.": "हे ग्राहक खाते आहे. व्यवसाय नोंदवण्यासाठी आधी ते विक्रेता खात्यात बदला.", "You now have a seller account. List your business below.": "तुमचे खाते आता विक्रेता खाते आहे. खाली तुमचा व्यवसाय नोंदवा.", "Required. Tap the map where your shop door is, or use your location. Buyers use this pin for directions.": "आवश्यक. नकाशावर तुमच्या दुकानाच्या दाराच्या जागी टॅप करा, किंवा तुमची जागा वापरा. ग्राहक याच खुणेवरून रस्ता शोधतात.", "Station / Taluka (optional)": "स्टेशन / तालुका (ऐच्छिक)", "Your gaon / area (optional)": "तुमचे गाव / परिसर (ऐच्छिक)", "Choose your station or taluka.": "तुमचे स्टेशन किंवा तालुका निवडा.", "Enter your 6-digit Maharashtra pincode.": "तुमचा 6 अंकी महाराष्ट्रातील पिनकोड लिहा.","Continue with Gmail": "Gmail ने पुढे जा", "Easiest way: choose your Gmail account. No password and no email to confirm.": "सर्वात सोपे: तुमचे Gmail खाते निवडा. पासवर्ड नको आणि ईमेल नक्की करायची गरज नाही.", "I don't have Gmail: use another email": "माझ्याकडे Gmail नाही: दुसरा ईमेल वापरा", "Welcome! Fill these details once to finish signing up.": "स्वागत आहे! नोंदणी पूर्ण करण्यासाठी ही माहिती एकदाच भरा.", "Log out and use a different account": "लॉग आउट करून दुसरे खाते वापरा","List your business": "तुमचा व्यवसाय नोंदवा", "Maharashtra News": "महाराष्ट्र बातम्या", "List": "यादी", "Location": "जागा", "Opening hours": "उघडण्याच्या वेळा", "Add": "जोडा", "Enquiries": "चौकशी", "Nobody to rate yet.": "अजून रेटिंग द्यायला कोणी नाही.", "Account": "खाते", "No enquiries yet": "अजून चौकशी नाही", "Find a business": "व्यवसाय शोधा", "My enquiries": "माझ्या चौकशी", "News": "बातम्या", "Gaon / Area": "गाव / परिसर", "Your question": "तुमचा प्रश्न", "Waiting for reply": "उत्तराची वाट", "You haven't listed a business yet": "तुम्ही अजून व्यवसाय नोंदवलेला नाही", "List it free in 3 minutes. It goes live right away.": "3 मिनिटांत मोफत नोंदवा. लगेच लाइव्ह होतो.", "Log in to see the questions you sent and the replies from businesses.": "तुम्ही पाठवलेले प्रश्न आणि व्यवसायांची उत्तरे पाहण्यासाठी लॉग इन करा.", "Log in to see your account.": "तुमचे खाते पाहण्यासाठी लॉग इन करा.", "Log in to see your business dashboard.": "तुमचा व्यवसाय डॅशबोर्ड पाहण्यासाठी लॉग इन करा.", "Do you have a remote-control car?": "रिमोट कंट्रोल कार आहे का?", "Return gifts for 20 kids?": "20 मुलांसाठी रिटर्न गिफ्ट मिळतील का?", "Is fish thali available today?": "आज फिश थाळी मिळेल का?", "Table for 6 at 8 pm?": "रात्री 8 वाजता 6 जणांसाठी टेबल मिळेल का?", "Room for 2 adults this Saturday?": "या शनिवारी 2 जणांसाठी खोली मिळेल का?", "Do you have parking?": "पार्किंगची सोय आहे का?", "Is surmai available today?": "आज सुरमई मिळेल का?", "Can you clean and cut?": "मासे साफ करून कापून द्याल का?", "Are Hapus boxes available now?": "हापूसच्या पेट्या आत्ता मिळतील का?", "Do you courier to Mumbai?": "मुंबईला कुरियर करता का?", "Pickup from Kudal station tomorrow 6 am?": "उद्या सकाळी 6 वाजता कुडाळ स्टेशनवरून घ्यायला याल का?", "Car for 7 people?": "7 जणांसाठी गाडी मिळेल का?", "Package for 4 people this weekend?": "या शनिवार-रविवारी 4 जणांसाठी पॅकेज मिळेल का?", "Do you include stay and food?": "राहणे आणि जेवण त्यात आहे का?", "Are you free for a programme on Sunday evening?": "रविवारी संध्याकाळी कार्यक्रमासाठी वेळ आहे का?", "How many members come for a bhajan?": "भजनासाठी किती सदस्य येतात?", "Is this available today?": "हे आज मिळेल का?", "What time can I come?": "मी किती वाजता येऊ?", "e.g. Is this available today?": "उदा. हे आज मिळेल का?", "AD": "जाहिरात", "Your business could be here": "तुमचा व्यवसाय इथे दिसू शकतो", "List it free on Maharashtra Connect, or create an ad from your dashboard.": "महाराष्ट्र कनेक्टवर मोफत नोंदवा, किंवा डॅशबोर्डवरून जाहिरात तयार करा.", "See all →": "सर्व पाहा →", "New": "नवीन", "No news yet. Registered businesses can post short local news here.": "अजून बातमी नाही. नोंदणी केलेले व्यवसाय इथे छोट्या स्थानिक बातम्या टाकू शकतात.", "Sign up with Google or your email": "Google किंवा ईमेलने नोंदणी करा", "Add your business name, contact person, phone and map pin": "व्यवसायाचे नाव, संपर्क व्यक्ती, फोन आणि नकाशावरील जागा भरा", "Buyers start calling and messaging you": "ग्राहक तुम्हाला फोन आणि मेसेज करू लागतात", "Free. No commission. Show a rate range if you like, and buyers contact you directly.": "मोफत. कमिशन नाही. हवे असल्यास दरांची श्रेणी द्या; ग्राहक थेट तुमच्याशी संपर्क करतात.", "Every Maharashtra business in one place. See rates, then ask the business directly.": "महाराष्ट्रातील प्रत्येक व्यवसाय एकाच ठिकाणी. दर पहा आणि थेट व्यवसायाला विचारा.", "About & contact": "आमच्याबद्दल व संपर्क", "Privacy": "गोपनीयता", "Terms": "नियम", "Map data © OpenStreetMap contributors. Maharashtra Connect does not verify sellers yet: check reviews and confirm before you pay.": "नकाशा माहिती © OpenStreetMap योगदानकर्ते. महाराष्ट्र कनेक्ट अजून विक्रेत्यांची पडताळणी करत नाही: पैसे देण्याआधी रिव्ह्यू पाहा आणि खात्री करा.", "Your ad": "तुमची जाहिरात", "can be here": "इथे येऊ शकते", "Advertise your business here": "तुमच्या व्यवसायाची जाहिरात इथे करा", "Reach buyers across Maharashtra every time they open Maharashtra Connect. Sellers can create an ad from their dashboard.": "ग्राहक महाराष्ट्र कनेक्ट उघडतील तेव्हा प्रत्येक वेळी संपूर्ण महाराष्ट्रातील ग्राहकांपर्यंत पोहोचा. विक्रेते डॅशबोर्डवरून जाहिरात तयार करू शकतात.", "This ad plays when the app opens. You can skip it after 5 seconds.": "ॲप उघडताना ही जाहिरात दिसते. 5 सेकंदांनंतर तुम्ही ती वगळू शकता.", "Create an ad": "जाहिरात तयार करा", "Skip ad ⏭": "जाहिरात वगळा ⏭", "Finish sign-up": "नोंदणी पूर्ण करा", "Maharashtra Connect home": "महाराष्ट्र कनेक्ट मुख्यपान", "Language": "भाषा", "Advertisement": "जाहिरात", "Close": "बंद करा", "Loading…": "लोड होत आहे…", "Getting the latest from Maharashtra Connect.": "महाराष्ट्र कनेक्टवरून ताजी माहिती आणत आहे.", "Could not load right now": "आत्ता लोड झाले नाही", "Please check your internet connection and refresh the page.": "इंटरनेट तपासा आणि पान रिफ्रेश करा.", "No businesses listed yet": "अजून एकही व्यवसाय नोंदलेला नाही", "Be the first in your gaon. Listing is free and goes live right away.": "तुमच्या गावात पहिले व्हा. नोंदणी मोफत आहे आणि लगेच लाइव्ह होते.", "This business is no longer listed": "हा व्यवसाय आता यादीत नाही", "Back to search": "शोधाकडे परत", "Sign up free with Google or your email.": "Google किंवा ईमेलने मोफत नोंदणी करा.", "Map": "नकाशा", "Maharashtra ·": "महाराष्ट्र ·", "Contact person:": "संपर्क व्यक्ती:", "Contact person": "संपर्क व्यक्ती", "Advertise here": "इथे जाहिरात करा", "Sellers can show their business at the top of these results. Create an ad from your dashboard.": "विक्रेते आपला व्यवसाय या यादीत सर्वात वर दाखवू शकतात. डॅशबोर्डवरून जाहिरात तयार करा.", "Back to results": "निकालांकडे परत", "Closed": "बंद", "Open 24 hours": "24 तास उघडे", "Copy": "कॉपी", "This is your business": "हा तुमचा व्यवसाय आहे", "Open my dashboard": "माझा डॅशबोर्ड उघडा", "Edit listing": "माहिती बदला", "Directions": "रस्ता दाखवा", "Share this business": "हा व्यवसाय शेअर करा", "Report this listing": "या व्यवसायाची तक्रार करा", "Only people who chatted with this business can rate it. This keeps ratings honest.": "या व्यवसायाशी चॅट केलेले लोकच रेटिंग देऊ शकतात. यामुळे रेटिंग प्रामाणिक राहते.", "Rate this business": "या व्यवसायाला रेटिंग द्या", "You rated this business": "तुम्ही या व्यवसायाला रेटिंग दिले आहे", "No reviews yet.": "अजून रिव्ह्यू नाही.", "Loading reviews…": "रिव्ह्यू लोड होत आहेत…", "No ratings yet": "अजून रेटिंग नाही", "Replied fast": "लवकर उत्तर दिले", "Had the product": "वस्तू उपलब्ध होती", "Polite": "नम्र", "Correct location": "जागा बरोबर", "Fair deal": "योग्य व्यवहार", "No reply": "उत्तर नाही", "Wrong number": "चुकीचा नंबर", "Shop was closed": "दुकान बंद होते", "Rude": "उद्धट", "Your business is live.": "तुमचा व्यवसाय लाइव्ह आहे.", "Free. Takes about 3 minutes. Your business goes live as soon as you publish.": "मोफत. सुमारे 3 मिनिटे लागतात. प्रकाशित करताच तुमचा व्यवसाय लाइव्ह होतो.", "Fields marked": "", "are required.": "खूण असलेली माहिती भरणे आवश्यक आहे.", "About the business": "व्यवसायाबद्दल", "Business name": "व्यवसायाचे नाव", "Category": "प्रकार", "Choose a category": "प्रकार निवडा", "What do you sell or offer?": "तुम्ही काय विकता किंवा कोणती सेवा देता?", "Separate items with commas. Put rates in the Rates boxes, not here.": "वस्तू स्वल्पविरामाने (,) वेगळ्या लिहा. दर येथे नको, दरांच्या रकान्यात लिहा.", "Contact": "संपर्क", "Phone number": "फोन नंबर", "WhatsApp is on the same number": "व्हॉट्सॲप याच नंबरवर आहे", "WhatsApp number": "व्हॉट्सॲप नंबर", "Email ID": "ईमेल आयडी", "Your gaon / area": "तुमचे गाव / परिसर", "Pincode": "पिनकोड", "Not in the list? Just type your gaon name. Pincode is required, so buyers searching your pincode find you.": "यादीत नाही? फक्त तुमच्या गावाचे नाव लिहा. पिनकोड आवश्यक आहे, म्हणजे पिनकोडने शोधणाऱ्या ग्राहकांना तुम्ही सापडाल.", "Shop address": "दुकानाचा पत्ता", "Exact location": "नेमकी जागा", "Tap the map where your shop door is. Buyers use this pin for directions.": "नकाशावर तुमच्या दुकानाच्या दाराच्या जागी टॅप करा. ग्राहक याच खुणेवरून रस्ता शोधतात.", "Use my location": "माझी सध्याची जागा वापरा", "or tap the map, then drag the pin to your shop door.": "किंवा नकाशावर टॅप करा, मग खूण दुकानाच्या दारापर्यंत ओढा.", "Open 24 hours (hotels, homestays, taxis)": "24 तास उघडे (हॉटेल, होमस्टे, टॅक्सी)", "Opens at": "उघडण्याची वेळ", "Closes at": "बंद होण्याची वेळ", "Weekly holiday": "साप्ताहिक सुट्टी", "Open all days": "सर्व दिवस उघडे", "Photos": "फोटो", "Up to 8 photos: shop front, inside, products. Clear photos get more calls.": "जास्तीत जास्त 8 फोटो: दुकानाचा दर्शनी भाग, आतील भाग, वस्तू. स्पष्ट फोटोंमुळे जास्त फोन येतात.", "Goes live right away. There is no waiting for approval. Rates go only in the Rates boxes.": "लगेच लाइव्ह होते. मंजुरीची वाट पाहावी लागत नाही. दर फक्त दरांच्या रकान्यात लिहा.", "Publish my business": "माझा व्यवसाय प्रकाशित करा", "Save changes": "बदल सेव्ह करा", "Preview": "पूर्वावलोकन", "This is how buyers will see you in search results.": "शोध निकालांत ग्राहकांना तुम्ही असे दिसाल.", "Your business name": "तुमच्या व्यवसायाचे नाव", "Good to know": "हे लक्षात ठेवा", "Buyers see your business name, contact person, phone, WhatsApp, email, address and map pin.": "ग्राहकांना तुमच्या व्यवसायाचे नाव, संपर्क व्यक्ती, फोन, व्हॉट्सॲप, ईमेल, पत्ता आणि नकाशावरील जागा दिसते.", "You can edit the listing at any time.": "तुम्ही माहिती कधीही बदलू शकता.", "Deleting your profile needs approval from the Maharashtra Connect admin, so a listing can't vanish by mistake.": "प्रोफाइल डिलीट करण्यासाठी महाराष्ट्र कनेक्ट ॲडमिनची मंजुरी लागते, म्हणजे चुकून व्यवसाय गायब होत नाही.", "e.g. Balaji Toys & Gift Centre": "उदा. बालाजी टॉईज अँड गिफ्ट सेंटर", "e.g. Remote-control cars, board games, return gifts": "उदा. रिमोट कार, बोर्ड गेम्स, रिटर्न गिफ्ट्स", "10-digit mobile": "10 अंकी मोबाइल", "Type your gaon name": "तुमच्या गावाचे नाव लिहा", "6 digits": "6 अंक", "Shop number, road, landmark": "दुकान क्रमांक, रस्ता, खूण", "Your shop": "तुमचे दुकान", "View public page": "सार्वजनिक पान पाहा", "Profile views": "पान पाहिले", "people opened your page": "लोकांनी तुमचे पान उघडले", "Call + WhatsApp taps": "फोन + व्हॉट्सॲप टॅप", "buyers who tried to contact you": "ग्राहकांनी तुमच्याशी संपर्क करण्याचा प्रयत्न केला", "Your rating": "तुमचे रेटिंग", "Yes, available": "हो, उपलब्ध आहे", "Not available": "उपलब्ध नाही", "Reply": "उत्तर द्या", "Send": "पाठवा", "✓ Yes": "✓ हो", "✓ Available": "✓ उपलब्ध", "Rate your customers": "तुमच्या ग्राहकांना रेटिंग द्या", "After you reply to a buyer, rate them. Other shops see buyer ratings, so ratings go both ways.": "ग्राहकाला उत्तर दिल्यावर त्यांना रेटिंग द्या. इतर दुकानांना ग्राहकांचे रेटिंग दिसते, म्हणून रेटिंग दोन्ही बाजूंनी असते.", "Tips to get more calls": "जास्त फोन येण्यासाठी टिप्स", "Add photos of your shop front and products.": "दुकानाचा दर्शनी भाग आणि वस्तूंचे फोटो टाका.", "Reply to enquiries within an hour.": "चौकशीला तासाभरात उत्तर द्या.", "Keep opening hours correct, especially on festival days.": "उघडण्याच्या वेळा बरोबर ठेवा, विशेषतः सणाच्या दिवशी.", "Profile details, log out, or ask to delete your profile.": "प्रोफाइलची माहिती, लॉग आउट किंवा प्रोफाइल डिलीट करण्याची विनंती.", "Open account settings": "खाते सेटिंग्ज उघडा", "Or type a reply, e.g. Yes, 2 left. Come before 8 pm": "किंवा उत्तर लिहा, उदा. हो, 2 शिल्लक आहेत. रात्री 8 आधी या", "Questions you sent to businesses, and their replies.": "तुम्ही व्यवसायांना विचारलेले प्रश्न आणि त्यांची उत्तरे.", "Open my business →": "माझा व्यवसाय उघडा →", "My account": "माझे खाते", "Profile": "प्रोफाइल", "Name": "नाव", "Username": "युजरनेम", "Phone": "फोन", "Email": "ईमेल", "Station": "स्टेशन", "Gaon": "गाव", "Account type": "खात्याचा प्रकार", "Buyer and seller": "ग्राहक आणि विक्रेता", "Seller": "विक्रेता", "Buyer": "ग्राहक", "Signed in with": "लॉग इन पद्धत", "Only your name, username and rating are shown to businesses. Your phone and address stay private unless you call them.": "व्यवसायांना फक्त तुमचे नाव, युजरनेम आणि रेटिंग दिसते. तुम्ही फोन केल्याशिवाय तुमचा फोन आणि पत्ता खाजगी राहतो.", "Edit profile": "प्रोफाइल बदला", "Change password": "पासवर्ड बदला", "Delete my profile": "माझे प्रोफाइल डिलीट करा", "Deleting needs approval from the Maharashtra Connect admin, so a listing can't be removed by mistake or by someone else using your phone.": "डिलीट करण्यासाठी महाराष्ट्र कनेक्ट ॲडमिनची मंजुरी लागते, म्हणजे चुकून किंवा तुमचा फोन वापरणाऱ्या दुसऱ्या कोणाकडून व्यवसाय काढला जात नाही.", "Request profile deletion": "प्रोफाइल डिलीट करण्याची विनंती करा", "Open dashboard": "डॅशबोर्ड उघडा", "Open my enquiries": "माझ्या चौकशी उघडा", "Log out": "लॉग आउट", "This sends a request to the Maharashtra Connect admin. After approval, your account, your business listing, its photos and its reviews are removed permanently.": "ही विनंती महाराष्ट्र कनेक्ट ॲडमिनकडे जाईल. मंजुरीनंतर तुमचे खाते, व्यवसायाची माहिती, फोटो आणि रिव्ह्यू कायमचे काढले जातील.", "This sends a request to the Maharashtra Connect admin. After approval, your account and your enquiries are removed permanently.": "ही विनंती महाराष्ट्र कनेक्ट ॲडमिनकडे जाईल. मंजुरीनंतर तुमचे खाते आणि तुमच्या चौकशी कायमच्या काढल्या जातील.", "Why are you leaving? (optional)": "तुम्ही का जात आहात? (ऐच्छिक)", "Choose a reason": "कारण निवडा", "Business closed": "व्यवसाय बंद झाला", "Getting too many calls": "खूप फोन येतात", "Made a duplicate account": "दुसरे खाते चुकून बनवले", "Privacy concern": "गोपनीयतेची काळजी", "Other": "इतर", "Send deletion request": "डिलीटची विनंती पाठवा", "Keep my profile": "माझे प्रोफाइल ठेवा", "Cancel deletion request": "डिलीटची विनंती रद्द करा", "Waiting for approval from the Maharashtra Connect admin. Until then your profile and business listing stay as they are.": "महाराष्ट्र कनेक्ट ॲडमिनच्या मंजुरीची वाट पाहत आहे. तोपर्यंत तुमचे प्रोफाइल आणि व्यवसायाची माहिती आहे तशीच राहील.", "Waiting for approval from the Maharashtra Connect admin. Until then your profile stays as it is.": "महाराष्ट्र कनेक्ट ॲडमिनच्या मंजुरीची वाट पाहत आहे. तोपर्यंत तुमचे प्रोफाइल आहे तसेच राहील.", "Have a business?": "तुमचा व्यवसाय आहे?", "List it free. It goes live right away.": "मोफत नोंदवा. लगेच लाइव्ह होतो.", "My business": "माझा व्यवसाय", "Local news": "स्थानिक बातमी", "New stock": "नवीन माल", "Event": "कार्यक्रम", "Travel & weather": "प्रवास व हवामान", "Festival": "सण-उत्सव", "Alert": "सूचना", "All Maharashtra": "संपूर्ण महाराष्ट्र", "Posting as": "या नावाने टाकत आहात", "Type of news": "बातमीचा प्रकार", "Headline": "मथळा", "Photo (optional)": "फोटो (ऐच्छिक)", "Post only true local news. Readers can report a post, and the Maharashtra Connect admin removes false or abusive news. You can post": "फक्त खरी स्थानिक बातमी टाका. वाचक बातमीची तक्रार करू शकतात आणि खोटी किंवा अपमानास्पद बातमी महाराष्ट्र कनेक्ट ॲडमिन काढून टाकतात. आज तुम्ही", "today (3 a day).": "बातम्या टाकू शकता (दिवसाला 3).", "Your headline shows here": "तुमचा मथळा इथे दिसेल", "Your news shows here.": "तुमची बातमी इथे दिसेल.", "e.g. Fresh surmai at Malvan jetty this morning": "उदा. आज सकाळी मालवण जेटीवर ताजी सुरमई", "What happened, where and when. 300 words or less.": "काय, कुठे आणि कधी घडले. 300 शब्दांपर्यंत.", "Choose the ad type": "जाहिरातीचा प्रकार निवडा", "Opening ad": "सुरुवातीची जाहिरात", "Full screen when someone opens the app. Plays 5 to 30 seconds and can be skipped after 5.": "कोणी ॲप उघडल्यावर पूर्ण स्क्रीनवर दिसते. 5 ते 30 सेकंद चालते आणि 5 सेकंदांनंतर वगळता येते.", "Banner": "बॅनर", "A strip on the home page and in search results. Always visible, never blocks anyone.": "मुख्यपानावर आणि शोध निकालांत एक पट्टी. नेहमी दिसते, कोणाला अडवत नाही.", "Featured listing": "फीचर्ड (खास) नोंद", "Your business shows first, with a ★ Featured tag, when people search your gaon and type.": "लोक तुमचे गाव आणि व्यवसायाचा प्रकार शोधतात तेव्हा तुमचा व्यवसाय ★ फीचर्ड खुणेसह सर्वात आधी दिसतो.", "What the ad says": "जाहिरातीत काय लिहायचे", "Your listing": "तुमची नोंद", "Short message": "छोटा संदेश", "Ad photo (optional)": "जाहिरातीचा फोटो (ऐच्छिक)", "Without a photo, the ad uses your business picture.": "फोटो नसेल तर तुमच्या व्यवसायाचे चित्र वापरले जाते.", "Button on the ad": "जाहिरातीवरील बटण", "Call now": "आता फोन करा", "WhatsApp us": "व्हॉट्सॲप करा", "See our page": "आमचे पान पाहा", "Where and how long": "कुठे आणि किती दिवस", "Show it to people in": "यांना दाखवा", "For": "कालावधी", "1 day": "1 दिवस", "7 days": "7 दिवस", "30 days": "30 दिवस", "Start date": "सुरुवातीची तारीख", "After you send this, Maharashtra Connect will call you on": "हे पाठवल्यावर महाराष्ट्र कनेक्ट तुम्हाला", "to confirm the dates and the ad charges. The ad starts only after that call.": "या नंबरवर फोन करून तारखा आणि जाहिरातीचे शुल्क नक्की करेल. त्या फोननंतरच जाहिरात सुरू होईल.", "Send ad request": "जाहिरातीची विनंती पाठवा", "Your short message shows here.": "तुमचा छोटा संदेश इथे दिसेल.", "Play full-screen preview": "पूर्ण स्क्रीन पूर्वावलोकन", "My ad requests": "माझ्या जाहिरात विनंत्या", "Waiting for a call from Maharashtra Connect": "महाराष्ट्र कनेक्टच्या फोनची वाट", "Confirmed": "नक्की झाले", "Live now": "आता चालू", "Ended": "संपली", "Cancelled": "रद्द", "Cancel request": "विनंती रद्द करा", "e.g. Diwali toys and return gifts. Open till 9 pm.": "उदा. दिवाळीची खेळणी आणि रिटर्न गिफ्ट्स. रात्री 9 पर्यंत उघडे.", "Shows on the home page and in search results.": "मुख्यपानावर आणि शोध निकालांत दिसते.", "Shows first in search results for your gaon and business type.": "तुमच्या गावाच्या आणि व्यवसायाच्या प्रकाराच्या शोधात सर्वात आधी दिसते.", "A featured ad uses your listing as it is, with its photos, rating and hours. Keep them up to date.": "फीचर्ड जाहिरातीत तुमची नोंद जशी आहे तशी फोटो, रेटिंग आणि वेळांसह दिसते. ती अद्ययावत ठेवा.", "About Maharashtra Connect": "महाराष्ट्र कनेक्टबद्दल", "Maharashtra Connect (महाराष्ट्र कनेक्ट)": "महाराष्ट्र कनेक्ट (Maharashtra Connect)", "puts every Maharashtra business in one place, from Mumbai to Nagpur: hotels and homestays, tours, khanaval, kirana, fish, mango and kaju, taxis, repairs, events, bhajan and mahila mandals, and more.": "मुंबईपासून नागपूरपर्यंत महाराष्ट्रातील प्रत्येक व्यवसाय एकाच ठिकाणी आणते: हॉटेल आणि होमस्टे, सहली, खानावळ, किराणा, मासे, आंबा आणि काजू, टॅक्सी, दुरुस्ती, कार्यक्रम, भजन आणि महिला मंडळे, आणि बरेच काही.", "For buyers": "ग्राहकांसाठी", "Choose your station, gaon and what you need, or type a gaon, beach or pincode.": "तुमचे स्टेशन, गाव आणि काय हवे ते निवडा, किंवा गाव, बीच किंवा पिनकोड लिहा.", "Call, WhatsApp, or send a “Do you have it?” enquiry. The business replies to you directly.": "फोन करा, व्हॉट्सॲप करा, किंवा “तुमच्याकडे आहे का?” अशी चौकशी पाठवा. व्यवसाय तुम्हाला थेट उत्तर देतो.", "Rates, where shown, are a guide from the business. Always confirm before you book.": "दिसणारे दर व्यावसायिकाने दिलेले अंदाजे दर आहेत. बुकिंगपूर्वी नेहमी खात्री करा.", "For businesses": "व्यवसायांसाठी", "Listing is free and goes live right away.": "नोंदणी मोफत आहे आणि लगेच लाइव्ह होते.", "Post short local news (up to 3 a day) and ask for an ad from your dashboard.": "छोट्या स्थानिक बातम्या टाका (दिवसाला 3 पर्यंत) आणि डॅशबोर्डवरून जाहिरात मागा.", "Rate the buyers who contact you, the same way buyers rate you.": "ग्राहक जसे तुम्हाला रेटिंग देतात, तसेच संपर्क करणाऱ्या ग्राहकांना तुम्हीही रेटिंग द्या.", "Please be careful": "कृपया काळजी घ्या", "Maharashtra Connect does not verify sellers yet. Check reviews, talk to the seller, and confirm before you pay any advance.": "महाराष्ट्र कनेक्ट अजून विक्रेत्यांची पडताळणी करत नाही. रिव्ह्यू पाहा, विक्रेत्याशी बोला आणि कोणताही ॲडव्हान्स देण्याआधी खात्री करा.", "Contact us": "संपर्क", ". To report a wrong or fake listing, open it and tap": ". चुकीच्या किंवा खोट्या व्यवसायाची तक्रार करण्यासाठी तो उघडा आणि हे दाबा:", "Privacy policy": "गोपनीयता धोरण", "Terms of use": "वापराचे नियम", "Log in or sign up": "लॉग इन किंवा नोंदणी", "Free for buyers and businesses.": "ग्राहक आणि व्यवसायांसाठी मोफत.", "Continue with Google": "Google ने पुढे जा", "OR": "किंवा", "Log in": "लॉग इन", "New account": "नवीन खाते", "Password": "पासवर्ड", "Show password": "पासवर्ड दाखवा", "Forgot password?": "पासवर्ड विसरलात?", "Email login": "ईमेल लॉग इन", "Choose a password": "पासवर्ड निवडा", "Create account": "खाते तयार करा", "We will email you a link to confirm your account.": "खाते नक्की करण्यासाठी आम्ही तुम्हाला ईमेलवर लिंक पाठवू.", "At least 6 letters or numbers": "किमान 6 अक्षरे किंवा अंक", "Forgot password": "पासवर्ड विसरलात", "We will email you a link to choose a new password.": "नवीन पासवर्ड निवडण्यासाठी आम्ही ईमेलवर लिंक पाठवू.", "Send reset link": "लिंक पाठवा", "Back to login": "लॉग इनकडे परत", "Check your email": "तुमचा ईमेल तपासा", "If": "", "has an account, we sent it a link. Open it on this same phone or computer to choose a new password.": "या ईमेलचे खाते असल्यास त्यावर आम्ही लिंक पाठवली आहे. नवीन पासवर्ड निवडण्यासाठी ती याच फोन किंवा कॉम्प्युटरवर उघडा.", "No email? Check the Spam folder.": "ईमेल आला नाही? Spam फोल्डर तपासा.", "Choose a new password": "नवीन पासवर्ड निवडा", "New password": "नवीन पासवर्ड", "Save new password": "नवीन पासवर्ड सेव्ह करा", "Confirm your email": "तुमचा ईमेल नक्की करा", "We sent a link to": "", ". Open your email and tap": " वर आम्ही लिंक पाठवली आहे. ईमेल उघडून", ". You will come back here, logged in.": " वर टॅप करा. मग तुम्ही लॉग इन होऊन इथे परत याल.", "No email? Check the Spam folder. If you open the link on another phone, come back here and log in with your email and password.": "ईमेल आला नाही? Spam फोल्डर तपासा. लिंक दुसऱ्या फोनवर उघडल्यास इथे परत येऊन ईमेल आणि पासवर्डने लॉग इन करा.", "Send the link again": "लिंक पुन्हा पाठवा", "Tell us about you": "तुमच्याबद्दल सांगा", "I'm a buyer": "मी ग्राहक आहे", "I'm a seller": "मी विक्रेता आहे", "Full name": "पूर्ण नाव", "Mobile number": "मोबाइल नंबर", "Gmail / email ID": "Gmail / ईमेल आयडी", "We don't check phone numbers yet, so please type yours carefully. Buyers and sellers will call this number.": "आम्ही अजून फोन नंबर तपासत नाही, म्हणून तुमचा नंबर काळजीपूर्वक लिहा. ग्राहक आणि विक्रेते याच नंबरवर फोन करतील.", "Station / Taluka": "स्टेशन / तालुका", "Business category": "व्यवसायाचा प्रकार", "Choose": "निवडा", "Your phone number and address stay private. Businesses only see your name, username and rating.": "तुमचा फोन नंबर आणि पत्ता खाजगी राहतो. व्यवसायांना फक्त तुमचे नाव, युजरनेम आणि रेटिंग दिसते.", "Edit my profile": "माझे प्रोफाइल बदला", "I am a": "मी आहे", "Tap a star": "स्टारवर टॅप करा", "What went well?": "काय चांगले होते?", "Anything wrong?": "काही चुकले का?", "Comment (optional)": "प्रतिक्रिया (ऐच्छिक)", "Submit rating": "रेटिंग पाठवा", "Stars": "स्टार", "e.g. They kept the toy ready for me.": "उदा. त्यांनी माझ्यासाठी खेळणे तयार ठेवले.", "Phone number does not work": "फोन नंबर चालत नाही", "Business has closed": "व्यवसाय बंद झाला आहे", "Wrong location on the map": "नकाशावर चुकीची जागा", "Wrong or misleading rates": "चुकीचे किंवा दिशाभूल करणारे दर", "Fake or duplicate listing": "खोटी किंवा दुहेरी नोंद", "Rude or abusive": "उद्धट किंवा अपमानास्पद", "Send report": "तक्रार पाठवा", "The Maharashtra Connect admin checks every report in admin.exe.": "महाराष्ट्र कनेक्ट ॲडमिन प्रत्येक तक्रार तपासतात.", "Open phone dialer": "फोन डायलर उघडा", "If nothing opens on this device, dial the number above.": "या फोनवर काही उघडले नाही तर वरचा नंबर डायल करा.", "Open WhatsApp": "व्हॉट्सॲप उघडा", "Open email app": "ईमेल ॲप उघडा", "Before you book or pay": "बुकिंग किंवा पैसे देण्याआधी", "Maharashtra Connect has not started verifying sellers yet. Anyone can list a business here.": "महाराष्ट्र कनेक्टने अजून विक्रेत्यांची पडताळणी सुरू केलेली नाही. इथे कोणीही व्यवसाय नोंदवू शकतो.", "Do not pay any advance until you have confirmed the booking with the seller.": "विक्रेत्याशी बुकिंग नक्की केल्याशिवाय कोणताही ॲडव्हान्स देऊ नका.", "Talk to them on the phone. Visit the shop or hotel if you can.": "त्यांच्याशी फोनवर बोला. शक्य असल्यास दुकान किंवा हॉटेलला भेट द्या.", "Check the ratings and reviews first.": "आधी रेटिंग आणि रिव्ह्यू पाहा.", "Never share an OTP, UPI PIN or bank password with anyone.": "OTP, UPI PIN किंवा बँकेचा पासवर्ड कधीही कोणालाही सांगू नका.", "If something feels wrong, use “Report this listing”.": "काही चुकीचे वाटल्यास “या व्यवसायाची तक्रार करा” वापरा.", "You will see this message once a day.": "हा संदेश दिवसातून एकदा दिसेल.", "I understand, continue": "समजले, पुढे जा", "Cancel": "रद्द करा", "Pin placed. Drag it to your shop door if needed.": "खूण लावली. गरज असल्यास ती दुकानाच्या दारापर्यंत ओढा.", "Location is not available on this device. Tap the map where your shop is.": "या फोनवर जागा मिळत नाही. नकाशावर तुमच्या दुकानाच्या जागी टॅप करा.", "Pin placed at your current location. Drag it to your shop door if needed.": "तुमच्या सध्याच्या जागी खूण लावली. गरज असल्यास ती दुकानाच्या दारापर्यंत ओढा.", "Could not get your location. Tap the map where your shop is.": "तुमची जागा मिळाली नाही. नकाशावर तुमच्या दुकानाच्या जागी टॅप करा.", "Pin placed. Buyers will get directions to this spot.": "खूण लावली. ग्राहकांना याच जागेचा रस्ता मिळेल.", "Your question is ready. Tap Send enquiry.": "तुमचा प्रश्न तयार आहे. “चौकशी पाठवा” वर टॅप करा.", "Thanks. Your rating is published.": "धन्यवाद. तुमचे रेटिंग प्रसिद्ध झाले.", "Cannot reach Maharashtra Connect right now. Please check your internet and refresh.": "आत्ता महाराष्ट्र कनेक्टशी संपर्क होत नाही. इंटरनेट तपासा आणि पान रिफ्रेश करा.", "Logged in.": "लॉग इन झाले.", "Logged out.": "लॉग आउट झाले.", "Password saved.": "पासवर्ड सेव्ह झाला.", "Profile saved.": "प्रोफाइल सेव्ह झाले.", "Reply sent.": "उत्तर पाठवले.", "Saved. Thanks for rating.": "सेव्ह झाले. रेटिंगसाठी धन्यवाद.", "Please log in to report. This stops fake reports.": "तक्रार करण्यासाठी लॉग इन करा. यामुळे खोट्या तक्रारी थांबतात.", "Report sent. The admin will check it.": "तक्रार पाठवली. ॲडमिन ती तपासतील.", "Deletion request sent to the admin.": "डिलीटची विनंती ॲडमिनकडे पाठवली.", "Deletion request cancelled.": "डिलीटची विनंती रद्द केली.", "News deleted.": "बातमी डिलीट केली.", "Ad request sent. Maharashtra Connect will call you to confirm.": "जाहिरातीची विनंती पाठवली. नक्की करण्यासाठी महाराष्ट्र कनेक्ट तुम्हाला फोन करेल.", "Ad request cancelled.": "जाहिरातीची विनंती रद्द केली.", "You can add up to 8 photos.": "तुम्ही 8 फोटोपर्यंत टाकू शकता.", "Changes saved. They are live now.": "बदल सेव्ह झाले. ते आता लाइव्ह आहेत.", "Published. Your business is live.": "प्रकाशित झाले. तुमचा व्यवसाय लाइव्ह आहे.", "Published. Your news is live in Maharashtra News.": "प्रकाशित झाले. तुमची बातमी महाराष्ट्र बातम्यांमध्ये दिसत आहे.", "Saved. Your news is updated.": "सेव्ह झाले. तुमची बातमी अपडेट झाली.", "Sent again. Check your email.": "पुन्हा पाठवले. तुमचा ईमेल तपासा.", "Email confirmed. Now log in with your email and password.": "ईमेल नक्की झाला. आता ईमेल आणि पासवर्डने लॉग इन करा.", "Open the reset link on the same phone or computer where you asked for it.": "जिथे विनंती केली त्याच फोन किंवा कॉम्प्युटरवर लिंक उघडा.", "That email ID does not look right. Check it and try again.": "हा ईमेल आयडी बरोबर दिसत नाही. तपासून पुन्हा प्रयत्न करा.", "The password must be at least 6 letters or numbers.": "पासवर्ड किमान 6 अक्षरे किंवा अंकांचा हवा.", "Enter your full name.": "तुमचे पूर्ण नाव लिहा.", "Username: 3 to 24 letters, numbers, _ or . (no spaces).": "युजरनेम: 3 ते 24 अक्षरे, अंक, _ किंवा . (जागा नको).", "Enter a 10-digit mobile number starting with 6, 7, 8 or 9.": "6, 7, 8 किंवा 9 ने सुरू होणारा 10 अंकी मोबाइल नंबर लिहा.", "Enter your Gmail or email ID.": "तुमचा Gmail किंवा ईमेल आयडी लिहा.", "Enter your gaon or area.": "तुमचे गाव किंवा परिसर लिहा.", "Enter your 6-digit pincode. Maharashtra pincodes start with 4.": "तुमचा 6 अंकी पिनकोड लिहा. महाराष्ट्रातील पिनकोड 4 ने सुरू होतात.", "Your login has expired. Close this and log in again.": "तुमचे लॉग इन संपले आहे. हे बंद करून पुन्हा लॉग इन करा.", "This email already has an account. Tap Log in above.": "या ईमेलचे खाते आधीच आहे. वर “लॉग इन” वर टॅप करा.", "Prices are not allowed on Maharashtra Connect. Remove the price and try again.": "महाराष्ट्र कनेक्टवर किंमत लिहिता येत नाही. किंमत काढून पुन्हा प्रयत्न करा.", "You can post 3 news a day. Please try again tomorrow.": "दिवसाला 3 बातम्या टाकता येतात. उद्या पुन्हा प्रयत्न करा.", "That username is already taken. Please choose another one.": "हे युजरनेम आधीच घेतले आहे. दुसरे निवडा.", "You already have a deletion request waiting for approval.": "तुमची डिलीटची एक विनंती आधीच मंजुरीच्या प्रतीक्षेत आहे.", "You are not allowed to do that. Please log in again and retry.": "हे करण्याची परवानगी नाही. पुन्हा लॉग इन करून प्रयत्न करा.", "No internet connection. Please check your network and try again.": "इंटरनेट नाही. नेटवर्क तपासून पुन्हा प्रयत्न करा.", "Too many tries. Please wait a few minutes and try again.": "खूप वेळा प्रयत्न झाले. काही मिनिटे थांबून पुन्हा प्रयत्न करा.", "Google login is not switched on yet. Please use email for now.": "Google लॉग इन अजून सुरू नाही. सध्या ईमेल वापरा.", "Please choose a password different from your old one.": "जुन्या पासवर्डपेक्षा वेगळा पासवर्ड निवडा.", "Email or password is wrong. New here? Tap New account above.": "ईमेल किंवा पासवर्ड चुकीचा आहे. नवीन आहात? वर “नवीन खाते” वर टॅप करा.", "Please confirm your email first: open the link we sent you (check Spam too).": "आधी तुमचा ईमेल नक्की करा: आम्ही पाठवलेली लिंक उघडा (Spam फोल्डरही तपासा).", "This confirmation link has expired. Log in with your email and password to get a new one.": "ही लिंक जुनी झाली आहे. नवीन लिंकसाठी ईमेल आणि पासवर्डने लॉग इन करा.", "Choose a longer password: at least 6 letters or numbers.": "मोठा पासवर्ड निवडा: किमान 6 अक्षरे किंवा अंक.", "Email login is switched off right now. Please use Continue with Google.": "ईमेल लॉग इन सध्या बंद आहे. “Google ने पुढे जा” वापरा.", "Choose 1 to 5 stars.": "1 ते 5 स्टार निवडा.", "Sending…": "पाठवत आहे…", "Saving…": "सेव्ह करत आहे…", "Publishing…": "प्रकाशित करत आहे…", "Creating account…": "खाते तयार करत आहे…", "Logging in…": "लॉग इन करत आहे…", "Uploading photos…": "फोटो अपलोड करत आहे…", "Please wait…": "कृपया थांबा…", "just now": "आत्ताच", "yesterday": "काल" };
const MR_DAYS = { Sun: 'रवि', Mon: 'सोम', Tue: 'मंगळ', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि' };
Object.assign(MR, { "Type of business": "व्यवसायाचा प्रकार", "Search the list or type your own": "यादीत शोधा किंवा स्वतः लिहा",
  "Choose a category first": "आधी प्रकार निवडा", "Pick from the list. Not there? Type your own, e.g. Coconut tree climber.": "यादीतून निवडा. यादीत नसेल तर स्वतः लिहा, उदा. नारळ पाडणारा.",
  "How will buyers search for you?": "ग्राहक तुम्हाला कसे शोधतील?", "Words people may type, even spelling mistakes, separated by commas.": "लोक टाइप करतील असे शब्द, चुकीचे स्पेलिंगसुद्धा, स्वल्पविरामाने वेगळे लिहा.",
  "Rates (optional)": "दर (ऐच्छिक)", "A range helps buyers plan, e.g. 1500 to 3000 per night. Leave empty if it varies.": "दरांची श्रेणी दिल्याने ग्राहकांना अंदाज येतो, उदा. प्रति रात्र 1500 ते 3000. दर बदलत असतील तर रिकामे ठेवा.",
  "Rate for…": "दर कशासाठी…", "Add the lowest rate too.": "सर्वात कमी दरही लिहा.", "The second rate must be the same or higher.": "दुसरा दर तेवढाच किंवा जास्त असावा.",
  "Rates go only in the Rates boxes and must be correct. Do not put prices in the name or description.": "दर फक्त दरांच्या रकान्यात आणि बरोबर लिहा. नाव किंवा वर्णनात किंमत लिहू नका.", "Places to visit": "पर्यटन स्थळे" });
const MR_RX = [
  [/^Add a photo and at least 2 lines about what you sell, so Google can show your shop\. (\d+) more letters?\.$/, (m, n) => `फोटो आणि तुम्ही काय विकता याबद्दल किमान 2 ओळी लिहा, म्हणजे Google तुमचे दुकान दाखवू शकेल. अजून ${n} ${n === '1' ? 'अक्षर' : 'अक्षरे'}.`],
  [/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat)( \(today\))?$/, (m, d, today) => MR_DAYS[d] + (today ? ' (आज)' : '')],
  [/^\((\d+) ratings?\)$/, '($1 रेटिंग)'],
  [/^Every day, (.+)$/, 'रोज, $1'],
  [/^(\d+) ratings? from people who contacted this business$/, 'संपर्क केलेल्या लोकांकडून $1 रेटिंग'],
  [/^Namaskar, (.+)$/, 'नमस्कार, $1'],
  [/^Live since (.+)$/, '$1 पासून लाइव्ह'],
  [/^(\d+) waiting for your reply$/, '$1 तुमच्या उत्तराची वाट पाहत आहेत'],
  [/^from (\d+) customers?$/, '$1 ग्राहकांकडून'],
  [/^(\d+) posted · up to 3 a day$/, '$1 टाकल्या · दिवसाला 3 पर्यंत'],
  [/^(\d+) requests? waiting for a call$/, '$1 विनंती फोनच्या प्रतीक्षेत'],
  [/^(\d+) buyer enquir(?:y is|ies are) waiting for your reply\.$/, '$1 ग्राहकांची चौकशी तुमच्या उत्तराची वाट पाहत आहे.'],
  [/^Deletion requested on (.+)\.$/, '$1 रोजी डिलीटची विनंती केली.'],
  [/^Reason given: “(.*)”$/, 'दिलेले कारण: “$1”'],
  [/^News for (.+) ·$/, (m, w) => (MR[w] || w) + ' साठी बातम्या ·'],
  [/^(\d+) \/ 300 words$/, '$1 / 300 शब्द'],
  [/^(\d+) more$/, 'अजून $1'],
  [/^Only ([A-Z][\w .'-]{1,40})$/, 'फक्त $1'],
  [/^([A-Z][\w .'-]{1,30}) station area$/, '$1 स्टेशन परिसर'],
  [/^Whole (\w+) district$/, (m, d) => 'संपूर्ण ' + (DIST_MR[d] || d) + ' जिल्हा'],
  [/^(Raigad|Ratnagiri|Sindhudurg) district$/, (m, d) => DIST_MR[d] + ' जिल्हा'],
  [/^For ([A-Z][\w .'-]{1,40})$/, (m, w) => (MR[w] || w) + ' साठी'],
  [/^Sponsored · (.+)$/, 'प्रायोजित · $1'],
  [/^(\d+) days? from (.+) · (.+)$/, '$2 पासून $1 दिवस · $3'],
  [/^Rate ([^,]{2,60})$/, '$1 ला रेटिंग द्या'],
  [/^Call ([^,+]{2,60})$/, '$1 यांना फोन करा'],
  [/^WhatsApp ([^,]{2,60})$/, '$1 यांना व्हॉट्सॲप करा'],
  [/^Email ([^,@]{2,60})$/, '$1 यांना ईमेल करा'],
  [/^(.+) sees it in their Maharashtra Connect enquiries\. Your phone number stays hidden unless you call\.$/, '$1 यांना हे त्यांच्या महाराष्ट्र कनेक्ट चौकशीत दिसेल. तुम्ही फोन केल्याशिवाय तुमचा नंबर लपलेला राहतो.'],
  [/^Welcome, (.*)\. Your account is ready\.$/, 'स्वागत आहे, $1. तुमचे खाते तयार आहे.'],
  [/^Sent to (.+)\. You'll see the reply in My enquiries\.$/, '$1 यांना पाठवले. उत्तर “माझ्या चौकशी” मध्ये दिसेल.'],
  [/^Copied (.+)$/, '$1 कॉपी केले'],
  [/^Select and copy: (.+)$/, 'निवडून कॉपी करा: $1'],
  [/^Station changed to (.+)\.$/, 'स्टेशन बदलून $1 केले.'],
  [/^Preview only\. In the live ad, “(.+)” works for buyers\.$/, 'हे फक्त पूर्वावलोकन आहे. खऱ्या जाहिरातीत ग्राहकांसाठी “$1” चालेल.'],
  [/^Put rates in the Rates boxes, not in the text\. Remove “(.+)”\.$/, 'दर मजकुरात नको, दरांच्या रकान्यात लिहा. “$1” काढून टाका.'],
  [/^Places to visit in (.+)$/, '$1 मधील पर्यटन स्थळे'],
  [/^Best places near (.+) →$/, '$1 जवळची उत्तम ठिकाणे →'],
  [/^Please fill in (.+)$/, 'कृपया भरा: $1'],
  [/^Skip in (\d+)$/, '$1 सेकंदात वगळा'],
  [/^Businesses near (.+)$/, '$1 जवळचे व्यवसाय'],
  [/^Own a homestay, shop or service near (.+)\? List it free\.$/, '$1 जवळ तुमचे होमस्टे, दुकान किंवा सेवा आहे? मोफत नोंदवा.'],
  [/^To keep Maharashtra News true, only writers approved by Maharashtra Connect can post\. To become a news writer, write to$/, 'महाराष्ट्र बातम्या खऱ्या राहाव्यात म्हणून फक्त महाराष्ट्र कनेक्टने मंजूर केलेले लेखकच बातमी टाकू शकतात. बातमी लेखक होण्यासाठी तुमचे नाव आणि व्यवसाय लिहून इथे ईमेल करा:'],
  [/^with your name and business\.$/, ''],
  [/^That username is already taken\. We suggest (@\S+)\. Tap Create account again\.$/, 'हे युजरनेम आधीच घेतले आहे. आम्ही $1 सुचवतो. पुन्हा “खाते तयार करा” वर टॅप करा.'],
  [/^That username is already taken\. We suggest (@\S+)\. Tap Save changes again\.$/, 'हे युजरनेम आधीच घेतले आहे. आम्ही $1 सुचवतो. पुन्हा “बदल सेव्ह करा” वर टॅप करा.'],
  [/^(\d+) listed$/, '$1 नोंदी'],
  [/^Last updated (.+)$/, 'शेवटचा बदल: $1'],
  [/^Open any business and use “(.+)”\. Their reply shows up here\.$/, 'कोणताही व्यवसाय उघडा आणि “$1” वापरा. त्यांचे उत्तर इथे दिसेल.'],
  [/^Something went wrong\. (.*)$/, 'काहीतरी चुकले. $1'],
  [/just now/, 'आत्ताच'], [/(\d+) min ago/, '$1 मिनिटांपूर्वी'], [/(\d+) h ago/, '$1 तासांपूर्वी'], [/(\d+) days ago/, '$1 दिवसांपूर्वी'],
];

// Marathi for the newer pages. The older parts use t() keys; the newer pages are written in English, and when Marathi is
// chosen this swaps their text (and placeholders) as it appears on screen. Exact sentences first, then MR_RX patterns.
function mrText(raw) {
  const k = raw.replace(/\s+/g, ' ').trim();
  if (!k || !/[A-Za-z]/.test(k)) return null;
  if (k in MR) return MR[k];
  for (const [rx, rep] of MR_RX) if (rx.test(k)) return k.replace(rx, rep);
  if (/\b(Raigad|Ratnagiri|Sindhudurg)\b/.test(k)) return k.replace(/\b(Raigad|Ratnagiri|Sindhudurg)\b/g, d => DIST_MR[d]);
  return null;
}
const MR_SKIP = 'script,style,textarea,.leaflet-container,[data-keep-en],ins.adsbygoogle,.av'; // .av: a person's initials ('AD' is not 'जाहिरात')
function toMarathi(root) {
  if (S.lang !== 'mr' || !root) return;
  if (root.nodeType === 3) { mrNode(root); return; }
  if (root.nodeType !== 1 || root.closest(MR_SKIP)) return;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest(MR_SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; let n;
  while ((n = walk.nextNode())) nodes.push(n);
  nodes.forEach(mrNode);
  [root, ...root.querySelectorAll('[placeholder],[aria-label],[title]')].forEach(el => ['placeholder', 'aria-label', 'title'].forEach(a => {
    const v = el.getAttribute?.(a); const m = v && mrText(v);
    if (m != null) { (el.__en ||= {})[a] ??= v; el.setAttribute(a, m); }
  }));
}
function mrNode(n) {
  if (n.parentElement?.closest(MR_SKIP)) return;
  const v = n.nodeValue, m = mrText(v);
  if (m == null) return;
  n.__en ??= v;
  n.nodeValue = v.match(/^\s*/)[0] + m + v.match(/\s*$/)[0];
}
// Back to English: put back the text that was swapped (pages that are drawn again come back in English anyway).
function toEnglish(root) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let n; while ((n = walk.nextNode())) if (n.__en != null) { n.nodeValue = n.__en; delete n.__en; }
  root.querySelectorAll('*').forEach(el => { if (el.__en) { Object.entries(el.__en).forEach(([a, v]) => el.setAttribute(a, v)); delete el.__en; } });
}
const mrWatch = new MutationObserver(list => {
  if (S.lang !== 'mr') return;
  list.forEach(m => m.addedNodes.forEach(toMarathi));
});

const stName = k => ST[k] ? (S.lang === 'mr' ? ST[k].mr : ST[k].en) : k;
const catName = k => { const c = CAT[catKey(k)]; return S.lang === 'mr' ? c.mr : c.en; };
const bizType = b => b.sub ? subLabel(b.sub, S.lang) : catName(b.cat); // "Plumber", or the main type when none
// Optional rate range a seller gives (owner 2026-10-18: "let all category people put rate online").
const RATE_UNITS = { night: ['per night', 'प्रति रात्र'], person: ['per person', 'प्रति व्यक्ती'], day: ['per day', 'प्रति दिवस'],
  trip: ['per trip', 'प्रति फेरी'], hour: ['per hour', 'प्रति तास'], kg: ['per kg', 'प्रति किलो'], dozen: ['per dozen', 'प्रति डझन'],
  piece: ['per piece', 'प्रति नग'], plate: ['per plate', 'प्रति थाळी'], visit: ['per visit', 'प्रति भेट'], month: ['per month', 'प्रति महिना'],
  sqft: ['per sq ft', 'प्रति चौ. फूट'], total: ['in total', 'एकूण'] };
const rupees = n => '₹' + Number(n).toLocaleString('en-IN');
function rateText(b) {
  if (!b.rateMin) return '';
  const mr = S.lang === 'mr', unit = RATE_UNITS[b.rateUnit] ? ' ' + RATE_UNITS[b.rateUnit][mr ? 1 : 0] : '';
  if (b.rateMax && +b.rateMax !== +b.rateMin) return `${rupees(b.rateMin)} – ${rupees(b.rateMax)}${unit}`;
  if (b.rateMax) return rupees(b.rateMin) + unit;
  return mr ? `${rupees(b.rateMin)} पासून${unit}` : `From ${rupees(b.rateMin)}${unit}`;
}
// a typed sub-type ("plumber", "प्लंबर") back to its key, within one category or any
const subKeyOf = (cat, text) => { const f = String(text || '').trim().toLowerCase(); const hit = (SUBS[cat] || []).find(([k, en, mr]) => f && (en.toLowerCase() === f || mr === f || k === f)); return hit ? hit[0] : ''; };
const subKeyAny = text => { for (const c of CATS) { const k = subKeyOf(c.k, text); if (k) return k; } return ''; };
const subMatch = (b, key) => b.sub === key || (b.sub && fold(b.sub) === fold(SUB_BY_KEY[key]?.en || key));

/* ================= state ================= */
const S = {
  lang: store.get('lang', IN_APP ? 'mr' : 'en'), // the app is Marathi first (owner, 22 Nov 2026); the website stays English first for Google
  session: null,
  user: null,
  myBiz: [],
  enquiries: [],
  myReviews: [],
  buyerRatings: {},
  stats: {}, adStats: {}, dashPeriod: 'month',
  deletion: null,
  search: { dist: '', station: '', gaon: '', cat: '', sub: '', text: '', places: false, ptype: '', raw: '', ...store.get('search', {}) },
  news: [],
  adReqs: [],
  newsFilter: 'all',
  newsPlace: store.get('newsPlace', null) || { station: '', gaon: '' },
  newsLiked: new Set(), // news this person gave a heart (0038)
  newsDraft: null,
  adDraft: null,
  filters: { open: false, r4: false, sort: 'near' },
  view: { name: 'home', p: {} },
  sel: null,
  mapMode: 'list',
  draft: null,
};
// Only small per-browser preferences are kept here; everything else lives in Supabase.
function save() { store.set('lang', S.lang); store.set('search', S.search); store.set('newsPlace', S.newsPlace); }

const allBiz = () => { const ids = new Set(CACHE.biz.map(b => b.id)); return [...S.myBiz.filter(b => !ids.has(b.id)), ...CACHE.biz]; };
const getBiz = id => allBiz().find(b => b.id === id);
function bizRating(b) { const r = CACHE.ratings[b.id]; return r ? { avg: r.avg, n: r.n } : { avg: 0, n: 0 }; }
function isOpen(b, d = new Date()) {
  if (b.allDay) return true;
  if (b.closedDay != null && d.getDay() === b.closedDay) return false;
  const m = d.getHours() * 60 + d.getMinutes(), o = toMin(b.open), c = toMin(b.close);
  return c > o ? m >= o && m < c : m >= o || m < c;
}
function openLabel(b) {
  if (b.allDay) return `<span class="open">${S.lang === 'mr' ? 'उघडे' : 'Open'} · 24 hours</span>`;
  if (S.lang === 'mr') return isOpen(b) ? `<span class="open">उघडे · ${fmtTime(b.close)} ला बंद होईल</span>` : `<span class="closed">बंद · ${fmtTime(b.open)} ला उघडेल</span>`;
  return isOpen(b) ? `<span class="open">Open · closes ${fmtTime(b.close)}</span>` : `<span class="closed">Closed · opens ${fmtTime(b.open)}</span>`;
}
function refPoint(s = S.search) {
  if (s.station) { const st = ST[s.station], g = st.gaons.find(x => x.name === s.gaon); return g ? { lat: g.lat, lng: g.lng, name: g.name } : { lat: st.lat, lng: st.lng, name: st.en }; }
  const ss = STATIONS.filter(x => !s.dist || x.dist === s.dist);
  return { lat: ss.reduce((a, x) => a + x.lat, 0) / ss.length, lng: ss.reduce((a, x) => a + x.lng, 0) / ss.length, name: s.dist || 'Maharashtra' };
}
function gaonsFor(stKey) {
  const st = ST[stKey]; if (!st) return [];
  const names = st.gaons.map(g => g.name);
  allBiz().filter(b => b.station === stKey && !names.some(n => n.toLowerCase() === b.gaon.toLowerCase())).forEach(b => names.push(b.gaon));
  return names;
}
// A listing's numbers for one period ('month', 'd7', 'd30'), from my_listing_stats() (loadSeller).
function stat(id, period = 'month') { return S.stats[id]?.[period] || null; }
const myBizIds = () => S.user ? S.myBiz.map(b => b.id) : [];

/* ================= covers & map ================= */
/* ---------- what the place offers: tap-to-add facts (design review 1 Nov 2026) ----------
   The seller taps what applies and the words go into "What do you sell or offer?" (comma separated); no new database
   field is needed. The business page shows these words as ticks. Marathi for each is in the MR table. */
const AMEN = {
  hotel: ['Free Wi-Fi', 'AC rooms', 'Hot water', 'Washing machine', 'Free parking', 'Power backup', 'Kitchen use', 'TV', 'Sea view', 'Breakfast', 'Maharashtrian meals', 'Pets allowed'],
  food: ['Pure veg', 'Non-veg', 'Seafood', 'Home delivery', 'Family seating', 'Parking', 'AC hall', 'Thali', 'Takeaway'],
  tours: ['Local guide', 'Pickup', 'Water', 'Snacks', 'Photos', 'Insurance', 'Beginners welcome'],
  cars: ['Driver included', 'AC', 'Airport pickup', 'Luggage space', 'Child seat'],
};
const AMEN_ALL = new Set(Object.values(AMEN).flat().map(x => x.toLowerCase()));
const offerParts = s => String(s || '').split(/\s*,\s*/).map(x => x.trim()).filter(Boolean);
function amenPick(d) {
  const list = AMEN[d.cat]; if (!list) return '';
  const have = new Set(offerParts(d.offer).map(x => x.toLowerCase()));
  return `<div class="amenhead">Tap what you have</div><div class="amenrow">${list.map(x => `<button type="button" class="chip" data-amen="${esc(x)}" aria-pressed="${have.has(x.toLowerCase())}">${esc(x)}</button>`).join('')}</div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-amen]'); if (!b) return;
  const ta = document.getElementById('f-offer'); if (!ta) return;
  const w = b.dataset.amen, parts = offerParts(ta.value), i = parts.findIndex(x => x.toLowerCase() === w.toLowerCase());
  if (i >= 0) parts.splice(i, 1); else parts.push(w);
  const next = parts.join(', ');
  if (next.length > ta.maxLength) { toast('That is too long. Remove something first.'); return; }
  ta.value = next; b.setAttribute('aria-pressed', String(i < 0));
  ta.dispatchEvent(new Event('input', { bubbles: true }));
});
// A listing is shown to Google only with a photo and 80+ letters here (MIN_OFFER_CHARS in functions/[[path]].js):
// the line under the box counts down, so sellers know (docs/designs/seo-plan.md, S6).
const GOOGLE_MIN_OFFER = 80;
function googleHint(offer) {
  const left = GOOGLE_MIN_OFFER - String(offer || '').trim().length;
  return left > 0 ? `Add a photo and at least 2 lines about what you sell, so Google can show your shop. ${left} more letter${left > 1 ? 's' : ''}.`
    : 'Long enough for Google. With a photo, Google can show your shop.';
}
function cover(b, h = 240) {
  if (b.photos && b.photos.length) return `<img src="${b.photos[0]}" alt="Photo of ${esc(b.name)}">`;
  const c = CAT[b.cat], r = rng(hash(b.name));
  let pat = '';
  for (let i = 0; i < 9; i++) {
    const x = (i % 3) * 150 + 30 + r() * 60, y = Math.floor(i / 3) * 90 + 10 + r() * 30;
    pat += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 40 - 20).toFixed(0)} 12 12)" opacity=".18"><g class="ic" style="stroke-width:1.6">${ICONS[c.icon]}</g></g>`;
  }
  return `<svg class="ctone" style="${catVars(b.cat)}" viewBox="0 0 480 ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(c.en)}">
    <rect width="480" height="${h}" style="fill:color-mix(in srgb, var(--c) var(--tint), var(--surface))"/>
    <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${pat}
      <circle cx="240" cy="${h / 2}" r="${h * .26}" style="fill:var(--surface)" stroke="none" opacity=".9"/>
      <g transform="translate(${240 - h * .15} ${h / 2 - h * .15}) scale(${(h * .3 / 24).toFixed(3)})" stroke-width="1.6">${ICONS[c.icon]}</g>
    </g></svg>`;
}
function thumb(b) {
  if (b.photos && b.photos.length) return `<img src="${b.photos[0]}" alt="">`;
  return ic(CAT[b.cat].icon);
}

const PIN_D = 'M0 0C-3-8-13-16-13-25A13 13 0 1 1 13-25C13-16 3-8 0 0Z';
/** Schematic area map. Real site: Leaflet + OpenStreetMap tiles. */
function mapSVG({ center, spanKm, points = [], places = [], coastal, seed = 1, W = 800, H = 600, pick = null, sel = null, numbered = true, ui = 1, lui = ui }) {
  const k = W / spanKm, cos = Math.cos(center.lat * Math.PI / 180);
  const P = (lat, lng) => [W / 2 + (lng - center.lng) * 111.32 * cos * k, H / 2 - (lat - center.lat) * 110.57 * k];
  const R = rng(seed);
  const f = n => n.toFixed(1);
  let s = `<svg class="map" viewBox="0 0 ${W} ${H}" data-cx="${center.lat}" data-cy="${center.lng}" data-k="${k}" data-w="${W}" data-h="${H}" role="img" aria-label="Map">`;
  s += `<rect class="m-land" width="${W}" height="${H}"/>`;
  for (let i = 0; i < 5; i++) s += `<ellipse class="m-park" cx="${f(R() * W)}" cy="${f(R() * H)}" rx="${f(40 + R() * 90)}" ry="${f(30 + R() * 60)}" transform="rotate(${f(R() * 60 - 30)})"/>`;
  for (let i = 0; i < 22; i++) s += `<rect class="m-block" x="${f(W * .22 + R() * W * .56)}" y="${f(H * .22 + R() * H * .56)}" width="${f(22 + R() * 40)}" height="${f(16 + R() * 30)}" rx="3"/>`;
  const ry = H * (.15 + R() * .7);
  s += `<path class="m-river" d="M-30 ${f(ry)} C ${f(W * .3)} ${f(ry - 90 + R() * 180)}, ${f(W * .62)} ${f(ry - 90 + R() * 180)}, ${f(W + 30)} ${f(ry - 50 + R() * 100)}"/>`;
  let roads = '';
  for (let i = 0; i < 5; i++) { const y = (i + .5) * H / 5 + (R() - .5) * 50; roads += `M-20 ${f(y)} C ${f(W / 3)} ${f(y + (R() - .5) * 70)}, ${f(2 * W / 3)} ${f(y + (R() - .5) * 70)}, ${f(W + 20)} ${f(y + (R() - .5) * 90)} `; }
  for (let i = 0; i < 4; i++) { const x = (i + .5) * W / 4 + (R() - .5) * 60; roads += `M${f(x)} -20 C ${f(x + (R() - .5) * 70)} ${f(H / 3)}, ${f(x + (R() - .5) * 70)} ${f(2 * H / 3)}, ${f(x + (R() - .5) * 90)} ${f(H + 20)} `; }
  s += `<path class="m-edge" d="${roads}"/><path class="m-road" d="${roads}"/>`;
  const hx = W * (.58 + R() * .2);
  const hwy = `M${f(hx - 70)} -30 C ${f(hx + 50)} ${f(H * .3)}, ${f(hx - 60)} ${f(H * .7)}, ${f(hx + 40)} ${f(H + 30)}`;
  s += `<path class="m-hwy-e" d="${hwy}"/><path class="m-hwy" d="${hwy}"/>`;
  const rx = hx + 60 + R() * 40;
  const rail = `M${f(rx - 40)} -30 C ${f(rx + 30)} ${f(H * .35)}, ${f(rx - 30)} ${f(H * .65)}, ${f(rx + 20)} ${f(H + 30)}`;
  s += `<path class="m-rail" d="${rail}"/><path class="m-rail-d" d="${rail}"/>`;
  if (coastal) {
    const xs = [...points, ...places].map(p => P(p.lat, p.lng)[0]);
    const cx = Math.max(36, Math.min(W * .24, (xs.length ? Math.min(...xs) : W * .3) - 60));
    let d = `M-10 -10 L${f(cx)} -10 `;
    for (let y = 0; y <= H + 40; y += 40) d += `L${f(cx + Math.sin(y / 55) * 14 + (R() - .5) * 10)} ${y} `;
    d += `L-10 ${H + 40} Z`;
    s += `<path class="m-water" d="${d}"/>`;
    if (cx > 60) s += `<text class="m-sea" style="font-size:${15 * ui}px" transform="translate(${f(cx / 2 + 5)} ${f(H / 2)}) rotate(-90)" text-anchor="middle">ARABIAN SEA</text>`;
  }
  const sy = H * (.25 + R() * .5);
  s += `<g transform="translate(${f(hx + 6)} ${f(sy)}) scale(${ui})"><rect class="m-shield" x="0" y="-11" width="58" height="22" rx="5"/><text class="m-shield-t" x="29" y="5" text-anchor="middle">NH 66</text></g>`;
  places.forEach(p => { const [x, y] = P(p.lat, p.lng); s += `<text class="m-lbl ${p.big ? 'big' : ''}" style="font-size:${(p.big ? 20 : 15) * lui}px" x="${f(x)}" y="${f(y + (p.big ? -18 : 28) * lui)}" text-anchor="middle">${esc(p.name)}</text>`; });
  const pts = points.map((p, i) => ({ ...p, n: i + 1, xy: P(p.lat, p.lng) }));
  // Nudge pins that would sit on top of each other (the live map will cluster them instead).
  const gap = 30 * ui, placed = [];
  pts.forEach(p => {
    const [ox, oy] = p.xy;
    for (let t = 1; t < 24 && placed.some(q => Math.hypot(q[0] - p.xy[0], (q[1] - p.xy[1]) / 1.5) < gap); t++) {
      const ang = t * 2.4, rad = gap * (.55 + .22 * t);
      p.xy = [ox + Math.cos(ang) * rad, oy + Math.sin(ang) * rad * 1.3];
    }
    placed.push(p.xy);
  });
  pts.sort((a, b) => (a.id === sel) - (b.id === sel));
  pts.forEach(p => {
    const [x, y] = p.xy, sc = (p.id === sel ? 1.3 : 1) * ui;
    const c = CAT[catKey(p.cat)];
    s += `<g class="m-pin ${p.featured ? 'feat' : ''} ${p.id === sel ? 'sel' : ''}" style="${catVars(p.cat)}" data-pin="${esc(p.id)}" transform="translate(${f(x)} ${f(y)}) scale(${sc})" tabindex="0" role="button" aria-label="${esc(p.name)}, ${esc(c.en)}">
      <circle class="halo" cy="-25" r="22"/><path class="pin" d="${PIN_D}"/><g class="pic" transform="translate(-9 -34) scale(.75)">${ICONS[c.icon]}</g>
      ${numbered ? `<g class="nb" transform="translate(12 -38)"><circle r="8.5"/><text y="3.9">${p._n ?? p.n}</text></g>` : ''}</g>`;
  });
  if (pick) {
    const [x, y] = P(pick.lat, pick.lng);
    s += `<g class="m-pick" style="${pick.cat ? catVars(pick.cat) : ''}" transform="translate(${f(x)} ${f(y)}) scale(${ui})"><circle class="m-ring" r="22"/><path class="pin" d="${PIN_D}"/>${pick.cat ? `<g class="pic" transform="translate(-9 -34) scale(.75)">${ICONS[CAT[pick.cat].icon]}</g>` : '<circle cy="-25" r="5"/>'}</g>`;
  }
  return s + '</svg>';
}
function svgToLatLng(svg, ev) {
  const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
  const p = pt.matrixTransform(svg.getScreenCTM().inverse());
  const cx = +svg.dataset.cx, cy = +svg.dataset.cy, k = +svg.dataset.k, W = +svg.dataset.w, H = +svg.dataset.h;
  const cos = Math.cos(cx * Math.PI / 180);
  return { lat: cx - (p.y - H / 2) / (110.57 * k), lng: cy + (p.x - W / 2) / (111.32 * cos * k) };
}
const osmLink = (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat.toFixed(5)}&mlon=${lng.toFixed(5)}#map=17/${lat.toFixed(5)}/${lng.toFixed(5)}`;
const dirLink = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(5)},${lng.toFixed(5)}`;
// "Directions" on a place's card on any map: opens Google Maps with the way there (owner, 2026-10-19).
const dirBtn = (lat, lng) => `<a class="btn link xs mdir" href="${dirLink(lat, lng)}" target="_blank" rel="noopener">${ic('navi')}${t('sp.dir')}</a>`;

/* ================= real map: Leaflet + our own Konkan map file (free) ================= */
// The map comes from konkan.pmtiles, our own copy of OpenStreetMap for Konkan (Protomaps), served next to this page.
// The host must support byte ranges (GitHub Pages, Cloudflare and serve.py do).
// If that file cannot be read, OpenStreetMap's free tile server is used, within its tile usage policy.
// If no map pictures load at all (offline, or a page that blocks outside images), the drawn map is used instead.
const MAP_FILE = 'konkan.pmtiles';
const MAP_ATTR = '<a href="https://protomaps.com" target="_blank" rel="noopener">Protomaps</a> &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
let mapFileCheck = null;
// On Cloudflare the map file is split into tiles/{z}/{x}/{y}.mvt (tools/build_site.py --tiles), because Cloudflare
// Pages cannot serve byte ranges. The tiles have their own Pages project, so the site's pages keep the 20,000-file
// limit to themselves. Offline from it (serve.py with no internet), the single file is read directly.
const MAP_TILES = 'https://maharashtra-connect-tiles.pages.dev/tiles/{z}/{x}/{y}.mvt';
const isTile = r => r.ok && !/html/i.test(r.headers.get('content-type') || '');
const ownMapSource = () => mapFileCheck ||= !window.protomapsL ? Promise.resolve(null)
  : fetch(MAP_TILES.replace('{z}/{x}/{y}', '0/0/0'), { method: 'HEAD' }).then(r => isTile(r) ? MAP_TILES : null).catch(() => null)
    .then(src => src || fetch(MAP_FILE, { headers: { Range: 'bytes=0-6' } })
      .then(r => r.status === 206 ? r.text() : '').then(t => t === 'PMTiles' ? MAP_FILE : null).catch(() => null));
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
const LEAFLET_PREFIX = '<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>';
const MAPS = { ok: null };
const LIVE = {};
const liveOK = () => !!window.L && MAPS.ok !== false;
function dropLive(key) { if (LIVE[key]) { try { LIVE[key].map.remove(); } catch (e) {} delete LIVE[key]; } }
function dropAllLive() { Object.keys(LIVE).forEach(dropLive); }
// Touchpad pinch (the browser sends it as Ctrl + scroll) always zooms the map. A plain scroll zooms only the search
// map (wheel: 'free'); on maps inside a page it keeps scrolling the page and a short hint says how to zoom.
function newLiveMap(id, opts = {}) {
  const { wheel, ...rest } = opts;
  const map = L.map(id, { scrollWheelZoom: true, ...rest });
  map.attributionControl.setPrefix(LEAFLET_PREFIX);
  if (wheel !== 'free') {
    const el = map.getContainer();
    let hint, timer;
    el.addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey) return;
      e.stopImmediatePropagation(); // Leaflet never sees it, so the page scrolls on
      hint ||= el.appendChild(Object.assign(document.createElement('div'), { className: 'mzhint', textContent: t('Pinch, or Ctrl + scroll, to zoom the map') }));
      hint.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => hint.classList.remove('on'), 1200);
    }, { capture: true });
  }
  addMeControl(map);
  return map;
}
// Every map has a "Show my location" button: a blue dot like Google Maps, in a light circle as wide as the phone's
// guess (owner, 27 Oct 2026). The location is asked only when the button is pressed; if the phone already allows it,
// the dot shows at once without moving the map. It stays on the phone: nothing is sent anywhere.
function addMeControl(map) {
  if (!navigator.geolocation) return;
  let watch = null, dot = null, ring = null, center = false, btn;
  const stop = () => { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; };
  const start = go => {
    center = go;
    if (watch != null) { if (go && dot) { center = false; map.setView(dot.getLatLng(), Math.max(map.getZoom(), 15)); } return; }
    watch = navigator.geolocation.watchPosition(p => {
      if (!map.getContainer().isConnected) { stop(); return; }
      const ll = [p.coords.latitude, p.coords.longitude], r = Math.min(p.coords.accuracy || 0, 3000);
      if (!dot) {
        ring = L.circle(ll, { radius: r, className: 'meacc', interactive: false }).addTo(map);
        dot = L.circleMarker(ll, { radius: 7, className: 'meloc', weight: 3, fillOpacity: 1 }).bindTooltip(t('You are here')).addTo(map);
      } else { dot.setLatLng(ll); ring.setLatLng(ll).setRadius(r); }
      btn.classList.add('on');
      if (center) { center = false; map.setView(ll, Math.max(map.getZoom(), 15)); }
    }, e => {
      stop(); btn.classList.remove('on');
      if (center) toast(t(e.code === 1 ? 'Location is blocked for Maharashtra Connect. Allow it in the browser or phone settings.' : 'Your location could not be found. Turn on GPS and try again.'));
    }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 });
  };
  const Me = L.Control.extend({ options: { position: 'topleft' }, onAdd() {
    const box = L.DomUtil.create('div', 'leaflet-bar lme');
    btn = L.DomUtil.create('a', '', box);
    btn.href = '#'; btn.setAttribute('role', 'button'); btn.title = t('Show my location'); btn.setAttribute('aria-label', t('Show my location'));
    btn.innerHTML = ic('locate');
    L.DomEvent.disableClickPropagation(box);
    L.DomEvent.on(btn, 'click', e => { L.DomEvent.preventDefault(e); start(true); });
    return box;
  } });
  map.addControl(new Me());
  map.on('unload', stop);
  navigator.permissions?.query({ name: 'geolocation' }).then(s => { if (s.state === 'granted' && map.getContainer().isConnected) start(false); }).catch(() => {});
}
function addTiles(map, onFail) {
  ownMapSource().then(own => {
    if (!map.getContainer().isConnected) return; // the page changed while we were checking
    if (own) {
      // bounds: our own tiles cover only Konkan + Goa (konkan.pmtiles header); don't ask for tiles beyond it.
      protomapsL.leafletLayer({ url: own, flavor: 'light', lang: S.lang === 'mr' ? 'mr' : 'en', maxDataZoom: 14, maxZoom: 19, attribution: MAP_ATTR,
        bounds: [[14.85, 72.75], [19.15, 74.4]] }).addTo(map);
      MAPS.ok = true;
      return;
    }
    const layer = L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_ATTR }).addTo(map);
    let loaded = false, failed = false;
    layer.on('tileload', () => { loaded = true; MAPS.ok = true; });
    layer.on('tileerror', () => { if (!loaded && MAPS.ok !== true && !failed) { failed = true; MAPS.ok = false; onFail(); } });
  });
}
// Extra map layers from OpenStreetMap (data/map-places.json, made by tools/fetch_map_places.py, ODbL): temples, forts
// and other historic places, and villages and vadis. The file loads only when someone turns a layer on; dots are drawn
// only for what is on screen, villages from zoom 11 and the others from zoom 9, so the map stays quick.
// Places people added (js/spots.js) join the same layers as bigger dots with a photo, at any zoom; "Other places"
// (beaches, waterfalls…) has only those.
const MAP_LAYERS = { t: ['Temples', '#C2410C', 9], h: ['Forts & history', '#8A5A2E', 9], v: ['Villages & vadis', '#27704A', 11], o: ['Other places', '#C2410C', 0] };
const placeLayer = p => p.type === 'temple' ? 't' : p.type === 'fort' || p.type === 'heritage' ? 'h' : 'o'; // a Place to visit's layer
const MAP_KIND = { fort: 'Fort', castle: 'Fort', monument: 'Monument', memorial: 'Memorial', ruins: 'Ruins', archaeological_site: 'Archaeological site',
  heritage: 'Heritage', tomb: 'Tomb', cannon: 'Old cannon', battlefield: 'Battlefield', city_gate: 'Old gate', citywalls: 'Old walls',
  village: 'Village', hamlet: 'Vadi', isolated_dwelling: 'Vadi' };
let mapPlaces = null;
const loadMapPlaces = () => mapPlaces ||= fetch('data/map-places.json').then(r => r.ok ? r.json() : null).catch(() => null);
function addPlaceLayers(map, position = 'topright') {
  const on = new Set(store.get('mapLayers', [])), groups = {}, canvas = L.canvas({ padding: 0.3 });
  let note;
  const draw = async () => {
    if (!on.size) { Object.values(groups).forEach(g => g.clearLayers()); if (note) note.hidden = true; return; }
    const [data, spots] = await Promise.all([loadMapPlaces(), loadSpots()]); if (!data || !map.getContainer().isConnected) return;
    const view = map.getBounds().pad(0.2), z = map.getZoom();
    let hidden = false;
    Object.entries(MAP_LAYERS).forEach(([k, [label, color, minZ]]) => {
      const g = groups[k] ||= L.layerGroup().addTo(map);
      g.clearLayers();
      if (!on.has(k)) return;
      for (const s of spots) {
        if (spotLayer(s) !== k || !view.contains([s.lat, s.lng])) continue;
        L.circleMarker([s.lat, s.lng], { renderer: canvas, radius: 8, color: '#fff', weight: 2.5, fillColor: color, fillOpacity: 1 })
          .bindPopup(spotPopup(s), { maxWidth: 240, className: 'mlpop' }).addTo(g);
      }
      // The Places to visit: the same bigger dots, on the layer of their kind, with a link to their page.
      for (const p of CACHE.places || []) {
        if (placeLayer(p) !== k || !view.contains([p.lat, p.lng])) continue;
        L.circleMarker([p.lat, p.lng], { renderer: canvas, radius: 8, color: '#fff', weight: 2.5, fillColor: color, fillOpacity: 1 })
          .bindPopup(`<b>${esc(placeName(p))}</b><br><small>${esc(t(PLACE_TYPE[p.type][0]))} · ${esc(stName(p.station))}</small><div class="macts"><button type="button" class="btn link xs" data-place="${esc(p.slug)}">${t('mp.open')}</button>${dirBtn(p.lat, p.lng)}</div>`, { maxWidth: 240, className: 'mlpop' })
          .addTo(g);
      }
      if (z < minZ) { hidden = true; return; }
      let n = 0;
      for (const [name, mr, lat, lng, kind] of data[k] || []) {
        if (!view.contains([lat, lng])) continue;
        if (++n > 2000) break;
        const what = MAP_KIND[kind] || (k === 't' ? 'Temple' : ''), title = (S.lang === 'mr' && mr ? mr : name) || t(what || 'Temple'); // unnamed temples: "Temple"
        L.circleMarker([lat, lng], { renderer: canvas, radius: k === 'v' ? 4 : 6, color: '#fff', weight: 1.5, fillColor: color, fillOpacity: .92 })
          .bindPopup(`<b>${esc(title)}</b>${what ? `<br><small>${esc(t(what))}</small>` : ''}<br>${dirBtn(lat, lng)}`, { maxWidth: 220, className: 'mlpop' })
          .addTo(g);
      }
    });
    if (note) note.hidden = !hidden;
  };
  const ctl = L.control({ position });
  ctl.onAdd = () => {
    const div = L.DomUtil.create('div', 'mlayers');
    // on phones the box starts folded to one small "Layers" button, so it does not cover a third of the map
    const phone = innerWidth <= 760;
    div.innerHTML = `<button type="button" class="mlhead" aria-expanded="${!phone}">${esc(t('Layers'))} ▾</button><div class="mlbody">`
      + Object.entries(MAP_LAYERS).map(([k, [label, color]]) => `<label><input type="checkbox" data-ml="${k}" ${on.has(k) ? 'checked' : ''}><span class="dot" style="background:${color}"></span>${esc(t(label))}</label>`).join('')
      + `<small class="mlnote" hidden>${esc(t('Zoom in to see them'))}</small>`
      + `<button type="button" class="mladd" data-spadd="1">${ic('plus')}${t('sp.add')}</button></div>`;
    if (phone) div.classList.add('folded');
    div.querySelector('.mlhead').addEventListener('click', () => { const f = div.classList.toggle('folded'); div.querySelector('.mlhead').setAttribute('aria-expanded', String(!f)); });
    note = div.querySelector('.mlnote');
    L.DomEvent.disableClickPropagation(div); L.DomEvent.disableScrollPropagation(div);
    div.addEventListener('change', e => { const k = e.target.dataset.ml; if (!k) return; if (e.target.checked) on.add(k); else on.delete(k); store.set('mapLayers', [...on]); draw(); });
    return div;
  };
  ctl.addTo(map);
  // While a dot's name is open, moving the map (the map slides to fit the name) must not redraw the dots: that would
  // remove the dot and close its name. Redraw when the name is closed instead (a moment later: tapping another dot
  // closes one name and opens the next, and the redraw must not close the new one).
  let reading = false;
  map.on('popupopen', e => { if (e.popup.options.className === 'mlpop') reading = true; });
  map.on('popupclose', e => { if (e.popup.options.className === 'mlpop') { reading = false; setTimeout(() => { if (!reading) draw(); }, 0); } });
  map.on('moveend', () => { if (!reading) draw(); });
  draw();
}
// Buttons inside a map popup don't reach the page's click handler, so handle them here.
function wirePopups(map) {
  map.on('popupopen', e => {
    const el = e.popup.getElement(); if (!el || el.dataset.wired) return;
    el.dataset.wired = '1';
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-call],[data-wa],[data-open]'); if (!b) return;
      const d = b.dataset;
      if (d.open) { go('biz', { id: d.open }); return; }
      const biz = getBiz(d.call || d.wa), kind = d.call ? 'call' : 'wa';
      safetyGate(() => contactGo(biz, kind));
    });
  });
}
function pinHTML(p, sel) {
  const c = CAT[catKey(p.cat)];
  return `<svg class="m-pin ${p.featured ? 'feat' : ''} ${sel ? 'sel' : ''}" style="${catVars(p.cat)}" viewBox="-20 -50 40 54" width="40" height="54" aria-hidden="true">
    <circle class="halo" cy="-25" r="19"/><path class="pin" d="${PIN_D}"/><g class="pic" transform="translate(-9 -34) scale(.75)">${ICONS[c.icon]}</g>
    ${p._n != null ? `<g class="nb" transform="translate(11 -38)"><circle r="8.5"/><text y="3.9">${p._n}</text></g>` : ''}</svg>`;
}
const pinIcon = (p, sel) => L.divIcon({ className: 'lpin', html: pinHTML(p, sel), iconSize: [40, 54], iconAnchor: [20, 50], popupAnchor: [0, -46] });
function popHTML(b) {
  const r = bizRating(b);
  return `<b>${esc(b.name)}</b><div class="meta">${esc(bizType(b))}${r.n ? ` · ★ ${r.avg.toFixed(1)}` : ''}${b._d != null ? ` · ${b._d.toFixed(1)} km` : ''} · ${isOpen(b) ? 'Open now' : 'Closed now'}</div>
    <div class="acts">${cardCall(b)}<button type="button" class="btn ghost xs" data-open="${esc(b.id)}">Details</button></div>`;
}
// Business pins for a live map, and with `region` one bubble per station while zoomed out (below 11). Used by the
// search map (liveResults) and the Maps page (js/map.js); each says what a tap on a pin or a bubble does.
function bizLayers(map, list, { region, onPin, onCluster }) {
  const pins = L.layerGroup(), clusters = L.layerGroup(), markers = {}, byId = {};
  list.forEach(b => {
    byId[b.id] = b;
    const m = L.marker([b.lat, b.lng], { icon: pinIcon(b, S.sel === b.id), title: b.name, riseOnHover: true });
    m.bindPopup(() => popHTML(b), { maxWidth: 260 });
    if (onPin) m.on('click', () => onPin(b));
    m.addTo(pins); markers[b.id] = m;
  });
  if (region) {
    const by = {};
    list.forEach(b => (by[b.station] ||= []).push(b));
    Object.entries(by).forEach(([k, arr]) => {
      const cats = [...new Set(arr.map(b => b.cat))];
      const vars = cats.length === 1 ? catVars(cats[0]) : '--c:var(--teal);--on-c:var(--on-teal)';
      const size = Math.round(28 + Math.sqrt(arr.length) * 5);
      const lat = arr.reduce((a, b) => a + b.lat, 0) / arr.length, lng = arr.reduce((a, b) => a + b.lng, 0) / arr.length;
      L.marker([lat, lng], { icon: L.divIcon({ className: 'lcl-wrap', html: `<div class="lcl" style="${vars}">${arr.length}</div>`, iconSize: [size, size] }), title: `${arr.length} in ${ST[k].en}` })
        .bindTooltip(stName(k), { direction: 'top', offset: [0, -size / 2], className: 'ltip' })
        .on('click', () => onCluster(k, [lat, lng]))
        .addTo(clusters);
    });
  }
  const swap = () => {
    const showClusters = region && map.getZoom() < 11;
    if (showClusters) { map.removeLayer(pins); clusters.addTo(map); } else { map.removeLayer(clusters); pins.addTo(map); }
  };
  map.on('zoomend', swap);
  return { pins, clusters, markers, byId, swap };
}
function liveResults(box) {
  const list = results(), s = S.search, ref = refPoint();
  const region = !s.station || list.some(b => b.station !== s.station);
  dropLive('results');
  box.innerHTML = `<div class="lmap ${region ? 'tall' : ''}" id="lmap-results"></div><div class="mapnote"><span>${region ? t('m.liveRegion') : t('m.live')}</span><a href="${osmLink(ref.lat, ref.lng)}" target="_blank" rel="noopener">${t('m.openOsm')} ${ic('ext')}</a></div>`;
  const map = newLiveMap('lmap-results', { wheel: 'free' });
  wirePopups(map);
  const { pins, markers, byId, swap } = bizLayers(map, list, { region, onPin: b => selectBiz(b.id, true),
    onCluster: k => { Object.assign(S.search, { dist: '', station: k, gaon: '', raw: '' }); S.sel = null; save(); render(); window.scrollTo({ top: 0 }); } });
  const pts = list.map(b => [b.lat, b.lng]);
  if (region) map.fitBounds(pts.length ? pts : STATIONS.map(x => [x.lat, x.lng]), { padding: [30, 30], maxZoom: 11 }); // even one result: open on it, not on the whole coast
  else if (pts.length) map.fitBounds(L.latLngBounds(pts).extend([ref.lat, ref.lng]), { padding: [44, 44], maxZoom: 15 });
  else map.setView([ref.lat, ref.lng], 13);
  swap();
  addPlaceLayers(map);
  LIVE.results = {
    map,
    select(id, fromMap) {
      Object.entries(markers).forEach(([k, m]) => m.setIcon(pinIcon(byId[k], k === id)));
      const m = markers[id]; if (!m) return;
      if (!map.hasLayer(pins)) { map.setView(m.getLatLng(), 13, { animate: false }); swap(); }
      if (!fromMap) map.panTo(m.getLatLng());
      m.openPopup();
    },
  };
  addTiles(map, () => { dropLive('results'); drawResultsMap(); });
}
function liveMini(id, b, layers) {
  const box = document.getElementById(id); if (!box || !liveOK()) return;
  const fallback = box.innerHTML;
  box.innerHTML = `<div class="lmap small" id="${id}-live"></div>`;
  const map = newLiveMap(id + '-live', { dragging: !L.Browser.mobile });
  L.marker([b.lat, b.lng], { icon: pinIcon({ ...b, _n: null }, true), title: b.name }).addTo(map);
  map.setView([b.lat, b.lng], layers ? 13 : 16);
  if (layers) addPlaceLayers(map);
  LIVE[id] = { map };
  addTiles(map, () => { dropLive(id); box.innerHTML = fallback; });
}
function livePick(el, d, g) {
  const icon = pinIcon({ cat: d.cat || 'goods', _n: null }, true);
  const cur = LIVE.pick;
  if (cur && el.contains(cur.map.getContainer())) {
    cur.marker.setLatLng([d.lat, d.lng]); cur.marker.setIcon(icon);
    if (!d.pinSet) cur.map.setView([d.lat, d.lng], g ? 15 : 13);
    return;
  }
  dropLive('pick');
  el.innerHTML = `<div class="lmap pick" id="lmap-pick"></div>`;
  const map = newLiveMap('lmap-pick');
  const marker = L.marker([d.lat, d.lng], { draggable: true, autoPan: true, icon, title: 'Your shop' }).addTo(map);
  const setPin = ll => {
    Object.assign(S.draft, { lat: ll.lat, lng: ll.lng, pinSet: true });
    marker.setLatLng(ll); drawGaonNotes(); el.removeAttribute('aria-invalid');
  };
  map.on('click', e => { setPin(e.latlng); toast('Pin placed. Drag it to your shop door if needed.'); });
  marker.on('dragend', () => setPin(marker.getLatLng()));
  map.setView([d.lat, d.lng], d.pinSet ? 17 : g ? 15 : 13);
  LIVE.pick = { map, marker };
  addTiles(map, () => { dropLive('pick'); drawPickMap(); });
}
function useMyLocation() {
  if (!navigator.geolocation) { toast('Location is not available on this device. Tap the map where your shop is.'); return; }
  navigator.geolocation.getCurrentPosition(pos => {
    readDraft();
    Object.assign(S.draft, { lat: pos.coords.latitude, lng: pos.coords.longitude, pinSet: true });
    if (LIVE.pick) { LIVE.pick.marker.setLatLng([S.draft.lat, S.draft.lng]); LIVE.pick.map.setView([S.draft.lat, S.draft.lng], 17); } else drawPickMap();
    drawGaonNotes();
    toast('Pin placed at your current location. Drag it to your shop door if needed.');
  }, () => toast('Could not get your location. Tap the map where your shop is.'), { enableHighAccuracy: true, timeout: 10000 });
}

/* ================= shell ================= */
function drawAppBar() {
  const el = $('#appbar'); if (!el || !document.documentElement.classList.contains('has-appbar')) return;
  const mr = S.lang === 'mr';
  el.innerHTML = `${LOGO}<span><b>${mr ? 'महाराष्ट्र कनेक्ट ॲप' : 'Maharashtra Connect app'}</b><small>${mr ? 'Google Play वर मोफत' : 'Free on Google Play'}</small></span>`
    + `<a class="btn primary sm" href="${PLAY_URL}&referrer=utm_source%3Dwebsite%26utm_medium%3Dappbar" target="_blank" rel="noopener">${mr ? 'डाउनलोड करा' : 'Install'}</a>`
    + `<button class="abx" type="button" data-act="appbar-close" aria-label="${mr ? 'बंद करा' : 'Close'}">${ic('x')}</button>`;
}
function renderHeader() {
  drawAppBar();
  const v = S.view.name, u = S.user;
  const enqBadge = chatBadge();
  const cur = name => v === name ? 'aria-current="page"' : '';
  const inner = IN_APP && !['home', 'results', 'news', 'enq', 'bites', ...TRAVEL_PARTS].includes(v) || IN_APP && v === 'bites' && (S.view.p?.id || S.view.p?.user);
  const TITLES = { newsread: t('nav.news'), special: t('ad.spTag'), seller: t('sl.title'), pricing: t('pr.title'), refunds: 'Refund and cancellation', delete: 'Delete your account', bites: t('bt.title'), jobs: t('jb.title'), trains: 'Trains', bus: t('bs.nav'), chat: t('nav.enq'), biz: 'Business', place: 'Place', places: 'Places to visit', list: t('nav.list'), dash: t('nav.dash'), account: t('nav.account'), post: t('n.post'), ads: t('a.title'), about: 'About Maharashtra Connect', contact: 'Contact us', privacy: 'Privacy policy', terms: 'Terms of use' };
  const APP_TITLES = { results: t('nav.search'), news: t('nav.news'), enq: t('nav.enq'), bites: t('bt.title'), bus: t('nav.travel'), trains: t('nav.travel'), cabs: t('nav.travel') };
  $('#hdr').innerHTML = `
    ${inner ? '' : `<button class="hadd" type="button" data-act="plus-sheet" aria-label="${t('nav.add')}">${ic('plus')}</button>`/* the + in the top-left corner on phones, like Instagram (owner, 22 Nov 2026); was the middle of the tab bar */}
    ${inner ? `<button class="appbar-back" type="button" data-act="back" aria-label="Back">${ic('back')}<span>${esc(TITLES[v] || 'Maharashtra Connect')}</span></button>`
      // In the app the main screens show no name or logo (owner, 2026-10-26): the screen's name, or nothing on Home (the greeting is just below)
      : IN_APP ? `<span class="app-title">${esc(APP_TITLES[v] || '')}</span>`
      : `<button class="brand" type="button" data-go="home" aria-label="Maharashtra Connect home">${LOGO}<span><b>Maharashtra Connect</b><small>महाराष्ट्र कनेक्ट</small></span></button>`}
    <nav class="nav" aria-label="Main">
      <button type="button" data-go="results" ${cur('results')}>${ic('search')}${t('nav.search')}</button>
      <button type="button" data-go="places" ${cur('places')}>${ic('map')}Places</button>
      ${BUS_ON ? `<button type="button" data-go="bus" ${cur('bus')}>${ic('bus')}${t('bs.nav')}</button>` : ''}
      ${TRAINS_ON ? `<button type="button" data-go="trains" ${cur('trains')}>${ic('train')}Trains</button>` : ''}
      <button type="button" data-go="news" ${cur('news')}>${ic('news')}${t('nav.news')}</button>
      <a href="${staticPath('/comic', S.lang)}"${/^\/(mr\/)?comic/.test(location.pathname) ? ' aria-current="page"' : ''}>${ic('comic')}${S.lang === 'mr' ? 'चित्रकथा' : 'Comic'}</a>
      <button type="button" data-go="bites" ${cur('bites')}>${ic('msg')}${t('bt.title')}${BITE.unseen ? `<span class="badge">${BITE.unseen}</span>` : ''}</button>
      <button type="button" data-go="enq" ${cur('enq')}>${ic('inbox')}${t('nav.enq')}${enqBadge ? `<span class="badge">${enqBadge}</span>` : ''}</button>
      ${myBizIds().length ? `<button type="button" data-go="dash" ${cur('dash')}>${ic('store')}${t('nav.dash')}</button>` : ''}
    </nav>
    <div class="top-r">
      ${IN_APP ? '' : `<a class="gplay hide-sm" href="${PLAY_URL}&referrer=utm_source%3Dwebsite%26utm_medium%3Dheader" target="_blank" rel="noopener" title="${S.lang === 'mr' ? 'Google Play वर ॲप मोफत' : 'Free app on Google Play'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3.5v17l14-8.5z"/></svg>${S.lang === 'mr' ? 'ॲप' : 'App'}</a>`/* owner 26 Nov 2026: tell computer visitors the app is on Google Play, quietly */}
      <div class="lang">${S.lang === 'mr' // only the language on screen is shown; a tap switches to the other (owner, 2026-10-19)
        ? '<button type="button" data-lang="en" lang="mr" aria-label="भाषा: मराठी. English मध्ये पाहा">मराठी</button>'
        : '<button type="button" data-lang="mr" aria-label="Language: English. Switch to Marathi">EN</button>'}</div>
      ${myBizIds().length ? `<button class="btn ghost sm hide-sm hplus" type="button" data-act="plus-sheet" aria-label="${t('nav.addLong')}" title="${t('nav.addLong')}">${ic('plus')}</button>` : `<button class="btn ghost sm hide-sm hplus" type="button" data-go="list" aria-label="${t('nav.list')}" title="${t('nav.list')}">${ic('plus')}</button>`/* + only, the words took too much room (owner, 24 Nov 2026) */}
      ${u ? `<button class="me" type="button" data-go="account" aria-label="${t('nav.account')}"><span class="av" style="background:${avColor(u.username || u.name)}">${esc(initials(u.username || u.name))}</span></button>`
          : `<button class="btn primary sm" type="button" data-act="login">${S.session ? 'Finish sign-up' : `<span class="lg-l">${t('nav.login')}</span><span class="lg-s">${t('nav.loginShort')}</span>`}</button>`}
    </div>`;
  const tab = (go, icon, label, badge = 0) => `<button type="button" data-go="${go}" ${cur(go)}>${ic(icon)}${label}${badge ? `<span class="badge">${badge}</span>` : ''}</button>`;
  // Phone tab bar (owner, 18 Nov 2026, like Instagram): Katta first, News, Explore (the listings home page, search
  // icon), Chats. Was Home, News, +, Katta, Chats; the + moved to the top-left corner on 22 Nov 2026.
  // Travel (owner, 24 Nov 2026): ST bus, trains and cabs on one page, the bus icon on a small red pill; it opens the
  // part used last. The bus and train buttons at the top of the phone screen went.
  const travel = `<button type="button" class="trav" data-go="${TRAVEL_PARTS.includes(store.get('travelTab', '')) ? store.get('travelTab', '') : 'bus'}" ${TRAVEL_PARTS.includes(v) ? 'aria-current="page"' : ''}>${ic('bus')}${t('nav.travel')}</button>`;
  $('#tabs').innerHTML = tab('bites', 'msg', t('bt.title'), BITE.unseen) + tab('news', 'news', t('nav.newsShort')) + travel
    + tab('home', 'search', t('nav.explore')) + tab('enq', 'inbox', t('nav.enqShort'), enqBadge);
  document.documentElement.lang = S.lang === 'mr' ? 'mr' : 'en';
  $('footer a[data-ev]').setAttribute('href', (S.lang === 'mr' ? '/mr' : '') + '/events'); // no second load through /events
}
/* ================= Travel: ST bus, trains and cabs on one page (owner, 24 Nov 2026) =================
   The Travel tab in the bottom bar opens the part used last. Three tabs at the top of each part, the same underline
   look as All posts / Following on Katta. A bus trip and a train open as a full page of their own (not a pop-up):
   the arrow at the top or the phone's Back returns to the list. */
const TRAVEL_PARTS = ['bus', 'trains', 'cabs'];
const travelTabs = cur => `<div class="ttabs" role="tablist">${[['bus', 'bus', t('bs.nav')], ['trains', 'train', 'Trains'], ['cabs', 'car', t('nav.cabs')]]
  .map(([v, i, l]) => `<button type="button" role="tab" data-go="${v}" aria-selected="${cur === v}">${ic(i)}<span>${esc(l)}</span></button>`).join('')}</div>`;
document.addEventListener('click', e => { const b = e.target.closest('.ttabs [data-go]'); if (b) store.set('travelTab', b.dataset.go); }, true);

// Cabs: taxis, autos and cars on rent from the Car & Auto box on Explore, nearest to the place picked first.
function cabsPlace() { const k = store.get('cabsAt', null); return k !== null ? k : S.search.station || S.user?.station || ''; }
function viewCabs() {
  const at = cabsPlace(), ref = ST[at], sub = S.cabsSub || '';
  const all = allBiz().filter(b => b.cat === 'cars');
  const subs = [...new Set(all.map(b => b.sub).filter(Boolean))];
  const list = all.filter(b => !sub || b.sub === sub)
    .sort((a, b) => ref ? km(ref, a) - km(ref, b) : (b.at || 0) - (a.at || 0));
  return `<div class="wrap trains cabs">
    ${travelTabs('cabs')}
    <div class="pagehead"><h1>${ic('car')}${t('nav.cabs')}</h1><p>${t('Taxis, autos and cars on rent. Call or chat with the driver directly.')}</p></div>
    <div class="fld cabsat"><label for="cabs-at">${ic('pin')}${t('Where do you need a cab?')}</label>
      <select class="inp" id="cabs-at"><option value="">${t('s.allKonkan2')}</option>${stationOptions(at)}</select></div>
    ${subs.length > 1 ? `<div class="filters" role="group">${['', ...subs].map(k => `<button type="button" class="chip" data-cabsub="${esc(k)}" aria-pressed="${k === sub}">${esc(k || 'All')}</button>`).join('')}</div>` : ''}
    <div class="grid3" style="margin-top:12px">${!CACHE.ready ? (CACHE.failed ? failedCard() : loadingCard()) : list.length ? list.map(b => miniCard(b)).join('')
      : `<div class="empty" style="grid-column:1/-1">${ic('car')}<h3>${ref ? t('No cabs listed near {p}', { p: esc(stName(at)) }) : t('No cabs listed yet')}</h3><p>${t('Own a taxi or an auto? List it free and people near you can call you.')}</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div>`}</div>
    <button type="button" class="btn link" style="margin:14px 0 30px" data-cabsall="1">${t('See all Car & Auto on Explore ›')}</button>
  </div>`;
}
document.addEventListener('change', e => {
  if (e.target.id !== 'cabs-at') return;
  store.set('cabsAt', e.target.value); render();
});
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cabsub]');
  if (c) { S.cabsSub = c.dataset.cabsub; render(); return; }
  if (e.target.closest('[data-cabsall]')) { Object.assign(S.search, { cat: 'cars', sub: '', text: '', raw: '', gaon: '', dist: '', station: cabsPlace() }); save(); go('results'); }
});

// A full page over the screen, for a bus trip and a train: the arrow at the top or the phone's Back closes it.
function openPage(html, title) {
  openModal(`<div class="pghead"><button type="button" class="pgback" data-act="page-back" aria-label="Back">${ic('back')}</button><b>${esc(title)}</b><button type="button" class="pgmap" data-act="page-map" hidden>${ic('map')}${t('nav.showMap')}</button></div>${html}`);
  $('#modal').classList.add('page');
  if (!history.state?.kcPage) history.pushState({ ...(history.state || {}), kcPage: 1 }, '', location.href);
}
const pageOpen = () => !$('#modal').hidden && $('#modal').classList.contains('page');
document.addEventListener('click', e => {
  if (e.target.closest('[data-act="page-back"]')) { history.state?.kcPage ? history.back() : closeModal(true); return; }
  if (e.target.closest('[data-act="page-map"]')) $('#modal').scrollTo({ top: 0, behavior: 'smooth' });
});
// On a full page the map folds away as the list is scrolled: a "Show map" button stays in the top line.
function pageMapFold(el) {
  const b = $('#modal .pgmap'); if (!el || !b || typeof IntersectionObserver !== 'function') return;
  new IntersectionObserver(([en]) => { b.hidden = en.isIntersecting; }, { root: $('#modal'), threshold: 0.15 }).observe(el);
}
// "Full map": the map fills the screen and one finger moves it; Close puts it back, where one finger scrolls the page.
function addFullMap(key) {
  const m = LIVE[key]?.map, el = m && m.getContainer();
  if (!el || el.querySelector('.fullmap')) return;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'fullmap'; b.dataset.fullmap = key; b.innerHTML = `${ic('map')}${t('nav.fullMap')}`;
  el.appendChild(b); L.DomEvent.disableClickPropagation(b);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-fullmap]'); if (!b) return;
  const m = LIVE[b.dataset.fullmap]?.map; if (!m) return;
  const big = m.getContainer().classList.toggle('big');
  b.innerHTML = big ? `${ic('x')}${t('nav.closeMap')}` : `${ic('map')}${t('nav.fullMap')}`;
  if (big) m.dragging.enable(); else if (L.Browser.mobile) m.dragging.disable();
  setTimeout(() => m.invalidateSize(), 60);
});
// Each screen has a real address (/news, /biz/<id> ...), so the Back button works, pages can be shared and
// Google can read them. Old #addresses (#news, #biz-<id>, shared on WhatsApp) still work: they move to the real one.
const VIEWS = ['home', 'results', 'list', 'dash', 'enq', 'chat', 'trains', 'bus', 'cabs', 'bites', 'jobs', 'account', 'news', 'post', 'ads', 'about', 'privacy', 'terms', 'places', 'map', 'pricing', 'refunds', 'delete'];
const VIEW_PATH = { home: '/', results: '/search', list: '/list', dash: '/dashboard', enq: '/chats', trains: '/trains', bus: '/bus', cabs: '/cabs', bites: '/katta', jobs: '/jobs', account: '/account',
  news: '/news', post: '/news/post', ads: '/ads', about: '/about', contact: '/contact', privacy: '/privacy', terms: '/terms', places: '/places', map: '/map', pricing: '/pricing', refunds: '/refunds', delete: '/delete-account' }; // also APP_PATHS in tools/build_site.py
const PATH_VIEW = { ...Object.fromEntries(Object.entries(VIEW_PATH).map(([k, v]) => [v, k])), '/enquiries': 'enq', '/bites': 'bites' }; // Katta was Bites until 3 Nov 2026
const viewToken = (name, p) => name === 'static' ? 'static-' + p.path : name === 'newsread' ? 'newsread-' + p.id : name === 'seller' ? 'seller-' + p.u : name === 'special' ? 'special-' + p.id : name === 'bites' ? 'bites-' + (p.id || p.user || '') : name === 'jobs' ? 'jobs-' + (p.id || '') : name === 'chat' ? 'chat-' + p.id : name === 'biz' ? 'biz-' + p.id : name === 'place' ? 'place-' + p.slug : name;
const viewPath = (name, p = {}) => name === 'static' ? p.path : name === 'newsread' ? '/news/' + encodeURIComponent(p.id) : name === 'seller' ? '/s/' + encodeURIComponent(p.u) : name === 'special' ? '/season/' + encodeURIComponent(p.id) : name === 'bites' && p.id ? '/katta/' + encodeURIComponent(p.id) : name === 'jobs' && p.id ? '/jobs/' + encodeURIComponent(p.id) : name === 'chat' ? '/chats/' + encodeURIComponent(p.id) : name === 'biz' ? '/biz/' + encodeURIComponent(p.id)
  : name === 'place' ? (S.lang === 'mr' ? '/mr' : '') + '/place/' + encodeURIComponent(p.slug) : (VIEW_PATH[name] || '/');
function parseToken(tok) {
  if (tok.startsWith('biz-')) return { name: 'biz', p: { id: tok.slice(4) } };
  return { name: VIEWS.includes(tok) ? tok : 'home', p: {} };
}
function parsePath(path) {
  const biz = path.match(/^\/biz\/([^/]+)\/?$/);
  if (biz) return { name: 'biz', p: { id: decodeURIComponent(biz[1]) } };
  const season = path.match(/^\/season\/([0-9a-f-]{36})\/?$/i); // the owner's season special (js/ads.js)
  if (season) return { name: 'special', p: { id: season[1].toLowerCase() } };
  const nread = path.match(/^\/news\/([0-9a-f-]{36})\/?$/i); // one news, full story (Maharashtra News like Inshorts)
  if (nread) return { name: 'newsread', p: { id: nread[1].toLowerCase() } };
  const seller = path.match(/^\/s\/([a-z0-9_.]{3,24})\/?$/i); // one seller's page with all their listings (js/items.js)
  if (seller) return { name: 'seller', p: { u: seller[1].toLowerCase() } };
  const chat = path.match(/^\/chats\/([^/]+)\/?$/);
  if (chat) return { name: 'chat', p: { id: decodeURIComponent(chat[1]) } };
  const bite = path.match(/^\/(?:katta|bites)\/([0-9a-f-]{36})\/?$/i); // one Katta post (old Bites links too)
  if (bite) return { name: 'bites', p: { id: bite[1].toLowerCase() } };
  const job = path.match(/^\/jobs\/([0-9a-f-]{36})\/?$/i);
  if (job) return { name: 'jobs', p: { id: job[1].toLowerCase() } };
  const place = path.match(/^\/(mr\/)?place\/([a-z0-9-]+)\/?$/);
  if (place) { if (place[1]) S.lang = 'mr'; return { name: 'place', p: { slug: place[2] } }; } // a /mr/ address opens in Marathi
  const stat = path.match(/^\/(mr\/)?(station\/[a-z0-9-]+|train\/[a-z0-9-]+|trains\/[a-z0-9-]+-to-[a-z0-9-]+|bus\/stand\/[a-z0-9-]+|bus\/stands|bus\/routes|bus\/[a-z0-9-]+-to-[a-z0-9-]+|nature(?:\/[a-z0-9-]+)?|comic(?:\/[0-9]+)?|places\/[a-z]+|places\/top\/[a-z0-9-]+|events(?:\/[a-z0-9-]+)?)\/?$/);
  if (stat) { if (stat[1]) S.lang = 'mr'; return { name: 'static', p: { path: path.replace(/\/+$/, '') } }; }
  const clean = path.length > 1 ? path.replace(/\/+$/, '') : '/';
  return { name: PATH_VIEW[clean] || 'home', p: {} };
}
// Station, train and route pages (tools/build_site.py, docs/designs/train-search-plan.md) come from the server with
// the timetable written in. The app keeps that page as it is instead of drawing a screen of its own.
const STATIC = { path: location.pathname.replace(/\/+$/, ''), html: document.querySelector('#view [data-static]')?.outerHTML || '', title: document.title };
const staticPath = (path, lang) => (lang === 'mr' ? '/mr' : '') + path.replace(/^\/mr(?=\/)/, '');
// An event page (and a district's Top 10 page) links its other language (a.langto) only while that version is open
// (design review D11, ET4); the Function uses one rule for that link and its hreflang tags. Without it the page stays
// as it is, and the language switch opens the events list (for a Top 10 page: the Places screen) in the other language.
const hasTwin = lang => !/^\/(mr\/)?(events|places\/top)\/[a-z0-9-]+$/.test(STATIC.path) || new RegExp(`<a class="langto"[^>]*hreflang="${lang}"`).test(STATIC.html || '');
function viewStatic() {
  const want = staticPath(S.view.p.path, S.lang);
  if (STATIC.html && want === STATIC.path) return STATIC.html;
  // the other language's event page, kept: data-keep-en stops toMarathi from half-translating its words
  if (STATIC.html && S.view.p.path === STATIC.path && !hasTwin(S.lang)) return STATIC.html.replace(/^<[a-z]+/, '$& data-keep-en');
  location.assign(want); // another station or train page (Back, Forward), or the other language: the server has it
  return loadingCard();
}
// Where the app opens: an old #address wins (and is swapped for the real one), otherwise the path.
function startView() {
  const tok = location.hash.slice(1);
  if (tok.startsWith('biz-') || VIEWS.includes(tok)) {
    const v = parseToken(tok);
    history.replaceState(null, '', viewPath(v.name, v.p) + location.search);
    return v;
  }
  // The Android app opens on Katta, the community feed (owner, 18 Nov 2026: "app's first page should be Katta").
  // Only the launch address (/?source=app); the Home tab and links to / still open Home.
  if (IN_APP && location.pathname === '/' && new URLSearchParams(location.search).get('source') === 'app') {
    history.replaceState(null, '', viewPath('bites', {}) + location.search);
    return { name: 'bites', p: {} };
  }
  return parsePath(location.pathname);
}
function go(name, p = {}) {
  if (name === 'login') { openAuth(); return; }
  const path = viewPath(name, p);
  if (location.pathname !== path || location.hash) history.pushState(null, '', path);
  show(name, p);
}
const appTrail = [];
function show(name, p) {
  if (name === 'map' && !MAPS_ON) { name = 'home'; p = {}; if (location.pathname === '/map') history.replaceState(null, '', '/'); } // Maps page hidden (js/map.js)
  const tok = viewToken(name, p || {});
  if (appTrail.length > 1 && appTrail[appTrail.length - 2] === tok) appTrail.pop();
  else if (appTrail[appTrail.length - 1] !== tok) appTrail.push(tok);
  S.view = { name, p };
  ADS.page++; // a new page open: its ads may be counted once more (js/ads.js)
  render();
  placeGoogleAd();
  window.scrollTo({ top: 0 });
}
window.addEventListener('popstate', () => {
  if (adPop()) return; // Back while the pop-up is open closes it (js/ads.js)
  if (pageOpen()) { closeModal(true); return; } // Back closes a full page (a bus trip, a train) and stays on the list
  const v = parsePath(location.pathname); show(v.name, v.p);
});
// The browser tab title follows the screen (a page opened from Google starts with the server's title).
// The tab title of each main screen, the same as the page written for Google (tools/build_site.py reads this):
// Google reads the title after the app has run, so it must not fall back to plain "Maharashtra Connect" (docs/designs/seo-plan.md).
const SCREEN_TITLE = { home: 'Shops, homestays and services in Maharashtra', results: 'Search shops, homestays and services in Maharashtra',
  places: 'Places to visit in Maharashtra: forts, beaches and temples', trains: 'Trains: timings and live status',
  bus: 'ST bus timings across Maharashtra', cabs: 'Taxis, autos and cars on rent in Maharashtra', jobs: 'Jobs in Maharashtra: job posts and references',
  bites: 'Katta: ask and talk about Maharashtra', about: 'About Maharashtra Connect', contact: 'Contact Maharashtra Connect', pricing: 'Plans for businesses',
  privacy: 'Privacy policy', terms: 'Terms of use', refunds: 'Refund and cancellation' };
function screenTitle() {
  const v = S.view.name, brand = S.lang === 'mr' ? 'महाराष्ट्र कनेक्ट' : 'Maharashtra Connect';
  if (v === 'static') return STATIC.title;
  const seo =S.lang !== 'mr' && !S.view.p?.id && SCREEN_TITLE[v];
  if (seo) return seo.includes(brand) ? seo : v === 'home' ? `${brand} | ${seo}` : `${seo} | ${brand}`;
  const name =v === 'place' ? (CACHE.places && getPlace(S.view.p.slug) && placeName(getPlace(S.view.p.slug)))
    : v === 'biz' ? getBiz(S.view.p.id)?.name : v === 'special' ? specialTitle(S.view.p.id) : v === 'seller' ? sellerTitle(S.view.p.u) : v === 'newsread' ? allNews().find(x => x.id === S.view.p.id)?.title : v === 'delete' ? 'Delete your account' : v === 'jobs' ? (S.view.p.id ? findPost(S.view.p.id)?.job?.title || t('jb.title') : t('jb.title')) : v === 'bites' ? t('bt.title') : v === 'places' ? 'Places to visit' : v === 'map' ? t('mp.title') : '';
  return name ? `${name} | ${brand}` : brand;
}
function render() {
  renderHeader();
  document.title = screenTitle();
  const v = S.view.name, el = $('#view'), lock = locked();
  document.documentElement.classList.toggle('walled', lock && APP_LOGIN); // the app shows nothing else
  const views = { home: viewHome, results: viewResults, biz: viewBiz, place: viewPlace, places: viewPlaces, map: viewMap, list: viewList, dash: viewDash, enq: viewChats, chat: viewChat, trains: viewTrains, bus: viewBus, cabs: viewCabs, bites: viewBites, jobs: viewJobs, account: viewAccount, news: viewNews, post: viewPost, ads: viewAds, about: viewAbout, contact: viewContact, static: viewStatic, privacy: viewPrivacy, terms: viewTerms, special: viewSpecial, seller: viewSeller, pricing: viewPricing, refunds: viewRefunds, delete: viewDelete, newsread: viewNewsRead };
  dropAllLive();
  markFeatured();
  const html = lock ? loginScreen() : (views[v] || viewHome)(); // in place of the screen, not over it: nothing behind loads, counts or shows ads
  if (!lock || el._wall !== html) el.innerHTML = html; // the same login screen again (data came in): keep it, so it does not blink or lose a tap
  el._wall = lock ? html : null;
  if (!lock) { afterRender[v] && afterRender[v](); if (v === 'bites') kcGuideFirst(); }
  document.documentElement.classList.remove('booting');
  guestBar();
  if (IN_APP && AUTH_KNOWN) try { window.KonkanApp && KonkanApp.ready && KonkanApp.ready(); } catch (e) {} // the app's start screen can go (once the login is known: no flip)
  appAds();
  try { if (openingDone) placeGoogleAd(); } catch (e) {} // the login can change without show(): no Google ad under a login screen, the ad back after login
}
// Android app ads (Google AdMob banner under the page, android MainActivity): only on browsing screens. Never on
// login, account, chats, listing forms, payments, composers, policy pages, the map (constant panning: accidental
// taps, AdMob answer 6128877) or while a dialog is open. None for anyone on a paid plan (Fewer ads, or a seller plan).
const AD_VIEWS = ['home', 'results', 'biz', 'place', 'places', 'news', 'newsread', 'trains', 'bus', 'bites', 'jobs'];
function appAds() {
  const v = S.view.name, p = S.view.p || {}, sub = adSubs(); // js/ads.js
  const ok = !locked() && AD_VIEWS.includes(v) && !((v === 'bites' || v === 'jobs') && p.id) && $('#modal').hidden // a single post has a reply box
    && !sub.buyer && !sub.seller;
  try { window.KonkanApp?.adsAllowed?.(ok); } catch (e) { /* older app without ads */ }
}
const afterRender = {};
afterRender.map = () => drawMapPage(); // js/map.js
afterRender.home = () => {
  const c = $('.cats'), m = $('.cats-more'), w = $('.cats-wrap'); if (!c || !m) return;
  const upd = () => { const end = c.scrollLeft + c.clientWidth >= c.scrollWidth - 6; m.hidden = end; w.classList.toggle('at-end', end); };
  c.addEventListener('scroll', upd, { passive: true }); upd();
};
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.innerHTML = `${ic('check')}<span>${esc(msg)}</span>`; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 3600);
}

/* ================= views ================= */
function stationOptions(sel) {
  const groups = {};
  STATIONS.forEach(s => (groups[s.dist] ||= []).push(s));
  return Object.entries(groups).map(([d, list]) => `<optgroup label="${d}">${list.map(s => `<option value="${s.k}" ${s.k === sel ? 'selected' : ''}>${esc(S.lang === 'mr' ? s.mr : s.en)}</option>`).join('')}</optgroup>`).join('');
}
function gaonOptions(stKey, sel, allLabel = true) {
  return (allLabel ? `<option value="">${t('s.allGaon')}</option>` : '') + gaonsFor(stKey).map(g => `<option ${g === sel ? 'selected' : ''}>${esc(g)}</option>`).join('');
}
function catOptions(sel, allLabel = true) {
  return (allLabel ? `<option value="">${t('s.allCat')}</option>` : '') + CATS.map(c => `<option value="${c.k}" ${c.k === sel ? 'selected' : ''}>${esc(catName(c.k))}</option>`).join('');
}

function viewHome() {
  const s = S.search;
  const recent = fyOrder(allBiz().slice().sort((a, b) => b.createdAt - a.createdAt), fyBiz).slice(0, 6);
  return `
  <section class="hero">
    <div class="hero-deco"><div class="sun"></div>
    <svg class="skyline" viewBox="0 0 330 260" aria-hidden="true"><g fill="currentColor">
      <path d="M0 260V206L34 178 58 192 96 146 122 160 150 112H218L246 134 270 122 300 152 330 168V260Z"/>
      <path fill-rule="evenodd" d="M146 112V78H162V72H168V78H176V72H182V78H190V72H196V78H202V72H208V78H222V112ZM178 112V98A6 6 0 0 1 190 98V112Z"/>
      <rect x="142" y="70" width="16" height="42" rx="3"/><rect x="210" y="70" width="16" height="42" rx="3"/>
      <rect x="216" y="34" width="3" height="36"/>
    </g><path d="M219 34H244L236 41 244 48H219Z" fill="var(--hero-sun)"/></svg>
    <svg class="waves" viewBox="0 0 1200 48" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20C100 6 200 6 300 20S500 34 600 20 800 6 900 20 1100 34 1200 18V48H0Z" fill="currentColor" opacity=".25"/><path d="M0 32C120 18 240 18 360 32S600 46 720 32 960 18 1200 32V48H0Z" fill="currentColor"/></svg></div>
    <div class="wrap hero-in">
      <div class="app-hello">${S.user ? `Namaskar, ${esc(S.user.name.split(' ')[0])}` : 'Namaskar!'}<small>What are you looking for in Maharashtra today?</small></div>
      <span class="kicker">${t('hero.kicker')}</span>
      <h1>${t('hero.t1')} <em>${t('hero.t2')}</em></h1>
      <p class="sub">${t('hero.sub')}</p>
      ${qBox('hs-q', true)}
      <div class="popular">${t('home.popular')} ${['mumbai', 'pune', 'nagpur', 'nashik', 'sambhajinagar', 'kolhapur', 'ratnagiri'].map(k => `<button type="button" data-station="${k}">${esc(stName(k))}</button>`).join('')}</div>
    </div>
  </section>
  <div class="wrap">
    ${fyLine()}${specialHTML()}
    <section class="sec">
      <div class="sec-h"><h2>${t('home.cats')}</h2></div>
      <div class="cats-wrap"><div class="cats">${CATS.map(c => {
        const n = allBiz().filter(b => b.cat === c.k).length;
        return `<button type="button" class="cat" data-cat="${c.k}" style="${catVars(c.k)}"><span class="ico ctone">${ic(c.icon)}</span><span>${esc(catName(c.k))}<small${n ? '' : ' class="first"'}>${n ? `${n} listed` : 'Be the first'}</small></span></button>`;
      }).join('')}<a class="cat" href="${staticPath('/comic', S.lang)}" style="--c:#C0392B;color:inherit;text-decoration:none"><span class="ico ctone">${ic('comic')}</span><span>${S.lang === 'mr' ? 'चित्रकथा' : 'Comic'}<small class="first">मन्याची वाडी</small></span></a><button type="button" class="cat" data-go="places" style="--c:#27704A"><span class="ico ctone">${ic('pin')}</span><span>Places to visit<small class="first">Forts, beaches, temples</small></span></button><button type="button" class="cat" data-go="jobs" style="--c:#0F766E"><span class="ico ctone">${ic('brief')}</span><span>${t('jb.box')}<small class="first">${t('jb.boxS')}</small></span></button></div><button type="button" class="cats-more" data-act="cats-more" aria-label="More categories">${ic('chev')}</button></div>
      ${bannerHTML('home')}
    </section>
    ${placesHome()}
    <section class="sec">
      <div class="sec-h"><h2>${t('home.news')}</h2><button type="button" class="btn link" data-go="news">${t('home.seeAll')} →</button></div>
      <div class="grid3">${!CACHE.ready ? (CACHE.failed ? failedCard() : loadingCard()) : homeNews().length ? homeNews().map(newsMini).join('') : '<p class="fine">No news yet. Registered businesses can post short local news here.</p>'}</div>
    </section>
    <section class="sec">
      <div class="sec-h"><h2>${t('home.new')}</h2><button type="button" class="btn link" data-go="results">${t('home.seeAll')} →</button></div>
      <div class="grid3">${!CACHE.ready ? (CACHE.failed ? failedCard() : loadingCard()) : recent.length ? recent.map(miniCard).join('') : `<div class="empty" style="grid-column:1/-1">${ic('store')}<h3>No businesses listed yet</h3><p>Be the first in your gaon. Listing is free and goes live right away.</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div>`}</div>
    </section>
    <section class="owner">
      <div class="l">
        <h2>${t('home.owner.t')}</h2>
        <p>${t('home.owner.s')}</p>
        <ol><li>Sign up with Google or your email</li><li>Add your business name, contact person, phone and map pin</li><li>Buyers start calling and messaging you</li></ol>
        <div><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div>
        <p class="fine">Free. No commission. Show a rate range if you like, and buyers contact you directly.</p>
      </div>
      <div class="r">${cover({ name: 'owner', cat: 'goods', photos: [] }, 280)}</div>
    </section>
  </div>`;
}
// Places to visit (beaches, forts, temples ...). Written in data/places/*.json; the build turns them into
// data/places.json for the app and into real /place/<slug> pages for Google (tools/build_site.py).
const PLACE_TYPE = { beach: ['Beach', 'wave'], fort: ['Fort', 'fort'], temple: ['Temple', 'temple'], nature: ['Nature', 'tree'],
  activity: ['Activity', 'compass'], heritage: ['Heritage', 'flag'] };
const PLACE_NEAR_KM = 10; // "businesses near this place": shop pin within 10 km
const placeName = p => S.lang === 'mr' ? p.name_mr : p.name_en;
const placeText = (p, k) => p[k + (S.lang === 'mr' ? '_mr' : '_en')];
const getPlace = slug => (CACHE.places || []).find(x => x.slug === slug);
// Visits in the last 3 months (supabase/migrations/0020_place_visits.sql): one per person per place per day.
// They rank places in search and fill "Most visited" on the home page.
const visitsOf = slug => (CACHE.visits && CACHE.visits[slug]) || 0;
const byVisits = (a, b) => visitsOf(b.slug) - visitsOf(a.slug);
let visitsLoading = null;
function loadVisits() {
  if (!sb) return Promise.resolve();
  return visitsLoading ||= sb.rpc('top_places', { p_days: 90 }).then(({ data }) => {
    CACHE.visits = Object.fromEntries((data || []).map(x => [x.slug, Number(x.visits)]));
    if (['home', 'places', 'results'].includes(S.view.name)) render();
  }, () => {});
}
// A random id for this browser, so a second person on the same wifi still counts. Not linked to the account.
function deviceId() {
  let d = store.get('dev', '');
  if (!/^[a-z0-9]{16}$/.test(d)) { d = Array.from(crypto.getRandomValues(new Uint8Array(16)), x => 'abcdefghijklmnopqrstuvwxyz0123456789'[x % 36]).join(''); store.set('dev', d); }
  return d;
}
// Wikimedia Commons serves thumbnails only in fixed widths (others get "400 Bad Request"), so use the next one up.
const THUMB_WIDTHS = [120, 250, 330, 500, 960, 1280, 1920];
const placeThumb = (url, w) => url.replace(/\/\d+px-/, `/${THUMB_WIDTHS.find(x => x >= w) || 1920}px-`);
let placesLoading = null;
function loadPlaces() {
  placesLoading ||= fetch('data/places.json').then(r => r.ok ? r.json() : []).catch(() => [])
    .then(list => { CACHE.places = list; loadVisits(); if (['home', 'place', 'places'].includes(S.view.name)) render(); });
  return placesLoading;
}
function placeCard(p) {
  return `<a class="mini place" href="${viewPath('place', { slug: p.slug })}" data-place="${esc(p.slug)}">
    <div class="cov">${p.photo ? `<img src="${esc(placeThumb(p.photo.url, 480))}" alt="" loading="lazy">` : `<div class="place-cov">${ic(PLACE_TYPE[p.type][1])}</div>`}</div>
    <div class="bd"><h3>${esc(placeName(p))}</h3><div class="meta">${esc(PLACE_TYPE[p.type][0])} · ${esc(stName(p.station))}</div><div class="visits tnum">${ic('eye')}${visitsOf(p.slug).toLocaleString('en-IN')} ${t(visitsOf(p.slug) === 1 ? 'home.visit' : 'home.visits')}</div></div>
  </a>`;
}
function placesHome() {
  const all = CACHE.places || [], visited = all.filter(p => visitsOf(p.slug)).sort(byVisits);
  const rest = all.filter(p => !visitsOf(p.slug));
  const list = fyOrder(visited.concat(rest.filter(p => p.photo), rest.filter(p => !p.photo)), fyPlace).slice(0, 7);
  if (!list.length) return '';
  return `<section class="sec"><div class="sec-h"><h2>${visited.length ? t('home.topPlaces') : 'Places to visit'}</h2><button type="button" class="btn link" data-go="places">${t('home.seeAll')} →</button></div>
    ${visited.length ? `<p class="fine" style="margin:-4px 0 12px">${t('home.topNote')}</p>` : ''}<div class="grid3">${list.map(placeCard).join('')}</div></section>`;
}
// Places to visit: chips by kind, then each district with its best places first (visits, then written by hand,
// then with a photo). A district shows 12 places until "Show all" is tapped.
const PLACES_SHOWN = 12;
function viewPlaces() {
  const head = `<div class="pagehead phead-row"><div><h1>Places to visit</h1><p>Forts, temples, hills, beaches and nature spots across Maharashtra, with the local businesses near each one.</p></div>
    <div class="acts"><button type="button" class="btn primary sm" data-spadd="1">${ic('plus')}${t('sp.add')}</button><a class="btn ghost sm" href="/nature">Nature of Maharashtra</a>${MAPS_ON ? `<button type="button" class="btn ghost sm" data-go="map">${ic('map')}${t('mp.title')}</button>` : ''}</div></div>
    <a class="btn ghost block evrow" href="${S.lang === 'mr' ? '/mr' : ''}/events">Jatras &amp; festivals</a>
    <div class="filters hscroll" style="margin-bottom:8px" role="group" aria-label="Top 10 places by district">${[...new Set(STATIONS.map(st => st.dist))].map(d => `<a class="chip" href="${staticPath('/places/top/' + d.toLowerCase(), S.lang)}">${esc(t('pl.top', { d: distName(d) }))}</a>`).join('')}</div>`;
  if (!CACHE.places) return `<div class="wrap">${head}<div class="grid3">${loadingCard()}</div></div>`;
  const kind = S.view.p.kind || '', open = S.view.p.open || {};
  const kinds = Object.keys(PLACE_TYPE).filter(k => CACHE.places.some(p => p.type === k));
  const chips = `<div class="filters hscroll" style="margin-bottom:8px">${['', ...kinds].map(k => `<button type="button" class="chip" data-pkind="${k}" aria-pressed="${kind === k}">${esc(k ? PLACE_TYPE[k][0] : 'All')} <small>${CACHE.places.filter(p => !k || p.type === k).length}</small></button>`).join('')}</div>`;
  const groups = {};
  CACHE.places.filter(p => !kind || p.type === kind).forEach(p => (groups[ST[p.station].dist] ||= []).push(p));
  const guides = `<div class="filters hscroll" style="margin-bottom:8px" role="group" aria-label="Best places by town">${STATIONS.map(st => `<a class="chip" href="${staticPath('/places/' + st.k, S.lang)}">${esc(stName(st.k))}</a>`).join('')}</div>`;
  return `<div class="wrap">${head}${chips}${guides}${Object.entries(groups).map(([d, list]) => {
    const sorted = list.slice().sort((a, b) => byVisits(a, b) || (!!a.auto - !!b.auto) || (!!b.photo - !!a.photo) || placeName(a).localeCompare(placeName(b)));
    const all = open[d] || sorted.length <= PLACES_SHOWN;
    return `<section class="sec"><div class="sec-h"><h2>${esc(t('s.district', { d: distName(d) }))} <small class="fine">${sorted.length}</small></h2></div>
    <div class="grid3">${(all ? sorted : sorted.slice(0, PLACES_SHOWN)).map(placeCard).join('')}</div>
    ${all ? '' : `<button type="button" class="btn ghost block" style="margin-top:12px" data-pmore="${esc(d)}">Show all ${sorted.length}</button>`}</section>`;
  }).join('')}</div>`;
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-pkind],[data-pmore]'); if (!el || S.view.name !== 'places') return;
  if ('pkind' in el.dataset) { S.view.p = { kind: el.dataset.pkind }; render(); return; }
  S.view.p.open = { ...(S.view.p.open || {}), [el.dataset.pmore]: true }; render();
});
function viewPlace() {
  if (!CACHE.places) return `<div class="wrap"><div class="grid3" style="margin-top:28px">${loadingCard()}</div></div>`;
  const p = getPlace(S.view.p.slug);
  if (!p) return `<div class="wrap"><div class="empty" style="margin:28px 0 36px">${ic('map')}<h3>Place not found</h3><p>See all the places to visit.</p><button class="btn primary" type="button" data-go="places">Places to visit</button></div></div>`;
  const near = allBiz().filter(b => km(p, b) <= PLACE_NEAR_KM).sort((a, b) => km(p, a) - km(p, b)).slice(0, 6);
  const name = placeName(p);
  return `<div class="wrap">
    <button type="button" class="back" data-go="places">${ic('back')}All places</button>
    <a class="btn link" href="${staticPath('/places/' + p.station, S.lang)}">Best places near ${esc(stName(p.station))} →</a>
    <div class="pagehead"><h1>${esc(name)}</h1><p>${esc(PLACE_TYPE[p.type][0])} · ${esc(stName(p.station))}, ${esc(distName(ST[p.station].dist))}</p></div>
    <div class="dgrid2" style="margin-top:0">
      <div class="stack">
        ${p.photo ? `<figure class="place-photo"><img src="${esc(p.photo.url)}" alt="${esc(name)}"><figcaption data-keep-en>Photo: ${esc(p.photo.author)}, ${esc(p.photo.licence)}, <a href="${esc(p.photo.source)}" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>` : ''}
        <div class="panel place-body" data-keep-en><p><b>${esc(placeText(p, 'summary'))}</b></p>${placeText(p, 'body').map(x => `<p>${esc(x)}</p>`).join('')}
          ${(w => w ? `<p><a href="${esc(w)}" target="_blank" rel="noopener">${S.lang === 'mr' ? 'विकिपीडियावर अधिक वाचा' : 'Read more on Wikipedia'} ${ic('ext')}</a></p>` : '')((S.lang === 'mr' && p.wiki_mr) || p.wiki_en || p.wiki_mr)}</div>
      </div>
      <div class="stack">
        <div class="panel"><h2>${ic('clock')}Best time to visit</h2><p data-keep-en>${esc(placeText(p, 'best_time'))}</p>
          <h2 style="margin-top:14px">${ic('navi')}How to reach</h2><p data-keep-en>${esc(placeText(p, 'reach'))}</p>
          <div class="acts" style="margin-top:10px"><a class="btn ghost sm" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}" target="_blank" rel="noopener">${ic('navi')}Directions</a></div></div>
        <div class="panel"><div id="place-map"></div>${p.approx ? '<p class="fine" style="margin-top:8px">Map position is approximate (village).</p>' : ''}</div>
      </div>
    </div>
    <section class="sec"><div class="sec-h"><h2>Businesses near ${esc(name)}</h2></div>
      <div class="grid3">${!CACHE.ready ? (CACHE.failed ? failedCard() : loadingCard()) : near.length ? near.map(miniCard).join('') : `<div class="empty" style="grid-column:1/-1">${ic('store')}<h3>No businesses listed near here yet</h3><p>Own a homestay, shop or service near ${esc(name)}? List it free.</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div>`}</div></section>
    ${(p.nearby || []).length ? `<section class="sec"><div class="sec-h"><h2>Places nearby</h2></div><div class="grid3">${p.nearby.map(getPlace).filter(Boolean).map(placeCard).join('')}</div></section>` : ''}
    <p class="fine credit" style="padding-bottom:28px">Facts from Wikidata (CC0) and OpenStreetMap. Map data © OpenStreetMap contributors.</p>
  </div>`;
}
afterRender.place = () => {
  const p = CACHE.places && getPlace(S.view.p.slug);
  if (p && document.getElementById('place-map')) liveMini('place-map', { id: p.slug, name: placeName(p), cat: 'tours', lat: p.lat, lng: p.lng }, true);
  if (p && sb && S.view.p.counted !== p.slug) { S.view.p.counted = p.slug; sb.rpc('record_visit', { p_slug: p.slug, p_device: deviceId() }).then(() => {}, () => {}); }
};
function miniCard(b, extra = '') {
  const r = bizRating(b), isNew = Date.now() - b.createdAt < 3 * 864e5;
  return `<button type="button" class="mini${(b.photos || []).length ? '' : ' nop'}" data-open="${esc(b.id)}">
    <div class="cov">${cover(b, 180)}${isNew ? '<span class="tag new">New</span>' : b.featured ? '<span class="tag feat">★ Featured</span>' : ''}</div>
    <div class="bd"><h3>${esc(b.name)}</h3><div class="meta">${esc(bizType(b))} · ${esc(b.gaon)}, ${esc(stName(b.station))}</div>${typeof extra === 'string' ? extra : '' /* .map(miniCard) passes the index */}
    <div class="rate">${r.n ? `${starIc().replace('class="ic fill"', 'class="ic fill" style="color:var(--star);width:16px;height:16px"')}${r.avg.toFixed(1)} <small>(${r.n})</small>` : '<small>No ratings yet</small>'}</div></div>
  </button>`;
}

const inPlace = (b, s) => s.gaon ? b.station === s.station && b.gaon === s.gaon : s.station ? b.station === s.station : s.dist ? ST[b.station].dist === s.dist : true;
const matchesText = (b, q) => !q.length || q.every(w => bizHay(b).includes(w));
function results() {
  const s = S.search, f = S.filters, q = qWords(s.text);
  let pool = allBiz().filter(b => (!s.cat || b.cat === s.cat) && matchesText(b, q));
  S.subWidened = false;
  if (s.sub) { const sp = pool.filter(b => subMatch(b, s.sub)); if (sp.some(b => inPlace(b, s)) || !pool.some(b => inPlace(b, s))) pool = sp; else S.subWidened = true; }
  let list = pool.filter(b => inPlace(b, s));
  // Listings that sell an item with every word typed ("kokum sarbat"), even when the words read as a type (js/items.js).
  const hits = itemMatches(s);
  if (hits.size) { const have = new Set(list.map(b => b.id)); allBiz().forEach(b => { if (hits.has(b.id) && !have.has(b.id) && inPlace(b, s)) list.push(b); }); }
  S.widened = '';
  const placesOnly = s.places && !s.cat && !s.text;
  if (!list.length && s.gaon && !placesOnly) { const w = pool.filter(b => b.station === s.station); if (w.length) { list = w; S.widened = s.gaon; } }
  if (!list.length && s.station && !placesOnly) { const w = pool.filter(b => ST[b.station].dist === ST[s.station].dist); if (w.length) { list = w; S.widened = s.gaon || stName(s.station); } }
  if (f.open) list = list.filter(b => isOpen(b));
  if (f.r4) list = list.filter(b => bizRating(b).avg >= 4);
  const ref = refPoint(), hasPlace = !!s.station;
  list.forEach(b => b._d = hasPlace ? km(ref, b) : null);
  const by = { near: (a, b) => hasPlace ? a._d - b._d : bizRating(b).avg - bizRating(a).avg, top: (a, b) => bizRating(b).avg - bizRating(a).avg, new: (a, b) => b.createdAt - a.createdAt }[f.sort];
  list.sort((a, b) => (b.featured - a.featured) || (hits.has(b.id) - hits.has(a.id)) || by(a, b));
  list = ownerCap(list); // at most 2 of one seller before the others (js/items.js)
  let n = 0;
  list.forEach(b => b._n = b.featured ? '★' : ++n);
  return list;
}
function typeCounts() {
  const s = S.search, q = qWords(s.text), counts = {};
  let total = 0;
  allBiz().forEach(b => { if (inPlace(b, s) && matchesText(b, q)) { counts[b.cat] = (counts[b.cat] || 0) + 1; total++; } });
  return { counts, total };
}
function subRow(s) {
  if (!s.cat || !SUBS[s.cat]) return '';
  const q = qWords(s.text), n = {};
  allBiz().forEach(b => { if (b.cat === s.cat && inPlace(b, s) && matchesText(b, q)) SUBS[s.cat].forEach(([k]) => { if (subMatch(b, k)) n[k] = (n[k] || 0) + 1; }); });
  const chips = SUBS[s.cat].filter(([k]) => n[k] || s.sub === k);
  return chips.length ? `<div class="legend catrow hscroll" role="group" aria-label="Kinds of ${esc(catName(s.cat))}">${chips.map(([k]) =>
    `<button type="button" data-subleg="${k}" aria-pressed="${s.sub === k}" style="${catVars(s.cat)}">${esc(subLabel(k, S.lang))} <small>${n[k] || 0}</small></button>`).join('')}</div>` : '';
}
const ACTIVITY_SUBS = ['kayaking', 'scuba', 'water-sports', 'boat-ride', 'trekking', 'camping', 'fishing-trip'];
function resultPlaces(s) {
  const all = CACHE.places || [];
  if (!all.length || !(s.places || s.ptype || (!s.cat && !s.text) || s.cat === 'tours')) return '';
  const list = all.filter(p => (!s.ptype || p.type === s.ptype) && (s.station ? p.station === s.station : s.dist ? ST[p.station].dist === s.dist : true));
  const where = s.station || s.dist ? ' in ' + whereOf(s) : '', title = s.places ? t('r.placesHere', { n: list.length }) : 'Places to visit' + where;
  if (!list.length) return s.places ? `<section class="sec"><div class="widen">${ic('info')}<span>${esc(t('r.noPlaces', { where: whereOf(s) }))}</span><button type="button" class="btn link" data-go="places">${t('home.seeAll')} →</button></div></section>` : '';
  const act = ACTIVITY_SUBS.includes(s.sub);
  list.sort((a, b) => (act ? (b.type === 'activity') - (a.type === 'activity') : 0) || byVisits(a, b) || (!!b.photo - !!a.photo));
  return `<section class="sec rplaces"><div class="sec-h"><h2>${esc(title)}</h2>${list.length > 6 ? `<button type="button" class="btn link" data-go="places">${t('home.seeAll')} →</button>` : ''}</div>
    <div class="grid3">${list.slice(0, 6).map(placeCard).join('')}</div></section>`;
}
// A search by words also finds the Nature of Konkan pages (data/nature.json, tools/build_site.py) and the places to
// visit: "bird", "hornbill", "kokum", "fort". The words after each kind are what people type for it.
const NATURE_KIND = { bird: ['Birds', 'bird पक्षी'], animal: ['Animals', 'animal wildlife प्राणी'], reptile: ['Reptiles and frogs', 'reptile snake frog turtle साप बेडूक कासव'],
  insect: ['Butterflies and moths', 'insect butterfly butterflies moth फुलपाखरू फुलपाखरे कीटक'], sea: ['Fish and sea life', 'fish sea marine मासा मासे'],
  fruit: ['Fruits', 'fruit फळ फळे'], tree: ['Trees and flowers', 'tree flower plant झाड झाडे फूल फुले'] };
let natureLoading = null;
function loadNature() {
  natureLoading ||= fetch('data/nature.json').then(r => r.ok ? r.json() : []).catch(() => [])
    .then(list => { CACHE.nature = list; if (list.length && S.view.name === 'results') render(); });
}
function resultFound(s) {
  // "kokum" alone becomes a shop category and leaves no text: the typed words (raw) still find its nature page.
  const q = qWords(s.text), typed = q.length ? q : qWords(s.raw);
  if (!typed.length) return '';
  if (!CACHE.nature) loadNature();
  const has = (hay, words) => { const h = fold(hay); return words.every(w => h.includes(w)); }, hit = hay => q.length && has(hay, q);
  const nature = (CACHE.nature || []).filter(n => has(`${n.name_en} ${n.name_mr} ${n.sci} nature निसर्ग ${NATURE_KIND[n.group][1]}`, typed));
  const places = (CACHE.places || []).filter(p => (s.station ? p.station === s.station : s.dist ? ST[p.station].dist === s.dist : true)
    && hit(`${p.name_en} ${p.name_mr} ${PLACE_TYPE[p.type][0]}`)).sort((a, b) => byVisits(a, b) || (!!b.photo - !!a.photo));
  const mr = S.lang === 'mr', all = (href, n) => n > 6 ? `<a class="btn link" href="${href}">${t('home.seeAll')} →</a>` : '';
  return (nature.length ? `<section class="sec rplaces"><div class="sec-h"><h2>Nature of Maharashtra</h2>${all(staticPath('/nature', S.lang), nature.length)}</div>
    <div class="grid3">${nature.slice(0, 6).map(n => `<a class="mini place" href="${staticPath('/nature/' + n.slug, S.lang)}">
      <div class="cov">${n.photo ? `<img src="${esc(placeThumb(n.photo, 480))}" alt="" loading="lazy">` : `<div class="place-cov">${ic('tree')}</div>`}</div>
      <div class="bd"><h3>${esc(mr ? n.name_mr : n.name_en)}</h3><div class="meta">${esc(NATURE_KIND[n.group][0])}</div></div></a>`).join('')}</div></section>` : '')
    + (places.length ? `<section class="sec rplaces"><div class="sec-h"><h2>Places to visit</h2>${places.length > 6 ? `<button type="button" class="btn link" data-go="places">${t('home.seeAll')} →</button>` : ''}</div>
    <div class="grid3">${places.slice(0, 6).map(placeCard).join('')}</div></section>` : '');
}
function viewResults() {
  const s = S.search, f = S.filters, list = results(), { counts, total } = typeCounts();
  const rv = CACHE.ready && rivalOwn(s.cat, s.sub); // a seller searching their own type (js/ads.js)
  const crumbs = ['Maharashtra', (s.dist || s.station) && distName(s.dist || ST[s.station].dist), s.station && stName(s.station), s.gaon].filter(Boolean).map(esc).join(' › ');
  return `
  <div class="rbar"><div class="wrap rbar-in">
    ${qBox('rs-q')}
    ${guest() ? '' : `<details class="rfilt"><summary>${ic('list')}${t('r.filters')}: ${esc(whereOf(s))} · ${esc(whatOf(s))}</summary>
    <form class="rsel" id="rsearch">
      <div class="rpp">${ic('pin')}${ppField('rs-pp', 'search')}</div>
      <label>${ic('home')}<span class="sr">${t('s.gaon')}</span><select id="rs-g" data-sync="gaon" ${s.station ? '' : 'disabled'}>${s.station ? gaonOptions(s.station, s.gaon) : `<option value="">${t('s.allGaon')}</option>`}</select></label>
      <label>${ic('search')}<span class="sr">${t('s.cat')}</span><select id="rs-c" data-sync="cat">${catOptions(s.cat)}</select></label>
    </form></details>`}
    <div class="filters hscroll">
      <button type="button" class="chip" data-filter="open" aria-pressed="${f.open}">${ic('clock')}${t('f.open')}</button>
      <button type="button" class="chip" data-filter="r4" aria-pressed="${f.r4}">${ic('star')}${t('f.r4')}</button>
      ${['near', 'top', 'new'].map(k => `<button type="button" class="chip" data-sort="${k}" aria-pressed="${f.sort === k}">${t('f.' + k)}</button>`).join('')}
    </div>
    <div class="viewtog" role="group" aria-label="View"><button type="button" data-mode="list" aria-pressed="${S.mapMode === 'list'}">${ic('list')}List</button><button type="button" data-mode="map" aria-pressed="${S.mapMode === 'map'}">${ic('map')}Map</button></div>
  </div></div>
  <div class="wrap">
    <div class="rhead">
      <h1>${esc(titleOf(s))}</h1>
      <div class="crumb">${crumbs} · <b class="tnum">${list.length === 1 ? t('r.found1') : t('r.found', { n: list.length })}</b></div>
      ${S.subWidened ? `<div class="widen">${ic('info')}<span>${esc(t('r.subWidened', { sub: subLabel(s.sub, S.lang), what: catName(s.cat), where: whereOf(s) }))}</span></div>` : ''}
      ${S.widened ? `<div class="widen">${ic('info')}<span>${esc(t('r.widened', { g: S.widened, what: whatOf(s) }))}</span></div>` : ''}
      ${s.text ? `<div class="filters" style="margin-top:6px"><button type="button" class="chip" aria-pressed="true" data-clear="text">“${esc(s.text)}” ${ic('x')}</button></div>` : ''}
      ${guest() && (s.station || s.dist) ? `<div class="filters" style="margin-top:6px"><button type="button" class="chip" aria-pressed="true" data-clear="place">${esc(whereOf(s))} ${ic('x')}</button></div>` : ''}
    </div>
    <div class="legend catrow hscroll" role="group" aria-label="Business types">
      <button type="button" data-legend="" aria-pressed="${!s.cat}" style="--c:var(--teal);--on-c:var(--on-teal)"><span class="dot">${ic('list')}</span>${t('s.allTypes')} <small>${total}</small></button>
      ${CATS.filter(c => counts[c.k] || s.cat === c.k).map(c => `<button type="button" data-legend="${c.k}" aria-pressed="${s.cat === c.k}" style="${catVars(c.k)}"><span class="dot">${ic(c.icon)}</span>${esc(catName(c.k))} <small>${counts[c.k] || 0}</small></button>`).join('')}
    </div>
    ${subRow(s)}
    ${s.places ? resultPlaces(s) : ''}
    ${resultFound(s)}
    ${gPlacesCard(s)}
    <div class="split" data-mode="${S.mapMode}">
      <div class="rlist">
        ${rv ? rivalCard(s.cat, s.sub, rv) : ''}
        ${!CACHE.ready ? (CACHE.failed ? failedCard() : loadingCard()) : list.length ? (s.places ? `<h2 class="rsub">${t('r.localBiz')}</h2>` : '') + list.map((b, i) => resultCard(b, i)).join('') : rv ? '' : s.places && !s.cat && !s.text ? `<p class="fine">${t('r.noBizHere')}</p>` : `
          <div class="empty">${ic('search')}<h3>${esc(t(s.cat || s.text ? 'r.none' : 'r.noneAny', { what: whatOf(s), where: whereOf(s) }))}</h3><p>${t('r.noneSub')}</p>
          <div class="acts" style="justify-content:center">${s.station || s.dist ? `<button type="button" class="btn ghost" data-clear="place">${t('r.allKonkan')}</button>` : ''}${s.cat || s.text ? `<button type="button" class="btn ghost" data-clear="what">${t('r.anyType')}</button>` : ''}${f.open || f.r4 ? '<button type="button" class="btn ghost" data-clear="filters">Clear filters</button>' : ''}<button type="button" class="btn primary" data-go="list">${ic('plus')}${t('nav.list')}</button></div></div>`}
        ${bannerHTML('results')}
      </div>
      <div class="rmap" id="rmap"></div>
    </div>
    ${s.places ? '' : resultPlaces(s)}
  </div>`;
}
function resultCard(b, i) {
  const r = bizRating(b), isNew = Date.now() - b.createdAt < 3 * 864e5;
  return `<article class="bcard ${S.sel === b.id ? 'sel' : ''} ${b.featured ? 'featured' : ''}" data-card="${esc(b.id)}"${b.featAd ? ` data-adid="${esc(b.featAd)}"` : ''}>
    <button type="button" class="bthumb ctone" style="${catVars(b.cat)}" data-open="${esc(b.id)}" aria-label="Open ${esc(b.name)}">${thumb(b)}<span class="pinno ${b.featured ? 'feat' : ''}">${b._n ?? i + 1}</span></button>
    <div class="binfo">
      <h3><button type="button" data-open="${esc(b.id)}">${esc(b.name)}</button>${b.featured ? `<span class="tag feat">${b.featAd ? t('ad.featAd') : '★ Featured'}</span>` : ''}${isNew ? '<span class="tag new">New</span>' : ''}</h3>
      <div class="meta">${esc(bizType(b))} · ${esc(b.gaon)}, ${esc(stName(b.station))}${b._d != null ? ` · <span class="tnum">${b._d < 1 ? Math.round(b._d * 1000) + ' m' : b._d.toFixed(1) + ' km'}</span>` : ''}</div>
      ${rateText(b) ? `<div class="rateinfo tnum">${esc(rateText(b))}</div>` : ''}${itemHit(b)}
      <div class="line">${r.n ? `<span class="rate">${starsRow(r.avg)} ${r.avg.toFixed(1)} <small>(${r.n})</small></span>` : '<small>No ratings yet</small>'}${openLabel(b)}</div>
      <div class="who">${t('d.contact')}: <b>${esc(b.contact)}</b></div>
      <div class="acts">
        ${cardCall(b, true)}
        <button type="button" class="btn ghost xs" data-open="${esc(b.id)}" data-focus-ask="1">${ic('msg')}${t('b.ask')}</button>
      </div>
    </div>
  </article>`;
}
afterRender.results = () => { drawResultsMap(); gPlacesAfter(); }; // gPlacesAfter: Google's list goes back into the card (js/gplace.js)
function drawResultsMap() {
  const box = $('#rmap'); if (!box) return;
  if (liveOK()) { liveResults(box); return; }
  const list = results(), s = S.search, bw = box.clientWidth || 600;
  if (!s.station || list.some(b => b.station !== s.station)) {
    box.innerHTML = regionSVG(list, Math.max(1, Math.min(2.4, 760 / bw))) + `<div class="mapnote"><span>${t('m.region')}</span></div>`;
    return;
  }
  const st = ST[s.station], ref = refPoint();
  const H = bw < 600 ? 820 : 600, ui = Math.max(1, Math.min(3, 920 / bw)), lui = Math.max(1, Math.min(2.2, 700 / bw));
  let span = 4;
  [...list, ...st.gaons.filter(g => !g.extra)].forEach(p => { span = Math.max(span, Math.abs(p.lng - ref.lng) * 111.32 * Math.cos(ref.lat * Math.PI / 180) * 2.5, Math.abs(p.lat - ref.lat) * 110.57 * 2.5 * 800 / H); });
  if (s.gaon && !S.widened) span = Math.min(span, Math.max(4, ...list.map(b => km(ref, b) * 3.2)));
  span = Math.min(span, 50);
  const places = st.gaons.filter(g => !g.extra || g.name === s.gaon).map(g => ({ ...g, big: s.gaon ? g.name === s.gaon : g.name === st.gaons[0].name }));
  box.innerHTML = mapSVG({ center: ref, spanKm: span, points: list, places, coastal: st.coastal || st.gaons.some(g => g.coast), seed: hash(s.station + s.gaon), sel: S.sel, H, ui, lui })
    + `<div class="mapnote"><span>${t('m.town')}</span><a href="${osmLink(ref.lat, ref.lng)}" target="_blank" rel="noopener">Open ${esc(ref.name)} in OpenStreetMap ${ic('ext')}</a></div>`;
  const sel = list.find(b => b.id === S.sel);
  if (sel) showPop(box, sel);
}
function showPop(box, b) {
  $('.pop', box)?.remove();
  const svg = $('svg.map', box), g = $(`[data-pin="${CSS.escape(b.id)}"]`, svg);
  if (!g) return;
  const r1 = g.getBoundingClientRect(), r0 = box.getBoundingClientRect();
  const r = bizRating(b);
  const pop = document.createElement('div');
  pop.className = 'pop';
  pop.style.left = Math.min(Math.max(r1.left - r0.left + r1.width / 2, 124), r0.width - 124) + 'px';
  pop.style.top = (r1.top - r0.top + r1.height + 4) + 'px';
  pop.innerHTML = `<b>${esc(b.name)}</b><div class="meta">${r.n ? `★ ${r.avg.toFixed(1)} · ` : ''}${b._d != null ? b._d.toFixed(1) + ' km · ' : ''}${isOpen(b) ? 'Open now' : 'Closed now'}</div>
    <div class="acts">${cardCall(b)}<button type="button" class="btn ghost xs" data-open="${esc(b.id)}">Details</button></div>`;
  if (r1.top - r0.top < 150) pop.style.transform = 'translate(-50%, 8px)';
  box.style.position = 'relative';
  box.appendChild(pop);
}
function selectBiz(id, fromMap) {
  S.sel = id;
  $$('.bcard').forEach(c => c.classList.toggle('sel', c.dataset.card === id));
  if (LIVE.results) LIVE.results.select(id, fromMap); else drawResultsMap();
  if (fromMap) {
    const card = $(`[data-card="${CSS.escape(id)}"]`);
    if (card && window.innerWidth > 900) card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function viewBiz() {
  const b = getBiz(S.view.p.id);
  if (!b && !CACHE.ready && !CACHE.failed) return `<div class="wrap" style="margin-top:24px">${loadingCard()}</div>`;
  if (!b && rivalBizCard()) return rivalBizCard(); // one of the seller's own type (js/ads.js)
  if (!b) return `<div class="wrap"><div class="empty" style="margin-top:24px"><h3>This business is no longer listed</h3><button class="btn ghost" type="button" data-go="results">Back to search</button></div></div>`;
  const r = bizRating(b), reviews = CACHE.reviews[b.id] || [];
  const canRate = S.user && b.owner !== S.user.id && (S.enquiries.some(e => e.bizId === b.id && e.fromId === S.user.id) || CHAT.wrote.has(convFor(b.id)?.id));
  const rated = S.user && S.myReviews.some(x => x.bizId === b.id && x.byId === S.user.id);
  const mine = S.user && b.owner === S.user.id;
  const photos = b.photos || [];
  const ref = { lat: b.lat, lng: b.lng };
  const quick = { hotel: ['Room for 2 adults this Saturday?', 'Do you have parking?'], tours: ['Package for 4 people this weekend?', 'What time does the trip start?'], food: ['Is fish thali available today?', 'Table for 6 at 8 pm?'], goods: ['Is this available today?', 'Do you deliver at home?'], services: ['Can you come today?', 'When are you free this week?'], fruits: ['Are Hapus boxes available now?', 'Do you courier to Mumbai?'], cars: ['Pickup from Kudal station tomorrow 6 am?', 'Car for 7 people?'], medical: ['Is the doctor available today?', 'What are the clinic timings?'], programs: ['Are you free for a programme on Sunday evening?', 'How many members come?'], property: ['Is it still available?', 'Can I see it this weekend?'] }[b.cat] || ['Is this available today?', 'What time can I come?'];
  return `<div class="wrap">
    <button type="button" class="back" data-go="results">${ic('back')}Back to results</button>
    ${mine ? planHiddenBar(b.id) : ''}${S.view.p.justListed ? `<div class="golive" style="margin-bottom:12px">${ic('check')}<div><b>Your business is live.</b> Buyers searching ${esc(b.gaon)}, ${esc(stName(b.station))} can find and contact you now.</div></div>` : ''}
    <div class="dgrid">
      <div class="stack">
        <div>
          <div class="gallery" id="gal">${cover(b, photos.length || innerWidth > 760 ? 240 : 130)}${photos.length > 1 ? `<div class="thumbs">${photos.map((p, i) => `<button type="button" data-ph="${i}" aria-pressed="${i === 0}" aria-label="Photo ${i + 1}"><img src="${p}" alt=""></button>`).join('')}</div>` : ''}</div>
          <div class="dhead">
            <h1>${esc(b.name)}</h1>
            <div class="meta">${esc(bizType(b))} · ${esc(b.gaon)}, ${esc(stName(b.station))} · ${esc(ST[b.station].dist)}</div>
            <div class="line"><span class="tag ctone" style="${catVars(b.cat)}">${ic(CAT[b.cat].icon)}${esc(catName(b.cat))}</span>${r.n ? `<span class="rate">${starsRow(r.avg)} ${r.avg.toFixed(1)} <small>(${r.n} ${r.n === 1 ? 'rating' : 'ratings'})</small></span>` : '<small>No ratings yet</small>'}${openLabel(b)}${b.featured ? '<span class="tag feat">★ Featured</span>' : ''}${b.demo ? '<span class="tag mute">Sample listing</span>' : ''}</div>
          </div>
        </div>
        ${rateText(b) ? `<div class="rateline">${ic('info')}<span><b>${t('d.rates')}:</b> <span class="tnum">${esc(rateText(b))}</span><small>${t('d.ratesNote')}</small></span></div>` : `<div class="noprice">${ic('info')}<span>${t('d.noprice')}</span></div>`}
        <div class="panel"><h2>${t('d.offer')}</h2><p>${esc(b.offer || 'Ask the business what they have.')}</p>
          <div class="sells">${(b.offer || '').split(/,\s*/).filter(Boolean).slice(0, 16).map(x => `<span class="tag info${AMEN_ALL.has(x.trim().toLowerCase()) ? ' amen-on' : ''}">${esc(x.replace(/\.$/, ''))}</span>`).join('')}</div></div>
        <div id="items-slot">${itemsPanel(b, mine)}</div>
        <div class="panel hours"><h2>${ic('clock')}${t('d.hours')}</h2>
          ${b.allDay || b.closedDay == null || b.closedDay < 0
            ? `<p class="hoursame"><b>${b.allDay ? 'Open 24 hours, every day' : `Every day, ${fmtTime(b.open)} – ${fmtTime(b.close)}`}</b></p>`
            : `<dl class="kv">${DAYS.map((d, i) => `<dt class="${new Date().getDay() === i ? 'today' : ''}">${d}${new Date().getDay() === i ? ' (today)' : ''}</dt><dd>${b.closedDay === i ? 'Closed' : `${fmtTime(b.open)} – ${fmtTime(b.close)}`}</dd>`).join('')}</dl>`}</div>
        <div class="panel" id="reviews">
          <h2>${t('d.reviews')}</h2>
          ${r.n ? `<div class="rsum"><span class="big tnum">${r.avg.toFixed(1)}</span><div>${starsRow(r.avg)}<div class="fine">${r.n} ${r.n === 1 ? 'rating' : 'ratings'} from people who contacted this business</div></div></div>` : ''}
          ${canRate && !rated ? `<button type="button" class="btn primary sm" data-act="rate-biz" data-id="${esc(b.id)}">${ic('star')}Rate this business</button>` : ''}
          ${!canRate && !mine ? `<p class="fine" style="margin:6px 0">Only people who chatted with this business can rate it. This keeps ratings honest.</p>` : ''}
          ${reviews.length ? reviews.map(x => `<div class="rev"><div class="h"><span>${esc(x.name)} ${starsRow(x.stars)}</span><small>${ago(x.at)}</small></div>${x.tags?.length ? `<div class="sells" style="margin:0">${x.tags.map(g => `<span class="tag ok">${esc(g)}</span>`).join('')}</div>` : ''}${x.text ? `<p>${esc(x.text)}</p>` : ''}</div>`).join('') : CACHE.reviews[b.id] ? '<p class="fine">No reviews yet.</p>' : '<p class="fine">Loading reviews…</p>'}
        </div>
      </div>
      <div class="stack side">
        <div class="panel">
          <div class="person"><span class="av" style="background:${avColor(b.contact)};width:46px;height:46px;font-size:16px">${esc(initials(b.contact))}</span><div><small>${t('d.contact')}</small><b>${esc(b.contact)}</b></div></div>
          ${contactBlock(b, mine)}
          <p class="warnline">${ic('shield')}<span>${t('d.warn')}</span></p>
        </div>
        ${mine ? `<div class="panel"><h2>${ic('store')}This is your business</h2><div class="acts"><button class="btn ghost sm" type="button" data-go="dash">Open my dashboard</button><button class="btn ghost sm" type="button" data-act="edit" data-id="${esc(b.id)}">${ic('edit')}Edit listing</button></div></div>` : `
        <form class="panel ask" id="askform" data-id="${esc(b.id)}">
          <h2>${ic('msg')}${t('d.askT')}</h2>
          <label class="sr" for="ask-text">Your question</label>
          <textarea id="ask-text" maxlength="400" placeholder="e.g. ${esc(quick[0])}" required></textarea>
          <div class="quick">${quick.map(q => `<button type="button" class="btn ghost xs" data-quick="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <button type="submit" class="btn primary block">${ic('msg')}${t('d.send')}</button>
          <p class="fine" style="margin-top:8px">This starts a chat. ${esc(b.contact)} replies in your Maharashtra Connect chats. Your phone number is never shown to them.</p>
        </form>`}
        <div class="panel">
          <h2>${ic('pin')}${t('d.loc')}</h2>
          <p>${esc(b.address || b.gaon)}<br>${esc(stName(b.station))}, ${esc(ST[b.station].dist)} ${esc(b.pin || ST[b.station].pin)}</p>
          <div id="bizmap" style="border-radius:12px;overflow:hidden;margin-top:10px;border:1px solid var(--line)">${mapSVG({ center: ref, spanKm: 2.4, points: [b], places: [], coastal: !!ST[b.station].gaons.find(g => g.name === b.gaon)?.coast || (ST[b.station].coastal && km(ref, ST[b.station]) < 3), seed: hash(b.id), W: 600, H: 300, sel: b.id, numbered: false, ui: innerWidth < 600 ? 1.5 : 1 })}</div>
          <div class="acts"><a class="btn ghost sm" href="${dirLink(b.lat, b.lng)}" target="_blank" rel="noopener" data-bizdir="${esc(b.id)}">${ic('navi')}Directions</a><a class="btn ghost sm" href="${osmLink(b.lat, b.lng)}" target="_blank" rel="noopener">${ic('map')}OpenStreetMap ${ic('ext')}</a></div>
        </div>
        <div class="linkrow"><button type="button" class="btn link" data-share="${esc(b.id)}">${ic('share')}Share this business</button>${mine ? '' : `<button type="button" class="btn link" data-act="report" data-id="${esc(b.id)}">${ic('flag')}Report this listing</button>`}</div>
      </div>
    </div>
    <div id="more-slot">${moreFromSeller(b)}</div>
    ${mine ? '' : `<div class="stickybar" role="group" aria-label="Contact this business">${b.demo ? `<button type="button" class="btn teal" data-call="${esc(b.id)}">${ic('phone')}${t('b.call')}</button>` : S.user ? `<button type="button" class="btn teal" data-chatwith="${esc(b.id)}">${ic('msg')}Chat</button><button type="button" class="btn ghost" data-jump="askform">${ic('msg')}Ask</button>` : `<button type="button" class="btn primary" data-act="login">${ic('lock')}Log in to chat</button>`}<a class="btn ghost" href="${dirLink(b.lat, b.lng)}" target="_blank" rel="noopener" data-bizdir="${esc(b.id)}">${ic('navi')}Directions</a></div>`}
  </div>`;
}
// "Ask" on the bottom bar: take the buyer to the question box and start typing.
document.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]'); if (!j) return;
  const el = document.getElementById(j.dataset.jump); if (!el) return;
  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  setTimeout(() => document.getElementById('ask-text')?.focus({ preventScroll: true }), 350);
});
afterRender.biz = () => {
  const b = getBiz(S.view.p.id); if (!b) return;
  liveMini('bizmap', b);
  // its products / menu / packages, and the seller's name for "More from …" (js/items.js)
  const here = () => S.view.name === 'biz' && S.view.p.id === b.id, mine = !!S.user && b.owner === S.user.id;
  if (itemKind(b.cat) && !ITEMS.full[b.id]) loadItems(b.id).then(() => { const s = $('#items-slot'); if (here() && s) s.innerHTML = itemsPanel(b, mine); });
  if (!(b.owner in ITEMS.sellers) && liveOf(b.owner).length > 1) loadSellerNames([b.owner]).then(ok => { const s = $('#more-slot'); if (ok && here() && s) s.innerHTML = moreFromSeller(b); });
  if (!S.view.p.logged) { S.view.p.logged = true; logEvent(b.id, 'view'); }
  contactLoad(b);
  if (!CACHE.reviews[b.id] && sb) loadReviews(b.id).then(() => { if (S.view.name === 'biz' && S.view.p.id === b.id) render(); });
  if (S.pendingEnquiry?.bizId === b.id) {
    const ta = $('#ask-text');
    if (ta) { ta.value = S.pendingEnquiry.text; ta.focus(); toast('Your question is ready. Tap Send enquiry.'); }
    S.pendingEnquiry = null;
  } else if (S.view.p.focusAsk) $('#ask-text')?.focus();
};

/* ---------- list your business ---------- */
function blankDraft() {
  const u = S.user || {};
  const st = u.station || S.search.station || 'kudal';
  const g = ST[st].gaons.find(x => x.name === u.gaon) || ST[st].gaons[0];
  return { id: null, name: '', cat: u.category || '', sub: '', words: '', rateMin: '', rateMax: '', rateUnit: '', offer: '', contact: u.name || '', phone: u.phone || '', waSame: true, wa: '', email: u.email || '', copen: false, shareEmail: true, station: st, gaon: u.gaon || g.name,
    pin: u.pincode || '', address: '', lat: g.lat, lng: g.lng, open: '09:00', close: '21:00', allDay: false, closedDay: '', photos: [], items: [] };
}
const subOptions = cat => (SUBS[cat] || []).map(([k, en, mr]) => `<option value="${esc(S.lang === 'mr' ? mr : en)}"></option>`).join('');
const unitOptions = sel => `<option value="">Rate for…</option>` + Object.entries(RATE_UNITS).map(([k, v]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(v[S.lang === 'mr' ? 1 : 0])}</option>`).join('');
const PRICE_RE = /(₹\s*\d[\d,]*|₹|\brs\.?\s*\d[\d,]*|\binr\s*\d[\d,]*|\d[\d,]*\s*(\/-|rs\b|rupees?)|\bprice\b|रु\.?\s*\d*|रुपये|किंमत)/i;
function viewList() {
  if (S.user && S.user.role !== 'seller' && !S.draft?.id) return `<div class="wrap"><div class="empty" style="margin-top:28px;margin-bottom:36px">${ic('store')}
    <h3>This is a buyer account</h3>
    <p>Listing a business needs a seller account. Switch your account to seller, and then list your business. You can still contact other shops as before.</p>
    <div class="acts" style="justify-content:center"><button class="btn primary" type="button" data-act="become-seller">${ic('store')}Switch to a seller account</button><button class="btn ghost" type="button" data-go="home">Not now</button></div></div></div>`;
  if (S.user && !S.draft?.id && S.myBiz.filter(b => b.owner === S.user.id).length >= ITEMS.limit) return listLimitCard(); // up to 10 a login (js/items.js)
  const d = S.draft ||= blankDraft();
  if (d.cat && !CAT[d.cat]) d.cat = OLD_CAT[d.cat] || ''; // a draft saved before the 10 new types
  d.items ||= [];
  const editing = !!d.id;
  return `<div class="wrap">
    <div class="pagehead"><h1>${editing ? 'Edit your business' : t('nav.list')}</h1><p>${editing ? 'Changes show on your public page right away.' : 'Free. Takes about 3 minutes. Your business goes live as soon as you publish.'}</p></div>
    <div class="lgrid">
      <form class="panel form" id="listform" novalidate>
        <p class="fine">Fields marked <span class="req">*</span> are required.</p>
        ${copyFromHTML(d)}
        <div class="fsec"><h3><span class="n">1</span>About the business</h3>
          <div class="fld"><label for="f-name">Business name<span class="req" aria-hidden="true">*</span></label><input class="inp" id="f-name" name="name" maxlength="80" value="${esc(d.name)}" placeholder="e.g. Balaji Toys & Gift Centre" required></div>
          <div class="fld"><label for="f-cat">Category<span class="req" aria-hidden="true">*</span></label><select class="inp" id="f-cat" name="cat" required><option value="">Choose a category</option>${catOptions(d.cat, false)}</select><div id="price-note">${listPriceNote(d)}</div></div>
          <div class="fld"><label for="f-sub">Type of business<span class="req" aria-hidden="true">*</span></label><input class="inp" id="f-sub" name="sub" list="sub-list" maxlength="40" value="${esc(d.sub)}" placeholder="${d.cat ? 'Search the list or type your own' : 'Choose a category first'}" autocomplete="off" required><datalist id="sub-list">${subOptions(d.cat)}</datalist>
            <span class="hint">Pick from the list. Not there? Type your own, e.g. Coconut tree climber.</span></div>
          <div class="fld"><label for="f-words">How will buyers search for you?</label><input class="inp" id="f-words" name="words" maxlength="150" value="${esc(d.words)}" placeholder="e.g. plumber, pluber, nal fitting, tap repair">
            <span class="hint">Words people may type, even spelling mistakes, separated by commas.</span></div>
          <div class="fld"><label for="f-offer">What do you sell or offer?</label><textarea class="inp" id="f-offer" name="offer" maxlength="300" placeholder="e.g. Remote-control cars, board games, return gifts">${esc(d.offer)}</textarea>
            <div class="amen" id="amen-pick">${amenPick(d)}</div>
            <span class="hint">Separate items with commas. Put rates in the Rates boxes, not here.</span><span class="hint" id="g-offer">${googleHint(d.offer)}</span><span class="err" id="e-offer" hidden></span></div>
          <div class="fld"><label for="f-rmin">Rates (optional)</label>
            <div class="rates"><input class="inp tnum" id="f-rmin" name="rateMin" inputmode="numeric" maxlength="11" value="${esc(d.rateMin)}" placeholder="From ₹" aria-label="Lowest rate in rupees">
              <input class="inp tnum" id="f-rmax" name="rateMax" inputmode="numeric" maxlength="11" value="${esc(d.rateMax)}" placeholder="To ₹" aria-label="Highest rate in rupees">
              <select class="inp" id="f-runit" name="rateUnit" aria-label="Rate for">${unitOptions(d.rateUnit)}</select></div>
            <span class="hint">A range helps buyers plan, e.g. 1500 to 3000 per night. Leave empty if it varies.</span><span class="err" id="e-rate" hidden></span></div>
        </div>
        <div class="fsec"><h3><span class="n">2</span>Contact</h3>
          <div class="row2">
            <div class="fld"><label for="f-contact">Contact person<span class="req" aria-hidden="true">*</span></label><input class="inp" id="f-contact" name="contact" maxlength="60" value="${esc(d.contact)}" required></div>
            <div class="fld"><label for="f-phone">Phone number<span class="req" aria-hidden="true">*</span></label><input class="inp tnum" id="f-phone" name="phone" inputmode="numeric" maxlength="10" value="${esc(d.phone)}" placeholder="10-digit mobile" required></div>
          </div>
          <label class="check"><input type="checkbox" id="f-wasame" name="waSame" ${d.waSame ? 'checked' : ''}> WhatsApp is on the same number</label>
          <div class="fld" id="wa-fld" ${d.waSame ? 'hidden' : ''}><label for="f-wa">WhatsApp number</label><input class="inp tnum" id="f-wa" name="wa" inputmode="numeric" maxlength="10" value="${esc(d.wa)}"></div>
          <div class="fld"><label for="f-email">Email ID<span class="req" aria-hidden="true">*</span></label><input class="inp" id="f-email" name="email" type="email" maxlength="80" value="${esc(d.email)}" placeholder="yourshop@gmail.com" required></div>
          <fieldset class="fld"><legend>Who can see your phone number?</legend>
            <label class="check"><input type="radio" name="copen" value="1" ${d.copen !== false ? 'checked' : ''}> Everyone who is signed in to Maharashtra Connect</label>
            <label class="check"><input type="radio" name="copen" value="0" ${d.copen === false ? 'checked' : ''}> Only buyers I approve (they ask in the chat)</label>
            <span class="hint">People who are not signed in never see it. Buyers can always chat with you. Open your chats often: buyers wait for your answer.</span></fieldset>
          <label class="check"><input type="checkbox" id="f-shareemail" name="shareEmail" ${d.shareEmail !== false ? 'checked' : ''}> Show my email ID to people who see my number</label>
        </div>
        <div class="fsec"><h3><span class="n">3</span>Location</h3>
          <div class="row3">
            <div class="fld"><label for="f-station">Station / Taluka<span class="req" aria-hidden="true">*</span></label><select class="inp" id="f-station" name="station">${stationOptions(d.station)}</select></div>
            <div class="fld"><label for="f-gaon">Your gaon / area<span class="req" aria-hidden="true">*</span></label><input class="inp" id="f-gaon" name="gaon" list="gaon-list" maxlength="40" value="${esc(d.gaon)}" placeholder="Type your gaon name" autocomplete="off" required><datalist id="gaon-list">${gaonsFor(d.station).map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
            <div class="fld"><label for="f-pin">Pincode<span class="req" aria-hidden="true">*</span></label><input class="inp tnum" id="f-pin" name="pin" inputmode="numeric" maxlength="6" value="${esc(d.pin)}" placeholder="6 digits" required></div>
          </div>
          <p class="hint">Not in the list? Just type your gaon name. Pincode is required, so buyers searching your pincode find you.</p>
          <div class="gnote" id="gaon-note" hidden></div>
          <div class="gnote" id="pin-note" hidden></div>
          <div class="fld"><label for="f-address">Shop address</label><input class="inp" id="f-address" name="address" maxlength="120" value="${esc(d.address)}" placeholder="Shop number, road, landmark"></div>
          <div class="fld"><span class="lbl">Exact location<span class="req" aria-hidden="true">*</span></span><span class="hint">Required. Tap the map where your shop door is, or use your location. Buyers use this pin for directions.</span>
            <div class="pickmap" id="pickmap"></div>
            <div class="pickrow"><button type="button" class="btn ghost sm" data-act="geo">${ic('navi')}Use my location</button><span class="hint">or tap the map, then drag the pin to your shop door.</span></div></div>
        </div>
        <div class="fsec"><h3><span class="n">4</span>Opening hours</h3>
          <label class="check"><input type="checkbox" id="f-allday" name="allDay" ${d.allDay ? 'checked' : ''}> Open 24 hours (hotels, homestays, taxis)</label>
          <div class="row3" id="hours-row" ${d.allDay ? 'hidden' : ''}>
            <div class="fld"><label for="f-open">Opens at</label><input class="inp" id="f-open" name="open" type="time" value="${esc(d.open)}"></div>
            <div class="fld"><label for="f-close">Closes at</label><input class="inp" id="f-close" name="close" type="time" value="${esc(d.close)}"></div>
            <div class="fld"><label for="f-closedday">Weekly holiday</label><select class="inp" id="f-closedday" name="closedDay"><option value="">Open all days</option>${DAYS.map((x, i) => `<option value="${i}" ${String(d.closedDay) === String(i) ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
          </div>
        </div>
        <div class="fsec"><h3><span class="n">5</span>Photos</h3>
          <span class="hint">Up to 8 photos: shop front, inside, products. Clear photos get more calls.</span>
          <div class="photos" id="photos">${photoTiles(d)}</div>
        </div>
        <div id="items-wrap">${itemsFormSec(d)}</div>
        <div class="golive">${ic('bolt')}<div>${editing ? 'Your changes go live as soon as you save.' : 'Goes live right away. There is no waiting for approval.'} Rates go only in the Rates boxes.</div></div>
        <span class="err" id="e-form" hidden></span>
        <button class="btn primary block" type="submit" style="min-height:52px;font-size:17px">${editing ? 'Save changes' : 'Publish my business'}</button>
      </form>
      <div class="stack side">
        <div class="panel"><h2>${ic('eye')}Preview</h2><p class="fine" style="margin-bottom:10px">This is how buyers will see you in search results.</p><div id="preview"></div></div>
        <div class="panel"><h2>${ic('shield')}Good to know</h2>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;color:var(--muted)">
            <li>Buyers see your business name, contact person, phone, WhatsApp, email, address and map pin.</li>
            <li>You can edit the listing at any time.</li>
            <li>Deleting your profile needs approval from the Maharashtra Connect admin, so a listing can't vanish by mistake.</li>
          </ul></div>
      </div>
    </div>
  </div>`;
}
function photoTiles(d) {
  return d.photos.map((p, i) => `<div class="ph"><img src="${p}" alt="Photo ${i + 1}"><button type="button" data-rmph="${i}" aria-label="Remove photo ${i + 1}">${ic('x')}</button></div>`).join('')
    + (d.photos.length < 8 ? `<label class="add" for="f-photos">${ic('camera')}Add<input id="f-photos" type="file" accept="image/*" multiple class="sr"></label>` : '');
}
afterRender.list = () => { if (!S.draft || !$('#listform')) return; drawPickMap(); drawPreview(); drawGaonNotes(); }; // no form: buyer sees "switch to seller"
// Maharashtra pincodes (same rule as the database, migration 0059): 400000-449999 except Goa 403xxx.
const STATE_PIN = /^(?!403)4[0-4]\d{4}$/;
const INDIA_PIN = /^[1-9]\d{5}$/;
const isNewGaon = d => !!d.gaon.trim() && !gaonsFor(d.station).some(g => g.toLowerCase() === d.gaon.trim().toLowerCase());
function drawGaonNotes() {
  const d = S.draft, gn = $('#gaon-note'), pn = $('#pin-note'); if (!gn) return;
  const fresh = isNewGaon(d);
  gn.hidden = !fresh;
  if (fresh) gn.innerHTML = `${ic('plus')}<span><b>New gaon: “${esc(d.gaon.trim())}”.</b> It will be added under ${esc(stName(d.station))} station, so buyers can find it. ${d.pinSet ? 'Location marked on the map.' : '<b>Tap the map below to mark where it is.</b>'}</span>`;
  const other = /^\d{6}$/.test(d.pin) && STATIONS.find(x => x.pin === d.pin && x.k !== d.station);
  pn.hidden = !other;
  if (other) pn.innerHTML = `${ic('info')}<span>${d.pin} is the pincode of ${esc(stName(other.k))}. Your station is set to ${esc(stName(d.station))}.</span><button type="button" class="btn ghost xs" data-act="pin-station" data-st="${other.k}">Change station to ${esc(stName(other.k))}</button>`;
}
function drawPickMap() {
  const d = S.draft, st = ST[d.station], el = $('#pickmap'); if (!el) return;
  const g = st.gaons.find(x => x.name === d.gaon);
  if (liveOK()) { livePick(el, d, g); return; }
  const center = g ? { lat: g.lat, lng: g.lng } : { lat: d.lat, lng: d.lng };
  const ui = Math.max(1, Math.min(2, 480 / (el.clientWidth || 480)));
  el.innerHTML = mapSVG({ center, spanKm: 3, places: st.gaons.filter(x => (!x.extra || x.name === d.gaon) && km(center, x) < 2), coastal: !!g?.coast || (st.coastal && km(center, st) < 9), seed: hash(d.station + d.gaon), W: 700, H: ui > 1.2 ? 420 : 300, pick: { lat: d.lat, lng: d.lng, cat: d.cat }, ui });
}
function drawPreview() {
  const d = S.draft, el = $('#preview'); if (!el) return;
  const b = { ...d, id: 'preview', name: d.name || 'Your business name', cat: d.cat || 'goods', contact: d.contact || 'Contact person', rating: 0, count: 0, featured: false, createdAt: Date.now(), _d: 0.3,
    open: d.open || '09:00', close: d.close || '21:00', closedDay: d.closedDay === '' ? null : +d.closedDay, gaon: d.gaon || '—' };
  el.innerHTML = resultCard(b, 0).replace(/data-(open|call|wa|card)="preview"/g, 'data-preview="1"');
}
function readDraft() {
  const f = $('#listform'); if (!f) return;
  const v = n => f.elements[n]?.value?.trim() ?? '';
  Object.assign(S.draft, { name: v('name'), cat: v('cat'), sub: v('sub'), words: v('words'), rateMin: v('rateMin').replace(/\D/g, ''), rateMax: v('rateMax').replace(/\D/g, ''), rateUnit: v('rateUnit'), offer: v('offer'), contact: v('contact'), phone: v('phone').replace(/\D/g, ''), waSame: f.elements.waSame.checked, wa: v('wa').replace(/\D/g, ''),
    email: v('email'), copen: f.elements.copen.value !== '0', shareEmail: f.elements.shareEmail.checked, station: v('station'), gaon: v('gaon'), pin: v('pin').replace(/\D/g, ''), address: v('address'), allDay: f.elements.allDay.checked, open: v('open') || '09:00', close: v('close') || '21:00', closedDay: v('closedDay') });
}
function validateDraft() {
  const d = S.draft, errs = [];
  const mark = (id, bad) => { const el = $('#' + id); if (el) el.setAttribute('aria-invalid', bad ? 'true' : 'false'); if (bad) errs.push(id); };
  mark('f-name', !d.name); mark('f-cat', !d.cat); mark('f-sub', !d.sub); mark('f-contact', !d.contact);
  const badRate = d.rateMax && !d.rateMin ? 'Add the lowest rate too.' : d.rateMin && d.rateMax && +d.rateMax < +d.rateMin ? 'The second rate must be the same or higher.' : '';
  mark('f-rmin', !!badRate); const er = $('#e-rate'); if (er) { er.hidden = !badRate; er.textContent = badRate; }
  mark('f-phone', !/^[6-9]\d{9}$/.test(d.phone)); mark('f-wa', !d.waSame && !/^[6-9]\d{9}$/.test(d.wa));
  mark('f-email', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)); mark('f-gaon', !d.gaon); mark('f-pin', !STATE_PIN.test(d.pin)); mark('pickmap', !d.pinSet);
  const price = (d.name + ' ' + d.offer + ' ' + d.address + ' ' + d.sub + ' ' + d.words).match(PRICE_RE);
  const eo = $('#e-offer');
  if (price) { mark('f-offer', true); eo.hidden = false; eo.textContent = `Put rates in the Rates boxes, not in the text. Remove “${price[0].trim()}”.`; }
  else { mark('f-offer', false); eo.hidden = true; }
  const ef = $('#e-form');
  if (errs.length) {
    const names = { 'f-name': 'business name', 'f-cat': 'category', 'f-sub': 'the type of business', 'f-rmin': 'the rates', 'f-contact': 'contact person', 'f-phone': 'a 10-digit mobile number', 'f-wa': 'a 10-digit WhatsApp number', 'f-email': 'a valid email ID', 'f-gaon': 'your gaon name', 'f-pin': 'your 6-digit pincode (Raigad, Ratnagiri, Sindhudurg or Goa)', 'pickmap': 'your exact shop location (tap the map at your shop door, or Use my location)', 'f-offer': 'what you offer, without prices' };
    ef.hidden = false; ef.textContent = 'Please fill in ' + errs.map(e => names[e]).join(', ') + '.';
    $('#' + errs[0])?.focus();
    return false;
  }
  ef.hidden = true;
  return true;
}
/* ---------- seller dashboard ---------- */
function viewDash() {
  if (!S.user) return gate('Log in to see your business dashboard.');
  const mine = S.myBiz.filter(b => b.owner === S.user.id);
  if (!mine.length) return `<div class="wrap"><div class="pagehead"><h1>My business</h1></div><div class="empty"><h3>You haven't listed a business yet</h3><p>List it free in 3 minutes. It goes live right away.</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div></div>`;
  const b = mine.find(x => x.id === S.view.p.id) || mine[0];
  S.view.p.shown = b.id; // the listing this dashboard shows (its items load after the page, js/items.js)
  const r = bizRating(b);
  const ch = dashChats(b);
  const buyers = CHAT.convs.filter(c => c.bizId === b.id).map(c => ({ id: c.id, fromId: c.buyer, bizId: c.bizId, fromName: c.buyerName, at: c.at }));
  return `${planBanner()}<div class="wrap">
    <div class="pagehead" style="flex-direction:row;flex-wrap:wrap;align-items:center;gap:12px">
      <div style="flex:1;min-width:240px"><h1>Namaskar, ${esc(S.user.name.split(' ')[0])}</h1><p>${esc(b.name)} · ${esc(b.gaon)}, ${esc(stName(b.station))}${r.n ? ` · ★ <span class="tnum">${r.avg.toFixed(1)}</span> ${esc(t('dn.rating', { n: r.n }))}` : ''}</p></div>
      <span class="status-live">Live since ${fmtDate(b.createdAt)}</span>${planPill(b.id)}
      <button class="btn ghost sm" type="button" data-open="${esc(b.id)}">${ic('eye')}View public page</button>
      <button class="btn primary sm" type="button" data-act="edit" data-id="${esc(b.id)}">${ic('edit')}Edit listing</button>
    </div>
    ${myBizPanel(mine, b.id)}
    ${dashNumbers(b, ch)}
    <div class="dgrid2">
      <div class="stack">${ch.chats}${ch.numbers}</div>
      <div class="stack">
        <div class="panel"><h2>${ic('star')}Rate your customers</h2>
          <p class="fine" style="margin-bottom:8px">After you chat with a buyer, rate them. Other shops see buyer ratings, so ratings go both ways.</p>
          ${buyers.length ? buyers.slice(0, 10).map(e => buyerRateRow(e)).join('') : '<p class="fine">Nobody to rate yet.</p>'}
        </div>
        <div class="panel"><h2>${ic('mega')}${t('d.grow')}</h2><div class="sheet">
          ${S.isWriter ? `<button type="button" data-go="post"><span class="av ctone" style="--c:#C2410C">${ic('news')}</span><span><b>${t('n.post')}</b><small>${S.news.filter(n => n.bizId === b.id).length} posted · up to 3 a day</small></span></button>` : ''}
          <button type="button" data-go="ads"><span class="av ctone" style="--c:#DB7C00">${ic('mega')}</span><span><b>${t('a.title')}</b><small>${!adsOpen() ? adsOpenNote() : (c => c ? `${c} request${c > 1 ? 's' : ''} waiting for a call` : t('p.ads'))(S.adReqs.filter(r => r.bizId === b.id).length)}</small></span></button>
        </div></div>
        <div class="panel"><h2>${ic('bolt')}Tips to get more calls</h2>
          <ul style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;color:var(--muted)">
            <li>${(b.photos || []).length ? `You have ${b.photos.length} photo${b.photos.length > 1 ? 's' : ''}.` : 'Add photos of your shop front and products.'}</li>
            <li>Reply to chats and number requests within an hour.</li>
            <li>Keep opening hours correct, especially on festival days.</li>
          </ul></div>
        <div id="dash-items">${dashListingPanels(b)}</div>
        <div class="panel"><h2>${ic('user')}Account</h2><p class="fine" style="margin-bottom:10px">Profile details, log out, or ask to delete your profile.</p><button class="btn ghost sm" type="button" data-go="account">Open account settings</button></div>
      </div>
    </div>
  </div>`;
}
function buyerRateRow(e) {
  const br = S.buyerRatings[e.fromId + ':' + e.bizId];
  return `<div class="enq"><span class="av" style="background:${avColor(e.fromName)}">${esc(initials(e.fromName))}</span><div><div class="h"><b>${esc(e.fromName)}</b><small>${ago(e.at)}</small></div>
    <div class="starpick sm" role="group" aria-label="Rate ${esc(e.fromName)}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${br && br.stars >= n ? 'on' : ''}" data-ratebuyer="${esc(e.id)}" data-stars="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${starIc()}</button>`).join('')}</div>
    ${br ? '<div class="fine">Saved. Thanks for rating.</div>' : ''}</div></div>`;
}

afterRender.dash = () => {
  payAfterRender();
  const b = getBiz(S.view.p.shown);
  if (b && itemKind(b.cat) && !ITEMS.full[b.id]) loadItems(b.id).then(() => { const s = $('#dash-items'); if (S.view.name === 'dash' && S.view.p.shown === b.id && s) s.innerHTML = dashListingPanels(b); });
  if (S.user && myBizIds().length && Date.now() - CACHE.sellerAt > 20000) loadSeller().then(() => { if (S.view.name === 'dash') render(); }); // no listings: nothing to load (it looped for ever)
  if (S.user && !CHAT.at) loadChats().then(() => { if (S.view.name === 'dash') render(); });
};
afterRender.enq = () => { chatFilter(); if (S.user && Date.now() - CHAT.at > 20000) loadChats().then(() => { if (S.view.name === 'enq') renderKeep(); }); };
afterRender.chat = afterChat;
afterRender.seller = afterSeller;
afterRender.account = payAfterRender;
afterRender.pricing = payAfterRender;
afterRender.trains = afterTrains;
afterRender.bus = afterBus;
afterRender.bites = afterBites;
afterRender.jobs = afterJobs;

/* ---------- account ---------- */
/* Light or dark look (design review follow-up, 2 Nov 2026). "Automatic" follows the phone or computer; Light and Dark are kept
   on this phone (kb.theme) and set data-theme on the page, which the style sheet already understands. */
const THEMES = [['', 'Automatic'], ['light', 'Light'], ['dark', 'Dark']];
function applyTheme(v) { if (v === 'light' || v === 'dark') document.documentElement.setAttribute('data-theme', v); else document.documentElement.removeAttribute('data-theme'); }
function themeChoiceHTML() {
  const cur = store.get('theme', '') || '';
  return `<div class="filters" role="group" aria-label="Look of the website">${THEMES.map(([k, l]) => `<button type="button" class="chip" data-theme-set="${k}" aria-pressed="${cur === k}">${l}</button>`).join('')}</div>
    <p class="fine" style="margin-top:8px">Automatic follows your phone or computer.</p>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-theme-set]'); if (!b) return;
  const v = b.dataset.themeSet; store.set('theme', v || null); applyTheme(v);
  document.querySelectorAll('[data-theme-set]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
});
{ const ft = document.getElementById('footTheme'); if (ft) ft.innerHTML = `<b>Look of the website</b>` + themeChoiceHTML(); } // the footer (website)
function viewAccount() {
  if (!S.user) return gate('Log in to see your account.');
  const u = S.user, del = S.deletion;
  const row = (k, v) => `<dt>${k}</dt><dd>${esc(v || '—')}</dd>`;
  return `<div class="wrap">
    ${planBanner()}<div class="pagehead"><h1>My account</h1><p>@${esc(u.username)} · joined ${fmtDate(u.createdAt)}</p></div>
    <div class="dgrid2" style="margin-top:0">
      <div class="stack">
        <div class="panel"><h2>${ic('user')}Profile</h2>
          <dl class="kv">${row('Name', u.name)}${row('Username', '@' + u.username)}${row('Phone', u.phone ? '+91 ' + u.phone : '')}${row('Email', u.email)}${u.role === 'seller' ? row('Station', stName(u.station)) + row('Gaon', u.gaon) + row('Pincode', u.pincode) : row('My area', u.station ? stName(u.station) : 'All Maharashtra')}${row('Account type', myBizIds().length ? 'Buyer and seller' : (u.role === 'seller' ? 'Seller' : 'Buyer'))}${row('Signed in with', u.via === 'google' ? 'Google' : 'Email')}</dl>
          <p class="fine" style="margin-top:10px">Only your name, username and rating are shown to businesses. Your phone and address stay private unless you call them.</p>
          <div class="acts" style="margin-top:10px"><button type="button" class="btn ghost sm" data-act="edit-profile">${ic('edit')}Edit profile</button>${u.via === 'email' ? `<button type="button" class="btn ghost sm" data-act="change-pass">${ic('lock')}Change password</button>` : ''}</div>
        </div>
        <div class="panel danger-zone" id="delete">
          <h2>${ic('trash')}Delete my profile</h2>
          ${del ? `<div class="pending">${ic('clock')}<div><b>Deletion requested on ${fmtDate(del.at)}.</b><br>Waiting for approval from the Maharashtra Connect admin. Until then your profile${myBizIds().length ? ' and business listing stay as they are' : ' stays as it is'}.${del.reason ? `<br>Reason given: “${esc(del.reason)}”` : ''}</div></div>
            <div class="acts"><button type="button" class="btn ghost sm" data-act="cancel-delete">Cancel deletion request</button></div>`
          : S.view.p.confirmDelete ? `
            <p>This sends a request to the Maharashtra Connect admin. After approval, your account${myBizIds().length ? ', your business listing, its photos and its reviews' : ' and your enquiries'} are removed permanently.</p>
            <div class="fld" style="margin-top:10px"><label for="del-reason">Why are you leaving? (optional)</label><select class="inp" id="del-reason"><option value="">Choose a reason</option><option>Business closed</option><option>Getting too many calls</option><option>Made a duplicate account</option><option>Privacy concern</option><option>Other</option></select></div>
            <div class="acts" style="margin-top:12px"><button type="button" class="btn danger sm" data-act="request-delete">${ic('trash')}Send deletion request</button><button type="button" class="btn ghost sm" data-act="keep-profile">Keep my profile</button></div>`
          : `<p class="fine" style="margin-bottom:10px">Deleting needs approval from the Maharashtra Connect admin, so a listing can't be removed by mistake or by someone else using your phone.</p>
            <button type="button" class="btn danger sm" data-act="ask-delete">Request profile deletion</button>`}
        </div>
      </div>
      <div class="stack">
        ${myPlanPanel()}
        ${myBizIds().length ? `<div class="panel"><h2>${ic('store')}${t('mb.title')}</h2><p class="fine tnum" style="margin-bottom:10px">${t('mb.used', { n: myBizIds().length, max: ITEMS.limit })}</p>
          <div class="acts"><button class="btn ghost sm" type="button" data-go="dash">Open dashboard</button>${myBizIds().length < ITEMS.limit ? `<button class="btn ghost sm" type="button" data-act="add-another">${ic('plus')}${t('mb.add')}</button>` : ''}</div></div>` : u.role !== 'seller' ? `<div class="panel"><h2>${ic('store')}Have a business?</h2><p class="fine" style="margin-bottom:10px">This is a buyer account. To list a business, switch it to a seller account first.</p><button class="btn ghost sm" type="button" data-act="become-seller">${ic('store')}Switch to a seller account</button></div>` : `<div class="panel"><h2>${ic('store')}Have a business?</h2><p class="fine" style="margin-bottom:10px">List it free. It goes live right away.</p><button class="btn primary sm" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div>`}
        <div class="panel"><h2>${ic('msg')}My chats</h2><button class="btn ghost sm" type="button" data-go="enq">Open my chats</button></div>
        ${spotPointsPanel()}
        <button class="btn ghost" type="button" data-act="logout">Log out</button>
      </div>
    </div>
    ${appLinks()}
  </div>`;
}
const CONTACT_EMAIL = 'contact@maharashtra-connect.example';
const mailLink = () => `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;
function docPage(title, updated, body) {
  const note = S.lang === 'mr' && updated ? `<p class="fine" style="margin-bottom:12px">हे पान सध्या इंग्रजीत आहे. काही शंका असल्यास ${mailLink()} वर लिहा.</p>` : '';
  return `<div class="wrap"><div class="pagehead"><h1>${title}</h1>${updated ? `<p class="updated">Last updated ${updated}</p>` : ''}</div><div class="panel doc" ${updated ? 'data-keep-en' : ''}>${note}${body}</div></div>`;
}
function viewAbout() {
  return docPage('About Maharashtra Connect', '', `
    <p><b>Maharashtra Connect (महाराष्ट्र कनेक्ट)</b> puts every Maharashtra business in one place, from Mumbai to Nagpur: hotels and homestays, tours, khanaval, kirana, fish, mango and kaju, taxis, repairs, events, bhajan and mahila mandals, and more.</p>
    <h2>For buyers</h2>
    <ul><li>Choose your station, gaon and what you need, or type a gaon, beach or pincode.</li>
      <li>Call, WhatsApp, or send a “Do you have it?” enquiry. The business replies to you directly.</li>
      <li>Rates, where shown, are a guide from the business. Always confirm before you book.</li></ul>
    <h2>For businesses</h2>
    <ul><li>Your first listing is free and goes live right away. Hotels and further listings have paid plans from the start date on the <button type="button" class="btn link" data-go="pricing">Pricing</button> page.</li>
      <li>Post short local news (up to 3 a day) and ask for an ad from your dashboard.</li>
      <li>Rate the buyers who contact you, the same way buyers rate you.</li></ul>
    <h2>Please be careful</h2>
    <p>Maharashtra Connect does not verify sellers yet. Check reviews, talk to the seller, and confirm before you pay any advance.</p>
    <h2>Contact us</h2>
    <p>Email ${mailLink()}. To report a wrong or fake listing, open it and tap <b>Report this listing</b>.</p>
    <div class="acts" style="margin-top:14px"><button class="btn primary" type="button" data-go="list">${ic('plus')}List your business</button><button class="btn ghost" type="button" data-go="privacy">Privacy policy</button><button class="btn ghost" type="button" data-go="terms">Terms of use</button></div>`);
}
function viewContact() {
  return docPage('Contact Maharashtra Connect', '', `
    <p>Maharashtra Connect is run by Shubham Patkar from Maharashtra. Write to us at ${mailLink()}.</p>
    <h2>What to write to us about</h2>
    <ul><li><b>A wrong or fake listing:</b> open the listing and tap <b>Report this listing</b>, or email us the business name and what is wrong.</li>
      <li><b>Listing your business or changing a listing:</b> use <button type="button" class="btn link" data-go="list">List your business</button> and My account. Email us if you are stuck.</li>
      <li><b>Plans, payments and refunds:</b> see <button type="button" class="btn link" data-go="pricing">Pricing</button> and <button type="button" class="btn link" data-go="refunds">Refund and cancellation</button>, then email us with your name and the plan.</li>
      <li><b>A wrong train or bus time:</b> tell us the train number or the bus stand and the time you saw, so we can check it.</li>
      <li><b>Advertising on Maharashtra Connect:</b> ask from your dashboard, or email us.</li>
      <li><b>Deleting your account:</b> follow <button type="button" class="btn link" data-go="delete">Delete account</button>.</li></ul>
    <h2>Complaints about posts or accounts</h2>
    <p>The grievance officer is Shubham Patkar, ${mailLink()}. We acknowledge a complaint within 24 hours. The steps are in the <button type="button" class="btn link" data-go="terms">Terms of use</button>.</p>
    <h2>More about us</h2>
    <p>Read <button type="button" class="btn link" data-go="about">About Maharashtra Connect</button> and the <button type="button" class="btn link" data-go="privacy">Privacy policy</button>.</p>`);
}
// The Google hotels and restaurants notice is on the page only while GPLACES_KEY is set (js/gplace.js).
function viewPrivacy() {
  return docPage('Privacy policy', '24 November 2026', `
    <p>This page explains what Maharashtra Connect collects, who can see it, and how to remove it. Questions: ${mailLink()}.</p>
    <h2>What we collect</h2>
    <ul><li><b>Your account:</b> name, username, mobile number and email ID. Sellers also give their business's station, gaon and pincode. If you log in with Google, we get your name and email ID from Google. If you use an email ID, we keep your password in a protected form that nobody can read.</li>
      <li><b>Business listings:</b> business name, type, what you offer, rates if given, contact person, phone, WhatsApp, email, address, map location, hours and photos. The phone, WhatsApp and email are private: only the seller, the admin and the people the seller allows can see them.</li>
      <li><b>What you do on the site:</b> chats, phone-number requests, ratings and reviews, news posts, Katta posts and jobs with their likes, replies, poll votes and follows, blocks and mutes, ad requests and reports. For places we count visits once a day per device, keeping only a one-way code instead of your internet address.</li>
      <li><b>Numbers for sellers:</b> for each listing we count page opens, different people (once a day, and once a month), and taps on call, WhatsApp, email, directions and share; for each seller ad, how often it was seen and tapped. We keep only daily totals and one-way codes made from a random number stored by your browser (or your account, if you are logged in), never your internet address. Sellers see these numbers only: never who you are, and never the time of a visit.</li>
      <li><b>The owner of Maharashtra Connect</b> can also see which logged-in accounts opened a listing and how many times in a month. This is kept for 3 months, then deleted. Sellers cannot see it.</li>
      <li><b>Visits to the site:</b> we count visits by approximate city (worked out by our host, Cloudflare, from your internet address, which we never store), by phone or computer, app or website, language, and where you came from (for example Google or a WhatsApp share). We also keep the words people search, with long numbers such as phone numbers removed, for 13 months. These are totals only: nobody can see what one person did.</li>
      <li><b>Katta and Jobs:</b> everyone can see your posts, replies, likes, your username and who you follow. Posts stay until you delete them (a job hides after its last date). Poll votes are private: nobody, not even the person who asked, sees who voted for what. Who you block or mute is seen only by you and the admin. A phone number you add to a job is shown only to people who are logged in. You can delete a post or a reply yourself at any time.</li>
      <li><b>Notifications (Android app):</b> if you allow notifications, Google Firebase Cloud Messaging delivers them. For news we ask your phone to join the "news" group; for chat messages we keep your phone's notification code with your account so a message reaches you. You can switch notifications off in your phone's settings, and logging out stops chat notifications.</li>
      <li><b>On your device:</b> your browser keeps you logged in and remembers small settings such as language and your last search. Your last 20 searches are kept only on your device to put matching posts, places, listings and our own ads first; tap “Clear” (पुसा) next to “For you” (तुमच्यासाठी) to wipe them. ${GOOGLE_ADS.client ? 'Google uses cookies to show ads (see “Ads” below).' : 'We do not use advertising cookies.'}</li></ul>
    <h2>Who can see what</h2>
    <ul><li><b>Everyone:</b> business listings (including the business phone, WhatsApp, email, address and map), news posts, reviews with a short reviewer name such as “Priya D.”, and running ads.</li>
      <li><b>A business you contact:</b> your name, your gaon, your message, and your rating as a buyer.</li>
      <li><b>Only you and the Maharashtra Connect admin:</b> your own mobile number, email ID and pincode.</li>
      <li><b>The Maharashtra Connect admin</b> can see all data to run the site, check reports and handle deletion requests.</li></ul>
    <p>We do not sell your data.</p>
    <h2>Payments</h2>
    <p>Payments for plans on the website go through Razorpay. Razorpay handles your card, UPI or bank details; we never see or keep them. We keep what you paid for, the amount, the date and Razorpay's reference, so we can show your plan and answer questions.</p>
    <h2>Where it is kept</h2>
    <p>Accounts, listings and photos are stored with Supabase in its Mumbai (India) data centre. Maps are drawn from our own copy of OpenStreetMap data, kept with this website. If that copy cannot load, your browser gets map pictures from OpenStreetMap's servers instead. “Directions” opens Google Maps. The website also loads its fonts from Google Fonts and its code libraries from jsDelivr and cdnjs.</p>
    ${GPLACES_KEY ? `<p>On a hotel or restaurant search, after you tap “Show Google hotels” or “Show Google restaurants”, your browser loads <b>Google Maps Platform</b> to show Google's list and phone numbers. Google sees your internet address, the place searched and the hotel or restaurant you tap. How Google uses it: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">policies.google.com/privacy</a>.</p>` : ''}
    <h2>Ads</h2>
    <p>Some ads on Maharashtra Connect come from Maharashtra businesses and are approved by us. They use no cookies.</p>
    <p><b>In the Android app</b>, Google's ad shows inside the page, in the same ad box as on the website. It is never shown on login, account, chat, payment or policy screens, or when you add or edit a listing. The app uses Google's ads tool (Google Mobile Ads SDK) so these ads can be shown and measured.</p>
    <ul><li>Google's ads tool in the app collects your phone's advertising ID, your internet address (which gives your approximate location), how you use the ads (for example taps), and app diagnostics such as launch time and crashes, and shares them with Google to show and measure ads and to stop fraud. The data is sent encrypted.</li>
      <li>Users in the European Economic Area, the UK and Switzerland are asked for their consent first, and can change it any time in <b>My account → Ad privacy choices</b>.</li>
      <li>You can reset or delete your advertising ID, or turn off personalised ads, in your phone's <b>Settings → Google → Ads</b> (or <b>Settings → Privacy → Ads</b>).</li>
      <li>How Google uses this data: <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener">policies.google.com/technologies/ads</a>.</li></ul>
    ${GOOGLE_ADS.client ? `<p>On the website and in the Android app we show ads from <b>Google AdSense</b>:</p>
    <ul><li>Google, as a third-party vendor, uses cookies to show ads on Maharashtra Connect.</li>
      <li>Google's advertising cookies let Google and its partners show you ads based on your visits to this site and other sites on the internet.</li>
      <li>You can turn off personalised ads in Google's <a href="https://adssettings.google.com" target="_blank" rel="noopener">Ads Settings</a>. You can turn off other ad companies' cookies for personalised ads at <a href="https://www.aboutads.info/choices" target="_blank" rel="noopener">aboutads.info</a>.</li>
      <li>How Google uses information from sites that show its ads: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>.</li>
      <li>Visitors in the European Economic Area, the UK and Switzerland are asked for their consent before Google uses cookies for ads.</li></ul>
    <p>Google does not get your phone number, email ID or messages from us.</p>` : '<p>The website does not show Google AdSense ads yet. If it starts, we will update this page first.</p>'}
    <h2>Visit statistics</h2>
    <p>We use <b>Google Analytics</b> to count visits and see which pages people use, so we can improve the site. It uses cookies and records things like the pages you open, your device and browser type, and your approximate location (city level). It does not get your name, phone number, email ID or messages. You can block it with Google's <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener">opt-out browser add-on</a>. How Google uses this data: <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">policies.google.com/technologies/partner-sites</a>.</p>
    <h2>Correcting and deleting</h2>
    <p>You can change your details any time in <b>My account → Edit profile</b>. To delete your account, use <b>My account → Request profile deletion</b>. After the admin approves it, we delete your account, your listings, their photos and reviews. We may keep a small record where the law requires it. Steps for the app and the website are on the <button class="btn link" type="button" data-go="delete">Delete your account</button> page.</p>
    <h2>Your rights</h2>
    <p>Under India's Digital Personal Data Protection Act, 2023, you can ask what data we hold about you, ask us to correct or delete it, and raise a complaint. Write to ${mailLink()} and we will reply within 30 days.</p>
    <h2>Age</h2>
    <p>Maharashtra Connect is for people aged 18 and over.</p>
    <h2>Changes</h2>
    <p>If this policy changes, we will update this page and the date at the top.</p>`);
}
// Public address for deleting an account (Google Play asks for one): /delete-account, no login needed to read it.
function viewDelete() {
  return docPage('Delete your Maharashtra Connect account', '1 November 2026', `
    <p>This page is for people who use the <b>Maharashtra Connect</b> app or website and want their account and data deleted. Questions: ${mailLink()}.</p>
    <h2>How to delete your account</h2>
    <ol>
      <li>Open <b>Maharashtra Connect</b> (the Android app or maharashtra-connect.example) and log in.</li>
      <li>Go to <b>My account</b> and tap <b>Request profile deletion</b>.</li>
      <li>Confirm. Maharashtra Connect checks the request and deletes your account within 30 days.</li>
    </ol>
    <p>If you cannot log in, write to ${mailLink()} from the email ID of your account with your name and username, and we will delete it for you.</p>
    <h2>What is deleted</h2>
    <ul><li>Your profile: name, username, mobile number, email ID, station and gaon.</li>
      <li>Your business listings and their photos, items, news, enquiries and chats, ratings and ads.</li>
      <li>Your login.</li></ul>
    <h2>What we may keep</h2>
    <p>A small record of payments and ad bookings, and any record the law asks us to keep (for example for tax). It is kept only as long as the law requires, is not shown to anyone, and is deleted afterwards.</p>
    <h2>Delete only one listing</h2>
    <p>To remove one business listing and keep your account, open <b>My dashboard</b>, choose the listing and tap <b>Request deletion</b>.</p>`);
}
function viewTerms() {
  return docPage('Terms of use', '25 October 2026', `
    <p>By using Maharashtra Connect you agree to these terms. If you do not agree, please do not use the site.</p>
    <h2>What Maharashtra Connect is</h2>
    <p>Maharashtra Connect is a directory. It helps buyers find Maharashtra businesses and contact them. We do not take bookings or handle payments between buyers and businesses: every deal is between the buyer and the business. Businesses (and buyers who want fewer ads) can pay Maharashtra Connect for a plan, as below.</p>
    <h2>Paid plans</h2>
    <ul><li>Until the start date on the Pricing page everything is free. After it, a seller's first listing outside Hotels stays free; hotels, further listings and the optional buyer plan are paid as shown on the Pricing page and in My account.</li>
      <li>If a listing's plan is not paid by its due date, it stays visible for 15 more days. Then buyers stop seeing it until it is paid. It is not deleted.</li>
      ${IN_APP ? '' : '<li>Plans are paid on the website through Razorpay, or by cash or UPI to the owner of Maharashtra Connect. See <b>Refund and cancellation</b> for refunds.</li>'}
      <li>Prices may change; a plan already paid keeps its price until its end date, and we announce a new price 30 days before.</li></ul>
    <h2>Sellers are not verified yet</h2>
    <p>We do not check sellers, their details or their goods. Check reviews, talk to the seller and confirm before you pay. Maharashtra Connect is not responsible for goods, services, payments or losses between buyers and businesses.</p>
    <h2>Your account</h2>
    <ul><li>Give your real name and a phone number you use.</li>
      <li>Keep your password safe. You are responsible for what is done from your account.</li></ul>
    <h2>Listings</h2>
    <ul><li>List only a real business in Maharashtra that you own or are allowed to list.</li>
      <li>Rates go only in the Rates boxes and must be correct. Do not put prices in the name or description.</li>
      <li>Keep your phone number, hours and location correct.</li>
      <li>Upload only photos you took or are allowed to use.</li></ul>
    <h2>Not allowed</h2>
    <ul><li>Fake listings, fake reviews, or using someone else's name, business or phone number.</li>
      <li>Abusive, false, adult, hateful or violent content, and spam.</li>
      <li>Anything that is illegal in India.</li></ul>
    <h2>News, ratings and ads</h2>
    <ul><li>News must be true and local, up to 300 words, and up to 3 posts a day.</li>
      <li>Ratings must be honest and only for a business or buyer you dealt with.</li>
      <li>Ads are agreed with Maharashtra Connect by phone. We can refuse or stop an ad that breaks these terms.</li>
      <li>A listing or ad removed for breaking these terms is not refunded.</li></ul>
    <h2>Katta and Jobs</h2>
    <ul><li>Talk about Maharashtra. No party politics or religious debates, no abuse, no fake news, no spam, and only your own photos.</li>
      <li>Jobs must be real. Nobody may ask job seekers for a fee or deposit. Maharashtra Connect does not check jobs: talk to the employer and never pay to get a job.</li>
      <li>Up to 20 posts a day, 60 replies an hour and 5 jobs a day. A post reported by 3 people is hidden until the admin decides. The admin can remove posts and stop an account from posting.</li></ul>
    <h2>Complaints (grievance officer)</h2>
    <p>Under India's IT Rules 2021, complaints about posts, replies, jobs or accounts go to the grievance officer: Shubham Patkar, owner of Maharashtra Connect, ${mailLink()}. You can also use the Report button. We acknowledge a complaint within 24 hours and decide within 15 days.</p>
    <h2>What we can do</h2>
    <p>We can hide content or close an account that breaks these terms, or that is reported and found to be wrong. We can change or stop parts of the site at any time.</p>
    <h2>Deleting your profile</h2>
    <p>You can ask to delete your profile from <b>My account</b>. The admin approves it, so a listing cannot be removed by mistake or by someone else.</p>
    <h2>Law</h2>
    <p>These terms follow the laws of India. Questions or complaints: ${mailLink()}.</p>`);
}
const PLAY_URL = 'https://play.google.com/store/apps/details?id=com.maharashtraconnect.app';
// Shown only when the Android app's Google consent tool says this person must be able to change their ad choices (EEA/UK).
const adPrivacyOn = () => { try { return !!(window.KonkanApp?.adPrivacy && window.KonkanApp.adPrivacyRequired?.()); } catch (e) { return false; } };
const adPrivacyBtn = () => `<button class="btn link" type="button" data-act="ad-privacy">${ic('shield')}Ad privacy choices</button>`;
// The app's consent check can finish after My account is drawn: add the button then (MainActivity.startAds).
addEventListener('kc-ad-consent', () => { const l = $('.app-links'); if (l && adPrivacyOn() && !$('[data-act="ad-privacy"]', l)) $('.app-theme', l).insertAdjacentHTML('beforebegin', adPrivacyBtn()); });
const appLinks = () => `<div class="app-links">${IN_APP ? `<button class="btn link" type="button" data-act="rate-app">${ic('star')}Rate this app</button>` : ''}<button class="btn link" type="button" data-act="share-app">${ic('share')}Share this app</button><button class="btn link" type="button" data-go="about">About</button><button class="btn link" type="button" data-go="contact">Contact</button><button class="btn link" type="button" data-go="pricing">Pricing</button><button class="btn link" type="button" data-go="privacy">Privacy</button><button class="btn link" type="button" data-go="terms">Terms</button><button class="btn link" type="button" data-go="refunds">Refunds</button><button class="btn link" type="button" data-go="delete">Delete account</button>${adPrivacyOn() ? adPrivacyBtn() : ''}<div class="app-theme">${themeChoiceHTML()}</div></div>`;
// Until the saved login is checked (bootData), a page that needs login shows "Loading", not the login box: on start
// the app would otherwise show "Log in" and then flip to the account. var: render() may run before this line.
var AUTH_KNOWN = false, GATE_WAIT = false, AUTH_FAILED = false; // AUTH_FAILED: the account or supabase-js did not load
function authKnown() {
  if (AUTH_KNOWN) return;
  AUTH_KNOWN = true;
  guestBar();
  if (GATE_WAIT) { GATE_WAIT = false; render(); }
  else if (IN_APP) try { window.KonkanApp && KonkanApp.ready && KonkanApp.ready(); } catch (e) {}
}
function gate(msg) {
  if (!AUTH_KNOWN) { GATE_WAIT = true; return `<div class="wrap"><div class="empty" style="margin-top:28px;margin-bottom:36px">${ic('clock')}<h3>Loading…</h3></div></div>`; }
  return `<div class="wrap"><div class="empty" style="margin-top:28px;margin-bottom:36px">${ic('user')}<h3>${esc(msg)}</h3><p>Sign up free with Google or your email.</p><button class="btn primary" type="button" data-act="login">${t('nav.login')}</button></div>${appLinks()}</div>`;
}
// The login screen, drawn in place of a locked screen: the whole Play app while logged out, or one website screen that
// Google never lists. While a login is on its way it says so, so nobody taps Gmail twice (a second tap breaks the first).
function loginScreen() {
  const coming = /[?&]code=/.test(location.search) || (S.session && !S.user) || (!AUTH_KNOWN && SAVED_LOGIN);
  if (!AUTH_KNOWN) GATE_WAIT = true; // authKnown() draws it again
  const seller = S.view.name === 'list';
  const box = coming
    ? `<div class="lw-wait">${ic('clock')}<h2>${S.session ? 'Signing you in…' : 'Loading…'}</h2><button class="btn link sm" type="button" data-act="reload">Taking long? Try again</button></div>`
    : seller ? `<h2>List your business free</h2><p>First create a free seller account. It takes a minute.</p>
      <button class="btn primary block" type="button" data-act="login-seller">${ic('store')}Create a seller account</button><button class="btn link" type="button" data-act="login">Log in</button>`
    : `<h2>Log in to use Maharashtra Connect</h2><p>Free for everyone. One tap with Gmail.</p>
      <button type="button" class="oauth gbig" data-auth="google"><span class="gmark">G</span>Continue with Gmail</button>
      <button type="button" class="btn ghost block" data-act="login-email">I don't have Gmail: use another email</button>`;
  const agree = coming ? '' : (AUTH_FAILED ? '<button class="btn link sm" type="button" data-act="reload">Try again</button>' : '') + '<p class="fine lw-agree">By continuing you agree to the Terms of use and the Privacy policy.</p>';
  if (!APP_LOGIN) return `<div class="wrap"><div class="lwall" data-wall data-nosnippet>${box}${agree}</div></div>`;
  const lang = S.lang === 'mr' ? '<button type="button" data-lang="en" lang="mr" aria-label="भाषा: मराठी. English मध्ये पाहा">मराठी</button>'
    : '<button type="button" data-lang="mr" aria-label="Language: English. Switch to Marathi">EN</button>';
  return `<div class="applock" data-wall data-nosnippet>
    <div class="lang lw-lang">${lang}</div>
    <div class="lw-brand"><img src="icons/icon-192.png" alt="" width="84" height="84"><b>Maharashtra Connect</b><small lang="mr">महाराष्ट्र कनेक्ट</small>
      <p>Maharashtra's own app: Katta, news, ST buses, trains and local businesses.</p></div>
    <div class="lw-box">${box}${agree}</div>
    <nav class="lw-links">${[['privacy', 'Privacy'], ['terms', 'Terms'], ['delete', 'Delete account'], ['contact', 'Contact']].map(([g, l]) => `<button class="btn link sm" type="button" data-go="${g}">${l}</button>`).join('')}</nav>
  </div>`;
}
// Website, logged out, on a page anyone may read: a small bar to log in. Google allows a small bar; never a pop-up.
let GUESTBAR_X = (() => { try { return sessionStorage.getItem('kc.gbx') === '1'; } catch (e) { return false; } })();
function guestBar() {
  const g = $('#guestbar'); if (!g) return;
  const on = !APP_LOGIN && !GUESTBAR_X && guest() && !locked();
  if (on) g.innerHTML = `<span>Log in to use Maharashtra Connect</span><button type="button" class="btn primary sm" data-act="login">${t('nav.login')}</button><button type="button" class="gbx" data-act="guestbar-x" aria-label="Close">${ic('x')}</button>`;
  g.hidden = !on;
  document.documentElement.classList.toggle('has-guestbar', on);
}

/* ================= modals ================= */
let modalLocked = false;
function openModal(html, onMount, locked = false) {
  const m = $('#modal');
  modalLocked = locked;
  m.innerHTML = `<div class="mbox" role="dialog" aria-modal="true">${html}${locked ? '' : `<button type="button" class="x" data-act="close-modal" aria-label="Close">${ic('x')}</button>`}</div>`;
  m.hidden = false;
  appAds();
  onMount && onMount(m);
  setTimeout(() => $('input, select, textarea, button:not(.x)', m)?.focus(), 30);
}
function closeModal(force) { if (modalLocked && !force) return; modalLocked = false; $('#modal').hidden = true; $('#modal').innerHTML = ''; $('#modal').classList.remove('page'); appAds(); }

let auth = {};
function openAuth(opts = {}) {
  const sess = S.session?.user;
  auth = {
    step: opts.step || (sess && !S.user ? 'profile' : 'start'), role: opts.role || 'buyer', stash: opts.stash || {},
    mode: opts.mode || 'login', recovery: !!opts.recovery, edit: !!opts.edit, showEmail: !!opts.showEmail,
    via: opts.via || (sess?.app_metadata?.provider === 'google' ? 'google' : 'email'),
    prefill: { email: sess?.email || '', name: sess?.user_metadata?.full_name || '', ...(opts.prefill || {}) },
  };
  drawAuth();
}
function drawAuth() {
  const a = auth, p = a.prefill;
  const isNew = a.mode === 'new';
  if (a.step === 'start') openModal(`
    <h2>Log in or sign up</h2><p class="fine" style="margin-top:-6px">Free for buyers and businesses.</p>
    <button type="button" class="oauth gbig" data-auth="google"><span class="gmark">G</span>Continue with Gmail</button>
    <p class="fine" style="text-align:center;margin-top:-4px">Easiest way: choose your Gmail account. No password and no email to confirm.</p>
    ${!a.showEmail ? `<button type="button" class="btn link" data-auth="use-email" style="align-self:center">I don't have Gmail: use another email</button>` : `
    <div class="or">OR</div>
    <div class="seg" role="group" aria-label="Email login"><button type="button" data-auth="login" aria-pressed="${!isNew}">Log in</button><button type="button" data-auth="new" aria-pressed="${isNew}">New account</button></div>
    <form class="form" id="emailform">
      <div class="fld"><label for="a-email">Email ID</label><input class="inp" id="a-email" type="email" maxlength="80" placeholder="you@gmail.com" value="${esc(p.email || '')}" autocomplete="email" required></div>
      <div class="fld"><label for="a-pass">${isNew ? 'Choose a password' : 'Password'}</label><input class="inp" id="a-pass" type="password" maxlength="72" placeholder="${isNew ? 'At least 8, with letters and numbers' : ''}" autocomplete="${isNew ? 'new-password' : 'current-password'}" required></div>
      <label class="check"><input type="checkbox" id="a-show"> Show password</label>
      <div id="a-captcha"></div><span class="err" id="a-err" hidden></span><button class="btn primary block" type="submit">${ic('mail')}${isNew ? 'Create account' : 'Log in'}</button></form>
    ${isNew ? '<p class="fine">We will email you a link to confirm your account.</p>' : '<button type="button" class="btn link" data-auth="forgot">Forgot password?</button>'}`}`);
  else if (a.step === 'forgot') openModal(`
    <h2>Forgot password</h2><p class="fine" style="margin-top:-6px">We will email you a link to choose a new password.</p>
    <form class="form" id="forgotform"><div class="fld"><label for="fp-email">Email ID</label><input class="inp" id="fp-email" type="email" maxlength="80" value="${esc(p.email || '')}" autocomplete="email" required></div>
    <div id="a-captcha"></div><span class="err" id="a-err" hidden></span><button class="btn primary block" type="submit">${ic('mail')}Send reset link</button></form>
    <button type="button" class="btn link" data-auth="back">Back to login</button>`);
  else if (a.step === 'resetsent') openModal(`
    <h2>Check your email</h2>
    <p>If <b>${esc(p.email)}</b> has an account, we sent it a link. Open it on this same phone or computer to choose a new password.</p>
    <p class="fine">No email? Check the Spam folder.</p>
    <button type="button" class="btn ghost block" data-auth="back">Back to login</button>`);
  else if (a.step === 'newpass') openModal(`
    <h2>${a.recovery ? 'Choose a new password' : 'Change password'}</h2>
    <form class="form" id="passform"><div class="fld"><label for="a-pass">New password</label><input class="inp" id="a-pass" type="password" maxlength="72" placeholder="At least 8, with letters and numbers" autocomplete="new-password" required></div>
    <label class="check"><input type="checkbox" id="a-show"> Show password</label>
    <span class="err" id="a-err" hidden></span><button class="btn primary block" type="submit">${ic('lock')}Save new password</button></form>`);
  else if (a.step === 'confirm') openModal(`
    <h2>Confirm your email</h2>
    <p>We sent a link to <b>${esc(p.email)}</b>. Open your email and tap <b>Confirm your mail</b>. You will come back here, logged in.</p>
    <p class="fine">No email? Check the Spam folder. If you open the link on another phone, come back here and log in with your email and password.</p>
    <div id="a-captcha"></div><div class="acts"><button type="button" class="btn ghost" data-auth="resend">Send the link again</button><button type="button" class="btn ghost" data-auth="back">Back to login</button></div>`);
  else openModal(`
    <h2>${a.edit ? 'Edit my profile' : 'Tell us about you'}</h2>
    ${a.edit ? '' : '<p class="fine" style="margin-top:-6px">Welcome! Fill these details once to finish signing up.</p>'}
    <form class="form" id="profform">
      <div class="seg" role="group" aria-label="I am a"><button type="button" data-role="buyer" aria-pressed="${a.role === 'buyer'}">${ic('search')}I'm a buyer</button><button type="button" data-role="seller" aria-pressed="${a.role === 'seller'}">${ic('store')}I'm a seller</button></div>
      <div class="row2">
        <div class="fld"><label for="p-name">Full name</label><input class="inp" id="p-name" maxlength="60" value="${esc(p.name || '')}" required></div>
        <div class="fld"><label for="p-user">Username</label><input class="inp" id="p-user" maxlength="24" value="${esc(p.username || suggestUsername(p.email, p.name))}" placeholder="e.g. sameer_toys" autocapitalize="none"${a.edit && p.username ? ' readonly aria-describedby="p-user-fixed"' : ''}>${a.edit && p.username ? '<small class="fine" id="p-user-fixed">A username cannot be changed.</small>' : ''}</div>
      </div>
      <div class="row2">
        <div class="fld"><label for="p-phone">Mobile number</label><input class="inp tnum" id="p-phone" inputmode="numeric" maxlength="10" value="${esc(p.phone || '')}" placeholder="10-digit mobile" required></div>
        <div class="fld"><label for="p-email">Gmail / email ID</label><input class="inp" id="p-email" type="email" maxlength="80" value="${esc(p.email || '')}" placeholder="you@gmail.com" required></div>
      </div>
      <p class="hint" style="margin-top:-6px">We don't check phone numbers yet, so please type yours carefully. Buyers and sellers will call this number.</p>
      ${a.role !== 'seller' ? `<div class="fld"><label for="p-area">My area (optional)</label><select class="inp" id="p-area"><option value="">All Maharashtra</option>${stationOptions(p.station || '')}</select>
        <span class="hint">News, search and ads open for this area first. You can still search all Maharashtra any time.</span></div>` : ''}
      ${a.role === 'seller' ? `
      <p class="hint" style="margin-top:-2px">Where is your business? Buyers search by station and gaon.</p>
      <div class="row2">
        <div class="fld"><label for="p-st">Station / Taluka</label><select class="inp" id="p-st">${stationOptions(p.station || S.search.station || 'kudal')}</select></div>
        <div class="fld"><label for="p-gaon">Your gaon / area</label><input class="inp" id="p-gaon" list="p-gaons" maxlength="40" value="${esc(p.gaon || '')}" placeholder="Type your gaon name" autocomplete="off" required><datalist id="p-gaons">${gaonsFor(p.station || S.search.station || 'kudal').map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
      </div>
      <div class="row2">
        <div class="fld"><label for="p-pin">Pincode</label><input class="inp tnum" id="p-pin" inputmode="numeric" maxlength="6" value="${esc(p.pincode || '')}" placeholder="6 digits" required></div>
        ${!a.edit ? `<div class="fld"><label for="p-cat">Business category</label><select class="inp" id="p-cat" required><option value="">Choose</option>${catOptions(p.category, false)}</select></div>` : '<div></div>'}
      </div>` : ''}
      <span class="err" id="a-err" hidden></span>
      <button class="btn primary block" type="submit">${a.edit ? 'Save changes' : 'Create account'}</button>
      <p class="fine">Your phone number and address stay private. Businesses only see your name, username and rating.</p>
      ${a.edit ? '' : '<button type="button" class="btn link" data-act="logout-yes" style="align-self:center">Log out and use a different account</button>'}
    </form>`, null, !a.edit && !!S.session && !S.user);
}
// A starting username from the email ("ramesh.kadam@gmail.com" → "ramesh.kadam"); people can change it.
function suggestUsername(email, name) {
  const u = String(String(email || '').split('@')[0] || name || '').toLowerCase().replace(/[^a-z0-9_.]/g, '').replace(/^[._]+|[._]+$/g, '').slice(0, 20);
  return u.length >= 3 ? u : '';
}
// A new password: at least 8 long, with a letter and a number, and not an everyday one.
const WEAK_PASSWORD = 'Choose a password of at least 8, with letters and numbers (not 12345678 or password1).';
const COMMON_PASSWORDS = new Set(['password1', 'password123', 'passw0rd', 'abcd1234', 'qwerty123', 'iloveyou1', 'admin123', 'welcome1', 'konkan123', '1q2w3e4r']);
const weakPassword = pw => pw.length < 8 || !/[a-z]/i.test(pw) || !/[0-9]/.test(pw) || COMMON_PASSWORDS.has(pw.toLowerCase());
function authSubmit(form) {
  const btn = $('button[type="submit"]', form), err = msg => { const e = $('#a-err'); e.hidden = false; e.textContent = msg; };
  const badEmail = em => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
  if (form.id === 'emailform') {
    const em = $('#a-email').value.trim(), pw = $('#a-pass').value;
    if (badEmail(em)) return err('That email ID does not look right. Check it and try again.');
    // Old accounts keep their passwords; new ones must be stronger.
    if (auth.mode === 'new' ? weakPassword(pw) : pw.length < 6) return err(auth.mode === 'new' ? WEAK_PASSWORD : 'The password must be at least 6 letters or numbers.');
    startEmail(em, pw, btn);
  } else if (form.id === 'forgotform') {
    const em = $('#fp-email').value.trim();
    if (badEmail(em)) return err('That email ID does not look right. Check it and try again.');
    sendReset(em, btn);
  } else if (form.id === 'passform') {
    const pw = $('#a-pass').value;
    if (weakPassword(pw)) return err(WEAK_PASSWORD);
    setNewPassword(pw, btn);
  } else if (form.id === 'profform') saveProfile(form, btn);
}
function openRate(id) {
  const b = getBiz(id);
  let stars = 0; const tags = new Set();
  const good = ['Replied fast', 'Had the product', 'Polite', 'Correct location', 'Fair deal'], bad = ['No reply', 'Wrong number', 'Shop was closed', 'Rude'];
  openModal(`<h2>Rate ${esc(b.name)}</h2>
    <div style="text-align:center"><div class="starpick" id="rstars" role="group" aria-label="Stars">${[1, 2, 3, 4, 5].map(n => `<button type="button" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${starIc()}</button>`).join('')}</div><div class="fine" id="rlabel">Tap a star</div></div>
    <div><div class="lbl" style="margin-bottom:6px">What went well?</div><div class="filters">${good.map(g => `<button type="button" class="chip" data-tag="${g}" aria-pressed="false">${g}</button>`).join('')}</div></div>
    <div><div class="lbl" style="margin-bottom:6px">Anything wrong?</div><div class="filters">${bad.map(g => `<button type="button" class="chip" data-tag="${g}" aria-pressed="false">${g}</button>`).join('')}</div></div>
    <div class="fld"><label for="r-text">Comment (optional)</label><textarea class="inp" id="r-text" maxlength="300" placeholder="e.g. They kept the toy ready for me."></textarea></div>
    <span class="err" id="r-err" hidden></span>
    <button type="button" class="btn primary block" id="r-submit">Submit rating</button>`, m => {
    const labels = ['', 'Bad', 'Not good', 'Okay', 'Very good', 'Excellent'];
    m.addEventListener('click', e => {
      const starBtn = e.target.closest('[data-n]');
      if (starBtn) { stars = +starBtn.dataset.n; $$('#rstars button', m).forEach(x => x.classList.toggle('on', +x.dataset.n <= stars)); $('#rlabel', m).textContent = labels[stars]; }
      const tg = e.target.closest('[data-tag]');
      if (tg) { const on = tg.getAttribute('aria-pressed') !== 'true'; tg.setAttribute('aria-pressed', on); on ? tags.add(tg.dataset.tag) : tags.delete(tg.dataset.tag); }
      if (e.target.closest('#r-submit')) {
        if (!stars) { const er = $('#r-err', m); er.hidden = false; er.textContent = 'Choose 1 to 5 stars.'; return; }
        rateBusiness(id, stars, [...tags], $('#r-text', m).value.trim(), $('#r-submit', m)).then(ok => { if (ok) { closeModal(); toast('Thanks. Your rating is published.'); render(); } });
      }
    });
  });
}
function openReport(id) {
  const b = getBiz(id);
  S.reportTarget = { type: 'business', id };
  openModal(`<h2>Report this listing</h2><p class="fine" style="margin-top:-6px">${esc(b.name)}</p>
    <form class="form" id="reportform">${['Phone number does not work', 'Business has closed', 'Wrong location on the map', 'Wrong or misleading rates', 'Fake or duplicate listing', 'Rude or abusive'].map((r, i) => `<label class="check"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}> ${r}</label>`).join('')}
    <button type="submit" class="btn primary block">Send report</button><p class="fine">The Maharashtra Connect admin checks every report in admin.exe.</p></form>`);
}
function contactToast(b, kind, text) { // text: the WhatsApp message, e.g. about one item (js/items.js)
  logEvent(b.id, kind === 'call' ? 'call' : 'whatsapp');
  if (b.demo) { toast(kind === 'call' ? `Sample listing. On the real site this calls ${b.contact}.` : `Sample listing. On the real site this opens WhatsApp with ${b.contact}.`); return; }
  const num = kind === 'call' ? b.phone : (b.wa || b.phone);
  const href = kind === 'call' ? `tel:+91${num}` : `https://wa.me/91${num}?text=${encodeURIComponent(text || 'Hello, I found ' + b.name + ' on Maharashtra Connect.')}`;
  openModal(`<h2>${kind === 'call' ? 'Call' : 'WhatsApp'} ${esc(b.contact)}</h2>
    <div class="numrow" style="font-size:22px"><span class="tnum">+91 ${esc(num)}</span><button type="button" class="btn link" data-copy="+91${esc(num)}">${ic('copy')}Copy</button></div>
    <a class="btn ${kind === 'call' ? 'teal' : 'wa'} block" href="${href}" target="_blank" rel="noopener">${ic(kind === 'call' ? 'phone' : 'wa')}${kind === 'call' ? 'Open phone dialer' : 'Open WhatsApp'}</a>
    <p class="fine">If nothing opens on this device, dial the number above.</p>`);
}

/* ================= one-box search ================= */
// The user types anything ("hotel ganpatipulle", "fresh fish Malvan", "415612"); we work out place, type and words.
// The 36 districts of Maharashtra (Konkan first, then west, north, Marathwada, Vidarbha), and Goa from the Konkan days.
const DIST_MR = { 'Mumbai City': 'मुंबई शहर', 'Mumbai Suburban': 'मुंबई उपनगर', 'Thane': 'ठाणे', 'Palghar': 'पालघर', 'Raigad': 'रायगड', 'Ratnagiri': 'रत्नागिरी', 'Sindhudurg': 'सिंधुदुर्ग', 'Pune': 'पुणे', 'Satara': 'सातारा', 'Sangli': 'सांगली', 'Kolhapur': 'कोल्हापूर', 'Solapur': 'सोलापूर', 'Nashik': 'नाशिक', 'Ahilyanagar': 'अहिल्यानगर', 'Dhule': 'धुळे', 'Nandurbar': 'नंदुरबार', 'Jalgaon': 'जळगाव', 'Chhatrapati Sambhajinagar': 'छत्रपती संभाजीनगर', 'Jalna': 'जालना', 'Beed': 'बीड', 'Dharashiv': 'धाराशिव', 'Latur': 'लातूर', 'Nanded': 'नांदेड', 'Parbhani': 'परभणी', 'Hingoli': 'हिंगोली', 'Nagpur': 'नागपूर', 'Wardha': 'वर्धा', 'Bhandara': 'भंडारा', 'Gondia': 'गोंदिया', 'Chandrapur': 'चंद्रपूर', 'Gadchiroli': 'गडचिरोली', 'Amravati': 'अमरावती', 'Akola': 'अकोला', 'Washim': 'वाशिम', 'Yavatmal': 'यवतमाळ', 'Buldhana': 'बुलढाणा', 'Goa': 'गोवा' };
const DISTRICTS = Object.keys(DIST_MR);
const LIVE_DISTRICTS = () => DISTRICTS.filter(d => STATIONS.some(s => s.dist === d)); // districts that have stations yet
const distName = d => S.lang === 'mr' ? (DIST_MR[d] || d) : d;
const STOP = new Set(['in', 'at', 'near', 'me', 'for', 'the', 'a', 'an', 'of', 'and', 'to', 'best', 'good', 'nearby', 'any', 'मध्ये', 'जवळ', 'ला', 'चे', 'ची', 'चा', 'आणि', 'येथे']);
const fold = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ऀ-ॿ]/g, '')
  .replace(/w/g, 'v').replace(/z/g, 'j').replace(/ph/g, 'f').replace(/(.)\1+/g, '$1');
const stem = w => { const f = fold(w); return f.length > 3 && /[a-z]s$/.test(f) ? f.slice(0, -1) : f; };
function lev(a, b) {
  if (!a.length) return b.length; if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
function placeIndex() {
  const out = [];
  DISTRICTS.forEach(d => out.push({ type: 'dist', dist: d, station: '', gaon: '', names: [d + ' district', d, DIST_MR[d] + ' जिल्हा', DIST_MR[d]], pin: '' }));
  const bizPins = {}; // pincodes sellers gave for each gaon, so a pincode search finds the gaon
  allBiz().forEach(b => { if (b.pin) (bizPins[b.station + '|' + b.gaon.toLowerCase()] ||= new Set()).add(b.pin); });
  STATIONS.forEach(st => {
    out.push({ type: 'station', dist: '', station: st.k, gaon: '', names: [st.en, st.mr], pin: st.pin });
    gaonsFor(st.k).forEach(g => {
      if (fold(g) === fold(st.en)) return;
      const own = st.gaons.find(x => x.name === g);
      const pins = [...new Set([own?.pin, ...(bizPins[st.k + '|' + g.toLowerCase()] || [])].filter(Boolean))];
      out.push({ type: 'gaon', dist: '', station: st.k, gaon: g, names: own?.mr ? [g, own.mr] : [g], pins, pin: pins[0] || st.pin });
    });
  });
  return out;
}
const TYPE_RANK = { station: 0, gaon: 1, dist: 2 };
// strict match of a whole phrase ("ganpatipulle" → Ganpatipule), used to read a typed search
function matchPlace(phrase) {
  const f = fold(phrase); if (!f) return null;
  let best = null;
  placeIndex().forEach(p => {
    let sc = Infinity;
    if (/^\d{6}$/.test(f)) sc = (p.type === 'station' && p.pin === f) || (p.type === 'gaon' && p.pins.includes(f)) ? 0 : Infinity;
    else p.names.forEach(nm => {
      const n = fold(nm); if (!n) return;
      const tol = f.length >= 8 ? 2 : f.length >= 5 ? 1 : 0;
      const s = n === f ? 0 : (f.length >= 5 && n.startsWith(f)) ? 1 : lev(f, n) <= tol ? 2 + lev(f, n) : Infinity;
      sc = Math.min(sc, s);
    });
    if (sc < Infinity && (!best || sc < best.sc || (sc === best.sc && TYPE_RANK[p.type] < TYPE_RANK[best.type]))) best = { ...p, sc };
  });
  return best;
}
// loose prefix match for the suggestion list ("ganp" → Ganpatipule)
function findPlaces(q, limit = 4) {
  const f = fold(q); if (!f) return [];
  const digits = /^\d+$/.test(f), tol = f.length >= 7 ? 2 : f.length >= 4 ? 1 : 0;
  const hits = [];
  placeIndex().forEach(p => {
    let sc = Infinity;
    if (digits) { if (p.type === 'gaon' ? p.pins.some(x => x.startsWith(f)) : p.pin && p.pin.startsWith(f)) sc = p.type === 'station' ? 0 : .5; }
    else p.names.forEach(nm => {
      const n = fold(nm); if (!n) return;
      let s = n.startsWith(f) ? 0 : n.includes(f) && f.length >= 3 ? 1 : Infinity;
      if (s === Infinity && tol) { const d = Math.min(lev(f, n.slice(0, f.length)), lev(f, n.slice(0, f.length + 1)), lev(f, n)); if (d <= tol) s = 2 + d; }
      sc = Math.min(sc, s);
    });
    if (sc < Infinity) hits.push({ ...p, sc });
  });
  return hits.sort((a, b) => a.sc - b.sc || TYPE_RANK[a.type] - TYPE_RANK[b.type]).slice(0, limit);
}
function detectCat(words) {
  let best = null;
  const joined = words.map(fold).join('');
  Object.entries(CAT_WORDS).forEach(([cat, kws]) => {
    let score = 0; const used = new Set();
    kws.forEach(raw => {
      const generic = raw.endsWith('*'), kw = raw.replace('*', ''), fk = fold(kw), multi = kw.includes(' ');
      let hit = false;
      if (multi) { if (joined.includes(fk)) { hit = true; words.forEach((w, i) => { if (fk.includes(stem(w)) && stem(w).length > 1) used.add(i); }); } }
      else words.forEach((w, i) => { const sw = stem(w); if (sw === stem(kw) || (sw.length >= 5 && lev(sw, stem(kw)) <= 1)) { hit = true; used.add(i); } });
      if (hit) score += generic ? .5 : 1 + fk.length / 100;
    });
    if (score && (!best || score > best.score)) best = { cat, score, used };
  });
  return best;
}
const bizHay = b => [b.name, b.offer, CAT[b.cat].en, CAT[b.cat].mr, (CAT_WORDS[b.cat] || []).join(' '), subLabel(b.sub, 'en'), subLabel(b.sub, 'mr'), SUB_BY_KEY[b.sub]?.words || '', b.words, ...itemNames(b.id)].map(fold).join('|'); // item names: js/items.js
// "kayaking", "pluber" (spelling slip): the most specific sub-type the words name
function detectSub(words) {
  let best = null;
  const joined = words.map(fold).join('');
  Object.values(SUB_BY_KEY).forEach(x => {
    const used = new Set(); let score = 0;
    [x.en, x.mr, x.k.replace(/-/g, ' ')].forEach(n => {
      const parts = n.toLowerCase().replace(/[(),&]/g, ' ').split(/\s+/).filter(p => p.length > 2 && !STOP.has(p));
      if (parts.length > 1 && joined.includes(fold(n))) { score += 2; words.forEach((w, i) => { if (fold(n).includes(stem(w))) used.add(i); }); }
      parts.forEach(p => words.forEach((w, i) => { const sw = stem(w), sp = stem(p); if (sw === sp || (sw.length >= 5 && lev(sw, sp) <= 1)) { score += 1 + sp.length / 100; used.add(i); } }));
    });
    x.words.split(/\s+/).filter(Boolean).forEach(p => words.forEach((w, i) => { if (stem(w) === stem(p)) { score += .5; used.add(i); } }));
    if (score && (!best || score > best.score)) best = { k: x.k, cat: x.cat, score, used };
  });
  return best;
}
// "places to visit", "beaches in Malvan": the visitor wants places, not shops
const PLACE_INTENT = ['visit', 'visiting', 'place', 'places', 'see', 'sightseeing', 'tourist', 'tourism', 'attraction', 'attractions', 'spot', 'spots', 'picnic', 'पर्यटन', 'स्थळ', 'स्थळे', 'ठिकाण', 'ठिकाणे', 'फिरायला', 'बघण्यासारखे'];
const PTYPE_PLURAL = { beach: ['Beaches', 'समुद्रकिनारे'], fort: ['Forts', 'किल्ले'], temple: ['Temples', 'मंदिरे'], nature: ['Nature spots', 'निसर्गस्थळे'], heritage: ['Heritage places', 'ऐतिहासिक स्थळे'], activity: ['Activities', 'उपक्रम'] };
const GENERIC_SUBS = ['hotel', 'restaurant', 'fruits']; // "hotel" alone means the whole Hotels & Homestays type
const PLACE_KIND = { beach: ['beach', 'beaches', 'kinara', 'किनारा', 'समुद्रकिनारा', 'बीच'], fort: ['fort', 'forts', 'killa', 'किल्ला', 'किल्ले', 'दुर्ग'],
  temple: ['temple', 'temples', 'mandir', 'मंदिर', 'देऊळ'], nature: ['waterfall', 'lake', 'nature', 'garden', 'ghat', 'धबधबा', 'तलाव', 'घाट'], heritage: ['heritage', 'palace', 'museum', 'राजवाडा', 'संग्रहालय'] };
const qWords = text => String(text || '').split(/\s+/).filter(w => !STOP.has(w.toLowerCase())).map(stem).filter(w => w.length >= 2);
const textHits = words => { const q = words.map(stem).filter(w => w.length >= 2); return q.length ? allBiz().filter(b => { const h = bizHay(b); return q.every(w => h.includes(w)); }) : []; };
// What the visitor typed, as lower-case words with Marathi endings taken off: "कुडाळमध्ये" → कुडाळ
const qSplit = raw => String(raw || '').toLowerCase().replace(/[.,;:!?/()&+"“”]/g, ' ').split(/\s+/).filter(w => fold(w))
  .map(w => /[ऀ-ॿ]/.test(w) ? w.replace(/(मध्ये|मधील|मधे|मधला|मधली|जवळील|जवळ|तील|ला|चे|ची|चा)$/, '') || w : w);
function parseQuery(raw) {
  const words = qSplit(raw);
  let place = null; const used = new Set();
  outer: for (let n = Math.min(3, words.length); n >= 1; n--) for (let i = 0; i + n <= words.length; i++) {
    const m = matchPlace(words.slice(i, i + n).join(' '));
    // "hotel" is a type of business, not the gaon "Hotel Ruchi"; "mandal" is not the gaon "Mandad"
    if (m && m.sc > 0 && n === 1 && (detectCat([words[i]]) || detectSub([words[i]])?.score >= 1)) continue;
    if (m) { place = m; for (let k = i; k < i + n; k++) used.add(k); break outer; }
  }
  let rest = words.filter((w, i) => !used.has(i) && !STOP.has(w));
  const out = { dist: place?.dist || '', station: place?.station || '', gaon: place?.gaon || '', cat: '', sub: '', text: '', places: false, ptype: '' };
  rest = rest.filter(w => { const f = fold(w);
    if (PLACE_INTENT.some(x => fold(x) === f)) { out.places = true; return false; }
    const kind = Object.keys(PLACE_KIND).find(k => PLACE_KIND[k].some(x => fold(x) === f)); if (kind) { out.places = true; out.ptype = kind; return false; }
    return true; });
  if (!rest.length) return out;
  const ds = detectSub(rest);
  if (ds && ds.score >= 1) {
    out.cat = ds.cat; out.sub = GENERIC_SUBS.includes(ds.k) && rest.length === 1 ? '' : ds.k;
    const left = rest.filter((w, i) => !ds.used.has(i));
    if (left.length && textHits(left).length) out.text = left.join(' ');
    return out;
  }
  const dc = detectCat(rest);
  const leftover = rest.filter((w, i) => !dc?.used.has(i));
  if (dc && !leftover.length) out.cat = dc.cat;
  else if (textHits(rest).length) out.text = rest.join(' ');
  else if (dc) out.cat = dc.cat;
  else out.text = rest.join(' ');
  return out;
}
const whereOf = s => s.gaon || (s.station ? stName(s.station) : s.dist ? t('s.district', { d: distName(s.dist) }) : t('s.allKonkan'));
const whatOf = s => s.sub ? subLabel(s.sub, S.lang) : s.cat ? catName(s.cat) : s.text ? `“${s.text}”` : s.places ? (s.ptype ? PTYPE_PLURAL[s.ptype][S.lang === 'mr' ? 1 : 0] : t('s.placesWhat')) : t('s.everything');
const titleOf = s => t('r.title', { what: whatOf(s), where: whereOf(s) });
const queryText = s => [s.sub ? subLabel(s.sub, S.lang) : s.cat ? catName(s.cat) : s.text, s.gaon || (s.station ? stName(s.station) : s.dist ? distName(s.dist) : '')].filter(Boolean).join(' ');
function applySearch(p, raw) {
  S.search = { dist: p.dist || '', station: p.station || '', gaon: p.gaon || '', cat: p.cat || '', sub: p.sub || '', text: p.text || '', places: !!p.places, ptype: p.ptype || '', raw: String(raw ?? '').trim() };
  S.sel = null; save(); fyAdd(S.search);
  if (S.view.name === 'results') { render(); window.scrollTo({ top: 0 }); } else go('results');
  countSearch(); // for the owner's Analytics tab (js/ads.js)
}
/* ---------- "For you" (RFD 004, owner 24 Nov 2026) ----------
   The last 20 searches (their words, with the station and place type the search worked out) stay only in this browser
   (kb.foryou). Matching Katta posts, places, listings and our own ads come first; nothing is sent anywhere, and with no
   saved searches every list keeps today's order. Google ads are never touched. */
const fyList = () => { const l = store.get('foryou', []); return Array.isArray(l) ? l.filter(e => e && Array.isArray(e.w)) : []; };
function fyAdd(s) {
  const w = qWords(qSplit(s.raw).join(' ')).filter(x => x.length >= 3).slice(0, 6);
  if (w.length || s.station) store.set('foryou', [{ w, st: s.station, ty: s.ptype }, ...fyList()].slice(0, 20));
}
// Text as ' word word', each word folded, so a saved word matches only at the start of a word ("rom" from "room" not in "from")
const fyHay = (...parts) => ' ' + parts.join(' ').split(/\s+/).map(fold).filter(Boolean).join(' ');
// f(x) gives [fyHay text, station key, place type]. Matching items first (best first), the rest in their old order.
function fyRank(list, f) {
  const l = fyList(); if (!l.length) return [[], list];
  const sc = new Map(list.map(x => { const [hay, st, ty] = f(x);
    return [x, l.reduce((n, e) => n + e.w.filter(w => hay.includes(' ' + w)).length * 2 + (st && e.st === st ? 1 : 0) + (ty && e.ty === ty ? 2 : 0), 0)]; }));
  return [list.filter(x => sc.get(x)).sort((a, b) => sc.get(b) - sc.get(a)), list.filter(x => !sc.get(x))];
}
const fyOrder = (list, f) => fyRank(list, f).flat();
const fyBiz = b => [fyHay(b.name, b.offer, CAT[b.cat].en, CAT[b.cat].mr, subLabel(b.sub, 'en'), subLabel(b.sub, 'mr'), SUB_BY_KEY[b.sub]?.words || '', b.words || '', ...itemNames(b.id), b.gaon || '', stName(b.station)), b.station];
const fyPlace = p => [fyHay(p.name_en, p.name_mr || '', p.type, stName(p.station)), p.station, p.type];
const fyAd = a => { const b = getBiz(a.bizId); return b ? [fyHay(a.title, a.text || '') + fyBiz(b)[0], b.station] : ['', '']; };
const fyLine = () => fyList().length ? `<p class="fine fyline">${ic('star')}${t('fy.label')} · <button type="button" class="btn link xs" data-act="fy-clear">${t('fy.clear')}</button></p>` : '';
const EXAMPLES = () => S.lang === 'mr'
  ? ['कुडाळमध्ये कयाकिंग', 'सिंधुदुर्गमधील पर्यटन स्थळे', 'मालवण प्लंबर', 'तारकर्ली होमस्टे', 'मालवण मासे', '415612']
  : ['kayaking in Kudal', 'best places to visit in Sindhudurg', 'plumber Malvan', 'homestay Tarkarli', 'fresh fish Malvan', '415612'];
function smartSuggest(q) {
  const qq = q.trim();
  if (!qq) return EXAMPLES().map(x => ({ type: 'try', label: x, icon: 'search' }));
  const out = [], p = parseQuery(qq);
  out.push({ type: 'search', p, raw: qq, label: titleOf(p), sub: t('s.searchSub'), cat: p.cat || undefined, icon: 'search' });
  const fq = fold(qq);
  allBiz().filter(b => { const n = fold(b.name); return fq.length >= 3 && (n.includes(fq) || (fq.length >= 5 && lev(fq, n.slice(0, fq.length)) <= 1)); }).slice(0, 3)
    .forEach(b => out.push({ type: 'biz', id: b.id, label: b.name, sub: `${bizType(b)} · ${b.gaon}, ${stName(b.station)}`, cat: b.cat }));
  const words = qq.split(/\s+/), head = words.slice(0, -1).filter(w => !STOP.has(w.toLowerCase()));
  const headCat = head.length ? detectCat(head)?.cat || '' : '';
  const places = [...findPlaces(words[words.length - 1]), ...(words.length > 1 ? findPlaces(words.slice(-2).join(' ')) : [])];
  const seen = new Set();
  places.forEach(pl => {
    const key = pl.type + pl.station + pl.gaon + pl.dist; if (seen.has(key)) return; seen.add(key);
    const pp = { dist: pl.dist, station: pl.station, gaon: pl.gaon, cat: headCat || (pl.type ? p.cat : ''), text: '' };
    const st = pl.station ? ST[pl.station] : null;
    out.push({ type: 'place', p: pp, raw: queryText(pp), label: pp.cat ? titleOf(pp) : whereOf(pp), icon: 'pin', cat: pp.cat || undefined,
      sub: pl.type === 'dist' ? t('s.wholeDistrict') : pl.type === 'station' ? `${t('s.district', { d: distName(st.dist) })} · ${t('s.allAreas')} · ${st.pin}` : `${stName(pl.station)} · ${t('s.district', { d: distName(st.dist) })} · ${st.pin}` });
  });
  CATS.filter(c => [c.en, c.mr, ...CAT_WORDS[c.k].map(k => k.replace('*', ''))].some(n => fold(n).startsWith(fq) && fq.length >= 3)).slice(0, 2).forEach(c => {
    const pp = { dist: p.dist, station: p.station, gaon: p.gaon, cat: c.k, text: '' };
    out.push({ type: 'cat', p: pp, raw: queryText(pp), label: titleOf(pp), sub: t('s.typeOfBiz'), cat: c.k });
  });
  Object.values(SUB_BY_KEY).filter(x => fq.length >= 3 && [x.en, x.mr].some(n => fold(n).startsWith(fq))).slice(0, 3).forEach(x => {
    const pp = { dist: p.dist, station: p.station, gaon: p.gaon, cat: x.cat, sub: x.k, text: '' };
    out.push({ type: 'cat', p: pp, raw: queryText(pp), label: titleOf(pp), sub: catName(x.cat), cat: x.cat });
  });
  (CACHE.places || []).filter(pl => fq.length >= 3 && [pl.name_en, pl.name_mr].some(n => fold(n).includes(fq))).slice(0, 3)
    .forEach(pl => out.push({ type: 'pg', slug: pl.slug, label: placeName(pl), sub: `${PLACE_TYPE[pl.type][0]} · ${stName(pl.station)}`, icon: PLACE_TYPE[pl.type][1] }));
  const labels = new Set();
  return out.filter(it => { const k = it.type === 'biz' ? 'b' + it.id : it.label.toLowerCase(); if (labels.has(k)) return false; labels.add(k); return true; }).slice(0, 8);
}
let qItems = [];
function openQSugg(inp) {
  const list = document.getElementById(inp.getAttribute('aria-controls')); if (!list) return;
  qItems = smartSuggest(inp.value);
  list.innerHTML = (inp.value.trim() ? '' : `<li class="hd" role="presentation">${t('s.tryHd')}</li>`) + qItems.map((it, i) => {
    const icon = it.cat ? `<span class="sgi ctone" style="${catVars(it.cat)}">${ic(CAT[it.cat].icon)}</span>` : `<span class="sgi">${ic(it.icon || 'search')}</span>`;
    return `<li role="option" id="sg-${i}" data-sg="${i}" aria-selected="false">${icon}<span><b>${esc(it.label)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</span>${it.type === 'biz' ? `<span class="pc">${t('s.openPage')} →</span>` : ''}</li>`;
  }).join('');
  list.hidden = !qItems.length;
  inp.setAttribute('aria-expanded', String(!!qItems.length));
  inp.removeAttribute('aria-activedescendant');
}
function closeQ(inp) { const list = document.getElementById(inp.getAttribute('aria-controls')); if (list) list.hidden = true; inp.setAttribute('aria-expanded', 'false'); }
function chooseSg(inp, i) {
  const it = qItems[i]; if (!it) return;
  closeQ(inp);
  if (it.type === 'biz') { go('biz', { id: it.id }); return; }
  if (it.type === 'pg') { go('place', { slug: it.slug }); return; }
  if (it.type === 'try') { inp.value = it.label; applySearch(parseQuery(it.label), it.label); return; }
  inp.value = it.raw;
  applySearch(it.p, it.raw);
}
function searchFromBox(inp) { closeQ(inp); const raw = inp.value.trim(); applySearch(raw ? parseQuery(raw) : { dist: '', station: '', gaon: '', cat: '', text: '' }, raw); }
function qBox(id, big) {
  if (guest()) return loginSearch('Log in to search');
  return `<form class="qbox ${big ? 'big' : ''}" id="${id}-form" role="search">
    ${ic('search')}<label class="sr" for="${id}">${t('s.label')}</label>
    <input id="${id}" class="q-in" role="combobox" aria-expanded="false" aria-controls="${id}-list" aria-autocomplete="list" autocomplete="off" enterkeyhint="search"
      placeholder="${esc(t('s.qPh'))}" value="${esc(big ? '' : (S.search.raw || queryText(S.search)))}">
    <button class="btn primary ${big ? '' : 'sm'}" type="submit">${big ? ic('search') : ''}${t('s.btn')}</button>
    ${big && MAPS_ON ? `<button class="btn ghost qmap" type="button" data-qmap="1">${ic('map')}${t('mp.title')}</button>` : ''}
    <ul id="${id}-list" class="sugg" role="listbox" hidden></ul>
  </form>`;
}

/* ================= Konkan-wide map (no town chosen) ================= */
function regionSVG(list, lui = 1, W = 800, H = 900) {
  const lats = STATIONS.map(s => s.lat), lngs = STATIONS.map(s => s.lng);
  const c = { lat: (Math.max(...lats) + Math.min(...lats)) / 2, lng: (Math.max(...lngs) + Math.min(...lngs)) / 2 - .06 };
  const k = H / ((Math.max(...lats) - Math.min(...lats)) * 110.57 * 1.16), cos = Math.cos(c.lat * Math.PI / 180);
  const P = (lat, lng) => [W / 2 + (lng - c.lng) * 111.32 * cos * k, H / 2 - (lat - c.lat) * 110.57 * k];
  const f = n => n.toFixed(1);
  const coast = STATIONS.filter(s => s.coastal).map(s => ({ lat: s.lat, lng: Math.min(s.lng, ...s.gaons.filter(g => !g.extra).map(g => g.lng)) - .03 }));
  coast.push({ lat: 19.3, lng: 72.80 }, { lat: 14.85, lng: 74.05 });
  coast.sort((a, b) => b.lat - a.lat);
  const cp = coast.map(p => P(p.lat, p.lng));
  let s = `<svg class="map" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of Maharashtra">`;
  s += `<rect class="m-land" width="${W}" height="${H}"/>`;
  s += `<path class="m-water" d="M-20 -20 L${f(cp[0][0])} -20 ${cp.map(([x, y]) => `L${f(x)} ${f(y)}`).join(' ')} L${f(cp[cp.length - 1][0])} ${H + 20} L-20 ${H + 20} Z"/>`;
  s += `<text class="m-sea" style="font-size:${18 * lui}px" transform="translate(${f(W * .1)} ${f(H * .55)}) rotate(-90)" text-anchor="middle">ARABIAN SEA</text>`;
  const line = keys => keys.map(k2 => P(ST[k2].lat, ST[k2].lng + .015).map(f).join(',')).join(' ');
  const hwy = line(['roha', 'mangaon', 'mahad', 'khed', 'chiplun', 'sangameshwar', 'rajapur', 'kankavli', 'kudal', 'sawantwadi', 'pernem', 'thivim', 'karmali', 'madgaon', 'canacona']);
  const rail = line(['roha', 'mangaon', 'khed', 'chiplun', 'sangameshwar', 'ratnagiri', 'rajapur', 'kankavli', 'kudal', 'sawantwadi', 'pernem', 'thivim', 'karmali', 'madgaon', 'canacona']);
  s += `<polyline class="m-hwy-e" points="${hwy}"/><polyline class="m-hwy" points="${hwy}"/><polyline class="m-rail" points="${rail}"/><polyline class="m-rail-d" points="${rail}"/>`;
  LIVE_DISTRICTS().forEach(dn => {
    const ss = STATIONS.filter(x => x.dist === dn), la = ss.reduce((a, x) => a + x.lat, 0) / ss.length;
    const [x, y] = P(la, Math.max(...ss.map(x2 => x2.lng)) + .28);
    s += `<text class="m-dist" style="font-size:${17 * lui}px" x="${f(Math.min(x, W - 20))}" y="${f(y)}" text-anchor="end">${esc(distName(dn).toUpperCase())}</text>`;
  });
  const by = {}; list.forEach(b => (by[b.station] ||= []).push(b));
  const rad = n => (12 + Math.sqrt(n) * 4) * lui;
  STATIONS.forEach(st => {
    const [x, y] = P(st.lat, st.lng), n = by[st.k]?.length || 0;
    s += `<circle class="m-stdot" cx="${f(x)}" cy="${f(y)}" r="${3 * lui}"/><text class="m-stlbl" style="font-size:${13 * lui}px" x="${f(x + (n ? rad(n) + 5 * lui : 7 * lui))}" y="${f(y + 4 * lui)}">${esc(stName(st.k))}</text>`;
  });
  Object.entries(by).forEach(([sk, arr]) => {
    const [x, y] = P(ST[sk].lat, ST[sk].lng), cats = [...new Set(arr.map(b => b.cat))];
    const vars = cats.length === 1 ? catVars(cats[0]) : '--c:var(--teal);--on-c:var(--on-teal)';
    s += `<g class="m-cl" style="${vars}" data-cluster="${sk}" transform="translate(${f(x)} ${f(y)})" tabindex="0" role="button" aria-label="${arr.length} in ${esc(ST[sk].en)}">
      <circle class="halo" r="${f(rad(arr.length) + 6 * lui)}"/><circle class="core" r="${f(rad(arr.length))}"/><text y="${f(5 * lui)}" style="font-size:${15 * lui}px">${arr.length}</text></g>`;
  });
  return s + '</svg>';
}

/* ================= safety message (once a day) ================= */
let safetyNext = null;
function safetyGate(next) {
  const today = new Date().toDateString();
  if (store.get('safetyDay', '') === today) { next(); return; }
  safetyNext = next;
  const mr = S.lang === 'mr';
  const items = mr
    ? ['विक्रेत्याशी बुकिंग पक्के केल्याशिवाय कोणतीही आगाऊ रक्कम देऊ नका.', 'त्यांच्याशी फोनवर बोला. शक्य असल्यास दुकान किंवा हॉटेलला भेट द्या.', 'आधी रेटिंग आणि अभिप्राय तपासा.', 'OTP, UPI PIN किंवा बँक पासवर्ड कोणालाही सांगू नका.', 'काही चुकीचे वाटल्यास “रिपोर्ट करा” वापरा.']
    : ['Do not pay any advance until you have confirmed the booking with the seller.', 'Talk to them on the phone. Visit the shop or hotel if you can.', 'Check the ratings and reviews first.', 'Never share an OTP, UPI PIN or bank password with anyone.', 'If something feels wrong, use “Report this listing”.'];
  openModal(`<div class="safety stack" style="gap:12px">
    <h2>${ic('shield')}${mr ? 'पैसे देण्यापूर्वी हे वाचा' : 'Before you book or pay'}</h2>
    <p class="lead">${mr ? 'महाराष्ट्र कनेक्टने अजून विक्रेत्यांची पडताळणी सुरू केलेली नाही. कोणीही येथे व्यवसाय नोंदवू शकतो.' : 'Maharashtra Connect has not started verifying sellers yet. Anyone can list a business here.'}</p>
    <ul>${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <p class="fine">${mr ? 'हा संदेश दिवसातून एकदाच दिसेल.' : 'You will see this message once a day.'}</p>
    <div class="acts"><button type="button" class="btn primary" data-act="safety-ok">${ic('check')}${mr ? 'समजले, पुढे जा' : 'I understand, continue'}</button><button type="button" class="btn ghost" data-act="close-modal">${mr ? 'रद्द करा' : 'Cancel'}</button></div>
  </div>`);
}

/* ================= Konkan News ================= */
const KINDS = [
  { k: 'local', en: 'Local news', mr: 'स्थानिक बातमी', color: '#C2410C' },
  { k: 'offer', en: 'New stock', mr: 'नवीन माल', color: '#2E9447' },
  { k: 'event', en: 'Event', mr: 'कार्यक्रम', color: '#B07A00' },
  { k: 'travel', en: 'Travel & weather', mr: 'प्रवास व हवामान', color: '#3D50D9' },
  { k: 'festival', en: 'Festival', mr: 'सण-उत्सव', color: '#D63E8C' },
  { k: 'alert', en: 'Alert', mr: 'सूचना', color: '#E04A2F' },
];
const KIND = Object.fromEntries(KINDS.map(x => [x.k, x]));
const kindName = k => S.lang === 'mr' ? KIND[k].mr : KIND[k].en;
const kindTag = k => `<span class="kind ctone" style="--c:${KIND[k].color}">${esc(kindName(k))}</span>`;
const wc = s => (String(s || '').trim().match(/\S+/g) || []).length;
const allNews = () => CACHE.news.filter(n => getBiz(n.bizId)).sort((a, b) => b.at - a.at);
// Does this news reach someone who picked `pl` (station + optional gaon)? "All Konkan" sees everything.
function newsReaches(n, pl) {
  const sc = n.scope || 'station';
  if (!pl.station || sc === 'konkan') return true;
  if (sc === 'dist') return ST[n.station].dist === ST[pl.station].dist;
  if (sc === 'station') return n.station === pl.station;
  return n.station === pl.station && (!pl.gaon || n.gaon === pl.gaon);
}
const scopeLabel = n => {
  const sc = n.scope || 'station';
  return sc === 'konkan' ? t('s.allKonkan2') : sc === 'dist' ? t('s.district', { d: distName(ST[n.station].dist) }) : sc === 'station' ? stName(n.station) : `${n.gaon}, ${stName(n.station)}`;
};
// Konkan News like Inshorts (owner, 25 Oct 2026; mockups/7-news-inshorts.png): the card shows a short news of up to
// 60 words (news.summary; older news: their first 60 words) and "Read full story" opens the rest at /news/<id>.
// A news without a photo is a plain text card: no empty picture and no business picture in its place.
// From 28 Nov 2026 (owner): the card shows the story itself, up to 100 words, with no "Read full story" button (the
// source link is there); a longer story stops at the last full sentence inside the 100 words.
const NEWS_CARD_WORDS = 100;
const firstWords = (s, n) => { const t = String(s || '').trim(), w = t.split(/\s+/); return w.length <= n ? t : w.slice(0, n).join(' ') + '…'; };
const newsShort = n => {
  const full = String(n.text || '').trim().length > String(n.short || '').trim().length ? n.text : n.short;
  const cut = firstWords(full, NEWS_CARD_WORDS);
  if (!cut.endsWith('…')) return cut;
  const end = Math.max(...['. ', '। ', '? ', '! '].map(m => cut.lastIndexOf(m)));
  return end > cut.length * 0.6 ? cut.slice(0, end + 1) : cut;
};
// The picture of a news (owner, 28 Nov 2026: news without a photo looked bare, nobody reads it): its own photo, else a
// free Wikimedia Commons photo of a place the story names, or of its town (data/place-photos.json, with the
// photographer's credit), else a picture card in the news type's colour with the town name. Never the newspaper's own
// photo (copyright).
let NEWS_PH = null, newsPhLoading = null;
function loadNewsPhotos() {
  newsPhLoading ||= fetch('data/place-photos.json').then(r => r.ok ? r.json() : []).catch(() => [])
    .then(l => { NEWS_PH = l; if (['news', 'newsread', 'home'].includes(S.view.name)) render(); });
}
function newsPic(n) {
  if (n.photo) return { url: n.photo };
  if (!NEWS_PH) { loadNewsPhotos(); return null; }
  const words = n.title + ' ' + (n.text || '') + ' ' + (n.short || '');
  const named = NEWS_PH.find(([, en, mr]) => (mr && mr.length > 3 && words.includes(mr)) || (en && en.length > 3 && words.includes(en)));
  const town = named?.[0] || STATIONS.find(s => words.includes(s.mr) || words.includes(s.en))?.k || n.station;
  const inTown = town ? NEWS_PH.filter(x => x[0] === town) : [];
  let h = 0; for (const c of String(n.id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; // the same photo for a news every time
  const x = named || inTown[h % (inTown.length || 1)];
  return x ? { url: placeThumb(x[3], 960), credit: [x[4], x[5]].filter(Boolean).join(', '), src: x[6] } : { town };
}
function newsPicHTML(n) {
  const p = newsPic(n);
  if (p?.url) return `<div class="nimg"><img src="${esc(p.url)}" alt="" loading="lazy">${p.credit ? `<small class="ncredit" data-keep-en>Photo: ${esc(p.credit)} · <a href="${esc(p.src)}" target="_blank" rel="noopener">Wikimedia Commons</a></small>` : ''}</div>`;
  const town = p?.town || n.station;
  return `<div class="nimg npic" style="--c:${KIND[n.kind]?.color || 'var(--teal)'}">${ic('news')}<b>${esc(town ? stName(town) : t('s.allKonkan2'))}</b><span>${esc(KIND[n.kind] ? kindName(n.kind) : '')}</span></div>`;
}
const newsHost = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const newsHasMore = n => n.short ? n.text.trim() !== n.short.trim() : wc(n.text) > NEWS_CARD_WORDS;
// **bold**, and web links (the Wikipedia source of a history news, official pages in a hand-written news) as links
const newsBold = s => esc(s).replace(/\*\*([^*\n]+?)\*\*/g, '<b>$1</b>')
  // every web link opens in a new tab; Wikipedia and our own pages stay followed, others are nofollow. Ending . , ) stays text.
  .replace(/https?:\/\/[^\s<]+?(?=[.,;:!?)\]]*(?:\s|<|$))/g, u => `<a class="wiki" href="${u}" target="_blank" rel="noopener${/^https:\/\/(?:(?:en|mr)\.wikipedia\.org|maharashtra-connect.example)\//.test(u) ? '' : ' nofollow ugc'}">${u}</a>`);
function newsCard(n, opts = {}) {
  const b = getBiz(n.bizId), mine = S.user && n.by === S.user.id, more = !opts.full && newsHasMore(n);
  return `<article class="ncard ${opts.stacked ? 'stacked' : ''}" id="news-${esc(n.id)}">
    ${newsPicHTML(n)}
    <div class="nbody">
      <div class="nmeta">${kindTag(n.kind)}<span class="for">${ic('pin')}${esc(t('n.for', { p: scopeLabel(n) }))}</span><span>· ${ago(n.at)}</span>${opts.seen ? seenTag() : ''}${n.demo ? `<span class="sample">${t('n.sample')}</span>` : ''}</div>
      <h3>${esc(n.title)}</h3>
      <p class="ntext">${newsBold(opts.full ? n.text : newsShort(n))}</p>
      ${n.src ? `<a class="nsrc" href="${esc(n.src)}" target="_blank" rel="noopener nofollow">${t('n.source')}: ${esc(n.srcName || newsHost(n.src))} ›</a>` : ''}
      <div class="nfoot">
        <button type="button" class="poster" ${opts.preview ? 'data-preview="1"' : `data-open="${esc(b.id)}"`}><span class="av ctone" style="${catVars(b.cat)}">${ic(CAT[b.cat].icon)}</span><span><small>${t('n.by')}</small>${esc(b.name)}</span></button>
        ${opts.preview ? '' : likeButton(n)}
        ${opts.preview ? '' : `<button type="button" class="btn link nshare" data-newsshare="${esc(n.id)}">${ic('share')}${t('n.share')}</button>`}
        ${opts.preview ? '' : mine
          ? `<span class="own"><button type="button" class="btn link" data-act="edit-news" data-id="${esc(n.id)}">${ic('edit')}${t('n.edit')}</button><button type="button" class="btn link" data-act="del-news" data-id="${esc(n.id)}">${ic('trash')}${t('n.delete')}</button></span>`
          : `<button type="button" class="btn link" data-act="report-news" data-id="${esc(n.id)}">${ic('flag')}${t('n.report')}</button>`}
      </div>
    </div>
  </article>`;
}
function newsMini(n) {
  const b = getBiz(n.bizId);
  const pic = newsPic(n);
  return `<button type="button" class="nmini" data-newsopen="${esc(n.id)}">${pic?.url ? `<div class="nimg"><img src="${esc(pic.url)}" alt="" loading="lazy"></div>` : ''}
    <div class="bd"><div class="nmeta">${kindTag(n.kind)}<span>${esc(t('n.for', { p: scopeLabel(n) }))} · ${ago(n.at)}</span>${newsSeen().has(n.id) ? seenTag() : ''}</div><h3>${esc(n.title)}</h3><div class="meta">${t('n.by')} ${esc(b.name)}</div></div></button>`;
}
// News opens on the news itself (owner, 26 Oct 2026): the place and type sit folded in one small line above the feed,
// news not read yet come first, and news read before carry a small "Viewed" mark (kept on this phone or computer).
// Read news leave (owner, 26 Oct 2026): a news read on an earlier day is hidden, and an older news goes as soon as it
// has been read and scrolled past; today's news stay, marked "Viewed", until the day ends. Kept on this phone or
// computer as {news id: day it was read}.
// Every news leaves the News page and Home 2 days after it was posted, read or not (owner, 3 Nov 2026: "news shall
// vanish after 2 days if not read"). A shared link (/news/<id>) still opens the full story.
const NEWS_DAYS = 2;
const newsFresh = n => n.demo || Date.now() - n.at < NEWS_DAYS * 864e5;
const dayKey = t => new Date(t).toLocaleDateString('en-CA'); // YYYY-MM-DD, this device's day
function newsSeenMap() {
  const v = store.get('newsSeen', {});
  return Array.isArray(v) ? Object.fromEntries(v.map(id => [id, dayKey(Date.now())])) : v; // first kept as a list of ids
}
const newsSeen = () => new Set(Object.keys(newsSeenMap()));
// Notifications were undone (owner, 28 Oct 2026): remove the notification helper from phones that took it that day.
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
function markNewsSeen(id) {
  const m = newsSeenMap();
  if (!m[id]) { m[id] = dayKey(Date.now()); store.set('newsSeen', Object.fromEntries(Object.entries(m).slice(-500))); }
}
const newsDone = (n, m = newsSeenMap(), today = dayKey(Date.now())) => !!m[n.id] && (m[n.id] < today || dayKey(n.at) < today);
const newsToShow = list => { list = list.filter(newsFresh); if (S.newsShowRead) return list; const m = newsSeenMap(), today = dayKey(Date.now()); return list.filter(n => !newsDone(n, m, today)); };
const unreadFirst = list => { const s = newsSeen(); return [...list.filter(n => !s.has(n.id)), ...list.filter(n => s.has(n.id))]; };
const seenTag = () => `<span class="seentag">${ic('eye')}${t('n.viewed')}</span>`;
const likeButton = n => { const on = S.newsLiked.has(n.id);
  return `<button type="button" class="btn link nlike${on ? ' on' : ''}" data-newslike="${esc(n.id)}" aria-pressed="${on}" aria-label="${t('n.like')}">${ic('heart')}<span class="tnum">${n.likes || ''}</span></button>`; };
async function likeNews(id, btn) {
  if (!S.user) { toast(t('n.likeLogin')); openAuth(); return; }
  const n = allNews().find(x => x.id === id); if (!n) return;
  const draw = () => document.querySelectorAll(`[data-newslike="${CSS.escape(id)}"]`).forEach(b => b.outerHTML = likeButton(n));
  const on = !S.newsLiked.has(id);
  const flip = v => { if (v) S.newsLiked.add(id); else S.newsLiked.delete(id); n.likes = Math.max(0, (n.likes || 0) + (v ? 1 : -1)); draw(); };
  flip(on);
  const { error } = on ? await sb.from('news_likes').insert({ news_id: id, user_id: S.user.id })
    : await sb.from('news_likes').delete().eq('news_id', id).eq('user_id', S.user.id);
  if (error && !/news_likes_pkey/.test(error.message)) { toast(niceError(error)); flip(!on); }
}
const homeNews = () => { const all = newsToShow(allNews()), near = all.filter(n => newsReaches(n, S.newsPlace)); return unreadFirst(near.length >= 3 ? near : all).slice(0, 3); };
function viewNews() {
  const pl = S.newsPlace, kf = S.newsFilter || 'all', seen = newsSeen(), open = !!S.newsFiltersOpen;
  let all = allNews().filter(n => newsReaches(n, pl) && newsFresh(n));
  if (kf !== 'all') all = all.filter(n => n.kind === kf);
  const list = unreadFirst(newsToShow(all)), readAll = !list.length && all.length > 0;
  const where = pl.station ? (pl.gaon ? `${pl.gaon}, ${stName(pl.station)}` : stName(pl.station)) : t('s.allKonkan2');
  return `<div class="wrap newspage"><h1 class="sr">${t('nav.news')}</h1>
    <div class="nfline">
      <button type="button" class="nfsum" data-act="news-filters" aria-expanded="${open}" aria-controls="newsbar" title="${esc(t('n.filters'))}">${ic('pin')}<b>${esc(where)}</b>${kf !== 'all' ? `<span>· ${esc(kindName(kf))}</span>` : ''}<span class="tnum">· ${list.length}</span>${ic('chev')}</button>
      ${S.isWriter ? `<button class="btn primary sm" type="button" data-go="post">${ic('plus')}${t('n.post')}</button>` : ''}
    </div>
    <div class="newsbar" id="newsbar" ${open ? '' : 'hidden'}>
      <div class="rsel" role="group" aria-label="${t('n.place')}">
        <div class="rpp">${ic('pin')}${ppField('np-pp', 'news')}</div>
        <label>${ic('home')}<span class="sr">${t('s.gaon')}</span><select id="np-g" ${pl.station ? '' : 'disabled'}>${pl.station ? gaonOptions(pl.station, pl.gaon) : `<option value="">${t('s.allGaon')}</option>`}</select></label>
      </div>
      <div class="filters hscroll">${['all', ...KINDS.map(k => k.k)].map(k => `<button type="button" class="chip" data-nf="${k}" aria-pressed="${kf === k}">${esc(k === 'all' ? t('s.allTypes') : kindName(k))}</button>`).join('')}</div>
      ${pl.station ? `<p class="crumb" style="padding:0;flex-basis:100%">${esc(t('n.alsoWide'))}</p>` : ''}
    </div>
    ${list.length ? `${store.get('newsSwiped') ? '' : `<p class="swipehint">${ic('back').replace('class="ic ', 'style="transform:rotate(90deg)" class="ic ')}${t('n.swipe')}</p>`}<div class="feed snap">${list.map(n => newsCard(n, { seen: seen.has(n.id) })).join('')}</div>`
      : readAll ? `<div class="empty" style="margin-bottom:36px">${ic('check')}<h3>${t('n.allRead')}</h3><p>${t('n.allReadSub')}</p><button type="button" class="btn ghost" data-act="news-showread">${t('n.showRead')}</button></div>`
      : `<div class="empty" style="margin-bottom:36px">${ic('news')}<h3>${t('n.none')}</h3><p>${t('n.noneSub')}</p>${pl.station ? `<button type="button" class="btn ghost" data-act="news-all">${t('n.seeAll')}</button>` : ''}</div>`}
  </div>`;
}
function viewNewsRead() {
  if (!CACHE.ready) return `<div class="wrap" style="margin-top:24px">${CACHE.failed ? failedCard() : loadingCard()}</div>`;
  const n = allNews().find(x => x.id === S.view.p.id);
  if (!n) return `<div class="wrap"><div class="empty" style="margin:24px 0 36px">${ic('news')}<h3>${t('n.goneT')}</h3><p>${t('n.gone')}</p><button type="button" class="btn primary" data-go="news">${t('n.back')}</button></div></div>`;
  return `<div class="wrap newsread"><button type="button" class="back" data-go="news">${ic('back')}${t('n.back')}</button>
    <div class="feed">${newsCard(n, { full: true, stacked: true })}</div></div>`;
}
// Share a news story as a picture, like Inshorts (owner, 22 Nov 2026): the photo (or the kind's colour), the headline,
// the short text and Maharashtra Connect's name drawn on a 1080x1350 card, sent with the link. The app shares it through
// KonkanApp.shareImage (AAB 18); a phone browser through navigator.share with a file; else the old text link.
function newsShareCard(n, story) {
  // Like the Inshorts card (owner's example, 22 Nov 2026): the photo (or the news kind's colour) with a small
  // Maharashtra Connect badge, the headline, the whole short story, and a small date line. Height follows the text.
  return new Promise(async done => {
    try {
      await document.fonts?.ready;
      const W = 1080, P = 56, teal = '#C2410C', col = KIND[n.kind]?.color || teal, mr = S.lang === 'mr';
      const body = getComputedStyle(document.body).getPropertyValue('--font-body') || 'sans-serif';
      const disp = getComputedStyle(document.body).getPropertyValue('--font-display') || body;
      const m = document.createElement('canvas').getContext('2d');
      const lines = (text, font, width) => { // wrap by words
        m.font = font;
        const out = [];
        let cur = '';
        for (const w of String(text).split(/\s+/).filter(Boolean)) {
          const t = cur ? cur + ' ' + w : w;
          if (m.measureText(t).width <= width) cur = t; else { if (cur) out.push(cur); cur = w; }
        }
        if (cur) out.push(cur);
        return out;
      };
      const img = n.photo ? await new Promise(r => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = n.photo; setTimeout(() => r(null), 4000); }) : null;
      const top = img ? 560 : 300;
      const short = String(story || n.short || n.text || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
      const hFont = `700 60px ${disp}`, tFont = `400 42px ${body}`, hl = lines(n.title, hFont, W - 2 * P), tl = lines(short, tFont, W - 2 * P);
      const H = top + 60 + hl.length * 76 + 24 + tl.length * 60 + 110;
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = W; c.height = H;
      x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
      if (img) {
        const s2 = Math.max(W / img.width, top / img.height), w = img.width * s2, h = img.height * s2;
        x.save(); x.beginPath(); x.rect(0, 0, W, top); x.clip(); x.drawImage(img, (W - w) / 2, (top - h) / 2, w, h); x.restore();
      } else {
        const g = x.createLinearGradient(0, 0, W, top); g.addColorStop(0, col); g.addColorStop(1, teal);
        x.fillStyle = g; x.fillRect(0, 0, W, top);
        x.fillStyle = 'rgba(255,255,255,.95)'; x.font = `800 64px ${disp}`;
        x.fillText(mr ? (KIND[n.kind]?.mr || 'बातमी') : (KIND[n.kind]?.en || 'News'), P, top / 2 + 10);
      }
      // the badge on the bottom edge of the top part
      const label = mr ? 'महाराष्ट्र कनेक्ट' : 'Maharashtra Connect';
      x.font = `800 40px ${disp}`;
      const bw = x.measureText(label).width + 64;
      x.fillStyle = '#fff'; x.beginPath(); x.roundRect(P - 12, top - 40, bw, 76, [24, 24, 0, 0]); x.fill();
      x.fillStyle = teal; x.fillRect(P + 6, top - 18, 18, 36);
      x.fillText(label, P + 36, top + 16);
      let y = top + 60 + 56;
      x.fillStyle = '#111'; x.font = hFont;
      for (const l of hl) { x.fillText(l, P, y); y += 76; }
      y += 24;
      x.fillStyle = '#555'; x.font = tFont;
      for (const l of tl) { x.fillText(l, P, y); y += 60; }
      x.fillStyle = '#999'; x.font = `400 30px ${body}`;
      const when = new Date(n.at || Date.now()).toLocaleDateString(mr ? 'mr-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      x.fillText(`maharashtra-connect.example / ${when}`, P, H - 50);
      c.toBlob(bl => done(bl), 'image/png');
    } catch (e) { done(null); } // drawing failed: share the text and link instead
  });
}
async function shareNews(id) {
  const n = allNews().find(x => x.id === id); if (!n) return;
  const url = location.origin + '/news/' + id + '?src=wa'; // ?src=wa: counted as a WhatsApp visit (js/ads.js)
  // The message with the picture (owner, 22 Nov 2026): headline, a 60-80 word summary, then the link. The summary is
  // this story's own short text (the first part of its body when that is very short; a body can hold more items); no
  // web addresses, since the only link in the message is ours.
  const clean = t => String(t || '').replace(/\*\*/g, '').replace(/https?:\/\/\S+/g, '').replace(/\([^)]*\):?\s*$/, '').replace(/\s+/g, ' ').trim();
  const firstPart = String(n.text || '').split(/\n\s*\n|\n?\*\*[^*\n]+\*\*\n?/).map(clean).find(x => x.split(' ').length > 8) || '';
  let words = clean(n.short).split(' ').filter(Boolean); // the story's own summary; the body only when that is very short
  if (words.length < 35) words = (firstPart || clean(n.text)).split(' ').filter(Boolean);
  const summary = words.slice(0, 80).join(' ') + (words.length > 80 ? '…' : '');
  const text = `*${n.title}*\n\n${summary}\n\n${S.lang === 'mr' ? 'संपूर्ण बातमी' : 'Full story'}:`;
  // Like Inshorts (owner, 22 Nov 2026): the picture card carries the story, the link goes right under it. Without a
  // picture (drawing failed or nothing can take a file) the message carries the summary instead. Always a link.
  // Under the picture, like Inshorts: one line on why the app, then the link (owner, 22 Nov 2026).
  const caption = `${S.lang === 'mr' ? 'महाराष्ट्राच्या बातम्या थोडक्यात, मोफत. वाचा महाराष्ट्र कनेक्टवर' : 'Maharashtra news in short, free. Read on Maharashtra Connect'} 👉 ${url}`;
  const blob = await newsShareCard(n, summary);
  if (blob && window.KonkanApp?.shareImage) { // the app (AAB 22 and later)
    const data = await new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1]); f.onerror = () => r(''); f.readAsDataURL(blob); });
    if (data) { KonkanApp.shareImage(data, caption); return; }
  }
  const file = blob && new File([blob], 'konkan-news.png', { type: 'image/png' });
  if (file && navigator.canShare?.({ files: [file] })) {
    // Some apps (WhatsApp on a computer) keep only the picture and drop the text: the link is also copied to paste under it.
    try { navigator.clipboard?.writeText(caption).then(() => toast(S.lang === 'mr' ? 'लिंक कॉपी झाली. फोटोखाली दिसली नाही तर पेस्ट करा.' : 'Link copied. Paste it under the picture if it is missing.'), () => {}); } catch (e) {}
    navigator.share({ files: [file], text: caption }).catch(() => {}); return;
  }
  if (navigator.share) { navigator.share({ title: n.title, text, url }).catch(() => {}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}
document.addEventListener('click', e => {
  const el = e.target.closest('[data-newsread],[data-newsshare],[data-newslike]'); if (!el) return;
  if (el.dataset.newslike) likeNews(el.dataset.newslike, el);
  else if (el.dataset.newsread) go('newsread', { id: el.dataset.newsread }); else shareNews(el.dataset.newsshare);
});
// On a phone the swipe feed gives each news one screen. A text that does not fit there fades out, and then even a
// short news shows "Read full story" (the hidden button newsCard always adds).
function fitNewsCards() {
  document.querySelectorAll('.feed.snap .ntext').forEach(p => {
    const cut = p.scrollHeight > p.clientHeight + 2, read = p.parentElement.querySelector('.nread');
    p.classList.toggle('cut', cut);
    if (read && cut) read.hidden = false;
  });
}
addEventListener('resize', () => { if (S.view.name === 'news') fitNewsCards(); });
// A news counts as read after 2 seconds mostly on screen, or when its full story is opened.
let newsWatch = null, leaveWatch = null;
function watchNewsSeen() {
  newsWatch?.disconnect();
  const feed = $('#view .feed'); if (!feed) return;
  feed.addEventListener('scroll', () => { store.set('newsSwiped', 1); $('.swipehint')?.remove(); }, { once: true, passive: true });
  if (!('IntersectionObserver' in window)) return;
  const timers = new Map();
  newsWatch = new IntersectionObserver(es => es.forEach(e => {
    const c = e.target, id = c.id.slice(5);
    if (e.isIntersecting) timers.set(id, setTimeout(() => {
      markNewsSeen(id); newsWatch?.unobserve(c);
      if (!c.querySelector('.seentag')) c.querySelector('.nmeta')?.insertAdjacentHTML('beforeend', seenTag());
      const n = allNews().find(x => x.id === id);
      if (n && !S.newsShowRead && newsDone(n)) leaveWatch?.observe(c); // an older news: it goes once scrolled past
    }, 2000));
    else { clearTimeout(timers.get(id)); timers.delete(id); }
  }), { threshold: 0.5 });
  // Takes a read older news out once it is off screen, keeping the news being read where it is.
  leaveWatch?.disconnect();
  leaveWatch = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) return;
    const c = e.target, inner = feed.scrollHeight > feed.clientHeight + 1, top = inner ? feed.getBoundingClientRect().top : 0;
    const above = e.boundingClientRect.bottom <= top + 1, h = c.getBoundingClientRect().height + (parseFloat(getComputedStyle(feed).rowGap) || 0);
    leaveWatch.unobserve(c); c.remove();
    if (above) { if (inner) feed.scrollTop -= h; else window.scrollBy(0, -h); }
    const left = feed.querySelectorAll('.ncard').length, cnt = $('.nfsum .tnum');
    if (cnt) cnt.textContent = '· ' + left;
    if (!left) render();
  }));
  feed.querySelectorAll('.ncard').forEach(c => { if (!c.querySelector('.seentag')) newsWatch.observe(c); });
}
afterRender.newsread = () => { if (S.view.p.id) markNewsSeen(S.view.p.id); };
afterRender.news = () => {
  fitNewsCards();
  watchNewsSeen();
  const id = S.view.p.focus; if (!id) return;
  const c = document.getElementById('news-' + id);
  if (c) { c.classList.add('hl'); c.scrollIntoView({ block: 'start' }); }
};
function scopeChips(d) {
  const opts = [['gaon', t('n.sc.gaon', { g: d.gaon || '…' })], ['station', t('n.sc.station', { s: stName(d.station) })], ['dist', t('n.sc.dist', { d: distName(ST[d.station].dist) })], ['konkan', t('n.sc.konkan')]];
  return opts.map(([k, l]) => `<button type="button" class="chip" data-nscope="${k}" aria-pressed="${d.scope === k}">${esc(l)}</button>`).join('');
}
function viewPost() {
  if (!S.user) return gate(t('n.gateLogin'));
  if (!S.isWriter) return `<div class="wrap"><div class="empty" style="margin:28px 0 36px">${ic('news')}<h3>News is posted by approved writers</h3>
    <p>To keep Maharashtra News true, only writers approved by Maharashtra Connect can post. To become a news writer, write to ${mailLink()} with your name and business.</p>
    <button class="btn ghost" type="button" data-go="news">Read News</button></div></div>`;
  const mine = S.myBiz.filter(b => b.owner === S.user.id);
  if (!mine.length) return `<div class="wrap"><div class="empty" style="margin:28px 0 36px">${ic('news')}<h3>${t('n.onlyBiz')}</h3><p>${t('n.onlyBizSub')}</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div></div>`;
  const d = S.newsDraft ||= { id: null, bizId: mine[0].id, kind: 'local', title: '', short: '', text: '', photo: null, scope: 'station', station: mine[0].station, gaon: mine[0].gaon };
  d.short ??= '';
  const editing = !!d.id;
  const today = new Date().toDateString();
  const left = editing ? 1 : Math.max(0, 3 - S.news.filter(n => n.by === S.user.id && new Date(n.at).toDateString() === today).length);
  return `<div class="wrap">
    <div class="pagehead"><h1>${editing ? t('n.editTitle') : t('n.post')}</h1><p>${t('n.postSub')}</p></div>
    <div class="lgrid">
      <form class="panel form" id="postform" novalidate>
        ${mine.length > 1 ? `<div class="fld"><label for="n-biz">Posting as</label><select class="inp" id="n-biz">${mine.map(b => `<option value="${esc(b.id)}" ${b.id === d.bizId ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></div>` : `<p class="fine">Posting as <b>${esc(mine[0].name)}</b></p>`}
        <div class="fld"><span class="lbl">Type of news</span><div class="filters">${KINDS.map(k => `<button type="button" class="chip" data-nkind="${k.k}" aria-pressed="${d.kind === k.k}">${esc(kindName(k.k))}</button>`).join('')}</div></div>
        <div class="fld"><label for="n-title">Headline</label><input class="inp" id="n-title" maxlength="80" value="${esc(d.title)}" placeholder="e.g. Fresh surmai at Malvan jetty this morning"><span class="counter" id="c-title">${d.title.length} / 80</span></div>
        <div class="fld"><label for="n-short">${t('n.short')}</label><textarea class="inp" id="n-short" rows="4" placeholder="${esc(t('n.shortPh'))}">${esc(d.short)}</textarea>
          <span class="counter ${wc(d.short) > NEWS_CARD_WORDS ? 'over' : ''}" id="c-short">${wc(d.short)} / ${NEWS_CARD_WORDS} words</span><span class="hint">${t('n.shortHint')}</span></div>
        <div class="fld"><label for="n-text">${t('n.full')}</label><textarea class="inp" id="n-text" rows="5" placeholder="${esc(t('n.fullPh'))}">${esc(d.text)}</textarea><span class="counter ${wc(d.text) > 300 ? 'over' : ''}" id="c-text">${wc(d.text)} / 300 words</span></div>
        <div class="fld"><span class="lbl">Photo (optional)</span><div class="photos" id="n-photos">${newsPhotoTile(d)}</div></div>
        <div class="fsec" style="border-top:1px solid var(--line);padding-top:16px">
          <h3>${ic('pin')}${t('n.who')}</h3>
          <div class="filters" id="n-scopes">${scopeChips(d)}</div>
          <span class="hint">${t('n.whoHint')}</span>
          <div class="row2" ${d.scope === 'konkan' ? 'hidden' : ''}>
            <div class="fld"><label for="n-st">Station / Taluka</label><select class="inp" id="n-st">${stationOptions(d.station)}</select></div>
            <div class="fld" ${d.scope === 'gaon' ? '' : 'hidden'}><label for="n-gaon">Gaon / Area</label><input class="inp" id="n-gaon" list="n-gaons" maxlength="40" value="${esc(d.gaon)}"><datalist id="n-gaons">${gaonsFor(d.station).map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
          </div>
        </div>
        <div class="pending">${ic('info')}<div>Post only true local news. Readers can report a post, and the Maharashtra Connect admin removes false or abusive news.${editing ? '' : ` You can post <b>${left} more</b> today (3 a day).`}</div></div>
        <span class="err" id="n-err" hidden></span>
        <button class="btn primary block" type="submit" style="min-height:50px" ${left ? '' : 'disabled'}>${ic('news')}${editing ? t('n.save') : t('n.publish')}</button>
      </form>
      <div class="stack side"><div class="panel"><h2>${ic('eye')}Preview</h2><div id="n-preview"></div></div></div>
    </div>
  </div>`;
}
function newsPhotoTile(d) {
  return d.photo ? `<div class="ph" style="width:150px"><img src="${d.photo}" alt="News photo"><button type="button" data-act="n-rmphoto" aria-label="Remove photo">${ic('x')}</button></div>`
    : `<label class="add" for="n-photo">${ic('camera')}Add<input id="n-photo" type="file" accept="image/*" class="sr"></label>`;
}
function readNewsDraft() {
  const d = S.newsDraft; if (!d || !$('#postform')) return;
  d.title = $('#n-title').value; d.short = $('#n-short').value; d.text = $('#n-text').value;
  if ($('#n-st')) d.station = $('#n-st').value;
  if ($('#n-gaon')) d.gaon = $('#n-gaon').value;
  if ($('#n-biz')) d.bizId = $('#n-biz').value;
}
function drawNewsPreview() {
  const d = S.newsDraft, el = $('#n-preview'); if (!d || !el) return;
  const short = d.short.trim() || 'Your short news shows here.';
  el.innerHTML = newsCard({ ...d, id: 'preview', at: Date.now(), title: d.title.trim() || 'Your headline shows here', short, text: d.text.trim() || short, gaon: d.gaon || '…' }, { stacked: true, preview: true });
}
afterRender.post = drawNewsPreview;

/* ================= place picker: station dropdown that can search gaons ================= */
// Typing "Nivati beach" or "Pinguli" finds the gaon and selects its station and district too.
const PP = {};
const FILLER = new Set(['beach', 'fort', 'killa', 'temple', 'mandir', 'village', 'gaon', 'gav', 'gaav', 'town', 'city', 'station', 'road', 'taluka', 'district', 'jetty', 'bandar', 'ghat', 'falls', 'waterfall', 'point', 'किनारा', 'बीच', 'गाव', 'किल्ला', 'मंदिर', 'स्टेशन', 'तालुका', 'जिल्हा']);
const placeState = target => target === 'news' ? S.newsPlace : S.search;
function ppField(id, target) {
  PP[id] = { target, items: [] };
  const st = placeState(target);
  const val = st.station ? stName(st.station) : t('s.allKonkan2');
  const sub = st.station ? t('s.district', { d: distName(ST[st.station].dist) }) : t('pp.allSub');
  return `<div class="pp" id="${id}">
    <button type="button" class="pp-btn" id="${id}-btn" data-ppopen="${id}" aria-haspopup="listbox" aria-expanded="false">
      <span class="pp-txt"><b>${esc(val)}</b><small>${esc(sub)}</small></span>${ic('chev')}</button>
    <div class="pp-pop" hidden>
      <div class="pp-qw">${ic('search')}<input class="pp-q" id="${id}-q" placeholder="${esc(t('pp.ph'))}" autocomplete="off" role="combobox" aria-controls="${id}-list" aria-expanded="true" aria-autocomplete="list" aria-label="${esc(t('pp.ph'))}"></div>
      <ul class="pp-list" id="${id}-list" role="listbox"></ul>
    </div>
  </div>`;
}
function ppItems(q) {
  const items = [];
  if (!q.trim()) {
    items.push({ station: '', gaon: '', label: t('s.allKonkan2'), sub: t('pp.allSub'), icon: 'map' });
    LIVE_DISTRICTS().forEach(dn => {
      items.push({ hd: t('s.district', { d: distName(dn) }) });
      STATIONS.filter(s => s.dist === dn).forEach(s => items.push({ station: s.k, gaon: '', label: stName(s.k), sub: `${s.pin} · ${gaonsFor(s.k).slice(0, 4).join(', ')}…`, icon: 'pin' }));
    });
    return items;
  }
  const clean = q.split(/\s+/).filter(w => !FILLER.has(w.toLowerCase())).join(' ');
  const seen = new Set();
  [...(clean ? findPlaces(clean, 8) : []), ...findPlaces(q, 8)].forEach(p => {
    if (p.type === 'dist') return;
    const key = p.station + '|' + p.gaon; if (seen.has(key)) return; seen.add(key);
    const st = ST[p.station];
    items.push(p.gaon
      ? { station: p.station, gaon: p.gaon, label: p.gaon, sub: `${t('pp.gaonOf', { s: stName(p.station) })} · ${t('s.district', { d: distName(st.dist) })} · ${p.pin}`, icon: 'home' }
      : { station: p.station, gaon: '', label: stName(p.station), sub: `${t('s.district', { d: distName(st.dist) })} · ${t('s.allAreas')}`, icon: 'pin' });
  });
  if (!items.length) items.push({ none: t('pp.none', { q }) });
  return items;
}
function ppRender(id) {
  const box = document.getElementById(id); if (!box) return;
  const cur = placeState(PP[id].target), q = $('.pp-q', box).value;
  const items = PP[id].items = ppItems(q);
  let first = true;
  $('.pp-list', box).innerHTML = items.map((it, i) => {
    if (it.hd) return `<li class="hd" role="presentation">${esc(it.hd)}</li>`;
    if (it.none) return `<li class="none" role="presentation">${esc(it.none)}</li>`;
    const on = it.station === cur.station && it.gaon === (cur.gaon || '');
    const sel = q.trim() && first; first = false;
    return `<li role="option" id="${id}-o${i}" data-ppi="${i}" aria-selected="${!!sel}" class="${on ? 'cur' : ''}"><span class="sgi">${ic(it.icon)}</span><span><b>${esc(it.label)}</b><small>${esc(it.sub)}</small></span>${on ? ic('check') : ''}</li>`;
  }).join('');
}
function ppOpen(id) {
  closeAllPP();
  const box = document.getElementById(id); if (!box) return;
  box.classList.add('open'); $('.pp-pop', box).hidden = false; $('.pp-btn', box).setAttribute('aria-expanded', 'true');
  const q = $('.pp-q', box); q.value = ''; ppRender(id); q.focus();
}
function ppClose(id) {
  const box = document.getElementById(id); if (!box) return;
  box.classList.remove('open'); $('.pp-pop', box).hidden = true; $('.pp-btn', box).setAttribute('aria-expanded', 'false');
}
function closeAllPP() { $$('.pp.open').forEach(b => ppClose(b.id)); }
function ppPick(id, i) {
  const it = PP[id]?.items[i]; if (!it || it.hd || it.none) return;
  const target = PP[id].target, st = placeState(target);
  st.station = it.station; st.gaon = it.gaon;
  ppClose(id);
  if (it.gaon) toast(t('pp.picked', { g: it.gaon, s: stName(it.station), d: distName(ST[it.station].dist) }));
  if (target === 'search') {
    Object.assign(S.search, { dist: '', text: '', raw: '' }); S.sel = null; save();
    if (S.view.name === 'results') { render(); window.scrollTo({ top: 0 }); } else go('results');
  } else { save(); render(); }
}

/* ================= seller ads ================= */
const AD_TYPES = [
  { k: 'open', icon: 'mega', en: 'Opening ad', d: 'Full screen when someone opens the app. Plays 5 to 30 seconds and can be skipped after 5.' },
  { k: 'banner', icon: 'eye', en: 'Banner', d: 'A strip on the home page, in search results and between Bites. Always visible, never blocks anyone.' },
  { k: 'featured', icon: 'star', en: 'Featured listing', d: 'Your business shows first, with a ★ Featured tag, when people search your gaon and type.' },
];
const AD_TYPE = Object.fromEntries(AD_TYPES.map(a => [a.k, a]));
const ctaLabel = k => ({ call: 'Call now', wa: 'WhatsApp us', page: 'See our page', chat: 'Send a message' }[k] || 'Call now');
const tomorrowISO = () => new Date(Date.now() + 864e5).toISOString().slice(0, 10);
const whereLabel = (w, b, x) => w === 'station' ? stName(x?.station || b.station) : w === 'district' ? t('s.district', { d: distName(x?.dist || ST[b.station].dist) }) : t('s.allKonkan');
function adPlaceOptions(d, b) {
  const cur = d.where === 'konkan' ? 'konkan' : d.where === 'district' ? 'd:' + (d.dist || ST[b.station].dist) : 's:' + (d.station || b.station);
  const o = (v, l) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`;
  const dists = [...new Set(STATIONS.map(x => x.dist))];
  return o('konkan', t('s.allKonkan')) + `<optgroup label="Whole district">${dists.map(x => o('d:' + x, t('s.district', { d: distName(x) }))).join('')}</optgroup>`
    + dists.map(x => `<optgroup label="${esc(distName(x))}">${STATIONS.filter(y => y.dist === x).map(y => o('s:' + y.k, stName(y.k))).join('')}</optgroup>`).join('');
}
function viewAds() {
  if (!S.user) return gate(t('a.gateLogin'));
  const mine = S.myBiz.filter(b => b.owner === S.user.id);
  if (!mine.length) return `<div class="wrap"><div class="empty" style="margin:28px 0 36px">${ic('mega')}<h3>${t('a.onlyBiz')}</h3><p>${t('n.onlyBizSub')}</p><button class="btn primary" type="button" data-go="list">${ic('plus')}${t('nav.list')}</button></div></div>`;
  const reqs = S.adReqs.filter(r => mine.some(m => m.id === r.bizId));
  // Seller ads open on the start date (owner: 6 months after launch); until then the form is closed (js/ads.js).
  if (!adsOpen()) return `<div class="wrap">
    <div class="pagehead"><h1>${t('a.title')}</h1></div>
    <div class="empty" style="margin:12px 0 22px">${ic('mega')}<h3>${adsOpenNote()}</h3><p>${t('ad.closedS')}</p></div>
    ${reqs.length ? `<div class="panel" style="margin-bottom:36px"><h2>${ic('inbox')}My ad requests</h2>${reqs.map(adReqRow).join('')}</div>` : ''}
  </div>`;
  const d = S.adDraft ||= { bizId: mine[0].id, type: 'open', title: mine[0].name, text: '', photo: null, cta: 'call', where: 'station', days: 7, months: 1, free: false, start: tomorrowISO() };
  const b = getBiz(d.bizId);
  return `<div class="wrap">
    <div class="pagehead"><h1>${t('a.title')}</h1><p>${t('ab.sub')}</p></div>
    <div class="lgrid">
      <form class="panel form" id="adform" novalidate>
        <div class="fsec"><h3><span class="n">1</span>Choose the ad type</h3>
          ${mine.length > 1 ? `<div class="fld"><label for="a-biz">Business</label><select class="inp" id="a-biz">${mine.map(x => `<option value="${esc(x.id)}" ${x.id === d.bizId ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>` : ''}
          <div class="adtypes">${AD_TYPES.filter(a => a.k !== 'open').map(a => `<button type="button" class="adtype" data-adtype="${a.k}" aria-pressed="${d.type === a.k}"><b>${ic(a.icon)}${a.en}</b><small>${a.d}</small></button>`).join('')}</div></div>
        <div class="fsec"><h3><span class="n">2</span>${d.type === 'featured' ? 'Your listing' : 'What the ad says'}</h3>
          ${d.type === 'featured' ? `<p class="fine">A featured ad uses your listing as it is, with its photos, rating and hours. Keep them up to date.</p>` : `
          <div class="fld"><label for="a-title">Headline</label><input class="inp" id="a-title" maxlength="40" value="${esc(d.title)}"><span class="counter" id="ac-title">${d.title.length} / 40</span></div>
          <div class="fld"><label for="a-text">Short message</label><textarea class="inp" id="a-text" maxlength="90" rows="2" placeholder="e.g. Diwali toys and return gifts. Open till 9 pm.">${esc(d.text)}</textarea><span class="counter" id="ac-text">${d.text.length} / 90</span></div>
          <div class="fld"><span class="lbl">Ad photo (optional)</span><div class="photos" id="a-photos">${adPhotoTile(d)}</div><span class="hint">Without a photo, the ad uses your business picture.</span></div>
          <div class="fld"><label for="a-cta">Button on the ad</label><select class="inp" id="a-cta">${adCtaChoices(b).map(k => `<option value="${k}" ${adCta(d, b) === k ? 'selected' : ''}>${ctaLabel(k)}</option>`).join('')}</select>
            ${b.copen ? '' : `<span class="hint">${t('ad.ctaPrivate')}</span>`}</div>`}
        </div>
        <div class="fsec"><h3><span class="n">3</span>Where and how long</h3>
          <div class="fld"><label for="a-where">Show it only in</label><select class="inp" id="a-where">${adPlaceOptions(d, b)}</select>
            <span class="hint">Your ad shows only to people looking at this place: searching there, opening a business there, or living there. Price depends on the place.</span></div>
          <div class="row2">
            <div class="fld"><span class="lbl">${t('ab.for')}</span><div class="filters">${AD_MONTHS.map(n => `<button type="button" class="chip" data-admonths="${n}" aria-pressed="${!d.free && (d.months || 1) === n}">${n === 1 ? t('ab.month1') : t('ab.months', { n })}</button>`).join('')}<button type="button" class="chip" data-adfree="1" aria-pressed="${!!d.free}">${ic('star')}${t('ab.freeChip')}</button></div></div>
            <div class="fld"><label for="a-start">Start date</label><input class="inp" type="date" id="a-start" value="${esc(d.start)}" min="${tomorrowISO()}"></div>
          </div>
        </div>
        <div class="fsec"><h3><span class="n">4</span>${t('ab.priceH')}</h3><div id="a-price">${adPriceHTML(d)}</div></div>
        <p class="fine">${t('ab.rules')}</p>
        <span class="err" id="a-err" hidden></span>
        ${IN_APP && !d.free ? `<p class="fine">${t('pl.appSoon')}</p>` : `<button class="btn primary block paybtn" type="submit" disabled>${ic('check')}${t('ab.pay')}</button>
        <p class="fine" style="text-align:center">${t('pl.payNote')}</p>`}
      </form>
      <div class="stack side">
        <div class="panel"><h2>${ic('eye')}Preview</h2><div id="a-preview"></div></div>
        <div class="panel"><h2>${ic('inbox')}My ad requests</h2>${reqs.length ? reqs.map(adReqRow).join('') : '<p class="fine">No ad requests yet.</p>'}</div>
      </div>
    </div>
  </div>`;
}
function adPhotoTile(d) {
  return d.photo ? `<div class="ph" style="width:120px"><img src="${d.photo}" alt="Ad photo"><button type="button" data-act="a-rmphoto" aria-label="Remove photo">${ic('x')}</button></div>`
    : `<label class="add" for="a-photo">${ic('camera')}Add<input id="a-photo" type="file" accept="image/*" class="sr"></label>`;
}
function adPreviewHTML(d) {
  const b = getBiz(d.bizId);
  if (d.type === 'open') return `<div class="mphone"><div class="top"><span>Sponsored · ${esc(b.name)}</span><span>0:05 / 0:15</span></div>
      <div class="art">${d.photo ? `<img src="${d.photo}" alt="">` : cover(b, 240)}</div><h4>${esc(d.title || b.name)}</h4><p>${esc(d.text || 'Your short message shows here.')}</p>
      <div class="row"><span>${ctaLabel(adCta(d, b))}</span><span class="sk">Skip ad ⏭</span></div></div>
      <button type="button" class="btn ghost sm block" data-act="ad-play" style="margin-top:12px">${ic('eye')}Play full-screen preview</button>`;
  if (d.type === 'banner') return `<div class="adbar" style="margin-top:0"><span class="adtag">AD</span><div><b>${esc(d.title || b.name)}</b><br><span>${esc(d.text || 'Your short message shows here.')}</span></div><span class="btn sm ghost">${ctaLabel(adCta(d, b))}</span></div><p class="fine" style="margin-top:8px">Shows on the home page, in search results and between Bites.</p>`;
  return resultCard({ ...b, featured: true, _n: '★', _d: .4 }, 0).replace(/data-(open|call|wa|card)="[^"]*"/g, 'data-preview="1"') + '<p class="fine" style="margin-top:8px">Shows first in search results for your gaon and business type.</p>';
}
function drawAdPreview() { const el = $('#a-preview'); if (el && S.adDraft) el.innerHTML = adPreviewHTML(S.adDraft); }
afterRender.ads = () => { drawAdPreview(); adQuoteLoad(); payAfterRender(); };
function readAdDraft() {
  const d = S.adDraft; if (!d || !$('#adform')) return;
  if ($('#a-title')) d.title = $('#a-title').value;
  if ($('#a-text')) d.text = $('#a-text').value;
  if ($('#a-cta')) d.cta = $('#a-cta').value;
  if ($('#a-start')) d.start = $('#a-start').value;
  const w = $('#a-where')?.value;
  if (w) { d.where = w === 'konkan' ? 'konkan' : w.startsWith('d:') ? 'district' : 'station'; d.dist = w.startsWith('d:') ? w.slice(2) : ''; d.station = w.startsWith('s:') ? w.slice(2) : ''; }
}
function adReqRow(r) {
  const b = getBiz(r.bizId);
  return `<div class="areq"><span class="av ctone" style="border-radius:10px;${catVars(b.cat)}">${ic(AD_TYPE[r.type].icon)}</span>
    <div style="flex:1;min-width:0"><b>${AD_TYPE[r.type].en}</b>${r.type !== 'featured' ? ` · ${esc(r.title)}` : ''}
      <div class="fine">${r.days === 1 ? '1 day' : r.days % 30 === 0 ? (r.days === 30 ? t('ab.month1') : t('ab.months', { n: r.days / 30 })) : r.days + ' days'} from ${fmtDate(new Date(r.start).getTime())} · ${esc(whereLabel(r.where, b, r))}${r.price ? ' · ' + inr(r.price) : ''}</div>
      <div style="margin-top:4px">${adReqState(r)}</div>
      <div class="acts">${r.type === 'open' ? `<button type="button" class="btn ghost xs" data-adplay="${esc(r.id)}">${ic('eye')}Preview</button>` : ''}</div>
    </div></div>`;
}
function playSellerAd(x) {
  const b = getBiz(x.bizId);
  showAd({ biz: b.name, title: x.title || b.name, text: x.text || '', art: x.photo ? `<img src="${x.photo}" alt="">` : cover(b, 246), cta: ctaLabel(adCta(x, b)) });
}
function readImage(file, max, cb) {
  if (!file || !file.type.startsWith('image/')) return;
  const fr = new FileReader();
  fr.onload = () => {
    const img = new Image();
    img.onload = () => {
      const sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      cb(c.toDataURL('image/jpeg', .72));
    };
    img.src = fr.result;
  };
  fr.readAsDataURL(file);
}
function openPlusSheet() {
  openModal(`<h2>${t('nav.add')}</h2><div class="sheet">
    <button type="button" data-bpost="1"><span class="av ctone" style="--c:#A21CAF">${ic('msg')}</span><span><b>${t('bt.post')}</b><small>${t('bt.rule')}</small></span></button>
    <button type="button" data-jpost="1"><span class="av ctone" style="--c:#0F766E">${ic('brief')}</span><span><b>${t('jb.post')}</b><small>${t('jb.boxS')}</small></span></button>
    <button type="button" data-go="list"><span class="av ctone" style="--c:#C2410C">${ic('store')}</span><span><b>${t('nav.list')}</b><small>${t('p.list')}</small></span></button>
    <button type="button" data-spadd="1"><span class="av ctone" style="--c:#27704A">${ic('temple')}</span><span><b>${t('sp.add')}</b><small>${t('sp.addS')}</small></span></button>
    ${S.isWriter ? `<button type="button" data-go="post"><span class="av ctone" style="--c:#C2410C">${ic('news')}</span><span><b>${t('n.post')}</b><small>${t('p.news')}</small></span></button>` : ''}
    <button type="button" data-go="ads"><span class="av ctone" style="--c:#DB7C00">${ic('mega')}</span><span><b>${t('a.title')}</b><small>${adsOpen() ? t('p.ads') : adsOpenNote()}</small></span></button>
  </div>`);
}

/* ================= App guide (owner, 21-22 Nov 2026; docs/designs/app-intro-plan.md) ================= */
// The first time the Android app opens: 5 steps, each rings a button with a bouncing arrow; then "which town?"
// (saved as kb.myTown: News opens on that area, the bus search starts there, own Katta posts get that town);
// then today's poll is ringed. Shows once (kb.guideDone); "कसे वापरावे" in Katta's top row opens it again.
//   step 1..5 --पुढे--> town card --ठीक आहे/नंतर--> poll ring --> done      वगळा / Back at any point --> done
const GUIDE = [
  [['#tabs [data-go="bites"]'], 'कट्टा 💬', 'आपल्या मराठी माणसांचा कट्टा. मनातलं बोला, प्रश्न विचारा, एकमेकांना मदत करा.<br><small>बातम्या आणि चॅट खालच्या पट्टीत आहेत.</small>',
    'Katta 💬', 'The Konkani people\'s katta. Say what is on your mind, ask questions, help each other.<br><small>News and Chats are in the bar below.</small>'],
  [['#tabs .trav'], 'प्रवास 🚌', 'कुठे जायचंय? गावाचं नाव टाका, त्या मार्गावरच्या सगळ्या एसटी बस दिसतील. शेजारच्या बटणावर रेल्वेच्या गाड्या.',
    'Travel 🚌', 'ST buses, trains and cabs in one place. Type a place and see every ST bus on that route.'],
  [['#tabs [data-go="home"]'], 'शोधा 🔍', 'दुकानं, सेवा, होमस्टे आणि फिरायला जाण्यासारखी ठिकाणं, सगळं इथे.', 'Explore 🔍', 'Shops, services, homestays and places to visit, all here.'],
  [['header .hadd'], 'जोडा ➕', 'तुमची पोस्ट, नोकरी, व्यवसाय किंवा एखादं ठिकाण टाका. सगळं मोफत.', 'Add ➕', 'Add your post, a job, your business or a place. All free.'],
  [['header [data-act="login"]'], 'लॉगिन 🔑', 'फक्त Gmail वर एक टॅप. पासवर्ड लक्षात ठेवायची गरज नाही!', 'Log in 🔑', 'Just one tap with Gmail. No password to remember!'],
];
const guideEl = sel => [...document.querySelectorAll(sel)].find(e => e.offsetParent && e.getBoundingClientRect().width);
let guideAt = null; // what is on screen: a step number, 'town' or 'poll' (redrawn on resize)
function guideClose() { document.getElementById('kguide')?.remove(); guideAt = null; store.set('guideDone', 1); }
// Dark all round the rect, an orange ring on each element, an arrow and a card on the side with more room.
function guideDraw(els, title, text, foot) {
  document.getElementById('kguide')?.remove();
  const pad = 6, rs = els.map(e => e.getBoundingClientRect()), g = document.createElement('div');
  g.id = 'kguide';
  let html = '', card = 'top:30%';
  if (rs.length) {
    const L = Math.min(...rs.map(r => r.left)) - pad, T = Math.min(...rs.map(r => r.top)) - pad, R = Math.max(...rs.map(r => r.right)) + pad, B = Math.max(...rs.map(r => r.bottom)) + pad;
    const below = innerHeight - B > T; // more room under the ring than over it
    html = `<div class="kg-dim" style="left:0;right:0;top:0;height:${Math.max(T, 0)}px"></div><div class="kg-dim" style="left:0;right:0;top:${B}px;bottom:0"></div>
      <div class="kg-dim" style="left:0;width:${Math.max(L, 0)}px;top:${T}px;height:${B - T}px"></div><div class="kg-dim" style="left:${R}px;right:0;top:${T}px;height:${B - T}px"></div>`
      + rs.map(r => `<div class="kg-ring" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + 2 * pad}px;height:${r.height + 2 * pad}px"></div>`).join('')
      + `<div class="kg-arrow ${below ? 'up' : 'down'}" style="left:${Math.min(Math.max((L + R) / 2, 30), innerWidth - 30)}px;${below ? `top:${B + 8}px` : `bottom:${innerHeight - T + 8}px`}"></div>`;
    card = below ? `top:${Math.min(B + 84, innerHeight - 220)}px` : `bottom:${Math.min(innerHeight - T + 84, innerHeight - 220)}px`;
  } else html = '<div class="kg-dim" style="inset:0"></div>';
  g.innerHTML = html + `<div class="kg-card" role="dialog" aria-modal="true" style="${card}"><b>${title}</b><p>${text}</p>${foot}</div>`;
  g.addEventListener('click', guideClick);
  document.body.appendChild(g);
  g.querySelector('.btn.primary')?.focus();
}
function kcGuide(i = 0) {
  const steps = GUIDE.filter(s => s[0].some(guideEl)), mr = S.lang === 'mr';
  if (i >= steps.length) return guideTown();
  guideAt = i;
  const [sels, tMr, dMr, tEn, dEn] = steps[i], last = i === steps.length - 1;
  guideDraw(sels.map(guideEl).filter(Boolean), mr ? tMr : tEn, mr ? dMr : dEn,
    `<div class="kg-row"><span>${i + 1}/${steps.length}</span>${last ? '' : `<button type="button" class="btn ghost sm" data-kg="skip">${mr ? 'वगळा' : 'Skip'}</button>`}
     <button type="button" class="btn primary sm" data-kg="next" data-i="${i + 1}">${last ? (mr ? 'सुरू करा' : 'Start') : (mr ? 'पुढे' : 'Next')}</button></div>`);
}
function guideTown() {
  guideAt = 'town';
  const mr = S.lang === 'mr';
  guideDraw([], mr ? 'तुमचं गाव कोणतं? 🏡' : 'Which is your town? 🏡',
    mr ? 'तुमचं गाव किंवा जवळचं शहर निवडा. तुमच्या भागातल्या बातम्या आणि बसच्या वेळा पटकन मिळतील.' : 'Choose your town or the nearest one. You get your area\'s news and bus times faster.',
    `<select class="inp" id="kg-town" style="width:100%;margin-bottom:12px"><option value="">${mr ? 'निवडा' : 'Choose'}</option>${stationOptions(store.get('myTown', ''))}</select>
     <div class="kg-row"><span></span><button type="button" class="btn ghost sm" data-kg="later">${mr ? 'नंतर' : 'Later'}</button><button type="button" class="btn primary sm" data-kg="town">${mr ? 'ठीक आहे' : 'OK'}</button></div>`);
}
function guidePoll() {
  const poll = [...document.querySelectorAll('#view .bite')].find(b => b.querySelector('[data-bvote]') && b.offsetParent);
  if (!poll || S.view.name !== 'bites') return guideClose();
  guideAt = 'poll';
  poll.scrollIntoView({ block: 'start' });
  window.scrollBy(0, -90);
  const mr = S.lang === 'mr';
  setTimeout(() => guideAt === 'poll' && guideDraw([poll], mr ? 'आजचा पोल 📊' : 'Today\'s poll 📊', mr ? 'एक टॅप करून तुमचं मत द्या 👇' : 'Tap once to give your vote 👇',
    `<div class="kg-row"><span></span><button type="button" class="btn primary sm" data-kg="done">${mr ? 'ठीक आहे' : 'OK'}</button></div>`), 350);
}
function guideClick(e) {
  const b = e.target.closest('[data-kg]');
  if (!b || b.disabled) return;
  e.stopPropagation();
  b.disabled = true; // a quick second tap must not skip a step
  const k = b.dataset.kg;
  if (k === 'next') kcGuide(+b.dataset.i);
  else if (k === 'town') {
    const t = document.getElementById('kg-town')?.value;
    if (t) { store.set('myTown', t); if (!S.newsPlace?.station) { S.newsPlace = { station: t, gaon: '' }; save(); } }
    guidePoll();
  } else if (k === 'later') guidePoll();
  else guideClose(); // skip, done
}
window.addEventListener('popstate', () => { if (guideAt === -1) guideAt = null; else if (guideAt !== null) guideClose(); }); // Back closes it, never stuck
window.addEventListener('resize', () => { if (typeof guideAt === 'number') kcGuide(guideAt); else if (guideAt === 'poll') guidePoll(); });
function kcGuideFirst() {
  if (!IN_APP || store.get('guideDone', 0) || guideAt !== null) return;
  guideAt = -1; // waiting to start
  setTimeout(() => { if (S.view.name === 'bites' && !locked() && $('#modal').hidden) kcGuide(0); else guideAt = null; }, 1500);
}

/* ================= Supabase: real data ================= */
// Logins and the Android app only work on the main address, so www goes there (Cloudflare should also redirect it).
if (location.hostname === 'www.maharashtra-connect.example') location.replace('https://maharashtra-connect.example' + location.pathname + location.search + location.hash);
// The publishable key is meant to be in the page. The database's row-level security protects the data.
// Google AdSense. The publisher ID comes from the google-adsense-account tag in <head>; slot is the number of a
// "Display ad" unit made in AdSense (Ads → By ad unit). With either empty, no Google ads are shown.
const GOOGLE_ADS = { client: document.querySelector('meta[name="google-adsense-account"]')?.content.trim() || '', slot: '2105857880' }; // ad unit "Maharashtra Connect"
if (GOOGLE_ADS.client && (!IN_APP || APP_WEB_ADS)) { // in the app only when its WebView is registered with Google
  const js = document.createElement('script');
  js.async = true; js.crossOrigin = 'anonymous';
  js.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(GOOGLE_ADS.client);
  document.head.appendChild(js);
}
// AdSense rules followed here: ads only on pages people come to read (not sign-in, forms, account or messages),
// never inside the opening ad or other pop-ups, and a new ad only when a page is opened (never on a redraw).
// Not the news screens: their news is written automatically and nobody reviews it (RFD 004, D17 fix 1).
const GAD_VIEWS = ['home', 'results', 'biz', 'place', 'places', 'special'];
let gadFor = '';
function placeGoogleAd() {
  const box = $('#gad'); if (!box) return;
  const tok = viewToken(S.view.name, S.view.p || {});
  const pol = adPolicy(); // a subscriber with a seller banner on this page gets no second ad (js/ads.js)
  if (!GOOGLE_ADS.client || (IN_APP && !APP_WEB_ADS) || !GOOGLE_ADS.slot || !pol.externalAllowed || !$('#ad').hidden || (pol.bodySlots < 2 && $('#view .adbar[data-adid]'))) {
    if (gadFor) { box.hidden = true; box.innerHTML = ''; gadFor = ''; }
    return;
  }
  if (gadFor === tok) return;
  gadFor = tok;
  box.innerHTML = `<span class="gad-label">Advertisement</span><ins class="adsbygoogle" data-ad-client="${esc(GOOGLE_ADS.client)}" data-ad-slot="${esc(GOOGLE_ADS.slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
  box.hidden = false;
  try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* ad blockers */ }
}
const CONFIG = { url: 'https://YOUR_SUPABASE_PROJECT_REF.supabase.co', key: 'YOUR_SUPABASE_PUBLISHABLE_KEY' };
// Google's hotel and restaurant lists on a hotel or restaurant search (js/gplace.js). Empty = off: no card, no Google script, no request.
// To turn it on, follow docs/designs/google-hotels-search.md: a browser key limited to this site and to two Google APIs.
// On since 22 Nov 2026: the owner's browser key (public by design; Google Cloud limits it to maharashtra-connect.example and to Maps JavaScript API + Places UI Kit).
const GPLACES_KEY = 'YOUR_GOOGLE_API_KEY';
// Bot check (Cloudflare Turnstile) on email sign-up, log-in, password reset and "send the link again". Empty = off.
// To turn it on, do both together (docs/security/SECURITY.md), or email logins fail: make a Turnstile widget for
// maharashtra-connect.example in Cloudflare and put its site key here; in Supabase > Authentication > Attack Protection,
// turn on CAPTCHA with provider Turnstile and the widget's secret key. Gmail sign-in is not affected.
const TURNSTILE_SITE_KEY = '';
let turnstileLoad = null;
// A one-use bot-check token for the next sign-in call (shown in #a-captcha only if Cloudflare is unsure), or
// undefined while the check is off.
async function captchaToken() {
  if (!TURNSTILE_SITE_KEY) return undefined;
  turnstileLoad ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true;
    s.onload = ok; s.onerror = () => { turnstileLoad = null; fail(new Error('captcha')); };
    document.head.appendChild(s);
  });
  await turnstileLoad;
  const box = $('#a-captcha'); if (!box) throw new Error('captcha');
  box.innerHTML = '';
  return new Promise((ok, fail) => window.turnstile.render(box, { sitekey: TURNSTILE_SITE_KEY, appearance: 'interaction-only',
    callback: ok, 'error-callback': () => fail(new Error('captcha')), 'expired-callback': () => fail(new Error('captcha')) }));
}
const CAPTCHA_FAILED = 'Could not check that you are a person. Check your internet and try again.';
const sb = window.supabase?.createClient
  ? window.supabase.createClient(CONFIG.url, CONFIG.key, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
const CACHE = { ready: false, failed: false, settings: {}, ads: [], biz: [], ratings: {}, news: [], reviews: {}, sellerAt: 0, enqAt: 0 };
const SEEN = new Set(store.get('seen', []));
const BIZ_COLS = 'id,owner_id,name,category,subcategory,search_words,rate_min,rate_max,rate_unit,offer,contact_person,contact_open,station_key,gaon,pincode,address,lat,lng,open_time,close_time,open_24h,weekly_holiday,photos,featured_until,status,created_at';
const NEWS_COLS = 'id,business_id,author_id,kind,title,summary,body,photo_url,scope,station_key,gaon,likes,created_at';
// news with the newspaper it came from (automatic news, migration 0046); without it if the database is older
const newsWithSource = async q => { const r = await q(NEWS_COLS + ',source_url,source_name'); return r.error ? q(NEWS_COLS) : r; };
const ENQ_COLS = 'id,business_id,buyer_id,message,reply,reply_kind,created_at,replied_at,buyer:profiles!enquiries_buyer_id_fkey(full_name,gaon)';
const AD_TYPE_DB = { open: 'opening', banner: 'banner', featured: 'featured' };
const AD_BTN_DB = { call: 'call', wa: 'whatsapp', page: 'page', chat: 'chat' };

/* ---------- running ads ---------- */
const AD_SEED = Math.random(); // one pick per visit, so banners don't change on every click
const todayIST = () => new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10);
function adRunning(a) {
  const end = new Date(Date.parse(a.start) + a.days * 864e5).toISOString().slice(0, 10);
  return a.start <= todayIST() && todayIST() < end;
}
// Where the visitor is looking: the business page they are on, else the place they searched, else their own area.
function visitorPlace() {
  const b = S.view.name === 'biz' && getBiz(S.view.p.id);
  const st = (b && b.station) || S.search.station || (!S.search.dist && S.user?.station) || '';
  return { st, dist: st ? ST[st]?.dist || '' : S.search.dist || '' };
}
// An ad shows only in the place the seller chose (and pays for): that station, that district, or all Konkan.
// If we don't know where the visitor is looking, only all-Konkan ads show.
function adReaches(a) {
  if (!getBiz(a.bizId)) return false;
  if (a.where === 'konkan') return true;
  const p = visitorPlace();
  if (a.where === 'district') return !!p.dist && a.dist === p.dist;
  return !!p.st && a.station === p.st;
}
// Featured ads put a listing first only in the place the ad is for (admin's own "feature" works everywhere).
// Seller ads follow adPolicy() (js/ads.js): none before the start date, none for a subscribed seller.
function markFeatured() {
  const paid = adPolicy().internalAllowed;
  CACHE.biz.forEach(x => {
    x.featAd = paid && !x.adminFeatured ? CACHE.ads.find(a => a.type === 'featured' && a.bizId === x.id && adReaches(a))?.id || '' : ''; // a paid feature is an ad (counted, "Ad" tag)
    x.featured = x.adminFeatured || !!x.featAd;
  });
}
function pickAd(type) {
  if (!adPolicy().internalAllowed) return null;
  let l = CACHE.ads.filter(a => a.type === type && adReaches(a));
  const [fy] = fyRank(l, fyAd); if (fy.length) l = fy; // own ads only: one that matches recent searches wins
  return l.length ? l[Math.floor(AD_SEED * l.length)] : null;
}
function bannerHTML(where) {
  const a = pickAd('banner'), b = a && getBiz(a.bizId), mt = where === 'results' ? ' style="margin-top:4px"' : '';
  if (!b && !adPolicy().houseAllowed) return '';
  // Before the start date the house cards say when seller ads open (the ad form is closed until then).
  const when = adsOpen() ? '' : adsOpenNote();
  if (!b) return where === 'results'
    ? `<div class="adbar house"${mt} role="complementary" aria-label="Advertisement"><span class="adtag">AD</span><div><b>${t('ad.hResT')}</b><br><span>${when ? t('ad.hResS', { when }) : 'Sellers can show their business at the top of these results. Create an ad from your dashboard.'}</span></div></div>`
    : `<div class="adbar house" role="complementary" aria-label="Advertisement"><span class="adtag">AD</span><div><b>${t('bt.houseT')}</b><br><span>${when ? t('ad.hHomeS', { when }) : 'List it free on Maharashtra Connect, or create an ad from your dashboard.'}</span></div><button type="button" class="btn sm ghost" data-go="list">${t('nav.list')}</button></div>`;
  return `<div class="adbar"${mt} role="complementary" aria-label="Advertisement" data-adid="${esc(a.id)}"><span class="adtag">AD</span>${a.photo ? `<img class="adimg" src="${esc(a.photo)}" alt="">` : ''}<div><b>${esc(a.title || b.name)}</b><br><span>${esc(a.text || `${bizType(b)} · ${b.gaon}, ${stName(b.station)}`)}</span></div><button type="button" class="btn sm ghost" data-adgo="${esc(a.id)}">${ctaLabel(adCta(a, b))}</button><button type="button" class="adrep" data-adreport="${esc(a.id)}">${t('ab.repLink')}</button></div>`;
}
function adGo(id) {
  const a = CACHE.ads.find(x => x.id === id), b = a && getBiz(a.bizId); if (!b) return;
  const k = adCta(a, b); // never Call or WhatsApp when the seller keeps the number private (js/ads.js)
  hideAd('cta', () => {
    if (k === 'page') { go('biz', { id: b.id }); return; }
    if (k === 'chat') { openChatWith(b.id); return; }
    safetyGate(() => contactGo(b, k === 'wa' ? 'wa' : 'call'));
  });
}
let openingDone = false;
// The opening ad plays at most 3 times a day on one phone or computer, at least an hour apart,
// not every time the page is refreshed (India date).
const OPEN_AD = { perDay: 3, gapMs: 36e5 };
function openingAdDue() {
  const day = todayIST(), seen = store.get('openAd', null);
  const n = seen && seen.day === day ? seen.n : 0;
  if (n >= OPEN_AD.perDay || (seen && Date.now() - seen.at < OPEN_AD.gapMs)) return false;
  store.set('openAd', { day, n: n + 1, at: Date.now() });
  return true;
}
// The owner turns the opening ad on or off in admin.exe (site_settings.opening_ad):
// 'off' never, 'paid' only a seller's live paid ad (the "Your ad can be here" house ad is paused), 'all' also the house ad.
function showOpeningAd() {
  if (openingDone) return;
  if (!CACHE.ready && !CACHE.failed) return; // wait for the data (loadPublic calls this again)
  openingDone = true;
  // No pop-up before the start date, for subscribers, or once the person has tapped, typed or scrolled (js/ads.js).
  if (!adPolicy().popupAllowed) { placeGoogleAd(); return; }
  const mode = CACHE.settings.opening_ad || 'paid';
  const a = mode === 'off' ? null : pickAd('open'), b = a && getBiz(a.bizId);
  if ((!b && mode !== 'all') || !openingAdDue()) { placeGoogleAd(); return; }
  if (!b) { showAd(); return; }
  showAd({ live: a.id, biz: b.name, title: a.title || b.name, text: a.text || '', art: a.photo ? `<img src="${esc(a.photo)}" alt="">` : cover(b, 246), cta: ctaLabel(adCta(a, b)) });
}
function shareBiz(id) {
  const b = getBiz(id); if (!b) return;
  logEvent(b.id, 'share');
  const url = location.origin + '/biz/' + b.id + '?src=wa'; // counted as a WhatsApp visit (js/ads.js)
  const text = `${b.name}, ${bizType(b)} in ${b.gaon}, ${stName(b.station)}. Found on Maharashtra Connect:`;
  if (navigator.share) { navigator.share({ title: b.name, text, url }).catch(() => {}); return; }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank', 'noopener');
}

const fromBiz = r => ({
  id: r.id, demo: false, owner: r.owner_id, name: r.name, cat: catKey(r.category), sub: r.subcategory || '', words: r.search_words || '',
  rateMin: r.rate_min || null, rateMax: r.rate_max || null, rateUnit: r.rate_unit || '', offer: r.offer || '', contact: r.contact_person,
  copen: r.contact_open !== false, station: r.station_key, gaon: r.gaon, pin: r.pincode, address: r.address || '',
  lat: r.lat, lng: r.lng, open: (r.open_time || '09:00').slice(0, 5), close: (r.close_time || '21:00').slice(0, 5), allDay: !!r.open_24h,
  closedDay: r.weekly_holiday ?? null, photos: r.photos || [], featured: !!r.featured_until && Date.parse(r.featured_until) > Date.now(),
  status: r.status, createdAt: Date.parse(r.created_at), reviews: [],
});
const fromNews = r => ({ id: r.id, bizId: r.business_id, by: r.author_id, kind: r.kind, title: r.title, short: r.summary || '', text: r.body, likes: r.likes || 0, photo: r.photo_url, scope: r.scope, station: r.station_key || '', gaon: r.gaon || '', at: Date.parse(r.created_at),
  src: /^https?:\/\//.test(r.source_url || '') ? r.source_url : '', srcName: r.source_name || '' });
const fromEnq = r => ({ id: r.id, bizId: r.business_id, fromId: r.buyer_id, fromName: r.buyer?.full_name || 'Buyer', fromPlace: r.buyer?.gaon || '', text: r.message, at: Date.parse(r.created_at), reply: r.reply, status: r.reply_kind, replyAt: r.replied_at ? Date.parse(r.replied_at) : null, seen: SEEN.has(r.id) });
const fromAd = r => ({ id: r.id, bizId: r.business_id, type: { opening: 'open', banner: 'banner', featured: 'featured' }[r.ad_type], title: r.headline || '', text: r.message || '', photo: r.photo_url, cta: { whatsapp: 'wa', page: 'page', chat: 'chat' }[r.button] || 'call', where: r.area, station: r.target_station || '', dist: r.target_district || '', days: r.days, start: r.start_date, at: Date.parse(r.created_at), status: r.status, price: r.price_paise || 0, freeWeek: !!r.free_week, note: r.note || '' });

function niceError(e) {
  const m = String(e?.message || e?.error_description || e || '');
  if (/businesses_no_prices/.test(m)) return 'Prices are not allowed on Maharashtra Connect. Remove the price and try again.';
  if (/listing_items_no_prices/.test(m)) return 'Put rates in the Rate boxes of an item, not in its name or line.';
  if (/reports_one_open/.test(m)) return 'You have already reported this. The admin will check it.';
  if (/listing_delete_requests_one_pending/.test(m)) return 'You already asked to delete this listing. The admin will check it.';
  if (/^(You can have up to \d+ listings|A listing can have up to|You can send 20 reports)/.test(m)) return m; // the database's own words (0033)
  if (/3 news a day/.test(m)) return 'You can post 3 news a day. Please try again tomorrow.';
  if (/profiles_username_key|duplicate key value.*username/i.test(m)) return 'That username is already taken. Please choose another one.';
  if (/deletion_requests_one_pending/.test(m)) return 'You already have a deletion request waiting for approval.';
  if (/row-level security|permission denied|JWT/i.test(m)) return 'You are not allowed to do that. Please log in again and retry.';
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return 'No internet connection. Please check your network and try again.';
  if (/rate limit|too many/i.test(m)) return 'Too many tries. Please wait a few minutes and try again.';
  if (/provider is not enabled|Unsupported provider/i.test(m)) return 'Google login is not switched on yet. Please use email for now.';
  if (/different from the old/i.test(m)) return 'Please choose a password different from your old one.';
  if (/Invalid login credentials/i.test(m)) return 'Email or password is wrong. New here? Tap New account above.';
  if (/already registered|already been registered/i.test(m)) return 'This email already has an account. Tap Log in above.';
  if (/Email not confirmed/i.test(m)) return 'Please confirm your email first: open the link we sent you (check Spam too).';
  if (/link is invalid|has expired|otp_expired/i.test(m)) return 'This confirmation link has expired. Log in with your email and password to get a new one.';
  if (/Password should|weak password|weak_password/i.test(m)) return 'Choose a longer password: at least 6 letters or numbers.';
  if (/Signups not allowed|signups are disabled|logins are disabled/i.test(m)) return 'Email login is switched off right now. Please use Continue with Google.';
  return 'Something went wrong. ' + m;
}
function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = label || 'Please wait…'; }
  else { btn.disabled = false; if (btn.dataset.label) btn.innerHTML = btn.dataset.label; }
}
const ensureDb = () => { if (sb) return true; toast('Cannot reach Maharashtra Connect right now. Please check your internet and refresh.'); return false; };

/* ---------- loading ---------- */
async function loadPublic() {
  if (!sb) { CACHE.failed = true; render(); return; }
  try {
    const names = loadItemNames().catch(() => {}); // item names for the search (js/items.js); never stops the listings
    const [b, r, n, g, ads, set, sp] = await Promise.all([
      sb.from('businesses').select(BIZ_COLS).eq('status', 'live').order('created_at', { ascending: false }).limit(5000),
      sb.from('business_rating_summary').select('business_id,avg_stars,ratings'),
      newsWithSource(c => sb.from('news').select(c).eq('hidden', false).order('created_at', { ascending: false }).limit(300)),
      sb.from('gaons').select('station_key,name,pincode,lat,lng,coastal').not('added_by', 'is', null),
      sb.from('ad_requests').select('id,business_id,ad_type,headline,message,photo_url,button,area,target_station,target_district,days,start_date,status,created_at').eq('status', 'live'),
      sb.from('site_settings').select('key,value'),
      sb.from('home_specials').select('id,title_en,title_mr,line_en,line_mr,start_date,end_date,area,target_station,target_district,categories,listings,created_at'),
    ]);
    for (const x of [b, r, n, g]) if (x.error) throw x.error;
    CACHE.biz = b.data.map(fromBiz);
    // A missing ads list should never stop the businesses from showing.
    CACHE.ads = ads.error ? [] : ads.data.map(fromAd).filter(adRunning);
    CACHE.settings = Object.fromEntries((set.data || []).map(x => [x.key, x.value])); // changed by the owner in admin.exe
    CACHE.specials = sp.error ? [] : sp.data.map(fromSpecial); // the owner's seasonal box (js/ads.js)
    CACHE.biz.forEach(x => { x.adminFeatured = x.featured; });
    CACHE.ratings = Object.fromEntries(r.data.map(x => [x.business_id, { avg: Number(x.avg_stars), n: x.ratings }]));
    CACHE.news = n.data.map(fromNews);
    mergeGaons(g.data);
    await names;
    CACHE.ready = true; CACHE.failed = false;
  } catch (e) { console.error(e); CACHE.failed = true; }
  render();
}
// Real gaon locations from OpenStreetMap and Wikidata (website/gaons.json, built by data/build_gaons.py).
// A gaon we already list gets its exact position; the rest are added after it, marked `extra`.
function mergeGaonFile(doc) {
  Object.entries(doc?.stations || {}).forEach(([k, rows]) => {
    const st = ST[k]; if (!st) return;
    rows.forEach(([name, lat, lng, mr, pin]) => {
      const g = st.gaons.find(x => x.name.toLowerCase() === name.toLowerCase());
      if (g) Object.assign(g, { lat, lng, mr: mr || g.mr || '', pin: pin || g.pin || '' });
      else st.gaons.push({ name, lat, lng, mr: mr || '', pin: pin || '', coast: false, extra: true });
    });
  });
}
// Gaons added by sellers become searchable for everyone.
function mergeGaons(rows) {
  rows.forEach(r => {
    const st = ST[r.station_key];
    if (st && r.lat != null && !st.gaons.some(x => x.name.toLowerCase() === r.name.toLowerCase())) st.gaons.push({ name: r.name, lat: r.lat, lng: r.lng, coast: !!r.coastal, pin: r.pincode });
  });
}
// Notifications in the Android app: the app gives the page its phone token (KonkanApp.getPushToken); the page saves it,
// with the login when there is one (so chat messages reach this phone). Migration 0043. Not used on the website.
// Since 0051 a save with no login unlinks the phone: the app starting signed out (4 s below) undoes a logout whose
// unlink failed offline, so the last person's chat texts never reach a shared phone.
function saveAppPushToken() {
  const tk = window.KonkanApp?.getPushToken?.();
  if (tk && sb) sb.rpc('save_device_token', { p_token: tk }).then(() => {}, () => {});
}
addEventListener('kc-push-token', saveAppPushToken);
setTimeout(saveAppPushToken, 4000);
async function loadMine() {
  saveAppPushToken();
  if (!S.user) return;
  const uid = S.user.id;
  const [mb, nw, ads, del, rv, wr, nl] = await Promise.all([
    sb.from('businesses').select(BIZ_COLS).eq('owner_id', uid).order('created_at', { ascending: false }),
    sb.from('news').select(NEWS_COLS).eq('author_id', uid).order('created_at', { ascending: false }),
    sb.from('ad_requests').select('*').eq('requested_by', uid).order('created_at', { ascending: false }),
    sb.from('deletion_requests').select('id,reason,status,created_at').eq('user_id', uid).eq('status', 'pending').maybeSingle(),
    sb.from('business_ratings').select('business_id,stars').eq('buyer_id', uid),
    sb.from('news_writers').select('user_id').eq('user_id', uid).maybeSingle(),
    sb.from('news_likes').select('news_id').eq('user_id', uid),
  ]);
  S.isWriter = !!wr.data; // approved by the owner in admin.exe
  S.newsLiked = new Set((nl.data || []).map(x => x.news_id));
  S.myBiz = (mb.data || []).map(fromBiz);
  S.news = (nw.data || []).map(fromNews);
  S.adReqs = (ads.data || []).map(fromAd);
  S.deletion = del.data ? { id: del.data.id, at: Date.parse(del.data.created_at), reason: del.data.reason } : null;
  S.myReviews = (rv.data || []).map(x => ({ bizId: x.business_id, byId: uid, stars: x.stars }));
  await Promise.all([loadEnquiries(), S.myBiz.length || S.user.role === 'seller' ? loadMyListingExtras().catch(() => {}) : null, // listing limit, delete requests (js/items.js)
    loadMyPlan().catch(() => {})]); // the person's own plan and price (js/pay.js)
}
async function loadEnquiries() {
  if (!S.user) return;
  const { data, error } = await sb.from('enquiries').select(ENQ_COLS).order('created_at', { ascending: false }).limit(500);
  if (!error) { S.enquiries = data.map(fromEnq); CACHE.enqAt = Date.now(); }
}
async function loadSeller() {
  const ids = myBizIds(); if (!ids.length) return;
  await loadEnquiries();
  const buyers = [...new Set(S.enquiries.filter(e => ids.includes(e.bizId)).map(e => e.fromId))];
  const [ev, ad, br] = await Promise.all([
    sb.rpc('my_listing_stats'), sb.rpc('my_ad_stats'),
    buyers.length ? sb.from('buyer_ratings').select('business_id,buyer_id,stars').in('buyer_id', buyers) : Promise.resolve({ data: [] }),
  ]);
  // Numbers only: daily totals worked out in the database (migration 0027), never a list of visitors.
  S.statsFailed = !!ev.error;
  S.stats = {};
  (ev.data || []).forEach(x => {
    const s = S.stats[x.business_id] ||= { since: x.since };
    s[x.period] = { views: +x.views, people: +x.people, exact: x.people_exact == null ? null : +x.people_exact, back: +(x.came_back || 0),
      taps: +x.calls + +x.whatsapp, email: +x.email, directions: +x.directions, shares: +x.shares };
  });
  S.adStats = Object.fromEntries((ad.data || []).map(x => [x.ad_id, { views: +x.views, people: +x.people, clicks: +x.clicks, days: +x.days }]));
  S.buyerRatings = {};
  const sums = {};
  (br.data || []).forEach(x => {
    if (ids.includes(x.business_id)) S.buyerRatings[x.buyer_id + ':' + x.business_id] = { stars: x.stars };
    const a = sums[x.buyer_id] ||= [0, 0]; a[0] += x.stars; a[1]++;
  });
  Object.entries(sums).forEach(([k, [s, n]]) => { S.buyerRatings[k] = { stars: (s / n).toFixed(1) }; });
  CACHE.sellerAt = Date.now();
}
async function loadReviews(id) {
  const { data, error } = await sb.from('business_ratings').select('stars,tags,comment,created_at,reviewer_name').eq('business_id', id).order('created_at', { ascending: false }).limit(50);
  CACHE.reviews[id] = error ? [] : data.map(x => ({ name: x.reviewer_name || 'Maharashtra Connect user', stars: x.stars, tags: x.tags || [], text: x.comment || '', at: Date.parse(x.created_at) }));
}
async function refreshRatings() {
  const { data } = await sb.from('business_rating_summary').select('business_id,avg_stars,ratings');
  if (data) CACHE.ratings = Object.fromEntries(data.map(x => [x.business_id, { avg: Number(x.avg_stars), n: x.ratings }]));
}
// One view or tap on a listing (view, call, whatsapp, email, directions, share). The database counts it into daily
// totals, once a day per person for "people", and skips the owner and the admin (migration 0027).
function logEvent(bizId, kind) {
  const b = getBiz(bizId);
  if (!sb || !b || (S.user && b.owner === S.user.id)) return;
  sb.rpc('record_listing_event', { p_business: bizId, p_kind: kind, p_device: deviceId() }).then(() => {}, () => {});
}

/* ---------- photos ---------- */
async function uploadPhoto(src, folder) {
  if (!src || !src.startsWith('data:')) return src;
  const blob = await (await fetch(src)).blob();
  const path = `${S.user.id}/${folder}/${Date.now().toString(36)}-${uid()}.jpg`;
  const { error } = await sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
  if (error) throw error;
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}

/* ---------- login ---------- */
const REDIRECT = () => location.origin + location.pathname + location.search; // /bus?from=&to= comes back after Gmail and email links
function stashAfterLogin(extra = {}) {
  const a = { path: location.pathname, view: S.view.name, p: S.view.p, ...(S.view.name === 'list' && S.draft ? { draft: S.draft } : {}), ...extra }; // the screen's own state: a person's posts, a news story, a listing form
  if (!store.set('after', a) && a.draft) store.set('after', { ...a, draft: { ...a.draft, photos: [], items: (a.draft.items || []).map(x => ({ ...x, photo: '' })) } }); // too big with photos
}
function afterLoginRestore() {
  const a = store.get('after', null); if (!a) return;
  store.set('after', null);
  if (a.draft) S.draft = a.draft;
  if (a.enquiry) S.pendingEnquiry = a.enquiry;
  const back = a.view ? { name: a.view, p: a.p || {} } : a.path ? parsePath(a.path) : a.hash ? parseToken(a.hash) : null; // a.hash: saved before real addresses
  if (back && (viewPath(back.name, back.p) !== location.pathname || JSON.stringify(back.p) !== JSON.stringify(S.view.p))) go(back.name, back.p); else render(); // same address, other state (a person's posts on /katta): go too
}
let googleBusy = 0;
async function startGoogle() {
  if (!ensureDb() || Date.now() - googleBusy < 5000) return; // a 2nd tap makes a new sign-in that breaks the first
  googleBusy = Date.now();
  stashAfterLogin(auth.stash);
  // Inside the Android app Google does not allow sign-in, so it runs in the phone's browser and returns through /app-auth.
  const inApp = !!window.KonkanApp;
  const { data, error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: inApp ? location.origin + '/app-auth' : REDIRECT(), skipBrowserRedirect: inApp, queryParams: { prompt: 'select_account' } } });
  if (error) toast(niceError(error));
  else if (inApp && data?.url) window.KonkanApp.openAuth(data.url);
}
// Wrong passwords on this phone or computer: after 5 for one email, or 10 for any emails, within 15 minutes, email
// log-in waits until 15 minutes after the oldest of them. Supabase also limits tries from one internet address
// (Authentication > Rate Limits), and the bot check (TURNSTILE_SITE_KEY) stops scripts that skip this page.
// Emails are kept only as a short code, so others using the same phone cannot see which ones were tried.
const LOGIN_LIMIT = { perEmail: 5, perDevice: 10, windowMs: 15 * 60e3 };
const loginKey = email => 'e' + [...email.toLowerCase()].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36);
const loginFails = () => {
  const now = Date.now(), all = store.get('loginFails', {}), out = {};
  for (const [k, list] of Object.entries(all && typeof all === 'object' ? all : {})) {
    const recent = (Array.isArray(list) ? list : []).filter(t => now - t < LOGIN_LIMIT.windowMs);
    if (recent.length) out[k] = recent;
  }
  return out;
};
// Milliseconds until this email may try again (0 = now), and how many tries are left before the wait.
function loginWait(email) {
  const all = loginFails(), mine = all[loginKey(email)] || [], any = all['*'] || [];
  const until = mine.length >= LOGIN_LIMIT.perEmail ? mine[mine.length - LOGIN_LIMIT.perEmail] + LOGIN_LIMIT.windowMs
    : any.length >= LOGIN_LIMIT.perDevice ? any[any.length - LOGIN_LIMIT.perDevice] + LOGIN_LIMIT.windowMs : 0;
  return { wait: Math.max(0, until - Date.now()), left: Math.min(LOGIN_LIMIT.perEmail - mine.length, LOGIN_LIMIT.perDevice - any.length) };
}
function loginResult(email, ok) {
  const all = loginFails(), k = loginKey(email);
  if (ok) delete all[k];
  else { all[k] = [...(all[k] || []), Date.now()]; all['*'] = [...(all['*'] || []), Date.now()]; }
  store.set('loginFails', all);
}
const loginWaitMsg = ms => { const m = Math.ceil(ms / 60e3); return `Too many wrong passwords. Try again in ${m} minute${m > 1 ? 's' : ''}, or tap "Forgot password?" below.`; };
// Email + password. A new account gets a confirmation link by email; tapping it brings the person back logged in.
async function startEmail(email, password, btn) {
  if (!ensureDb()) return;
  stashAfterLogin(auth.stash);
  const isNew = auth.mode === 'new';
  const showErr = msg => { store.set('after', null); const e = $('#a-err'); if (e) { e.hidden = false; e.textContent = msg; } };
  if (!isNew) { const { wait } = loginWait(email); if (wait) return showErr(loginWaitMsg(wait)); }
  let captcha;
  try { captcha = await captchaToken(); } catch (e) { return showErr(CAPTCHA_FAILED); }
  busy(btn, true, isNew ? 'Creating account…' : 'Logging in…');
  const { data, error } = isNew
    ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: REDIRECT(), captchaToken: captcha } })
    : await sb.auth.signInWithPassword({ email, password, options: { captchaToken: captcha } });
  busy(btn, false);
  if (error && /Email not confirmed/i.test(error.message)) { auth.step = 'confirm'; auth.prefill.email = email; drawAuth(); return; }
  if (!isNew && error && /Invalid login credentials/i.test(error.message)) {
    loginResult(email, false);
    const { wait, left } = loginWait(email);
    return showErr(wait ? loginWaitMsg(wait) : niceError(error) + (left <= 2 ? ` ${left} ${left > 1 ? 'tries' : 'try'} left, then log-in waits 15 minutes.` : ''));
  }
  if (error) return showErr(niceError(error));
  if (!isNew) loginResult(email, true);
  // Supabase answers a sign-up for an email that already has an account with an empty identities list.
  if (isNew && data.user && Array.isArray(data.user.identities) && !data.user.identities.length) return showErr('This email already has an account. Tap Log in above.');
  // No session: the confirmation email is on its way.
  if (!data.session) { auth.step = 'confirm'; auth.prefill.email = email; drawAuth(); return; }
  // Logged in. onSession() (via onAuthStateChange) loads the profile, or asks for it if this is a new account.
  closeModal();
  if (!isNew) toast('Logged in.');
}
async function sendReset(email, btn) {
  if (!ensureDb()) return;
  let captcha;
  try { captcha = await captchaToken(); } catch (e) { const er = $('#a-err'); er.hidden = false; er.textContent = CAPTCHA_FAILED; return; }
  busy(btn, true, 'Sending…');
  store.set('recovery', Date.now());
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: REDIRECT(), captchaToken: captcha });
  busy(btn, false);
  if (error) { const e = $('#a-err'); e.hidden = false; e.textContent = niceError(error); return; }
  auth.step = 'resetsent'; auth.prefill.email = email; drawAuth();
}
async function setNewPassword(password, btn) {
  busy(btn, true, 'Saving…');
  const { error } = await sb.auth.updateUser({ password });
  busy(btn, false);
  if (error) { const e = $('#a-err'); e.hidden = false; e.textContent = niceError(error); return; }
  closeModal(); toast('Password saved.');
}
// Counts this visit for the admin's Users tab (migration 0058, owner 27 Nov 2026): on login, on page load and when the
// person comes back to the tab or app; at most once per 30 minutes per tab (the database also counts 30-minute visits).
function markOpen() {
  if (!sb || !S.session) return;
  try { if (Date.now() - (+sessionStorage.getItem('kc.open') || 0) < 30 * 6e4) return; sessionStorage.setItem('kc.open', String(Date.now())); } catch (e) {}
  sb.rpc('mark_open').then(() => {}, () => {}); // never in the way: a failure just misses one count
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') markOpen(); });
async function onSession(session) {
  if (S.session?.user?.id !== session?.user?.id) Object.assign(BITE, { following: null, blocks: null, liked: new Set(), list: [], listKey: '' }); // js/katta.js
  if (!session) {
    if (modalLocked) closeModal(true); // logged out (maybe in another tab): the sign-up pop-up has nothing left to do
    chatReset();
    Object.assign(ITEMS, { dels: [], limit: 10 }); Object.assign(PAY, { q: null, rows: {}, status: null, payments: [], at: 0, confirming: null }); S.plan = null;
    if (S.session || S.user) { Object.assign(S, { session: null, user: null, myBiz: [], enquiries: [], news: [], adReqs: [], deletion: null, myReviews: [], stats: {}, adStats: {}, buyerRatings: {}, isWriter: false, newsLiked: new Set() }); render(); }
    return;
  }
  if (S.session?.user?.id === session.user.id && S.user) { S.session = session; return; }
  S.session = session;
  markOpen();
  if (locked()) render(); // the login screen says "Signing you in…" while the account loads
  const u = session.user, provider = u.app_metadata?.provider === 'google' ? 'google' : 'email';
  const [{ data: prof, error: e1 }, { data: priv, error: e2 }, { data: mine }] = await Promise.all([
    sb.from('profiles').select('id,username,full_name,role,station_key,gaon,created_at').eq('id', u.id).maybeSingle(),
    sb.from('profile_private').select('phone,email,pincode').eq('id', u.id).maybeSingle(),
    sb.from('businesses').select(BIZ_COLS).eq('owner_id', u.id).order('created_at', { ascending: false }), // chats and the dashboard need the listings as soon as S.user is set (loadMine loads them again)
  ]);
  // A failed request is not a new account: never show the sign-up form (it would overwrite the real profile).
  if (e1 || e2) {
    AUTH_FAILED = true; S.session = null; S.user = null; render();
    toast('Could not load your account. Check your internet and refresh the page.');
    return;
  }
  if (!prof || !priv) {
    S.user = null;
    // The same person's sign-up form is already open (Chrome sends "signed in" again when the app comes back): keep what they typed.
    if (modalLocked && auth.step === 'profile' && !auth.edit) return;
    render();
    openAuth({ step: 'profile', via: provider, role: prof?.role || store.get('after', null)?.role || 'buyer',
      prefill: { email: priv?.email || u.email, name: prof?.full_name || u.user_metadata?.full_name || u.user_metadata?.name || '', username: prof?.username,
        station: prof?.station_key, gaon: prof?.gaon, phone: priv?.phone, pincode: priv?.pincode } });
    return;
  }
  if (modalLocked) closeModal(true); // finished elsewhere (another tab) or while loading: close the sign-up form
  S.myBiz = (mine || []).map(fromBiz); AUTH_FAILED = false;
  S.user = { id: u.id, name: prof.full_name, username: prof.username, role: prof.role, station: prof.station_key || '', gaon: prof.gaon || '',
    phone: priv.phone || '', email: priv.email || u.email, pincode: priv.pincode, via: provider, createdAt: Date.parse(prof.created_at) };
  useMyArea();
  if (document.querySelector('[data-wall], .lsearch, #guestbar:not([hidden])')) render(); // drawn for a guest: show the app now; the rest of the account loads after
  await loadMine();
  render();
  loadChats().then(() => { chatLive(true); renderKeep(); });
  loadAlerts(); // Katta alerts: the count shows on the Katta tab (js/katta.js)
  afterLoginRestore();
}
// News and search start from the person's own area (profile), once per visit or when they change it.
// They can still choose All Konkan or another place; that choice lasts for the visit.
function useMyArea(force) {
  const st = S.user?.station; if (!st || !ST[st]) return;
  let done = false; try { done = sessionStorage.getItem('kc.area') === st; sessionStorage.setItem('kc.area', st); } catch (e) {}
  if (done && !force) return;
  Object.assign(S.search, { dist: '', station: st, gaon: '' }); S.search.raw = queryText(S.search);
  S.newsPlace = { station: st, gaon: '' };
  save();
}
async function saveProfile(form, btn) {
  const err = msg => { const e = $('#a-err'); e.hidden = false; e.textContent = msg; };
  const v = id => ($('#' + id)?.value || '').trim();
  // Clean the username for people (spaces become _, other symbols go); make one if it is empty or too short.
  const cleanUser = x => String(x || '').toLowerCase().replace(/^@/, '').replace(/\s+/g, '_').replace(/[^a-z0-9_.]/g, '').slice(0, 24).replace(/^[._]+|[._]+$/g, ''); // cut first, so the end is never '.' or '_'
  if (!(auth.edit && S.user?.username) && v('p-user') && cleanUser(v('p-user')).length < 3) return err('Choose a username of at least 3 English letters (a-z), numbers, _ or .');
  let username = (auth.edit && S.user?.username) || cleanUser(v('p-user')) || cleanUser(suggestUsername(v('p-email'), v('p-name'))); // edit: the stored name goes back unchanged
  if (username.length < 3) username = (username || 'user').slice(0, 16) + (100 + Math.floor(Math.random() * 900));
  const phone = v('p-phone').replace(/\D/g, '');
  if (v('p-name').length < 2) return err('Enter your full name.');
  if (!/^[6-9]\d{9}$/.test(phone)) return err('Enter a 10-digit mobile number starting with 6, 7, 8 or 9.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('p-email'))) return err('Enter your Gmail or email ID.');
  if (auth.role === 'seller' && !v('p-st')) return err('Choose your station or taluka.');
  if (auth.role === 'seller' && !v('p-gaon')) return err('Enter your gaon or area.');
  // Only sellers give a pincode (their business's, so it must be in Konkan). Buyers can be from anywhere.
  if (auth.role === 'seller' && !STATE_PIN.test(v('p-pin'))) return err('Enter your 6-digit Maharashtra pincode.');
  if (!S.session) return err('Your login has expired. Close this and log in again.');
  const id = S.session.user.id;
  busy(btn, true, 'Saving…');
  try {
    const r1 = await sb.from('profiles').upsert({ id, username, full_name: v('p-name'), role: auth.role, station_key: (auth.role === 'seller' ? v('p-st') : v('p-area')) || null, gaon: (auth.role === 'seller' && v('p-gaon')) || null }, { onConflict: 'id' });
    if (r1.error) throw r1.error;
    const r2 = await sb.from('profile_private').upsert({ id, phone, email: v('p-email'), pincode: v('p-pin') || null }, { onConflict: 'id' });
    if (r2.error) throw r2.error;
  } catch (e) {
    busy(btn, false);
    if (/profiles_username_key|duplicate key value.*username/i.test(e?.message || '')) {
      const alt = username.slice(0, 20) + (100 + Math.floor(Math.random() * 900));
      $('#p-user').value = alt;
      return err(`That username is already taken. We suggest @${alt}. Tap ${auth.edit ? 'Save changes' : 'Create account'} again.`);
    }
    return err(niceError(e));
  }
  busy(btn, false);
  const role = auth.role, edit = auth.edit, cat = $('#p-cat')?.value || '';
  closeModal(true);
  S.session = null; // force a fresh profile load
  await onSession((await sb.auth.getSession()).data.session);
  if (S.user && cat) S.user.category = cat;
  if (cat && S.draft && !S.draft.cat) { S.draft.cat = cat; render(); } // the listing form was drawn inside onSession, before the category was known
  if (edit) { toast(role === 'seller' && S.view.name === 'list' ? 'You now have a seller account. List your business below.' : 'Profile saved.'); render(); return; }
  toast(`Welcome, ${S.user ? S.user.name.split(' ')[0] : ''}. Your account is ready.`);
  if (role === 'seller' && !store.get('after', null) && !S.draft) go('list');
}
async function logout() {
  closeModal(true);
  { const tk = window.KonkanApp?.getPushToken?.(); if (tk && sb) await sb.rpc('unlink_device_token', { p_token: tk }).then(() => {}, () => {}); } // this phone stops getting their chat notifications
  if (sb) await sb.auth.signOut({ scope: 'local' }); // this device only: Supabase's default ends the login on every phone, computer and the admin too (owner, 29 Nov 2026)
  await onSession(null);
  saveAppPushToken(); // signed out now: unlinks this phone again in case the unlink above failed (0051)
  toast('Logged out.'); go('home');
}

/* ---------- business listing ---------- */
async function publish() {
  readDraft();
  if (!validateDraft()) return;
  if (S.user && S.user.role !== 'seller' && !S.draft?.id) { toast('Switch to a seller account to add a business.'); render(); return; }
  if (!S.user) {
    const d = S.draft;
    if (!store.set('after', { hash: 'list', draft: d, role: 'seller' })) store.set('after', { hash: 'list', draft: { ...d, photos: [], items: (d.items || []).map(x => ({ ...x, photo: '' })) }, role: 'seller' });
    openAuth({ role: 'seller', mode: 'new', stash: store.get('after', {}), prefill: { name: d.contact, phone: d.phone, email: d.email, station: d.station, gaon: d.gaon, pincode: d.pin, category: d.cat } });
    return;
  }
  const d = S.draft, btn = $('#listform button[type="submit"]'), isNew = !d.id && !d.savedId;
  busy(btn, true, [...d.photos, ...(d.items || []).map(x => x.photo || '')].some(p => p.startsWith('data:')) ? 'Uploading photos…' : 'Publishing…');
  try {
    const photos = [];
    for (const p of d.photos.slice(0, 8)) photos.push(await uploadPhoto(p, 'biz'));
    const row = {
      name: d.name, category: d.cat, subcategory: subKeyOf(d.cat, d.sub) || d.sub.trim(), search_words: d.words.trim() || null,
      rate_min: d.rateMin ? +d.rateMin : null, rate_max: d.rateMin && d.rateMax ? +d.rateMax : null, rate_unit: d.rateMin && d.rateUnit ? d.rateUnit : null, offer: d.offer || null, contact_person: d.contact, contact_open: d.copen !== false,
      station_key: d.station, gaon: d.gaon.trim(), pincode: d.pin, address: d.address || null, lat: d.lat, lng: d.lng,
      open_24h: d.allDay, open_time: d.allDay ? null : d.open, close_time: d.allDay ? null : d.close, weekly_holiday: d.closedDay === '' ? null : +d.closedDay, photos,
    };
    let id = d.id || d.savedId; // savedId: made already, then something after it failed: never a second listing
    if (id) { const { error } = await sb.from('businesses').update(row).eq('id', id); if (error) throw error; }
    else { const { data, error } = await sb.from('businesses').insert({ ...row, owner_id: S.user.id }).select('id').single(); if (error) throw error; id = d.savedId = data.id; }
    // The number goes only to the private table (readable through contact_for()).
    const contact = { business_id: id, phone: d.phone, whatsapp: d.waSame ? d.phone : d.wa, email: d.email, share_email: d.shareEmail !== false };
    { const { error } = await sb.from('business_contacts').upsert(contact, { onConflict: 'business_id' }); if (error) throw error; }
    CHAT.contacts[id] = { phone: contact.phone, wa: contact.whatsapp, email: contact.email };
    if (isNewGaon(d)) await sb.from('gaons').insert({ station_key: d.station, name: d.gaon.trim(), pincode: d.pin, lat: d.lat, lng: d.lng, added_by: S.user.id });
    await saveItems(id, d); // products, menu, packages or rooms (js/items.js)
    S.draft = null;
    await Promise.all([loadPublic(), loadMine()]);
    toast(isNew ? 'Published. Your business is live.' : 'Changes saved. They are live now.');
    go('biz', { id, justListed: isNew });
  } catch (e) {
    busy(btn, false);
    const ef = $('#e-form'); if (ef) { ef.hidden = false; ef.textContent = niceError(e); }
  }
}

async function editListing(id, focus) {
  const b = getBiz(id); if (!b) return;
  const [{ data: c }, items] = await Promise.all([
    sb.from('business_contacts').select('phone,whatsapp,email,share_email').eq('business_id', id).maybeSingle(),
    draftItems(id), // its products / menu / packages / rooms (js/items.js)
  ]);
  const phone = c?.phone || '', wa = c?.whatsapp || '';
  S.draft = { ...blankDraft(), ...b, sub: subLabel(b.sub, S.lang), words: b.words || '', rateMin: b.rateMin ? String(b.rateMin) : '', rateMax: b.rateMax ? String(b.rateMax) : '', rateUnit: b.rateUnit || '', pinSet: true,
    phone, waSame: !wa || wa === phone, wa: wa === phone ? '' : wa, email: c?.email || '', shareEmail: c ? c.share_email : true, copen: b.copen,
    closedDay: b.closedDay == null ? '' : String(b.closedDay), photos: [...(b.photos || [])], ...items };
  go('list');
  if (focus === 'items') setTimeout(() => $('#items-wrap')?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 60);
}

/* ---------- ratings ---------- */
async function rateBuyer(enqId, stars) {
  const cv = CHAT.convs.find(x => x.id === enqId), en = cv ? { bizId: cv.bizId, fromId: cv.buyer } : S.enquiries.find(x => x.id === enqId); if (!en) return;
  const { error } = await sb.from('buyer_ratings').upsert({ business_id: en.bizId, buyer_id: en.fromId, stars }, { onConflict: 'business_id,buyer_id' });
  if (error) { toast(niceError(error)); return; }
  S.buyerRatings[en.fromId + ':' + en.bizId] = { stars };
  toast('Saved. Thanks for rating.'); render();
}
async function rateBusiness(id, stars, tags, comment, btn) {
  busy(btn, true, 'Saving…');
  const { error } = await sb.from('business_ratings').upsert({ business_id: id, buyer_id: S.user.id, stars, tags, comment: comment || null }, { onConflict: 'business_id,buyer_id' });
  busy(btn, false);
  if (error) { toast(niceError(error)); return false; }
  S.myReviews = S.myReviews.filter(x => x.bizId !== id).concat({ bizId: id, byId: S.user.id, stars });
  await Promise.all([refreshRatings(), loadReviews(id)]);
  return true;
}
async function sendReport(reason) {
  const tgt = S.reportTarget; if (!tgt) return;
  if (!S.user) { closeModal(); toast('Please log in to report. This stops fake reports.'); openAuth(); return; }
  const { error } = await sb.from('reports').insert({ reporter_id: S.user.id, target_type: tgt.type, target_id: tgt.id, reason });
  closeModal();
  toast(error ? niceError(error) : 'Report sent. The admin will check it.');
}
async function requestDeletion(reason) {
  const { data, error } = await sb.from('deletion_requests').insert({ user_id: S.user.id, reason: reason || null }).select('id,reason,created_at').single();
  if (error) { toast(niceError(error)); return; }
  S.deletion = { id: data.id, at: Date.parse(data.created_at), reason: data.reason };
  S.view.p.confirmDelete = false;
  toast('Deletion request sent to the admin.'); render();
}
async function cancelDeletion() {
  if (!S.deletion) return;
  const { error } = await sb.from('deletion_requests').update({ status: 'cancelled' }).eq('id', S.deletion.id);
  if (error) { toast(niceError(error)); return; }
  S.deletion = null; toast('Deletion request cancelled.'); render();
}

/* ---------- news and ads ---------- */
async function submitNews() {
  readNewsDraft();
  const d = S.newsDraft, err = $('#n-err'), ws = wc(d.short), w = wc(d.text), btn = $('#postform button[type="submit"]');
  const msg = d.title.trim().length < 8 ? 'Write a headline of at least 8 letters.' : !ws ? 'Write the short news in a few words.' : ws > NEWS_CARD_WORDS ? `Keep the short news to ${NEWS_CARD_WORDS} words. You have ${ws}. Put the rest in the full story.`
    : w > 300 ? `Keep the full story to 300 words. You have ${w}.` : d.scope === 'gaon' && !d.gaon.trim() ? 'Enter the gaon this news is for.' : '';
  if (msg) { err.hidden = false; err.textContent = msg; return; }
  busy(btn, true, 'Publishing…');
  try {
    const photo = d.photo ? await uploadPhoto(d.photo, 'news') : null;
    const row = { kind: d.kind, title: d.title.trim(), summary: d.short.trim(), body: d.text.trim() || d.short.trim(), photo_url: photo, scope: d.scope,
      station_key: d.scope === 'konkan' ? null : d.station, gaon: d.scope === 'gaon' ? d.gaon.trim() : null };
    let id = d.id;
    if (id) { const { error } = await sb.from('news').update(row).eq('id', id); if (error) throw error; }
    else { const { data, error } = await sb.from('news').insert({ ...row, business_id: d.bizId, author_id: S.user.id }).select('id').single(); if (error) throw error; id = data.id; }
    await Promise.all([loadPublic(), loadMine()]);
    S.newsPlace = { station: d.scope === 'konkan' ? '' : d.station, gaon: d.scope === 'gaon' ? d.gaon.trim() : '' };
    S.newsFilter = 'all'; S.newsDraft = null; save();
    toast(d.id ? 'Saved. Your news is updated.' : 'Published. Your news is live in Maharashtra News.');
    go('news', { focus: id });
  } catch (e) { busy(btn, false); err.hidden = false; err.textContent = niceError(e); }
}
async function deleteNews(id) {
  const { error } = await sb.from('news').delete().eq('id', id);
  if (error) { toast(niceError(error)); return; }
  await Promise.all([loadPublic(), loadMine()]);
  toast('News deleted.'); render();
}
// A waiting or confirmed request for the same business and ad type (the database also allows only one).
const openAdReq = d => S.adReqs.find(r => r.bizId === d.bizId && r.type === d.type && ['requested', 'confirmed'].includes(r.status));
async function submitAd() {
  readAdDraft();
  const d = S.adDraft, err = $('#a-err'), btn = $('#adform button[type="submit"]');
  if (!btn || openAdReq(d)) return;
  const msg = d.type !== 'featured' && !d.title.trim() ? 'Write a headline for your ad.' : !d.start ? 'Choose a start date.' : '';
  if (msg) { err.hidden = false; err.textContent = msg; return; }
  busy(btn, true, 'Sending…');
  try {
    const photo = d.type !== 'featured' && d.photo ? await uploadPhoto(d.photo, 'ads') : null;
    const { error } = await sb.from('ad_requests').insert({
      business_id: d.bizId, requested_by: S.user.id, ad_type: AD_TYPE_DB[d.type],
      headline: d.type === 'featured' ? null : d.title.trim(), message: d.type === 'featured' ? null : (d.text.trim() || null),
      photo_url: photo, button: d.type === 'featured' ? null : AD_BTN_DB[adCta(d, getBiz(d.bizId))], area: d.where, target_station: d.where === 'station' ? (d.station || getBiz(d.bizId).station) : null,
      target_district: d.where === 'district' ? (d.dist || ST[getBiz(d.bizId).station].dist) : null, days: d.days, start_date: d.start,
    });
    if (error && /ad_requests_one_open|duplicate key/i.test(error.message || '')) { await loadMine(); render(); return; } // already sent (another tab or a double tap)
    if (error) throw error;
    await loadMine();
    S.adDraft = null;
    toast('Ad request sent. Maharashtra Connect will call you to confirm.');
    render(); window.scrollTo({ top: 0 });
  } catch (e) { busy(btn, false); err.hidden = false; err.textContent = niceError(e); }
}
const loadingCard = () => `<div class="empty" style="grid-column:1/-1">${ic('clock')}<h3>Loading…</h3><p>Getting the latest from Maharashtra Connect.</p></div>`;
const failedCard = () => `<div class="empty" style="grid-column:1/-1">${ic('info')}<h3>Could not load right now</h3><p>Please check your internet connection and refresh the page.</p></div>`;

async function bootData() {
  setTimeout(() => { if (!SAVED_LOGIN) authKnown(); }, 5000); // never stuck on "Loading" if the check hangs; a saved login waits for its answer (the login screen has "Try again")
  loadPublic().then(showOpeningAd);
  fetch('gaons.json').then(r => r.ok ? r.json() : null).then(doc => {
    if (!doc) return;
    mergeGaonFile(doc);
    if (['home', 'results', 'news'].includes(S.view.name)) render(); // pages with forms keep what the person typed
  }).catch(() => {});
  if (!sb) { AUTH_FAILED = true; authKnown(); return; }
  const params = new URLSearchParams(location.search);
  // Supabase may put a link error in the address (?error=… or #error=…).
  const hashErr = /(^|&)error(_description)?=/.test(location.hash.slice(1)) ? new URLSearchParams(location.hash.slice(1)) : null;
  const failed = params.get('error_description') || hashErr?.get('error_description');
  const { data } = await sb.auth.getSession();
  const backFromLink = params.has('code');
  if (backFromLink || params.has('error') || params.has('source') || hashErr) history.replaceState(null, '', location.pathname);
  if (failed) toast(niceError(failed));
  await onSession(data.session);
  authKnown();
  if (!S.user) render(); // logged out after all: search boxes become "Log in", a waiting login screen gets its buttons
  const rec = store.get('recovery', 0), recent = rec && Date.now() - rec < 36e5;
  if (backFromLink && data.session && recent) { store.set('recovery', 0); openAuth({ step: 'newpass', recovery: true }); }
  // The link was opened in a different browser or phone: an email is confirmed there, but they must log in here.
  else if (backFromLink && !data.session && !failed) { toast(recent ? 'Open the reset link on the same phone or computer where you asked for it.' : window.KonkanApp ? 'Google sign-in did not finish. Please try again.' : 'Email confirmed. Now log in with your email and password.'); openAuth(); }
  sb.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') { store.set('recovery', 0); setTimeout(() => openAuth({ step: 'newpass', recovery: true }), 0); return; }
    if (['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) setTimeout(() => onSession(session), 0);
  });
  // New enquiries and replies show up without a refresh.
  setInterval(() => {
    if (!S.user || document.visibilityState !== 'visible') return;
    loadEnquiries().then(() => { renderHeader(); if (S.view.name === 'enq' && !document.activeElement?.matches('input, textarea')) render(); });
  }, 60000);
}

/* ================= events ================= */
document.addEventListener('click', e => {
  if (!e.target.closest('.pp')) closeAllPP();
  const el = e.target.closest('[data-place],[data-go],[data-open],[data-act],[data-lang],[data-cat],[data-station],[data-filter],[data-sort],button[data-mode],[data-call],[data-wa],[data-mail],[data-pin],[data-quick],[data-reply],[data-ratebuyer],[data-clear],[data-copy],[data-auth],[data-role],[data-rmph],[data-dash],[data-ph],[data-preview],[data-legend],[data-try],[data-cluster],[data-nf],[data-nkind],[data-adtype],[data-adwhere],[data-addays],[data-newsopen],[data-adplay],[data-ppopen],[data-ppi],[data-nscope],[data-adgo],[data-share]');
  if (!el) return;
  const d = el.dataset;
  if (d.place) { e.preventDefault(); go('place', { slug: d.place }); return; }
  if (d.preview) { e.preventDefault(); return; }
  if (d.adgo) { adGo(d.adgo); return; }
  if (d.share) { shareBiz(d.share); return; }
  if (d.ppopen) { const box = document.getElementById(d.ppopen); if (box.classList.contains('open')) ppClose(d.ppopen); else ppOpen(d.ppopen); return; }
  if (d.ppi) { ppPick(el.closest('.pp').id, +d.ppi); return; }
  if (d.nscope) { readNewsDraft(); S.newsDraft.scope = d.nscope; render(); return; }
  if (d.go) { if (el.tagName === 'A') e.preventDefault(); /* real links (footer) open in the page like the buttons */ if (d.go === 'list') S.draft = null; if (d.go === 'post') S.newsDraft = null; if (d.go === 'ads') S.adDraft = null; closeModal(); go(d.go); return; }
  if (d.open) { closeModal(); go('biz', { id: d.open, focusAsk: !!d.focusAsk }); return; }
  if (d.lang) { S.lang = d.lang; save(); if (S.view.name === 'static') { location.assign(hasTwin(S.lang) ? staticPath(S.view.p.path, S.lang) : /^\/(mr\/)?places\/top\//.test(STATIC.path) ? '/places' : staticPath('/events', S.lang)); return; } if (S.view.name === 'place') history.replaceState(null, '', viewPath('place', S.view.p)); render(); if (S.lang === 'mr') toMarathi(document.body); else toEnglish(document.body); return; }
  if (d.cat) { Object.assign(S.search, { cat: d.cat, sub: '', text: '', places: false, ptype: '' }); S.search.raw = queryText(S.search); save(); go('results'); return; }
  if (d.station) { Object.assign(S.search, { dist: '', station: d.station, gaon: '', cat: '', text: '', raw: '' }); save(); go('results'); return; }
  if (d.filter) { S.filters[d.filter] = !S.filters[d.filter]; S.sel = null; render(); return; }
  if (d.sort) { S.filters.sort = d.sort; render(); return; }
  if (d.mode) { S.mapMode = d.mode; render(); return; }
  if (d.clear === 'text') { S.search.text = ''; S.search.raw = ''; save(); render(); return; }
  if (d.clear === 'place') { Object.assign(S.search, { dist: '', station: '', gaon: '' }); S.search.raw = queryText(S.search); save(); render(); return; }
  if (d.clear === 'what') { Object.assign(S.search, { cat: '', sub: '', text: '', places: false, ptype: '' }); S.search.raw = queryText(S.search); save(); render(); return; }
  if (d.clear === 'gaon') { S.search.gaon = ''; save(); render(); return; }
  if (d.clear === 'filters') { S.filters = { open: false, r4: false, sort: 'near' }; render(); return; }
  if (d.call || d.wa) { const b = getBiz(d.call || d.wa), kind = d.call ? 'call' : 'wa'; safetyGate(() => contactGo(b, kind)); return; }
  if (d.mail) { const b = getBiz(d.mail); safetyGate(() => contactGo(b, 'mail')); return; }
  if (d.pin) { selectBiz(d.pin, true); return; }
  if (d.quick) { const ta = $('#ask-text'); ta.value = (S.lang === 'mr' && mrText(d.quick)) || d.quick; ta.focus(); return; }
  if (d.copy) { const txt = d.copy; (navigator.clipboard?.writeText(txt) || Promise.reject()).then(() => toast('Copied ' + txt)).catch(() => toast('Select and copy: ' + txt)); return; }
  if (d.dash) { go('dash', { id: d.dash }); return; }
  if ('subleg' in d) { S.search.sub = S.search.sub === d.subleg ? '' : d.subleg; S.search.raw = queryText(S.search); S.sel = null; save(); render(); return; }
  if ('legend' in d) { S.search.sub = ''; S.search.cat = S.search.cat === d.legend ? '' : d.legend; S.search.raw = queryText(S.search); S.sel = null; save(); render(); return; }
  if (d.try) { applySearch(parseQuery(d.try), d.try); return; }
  if (d.cluster) { Object.assign(S.search, { dist: '', station: d.cluster, gaon: '' }); S.search.raw = queryText(S.search); S.sel = null; save(); render(); window.scrollTo({ top: 0 }); return; }
  if (d.nf) { S.newsFilter = d.nf; render(); return; }
  if (d.nkind) { readNewsDraft(); S.newsDraft.kind = d.nkind; $$('[data-nkind]').forEach(x => x.setAttribute('aria-pressed', String(x === el))); drawNewsPreview(); return; }
  if (d.adtype) { readAdDraft(); S.adDraft.type = d.adtype; render(); return; }
  if (d.adwhere) { readAdDraft(); S.adDraft.where = d.adwhere; $$('[data-adwhere]').forEach(x => x.setAttribute('aria-pressed', String(x === el))); return; }
  if (d.addays) { readAdDraft(); S.adDraft.days = +d.addays; $$('[data-addays]').forEach(x => x.setAttribute('aria-pressed', String(x === el))); return; }
  if (d.newsopen) { go('news', { focus: d.newsopen }); return; }
  if (d.adplay) { playSellerAd(S.adReqs.find(x => x.id === d.adplay)); return; }
  if (d.ph) { const b = getBiz(S.view.p.id); const g = $('#gal'); const img = $(':scope > img', g); if (img) img.src = b.photos[+d.ph]; $$('[data-ph]', g).forEach(x => x.setAttribute('aria-pressed', x === el)); return; }
  if (d.rmph) { readDraft(); S.draft.photos.splice(+d.rmph, 1); $('#photos').innerHTML = photoTiles(S.draft); drawPreview(); return; }
  if (d.ratebuyer) { rateBuyer(d.ratebuyer, +d.stars); return; }
  if (d.auth === 'google') { if (!el.closest('#modal')) auth = {}; startGoogle(); return; } // the login screen's button: no stash left by an older box
  if (d.auth === 'back') { auth.step = 'start'; auth.showEmail = true; drawAuth(); return; }
  if (d.auth === 'use-email') { auth.showEmail = true; drawAuth(); $('#a-email')?.focus(); return; }
  if (d.auth === 'forgot') { auth.step = 'forgot'; auth.prefill.email = $('#a-email')?.value.trim() || auth.prefill.email; drawAuth(); return; }
  if (d.auth === 'resend') {
    captchaToken().then(captcha => {
      busy(el, true, 'Sending…');
      return sb.auth.resend({ type: 'signup', email: auth.prefill.email, options: { emailRedirectTo: REDIRECT(), captchaToken: captcha } })
        .then(({ error }) => { busy(el, false); toast(error ? niceError(error) : 'Sent again. Check your email.'); });
    }, () => toast(CAPTCHA_FAILED));
    return;
  }
  if (d.auth === 'login' || d.auth === 'new') { auth.mode = d.auth; auth.prefill.email = $('#a-email')?.value.trim() || auth.prefill.email; drawAuth(); return; }
  if (d.role) { auth.role = d.role; const f = $('#profform'); if (f) { auth.prefill = { ...auth.prefill, name: $('#p-name').value, username: $('#p-user').value, email: $('#p-email').value, station: $('#p-st')?.value || $('#p-area')?.value || auth.prefill.station, gaon: $('#p-gaon')?.value ?? auth.prefill.gaon, pincode: $('#p-pin')?.value ?? auth.prefill.pincode, phone: $('#p-phone')?.value || auth.prefill.phone }; } drawAuth(); return; }
  switch (d.act) {
    case 'login': openAuth(); break;
    case 'close-modal': closeModal(); S.pendingPublish = false; safetyNext = null; break;
    case 'plus-sheet': if (!S.user) { openAuth(); break; } openPlusSheet(); break; // every Add needs a login
    case 'login-email': openAuth({ showEmail: true }); break;
    case 'login-seller': openAuth({ role: 'seller', mode: 'new', stash: { hash: 'list', role: 'seller' } }); break;
    case 'reload': location.reload(); break;
    case 'guestbar-x': try { sessionStorage.setItem('kc.gbx', '1'); } catch (e) {} GUESTBAR_X = true; guestBar(); break;
    case 'guide': kcGuide(0); break;
    case 'safety-ok': { store.set('safetyDay', new Date().toDateString()); const next = safetyNext; safetyNext = null; closeModal(); if (next) next(); break; }
    case 'report-news': S.reportTarget = { type: 'news', id: d.id }; openModal(`<h2>Report this news</h2><form class="form" id="reportform">${['False or fake news', 'Abusive or hateful', 'An advertisement, not news', 'Wrong place'].map((r, i) => `<label class="check"><input type="radio" name="why" value="${r}" ${i === 0 ? 'checked' : ''}> ${r}</label>`).join('')}<button type="submit" class="btn primary block">Send report</button><p class="fine">The Maharashtra Connect admin checks every report in admin.exe.</p></form>`); break;
    case 'edit-news': { const n = S.news.find(x => x.id === d.id); if (n) {
      // older news have no short text: a short one moves to the card, a long one stays the full story
      const short = n.short || (wc(n.text) <= NEWS_CARD_WORDS ? n.text : ''), full = n.text.trim() === short.trim() ? '' : n.text;
      S.newsDraft = { ...n, short, text: full, scope: n.scope || 'station', station: n.station || getBiz(n.bizId)?.station || 'kudal', gaon: n.gaon || getBiz(n.bizId)?.gaon || '' }; go('post'); } break; }
    case 'news-all': S.newsPlace = { station: '', gaon: '' }; save(); render(); break;
    case 'news-filters': S.newsFiltersOpen = !S.newsFiltersOpen; render(); break;
    case 'news-showread': S.newsShowRead = true; render(); break;
    case 'del-news': deleteNews(d.id); break;
    case 'n-rmphoto': readNewsDraft(); S.newsDraft.photo = null; $('#n-photos').innerHTML = newsPhotoTile(S.newsDraft); drawNewsPreview(); break;
    case 'a-rmphoto': readAdDraft(); S.adDraft.photo = null; $('#a-photos').innerHTML = adPhotoTile(S.adDraft); drawAdPreview(); break;
    case 'ad-play': readAdDraft(); playSellerAd(S.adDraft); break;
    case 'become-seller': { const u = S.user; openAuth({ step: 'profile', edit: true, role: 'seller', prefill: { name: u.name, username: u.username, phone: u.phone, email: u.email, station: u.station, gaon: u.gaon, pincode: u.pincode } }); break; }
    case 'edit-profile': { const u = S.user; openAuth({ step: 'profile', edit: true, role: u.role, prefill: { name: u.name, username: u.username, phone: u.phone, email: u.email, station: u.station, gaon: u.gaon, pincode: u.pincode } }); break; }
    case 'change-pass': openAuth({ step: 'newpass' }); break;
    case 'back': if (appTrail.length > 1) history.back(); else go(el.dataset.backto || 'home'); break; // a chat opened from a link goes back to All chats
    case 'fy-clear': store.set('foryou', []); render(); break;
    case 'cats-more': { const c = $('.cats'); c?.scrollBy({ left: c.clientWidth * 0.9, behavior: 'smooth' }); break; }
    // Closed-test feedback (Testers Community, Nov 2026): ask before logging out; rate and share the app.
    case 'logout': openModal(`<h2>Log out?</h2><p>You will need to log in again to chat, post on Katta or manage your listing.</p><div class="acts"><button type="button" class="btn primary" data-act="logout-yes">Log out</button><button type="button" class="btn ghost" data-act="close-modal">Cancel</button></div>`); break;
    case 'logout-yes': closeModal(true); logout(); break;
    case 'share-app': { const text = 'Maharashtra Connect: shops, homestays, ST bus and train times, news and jobs for all of Maharashtra.';
      if (navigator.share) navigator.share({ title: 'Maharashtra Connect', text, url: PLAY_URL }).catch(() => {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + PLAY_URL), '_blank', 'noopener'); break; }
    case 'rate-app': window.open(PLAY_URL, '_blank', 'noopener'); break;
    case 'appbar-close': store.set('appBarHide', Date.now() + 7 * 864e5); document.documentElement.classList.remove('has-appbar'); break;
    case 'ad-privacy': try { window.KonkanApp?.adPrivacy?.(); } catch (e) {} break;
    case 'rate-biz': openRate(d.id); break;
    case 'report': openReport(d.id); break;
    case 'edit': editListing(d.id); break;
    case 'ask-delete': S.view.p.confirmDelete = true; render(); $('#delete')?.scrollIntoView({ block: 'center' }); break;
    case 'pin-station': { readDraft(); const st = ST[d.st]; Object.assign(S.draft, { station: st.k, gaon: isNewGaon(S.draft) ? S.draft.gaon : st.gaons[0].name, lat: st.lat, lng: st.lng, pinSet: false }); render(); toast(`Station changed to ${stName(st.k)}.`); break; }
    case 'geo': useMyLocation(); break;
    case 'keep-profile': S.view.p.confirmDelete = false; render(); break;
    case 'request-delete': requestDeletion($('#del-reason')?.value || ''); break;
    case 'cancel-delete': cancelDeletion(); break;
    case 'replay-ad': showAd(); break;
  }
});
document.addEventListener('keydown', e => {
  const ppq = e.target.closest?.('.pp-q');
  if (ppq) {
    const id = ppq.closest('.pp').id, opts = $$('li[role="option"]', document.getElementById(id));
    const cur = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); if (!opts.length) return;
      const nx = cur < 0 ? (e.key === 'ArrowDown' ? 0 : opts.length - 1) : (cur + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, k) => o.setAttribute('aria-selected', String(k === nx)));
      ppq.setAttribute('aria-activedescendant', opts[nx].id); opts[nx].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter') { e.preventDefault(); const o = opts[Math.max(0, cur)]; if (o) ppPick(id, +o.dataset.ppi); return; }
    if (e.key === 'Escape') { e.preventDefault(); ppClose(id); document.getElementById(id + '-btn')?.focus(); return; }
    if (e.key === 'Tab') ppClose(id);
  }
  const inp = e.target.closest?.('.q-in');
  if (inp) {
    const list = document.getElementById(inp.getAttribute('aria-controls'));
    const opts = list && !list.hidden ? $$('li[role="option"]', list) : [];
    const cur = opts.findIndex(o => o.getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!opts.length) { openQSugg(inp); return; }
      const nx = cur < 0 ? (e.key === 'ArrowDown' ? 0 : opts.length - 1) : (cur + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      opts.forEach((o, i) => o.setAttribute('aria-selected', String(i === nx)));
      inp.setAttribute('aria-activedescendant', opts[nx].id); opts[nx].scrollIntoView({ block: 'nearest' });
      return;
    }
    if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); chooseSg(inp, +opts[cur].dataset.sg); return; }
    if (e.key === 'Escape' && list && !list.hidden) { closeQ(inp); return; }
  }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.m-cl')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); return; }
  if (e.key === 'Escape' && !$('#modal').hidden) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.m-pin')) { e.preventDefault(); selectBiz(e.target.dataset.pin, true); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id === 'a-show') { $('#a-pass').type = el.checked ? 'text' : 'password'; return; }
  if (el.id === 'n-photo') { readImage(el.files[0], 1200, url => { readNewsDraft(); S.newsDraft.photo = url; $('#n-photos').innerHTML = newsPhotoTile(S.newsDraft); drawNewsPreview(); }); return; }
  if (el.id === 'a-photo') { readImage(el.files[0], 1000, url => { readAdDraft(); S.adDraft.photo = url; $('#a-photos').innerHTML = adPhotoTile(S.adDraft); drawAdPreview(); }); return; }
  if (el.id === 'n-biz') { readNewsDraft(); const b = getBiz(el.value); Object.assign(S.newsDraft, { bizId: b.id, station: b.station, gaon: b.gaon }); render(); return; }
  if (el.id === 'n-st') { readNewsDraft(); S.newsDraft.station = el.value; S.newsDraft.gaon = ST[el.value].gaons[0].name; render(); return; }
  if (el.id === 'np-g') { S.newsPlace.gaon = el.value; save(); render(); return; }
  if (el.id === 'a-biz') { readAdDraft(); const b = getBiz(el.value); S.adDraft.bizId = b.id; S.adDraft.title = S.adDraft.title || b.name; render(); return; }
  if (el.closest('#adform')) { readAdDraft(); drawAdPreview(); return; }
  if (el.closest('#postform')) { readNewsDraft(); drawNewsPreview(); return; }
  if (el.dataset.sync) {
    S.search[el.dataset.sync] = el.value;
    if (el.dataset.sync === 'station') S.search.gaon = '';
    if (el.dataset.sync === 'cat') S.search.sub = '';
    S.sel = null; save();
    if (S.view.name === 'results') render();
    else { const g = $('#hs-g'); if (g && el.dataset.sync === 'station') g.innerHTML = gaonOptions(S.search.station, ''); }
    return;
  }
  if (el.id === 'p-st') { $('#p-gaons').innerHTML = gaonsFor(el.value || 'kudal').map(g => `<option value="${esc(g)}">`).join(''); $('#p-gaon').value = ''; return; }
  if (el.closest('#listform')) {
    readDraft();
    if (el.id === 'f-station') { const st = ST[S.draft.station]; S.draft.gaon = st.gaons[0].name; S.draft.lat = st.gaons[0].lat; S.draft.lng = st.gaons[0].lng; S.draft.pinSet = false; $('#f-gaon').value = S.draft.gaon; $('#gaon-list').innerHTML = gaonsFor(st.k).map(g => `<option value="${esc(g)}">`).join(''); drawPickMap(); drawGaonNotes(); }
    if (el.id === 'f-gaon') { const g = ST[S.draft.station].gaons.find(x => x.name.toLowerCase() === S.draft.gaon.trim().toLowerCase()); if (g) { S.draft.lat = g.lat; S.draft.lng = g.lng; S.draft.pinSet = false; } drawPickMap(); drawGaonNotes(); }
    if (el.id === 'f-cat') { const ap = $('#amen-pick'); if (ap) ap.innerHTML = amenPick(S.draft); $('#sub-list').innerHTML = subOptions(S.draft.cat); $('#f-sub').placeholder = S.draft.cat ? 'Search the list or type your own' : 'Choose a category first';
      const k = subKeyAny(S.draft.sub); if (k && SUB_BY_KEY[k].cat !== S.draft.cat) { S.draft.sub = ''; $('#f-sub').value = ''; } }
    if (el.id === 'f-wasame') $('#wa-fld').hidden = el.checked;
    if (el.id === 'f-allday') $('#hours-row').hidden = el.checked;
    if (el.id === 'f-photos') addPhotos(el.files);
    drawPreview();
  }
});
document.addEventListener('input', e => {
  if (e.target.matches?.('.pp-q')) { ppRender(e.target.closest('.pp').id); return; }
  if (e.target.matches?.('.q-in')) { openQSugg(e.target); return; }
  if (e.target.closest('#postform')) { readNewsDraft(); const d = S.newsDraft, w = wc(d.text), ws = wc(d.short); if (e.target.id === 'n-gaon') $('#n-scopes').innerHTML = scopeChips(d); $('#c-title').textContent = `${d.title.length} / 80`;
    const c = $('#c-text'); c.textContent = `${w} / 300 words`; c.classList.toggle('over', w > 300);
    const cs = $('#c-short'); cs.textContent = `${ws} / ${NEWS_CARD_WORDS} words`; cs.classList.toggle('over', ws > NEWS_CARD_WORDS); drawNewsPreview(); return; }
  if (e.target.closest('#adform')) { readAdDraft(); const d = S.adDraft; if ($('#ac-title')) $('#ac-title').textContent = `${d.title.length} / 40`; if ($('#ac-text')) $('#ac-text').textContent = `${d.text.length} / 90`; drawAdPreview(); return; }
  if (e.target.closest('#listform') && e.target.type !== 'file') {
    readDraft(); drawPreview();
    if (e.target.id === 'f-gaon' || e.target.id === 'f-pin') drawGaonNotes();
    if (e.target.id === 'f-offer' || e.target.id === 'f-name') { const m = (S.draft.name + ' ' + S.draft.offer).match(PRICE_RE), eo = $('#e-offer'); eo.hidden = !m; if (m) eo.textContent = `Put rates in the Rates boxes, not in the text. Remove “${m[0].trim()}”.`; }
    if (e.target.id === 'f-offer' && $('#g-offer')) { const g = googleHint(S.draft.offer); if ($('#g-offer').dataset.en !== g) { $('#g-offer').dataset.en = g; $('#g-offer').textContent = g; } }
  }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'hs-q-form' || f.id === 'rs-q-form') { searchFromBox($('.q-in', f)); return; }
  if (f.id === 'postform') { submitNews(); return; }
  if (f.id === 'adform') { if (adsOpen()) bookAd(); else submitAd(); return; } // from the start date: book and pay (js/ads.js)
  if (f.id === 'listform') { publish(); return; }
  if (['emailform', 'forgotform', 'passform', 'profform'].includes(f.id)) { authSubmit(f); return; }
  if (f.id === 'chatform') { chatSubmit(f); return; }
  if (f.id === 'askform') {
    const text = $('#ask-text').value.trim(); if (!text) { $('#ask-text').focus(); return; }
    const id = f.dataset.id;
    safetyGate(() => {
      if (!S.user) { const stash = { hash: 'biz-' + id, enquiry: { bizId: id, text } }; store.set('after', stash); openAuth({ stash }); return; }
      startChat(id, text);
    });
    return;
  }
  if (f.id === 'reportform') { sendReport(new FormData(f).get('why')); }
});
document.addEventListener('click', e => {
  const svg = e.target.closest('#pickmap svg.map'); if (!svg) return;
  const p = svgToLatLng(svg, e); S.draft.lat = p.lat; S.draft.lng = p.lng; S.draft.pinSet = true; drawPickMap(); drawGaonNotes(); $('#pickmap').removeAttribute('aria-invalid'); toast('Pin placed. Buyers will get directions to this spot.');
});
document.addEventListener('mousedown', e => {
  const o = e.target.closest('.sugg li[data-sg]'); if (!o) return;
  e.preventDefault();
  chooseSg($('.q-in', o.closest('form')), +o.dataset.sg);
});
document.addEventListener('focusin', e => { if (e.target.matches?.('.q-in')) openQSugg(e.target); });
document.addEventListener('focusout', e => { const inp = e.target; if (inp.matches?.('.q-in')) setTimeout(() => { if (document.activeElement !== inp) closeQ(inp); }, 150); });
function addPhotos(files) {
  const room = 8 - S.draft.photos.length;
  Array.from(files).slice(0, room).forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const fr = new FileReader();
    fr.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 900 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        S.draft.photos.push(c.toDataURL('image/jpeg', .72));
        $('#photos').innerHTML = photoTiles(S.draft); drawPreview();
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  if (files.length > room) toast('You can add up to 8 photos.');
}

/* ================= opening ad ================= */
let adTimer, adCurrent = null;
const DEFAULT_AD = { label: $('#ad-label').textContent, art: $('#ad-art').innerHTML, title: $('#ad-title').textContent, text: $('#ad-text').textContent, cta: $('#ad-cta').textContent };
function showAd(custom) {
  adCurrent = custom || null;
  const a = custom ? { label: custom.live ? `Sponsored · ${custom.biz}` : `Sponsored · ${custom.biz} (preview)`, art: custom.art, title: custom.title, text: custom.text, cta: custom.cta } : DEFAULT_AD;
  $('#ad-report').hidden = !custom?.live; // a seller's live ad can be reported (js/ads.js)
  $('#ad-label').textContent = a.label; $('#ad-art').innerHTML = a.art; $('#ad-title').textContent = a.title; $('#ad-text').textContent = a.text; $('#ad-cta').textContent = a.cta;
  const ad = $('#ad'), skip = $('#ad-skip'), bar = $('#ad-bar'), time = $('#ad-time');
  const LEN = 15, SKIP = 5;
  let tick = 0;
  if (ad.hidden) { ADS.focus = document.activeElement; adBackArm(); }
  if (custom?.live) setTimeout(() => { if (!ad.hidden && adCurrent?.live === custom.live) adSeen(custom.live); }, 1000); // a seller's pop-up seen for 1 s
  ad.hidden = false; skip.disabled = true; skip.classList.remove('ready'); skip.textContent = `Skip in ${SKIP}`; bar.style.width = '0%';
  clearInterval(adTimer);
  const step = () => {
    tick++;
    bar.style.width = (tick / LEN * 100) + '%';
    time.textContent = `0:${String(tick).padStart(2, '0')} / 0:${LEN}`;
    if (tick < SKIP) skip.textContent = `Skip in ${SKIP - tick}`;
    else { skip.disabled = false; skip.classList.add('ready'); skip.textContent = 'Skip ad ⏭'; if (tick === SKIP) skip.focus(); }
    if (tick >= LEN) hideAd('timer');
  };
  adTimer = setInterval(step, 1000);
}
// how: 'back' when Android Back closed it; then runs after the pop-up's own Back step is taken back (js/ads.js).
function hideAd(how, then) {
  clearInterval(adTimer);
  const was = !$('#ad').hidden;
  $('#ad').hidden = true; placeGoogleAd();
  if (was && ADS.focus?.isConnected) ADS.focus.focus({ preventScroll: true });
  ADS.focus = null;
  if (how === 'back') { if (then) then(); } else adBackDisarm(then);
}
$('#ad-skip').addEventListener('click', () => hideAd());
$('#ad-report').addEventListener('click', () => { const id = adCurrent?.live; hideAd('cta', () => openReportAd(id)); });
$('#ad-cta').addEventListener('click', () => { if (adCurrent?.live) { adClick(adCurrent.live); adGo(adCurrent.live); return; } if (adCurrent) { toast(`Preview only. In the live ad, “${adCurrent.cta}” works for buyers.`); return; } hideAd('cta', () => { S.adDraft = null; go('ads'); }); });

/* ================= boot ================= */
if (S.search.cat && !CAT[S.search.cat]) Object.assign(S.search, { cat: OLD_CAT[S.search.cat] || '', sub: '' }); // saved before the 10 new types
S.view = startView();
if (S.view.name === 'map' && !MAPS_ON) { S.view = { name: 'home', p: {} }; history.replaceState(null, '', '/'); } // Maps page hidden (js/map.js)
appTrail.push(viewToken(S.view.name, S.view.p));
mrWatch.observe(document.body, { childList: true, subtree: true });
render();
toMarathi(document.body);
setTimeout(showOpeningAd, 3000);
sendHit(); // one visit count per browser visit, for the owner's Analytics tab (js/ads.js)
bootData();
loadPlaces();
