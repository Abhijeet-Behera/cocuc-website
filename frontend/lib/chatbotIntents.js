/**
 * Ezer Bot — Static Intent Engine
 * Built from frontend source data. Zero AI calls for church facts.
 * Zero hallucinations. All answers are verified, hardcoded truths.
 * Source files: prayerZonesData.js, leadership/page.js,
 *   baptism-classes/page.js, womens-fellowship/page.js,
 *   service-times/page.js, contact-us/page.js, chatbot_knowledge.txt
 */

// ─────────────────────────────────────────────────────────────
// STAGE 1: INPUT NORMALIZER
// ─────────────────────────────────────────────────────────────
export function normalizeInput(raw) {
  return raw
    .toLowerCase()
    .replace(/(.)\1{2,}/g, '$1')
    .replace(/\bpls\b/g, 'please')
    .replace(/\bhw\b/g, 'how')
    .replace(/\br\b/g, 'are')
    .replace(/\bu\b/g, 'you')
    .replace(/\bd\b/g, 'the')
    .replace(/\bwanna\b/g, 'want')
    .replace(/\bgimme\b/g, 'give me')
    .replace(/\bwhats\b/g, 'what is')
    .replace(/\bwhos\b/g, 'who is')
    .replace(/\bwhens\b/g, 'when is')
    .replace(/\btelme\b/g, 'tell me')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}


// ─────────────────────────────────────────────────────────────
// STAGE 2: INTENT MAP
// ─────────────────────────────────────────────────────────────
export const INTENTS = [

  // ── GREETINGS ──────────────────────────────────────────────
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'hola', 'greet', 'good morning', 'good evening', 'good afternoon', 'good day', 'howdy', 'sup', 'wassup', 'yo', 'namaste', 'vanakkam', 'namaskar'],
    reply: `Hello! I'm Ezer Bot. I am here to provide info on Church of Christ, Union Church Bhubaneswar AND our website: unionchurch.in.`
  },

  // ── WHO ARE YOU / MEANING OF EZER ────────────────────────────
  {
    id: 'who_are_you',
    keywords: ['who are you', 'your name', 'what are you', 'who is this', 'about you', 'introduce yourself', 'what do you do', 'what does ezer mean', 'meaning of ezer', 'why ezer'],
    reply: `I'm Ezer Bot! My name comes from the biblical Hebrew word "Ezer" meaning a strong ally and helper. I am here to provide info on Church of Christ, Union Church Bhubaneswar AND our website: unionchurch.in.`
  },

  // ── THANKS ───────────────────────────────────────────────────
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'thank you', 'thx', 'thnx', 'tq', 'ty', 'appreciate it', 'thankyou', 'thanks a lot', 'thank u', 'thnk you'],
    reply: `You're very welcome! Let me know if you need anything else.`
  },

  // ── GOODBYE ──────────────────────────────────────────────────
  {
    id: 'goodbye',
    keywords: ['bye', 'goodbye', 'see ya', 'see you', 'cya', 'farewell', 'have a good day', 'talk to you later', 'byee', 'by', 'good night', 'goodnight'],
    reply: `Goodbye! God bless you, and have a wonderful day.`
  },

  // ── AGREEMENT / OK ───────────────────────────────────────────
  {
    id: 'agreement',
    keywords: ['ok', 'okay', 'k', 'cool', 'alright', 'all right', 'sure', 'fine', 'perfect', 'got it', 'understood', 'make sense', 'makes sense', 'yes', 'yep', 'yeah'],
    reply: `Great! Let me know if there's anything else you'd like to ask about the church.`
  },

  // ── ADMIRATION / PRAISE ──────────────────────────────────────
  {
    id: 'admiration',
    keywords: ['nice', 'wow', 'great', 'awesome', 'good', 'wonderful', 'beautiful', 'amazing', 'excellent', 'fantastic', 'cool bot', 'good bot', 'smart bot', 'love it', 'love this'],
    reply: `Praise God! I'm glad I could be of help. Is there anything else you need?`
  },

  // ── SUNDAY SERVICE ─────────────────────────────────────────
  {
    id: 'sunday_service',
    keywords: ['sunday', 'worship service', 'main service', 'english service', 'odia service', 'english worship', 'odia worship', 'sunday morning', 'weekly service', 'church service', 'congregation'],
    reply: `Our Sunday Services:\n\n🕙 English Worship: 10:00 AM\n🕟 Odia Worship: 4:30 PM\n\nSatellite Worship Centers (all at 10:00 AM every Sunday):\n- C.S. Pur (Chandrasekharpur) Worship Center\n- Kalinga Vihar Worship Center (est. 12 July 2015)\n- Sundarpada Worship Center (est. 26 Feb 2017; Coordinator: Evg. Ranjit Singh)\n\nWorship is also conducted at: Jagatsinghpur, Baripada, and Nayagarh.\n\n⚠️ Note: On Christmas & Good Friday, services at Kalinga Vihar and Sundarpada centers are not held — only the main church service takes place.`
  },

  // ── LORD'S SUPPER / COMMUNION ──────────────────────────────
  {
    id: 'lords_supper',
    keywords: ["lord's supper", "communion", "holy communion", "eucharist", "lord supper"],
    reply: `The Lord's Supper is observed on the 1st Sunday of the month at the main church (English & Odia services). At the Sundarpada Worship Center, it is served on the 4th Sunday of the month. It is administered by our Pastors.`
  },

  // ── MORNING PRAYER ─────────────────────────────────────────
  {
    id: 'morning_prayer',
    keywords: ['morning prayer', 'daily prayer', 'morning service', '7am', '7 am', 'weekday prayer', 'mon to sat', 'monday to saturday'],
    reply: `Morning Prayer is held every Monday to Saturday at 7:00 AM – 8:00 AM IST.\n\n📍 Venue: Main Church premises + Online via Zoom\nZoom Meeting ID: 218 382 5185\nPassword: 12345\n\nService structure:\n- 15 min: Opening Prayer, Singing & Worship\n- 15 min: Sharing from God's Word\n- 25 min: Intercessory Prayer\n- 5 min: Closing Prayer & Benediction\n\nEvery Friday is Testimony Time, presided by Rev. Dr. Ayub Chhinchani.`
  },

  // ── MONDAY PRAYER ──────────────────────────────────────────
  {
    id: 'monday_prayer',
    keywords: ['monday prayer', 'monday meeting', 'monday service', 'monday night', 'prayer monday', 'weekly prayer meeting'],
    reply: `Monday Prayer Meeting is held every Monday at 7:00 PM – 8:00 PM IST.\n\n📍 In-person: Ground Floor, Amenity Hall, Church of Christ (Union Church)\n📱 Also online via Zoom:\nMeeting ID: 218 382 5185 | Passcode: 12345\n\nSchedule:\n- 0–20 min: Opening Prayer, Singing & Worship\n- 20–35 min: Sharing from God's Word\n- 35–55 min: Prayer Points & Intercession\n- 55–60 min: Closing Prayer & Benediction\n\nDifferent church zones participate each week, led by our Deacons and Pastors.`
  },

  // ── THURSDAY COTTAGE PRAYER ────────────────────────────────
  {
    id: 'thursday_prayer',
    keywords: ['thursday', 'cottage prayer', 'home prayer', 'zone prayer', 'zonal prayer', 'neighborhood prayer'],
    reply: `Thursday Cottage Prayer meetings are held every Thursday across all 16 Prayer Zones in Bhubaneswar.\n\nThese are home/cottage-based small-group gatherings rotating between different houses within each zone every week.\n\nActivities include:\n- Bible study & worship\n- Intercessory prayer for the neighborhood\n- Collective church prayer points shared by our Pastors\n- Invited speakers (planned every 3–6 months)\n\n🎄 In December, each zone hosts a special Zonal Christmas Celebration with carols, fellowship, and meals.\n\nContact your zone coordinator to know this week's venue.`
  },

  // ── EVENING ZOOM PRAYER ────────────────────────────────────
  {
    id: 'zoom_prayer',
    keywords: ['zoom prayer', 'evening prayer', 'online prayer', 'friday prayer', 'saturday prayer', 'friday zoom', 'saturday zoom', 'evening zoom', 'zoom meeting'],
    reply: `Evening Zoom Prayer is held every Friday & Saturday at 7:00 PM – 8:00 PM IST.\n\n📱 Platform: Zoom only (no in-person venue)\nZoom ID: 218 382 5185 | Passcode: 12345\n\nSessions intercede for:\n- Prayer requests from the congregation\n- Healing of the sick\n- Strength for elders & those in need\n\nSession structure:\n- 5 min: Welcome & Opening Prayer\n- 10 min: Worship / Singing\n- 15 min: Devotional Talk\n- 25 min: Prayer & Intercession\n- 5 min: Lord's Prayer & Benediction\n\nTo submit a prayer request: call/WhatsApp 7656852269 or email pastor@unionchurch.in`
  },

  // ── QUARTERLY PRAYER WEEK ──────────────────────────────────
  {
    id: 'quarterly_prayer',
    keywords: ['quarterly prayer', 'quarterly week', 'prayer week', 'quarter prayer', 'mission prayer'],
    reply: `The Church Quarterly Prayer Week takes place every first week of a new quarter at 7:00 PM IST daily for six evenings.\n\nEach evening focuses on a specific mission field (e.g., Mayurbhanj, Jagatsinghpur, Kendrapada, Nayagarh, Jajpur, Odisha State Revival).\n\nCheck the Prayer Wings section on the website for the current quarter's schedule and prayer focus.`
  },

  // ── SUNDAY SCHOOL ──────────────────────────────────────────
  {
    id: 'sunday_school',
    keywords: ['sunday school', 'children class', 'kids class', 'junior church', 'sunday school time', 'children service'],
    reply: `Sunday School meets every Sunday morning from 8:00 AM – 9:45 AM.\n\nEnglish Sunday School also runs during the English Worship Service starting at 10:00 AM (in a separate classroom).\n\nSunday School provides Bible-based teaching for children and young learners every week.`
  },

  // ── BAPTISM ────────────────────────────────────────────────
  {
    id: 'baptism',
    keywords: ['baptism', 'baptize', 'baptise', 'baptism class', 'water baptism', 'getting baptized', 'baptism schedule', 'join church', 'become member'],
    reply: `Baptism Classes are held every Saturday at 4:00 PM at the 1st Floor, Amenity Hall, Church of Christ (Union Church).\n\nLive Zoom classes also run simultaneously for those outside Bhubaneswar.\n\nEligibility: Complete 3 months of instruction (minimum 12 classes), then appear for a Baptism Interview.\n\nTopics covered: Sin, Repentance, Forgiveness, Salvation, The Holy Spirit.\n\nTo enrol, contact:\n- Rev. Songram Keshari Singh\n- Evg. Ranjit Singh\n- Er. Michael Rajesh Behera (Secretary) — +91 9439919188`
  },

  // ── WOMEN'S FELLOWSHIP ─────────────────────────────────────
  {
    id: 'womens_fellowship',
    keywords: ['women', 'ladies', 'mahila', 'maa sabha', 'womens fellowship', "women's fellowship", 'mahila samiti', 'sisters meeting', 'ladies fellowship'],
    reply: `Women's Fellowship (Mahila Sabha / Mahila Samiti) meets every Saturday at 4:30 PM at the Amenity Hall, Ground Floor, Union Church.\n\n⚠️ Winter Notice: Preponed to 4:00 PM during the winter season.\n\n3rd Saturday: Combined Bible Study — all women from main church + Sundarpada, Kalinga Vihar & Chandrasekharpur satellite centres gather at Amenity Hall, led by Pastors/guest speakers.\n\nSatellite fellowship coordinators:\n- Sundarpada: Mrs. Sasmita Pradhan\n- Kalinga Vihar: Mrs. Reena Samal\n- Chandrasekharpur: Mrs. Pratima Tandi\n\nMonthly Chain Prayer (2nd Saturday): 11:00 AM – 12:00 PM\nFasting Prayer (Last Saturday): 11:00 AM – 1:00 PM\n\nMahila Samiti Office Bearers (2023–2026):\nPresident: Mrs. Manaharini Muduli\nVice President: Mrs. Minakhi Rout\nSecretary: Mrs. Tarangini Pradhan\nJoint Secretary: Mrs. Itishree Das\nTreasurer: Mrs. Elizabeth Moharana`
  },

  // ── YOUTH FELLOWSHIP ───────────────────────────────────────
  {
    id: 'youth_fellowship',
    keywords: ['youth', 'young people', 'youth fellowship', 'teen', 'college', 'student', 'young adults', 'youth meeting', 'youth programme'],
    reply: `Youth Fellowship meets every Saturday from 5:30 PM – 7:00 PM at the 1st Floor, Amenity Hall, Church of Christ (Union Church).\n\nEach gathering includes: Live Worship, Games, Youth-centric Sermons, Prayer & Intercession, and Fellowship.\n\nAnnual activities:\n- Youth Retreat: Every 15th August\n- Youth Summer Camp: Annually in June (3-day residential outing)\n- Youth Christmas Celebration: 1st Saturday of December\n\nYouth Committee Convenor: Mr. Smruti Ranjan Nayak (Joint Secretary)`
  },

  // ── CE UNION ───────────────────────────────────────────────
  {
    id: 'ce_union',
    keywords: ['ce union', 'christian endeavour', 'ce meeting', 'tuesday meeting', 'ce prayer', 'youth union', 'ce members', 'ce board'],
    reply: `Christian Endeavour (C.E.) Union was established on 28th May 1972 at COCUC.\n\nWeekly Meeting: Every Tuesday at 7:00 PM\nVenue: Church of Christ (Union Church), Bhubaneswar\n\nAnnual membership fees:\n- Non-earning members: ₹100\n- Earning members: ₹200\n- Lifetime membership: ₹1,000\n\nCE Board (2026–2028):\nPresident: Dr. Purnananda Pradhan\nVice President: Santanu Kumar Rout\nSecretary: Rev. Amos Pradhan\nTreasurer: Benjamin Chouhan\n\nFour Cardinal Principles: Confession of Christ, Service for Christ, Loyalty to Christ's Church, Fellowship with all Christ's people.\n\nSpecial events: World CE Prayer Day (2nd Feb), Annual Picnic, Local CE Day (28th May — 3-day programme).`
  },

  // ── CHOIR / WORSHIP TEAM ───────────────────────────────────
  {
    id: 'choir',
    keywords: ['choir', 'worship team', 'music', 'singing', 'choir practice', 'english choir', 'odia choir', 'susamachar', 'sangita'],
    reply: `We have two choir ministries:\n\n🎵 English Choir (Worship Team)\nLeads worship during the English Sunday Service.\nChoir Practice: Every Friday at 7:00 PM\nConvenor: Mr. Santanu Kumar Mohanty | Co-Convenor: Miss. Indira Patra\n\n🎵 Odia Choir (Susamachar Sangita Dala)\nLeads worship during the Odia Sunday Service.\nChoir Practice: Every Saturday at 7:00 PM\nConvenor: Mr. Asit Kumar Mohanty | Co-Convenor: Mr. Pradeep Kumar Roul\n\nInterested in joining? Contact the respective Convenor or Co-Convenor.`
  },

  // ── COUNSELLING ────────────────────────────────────────────
  {
    id: 'counselling',
    keywords: ['counselling', 'counseling', 'counsel', 'pre-marital', 'premarital', 'marriage counselling', 'personal counselling', 'mental support', 'guidance'],
    reply: `We offer the following counselling services:\n\n💬 Pre-Marital Counselling: Provided to candidates by our Pastors before marriage.\n💬 General Counselling: Freely available via our Pastors and Evangelists.\n\nContact our Pastors:\n- Rev. Dr. Ayub Chhinchani: +91 6370484780\n- Rev. Songram Keshari Singh: +91 9437284415\n- Rev. Satish Pani: +91 7008535404\n- Email: pastor@unionchurch.in`
  },

  // ── PASTORS ────────────────────────────────────────────────
  {
    id: 'pastors',
    keywords: ['pastor', 'rev', 'reverend', 'minister', 'head pastor', 'lead pastor', 'clergy', 'ayub', 'songram', 'satish', 'chhinchani', 'pani', 'pastoral team'],
    reply: `Our Pastoral Team:\n\n1. Rev. Dr. Ayub Chhinchani\n   📞 9437418423 | +91 6370484780\n\n2. Rev. Songram Keshari Singh\n   📞 9437284415\n\n3. Rev. Satish Kumar Pani\n   📞 9438518776 | +91 7008535404\n\n📧 pastor@unionchurch.in`
  },

  // ── EVANGELISTS ────────────────────────────────────────────
  {
    id: 'evangelists',
    keywords: ['evangelist', 'evg', 'pratap', 'ranjit', 'outreach'],
    reply: `Our Evangelists:\n\n1. Evg. Pratap Kumar Sahoo\n2. Evg. Ranjit Singh (also coordinates Sundarpada Worship Center)\n\nEvangelists also teach Baptism classes and lead outreach ministries.`
  },

  // ── SECRETARY / OFFICE ─────────────────────────────────────
  {
    id: 'secretary',
    keywords: ['secretary', 'michael', 'behera', 'church office', 'joint secretary', 'treasurer', 'suranjan', 'smruti'],
    reply: `Church Office Bearers:\n\nSecretary: Er. Michael Rajesh Behera\n📞 +91 9439919188 | +91 7337377288\n📧 secretary@unionchurch.in\n\nJoint Secretary: Mr. Smruti Ranjan Nayak\nTreasurer: Mr. Suranjan Thomas`
  },

  // ── ELDERS ─────────────────────────────────────────────────
  {
    id: 'elders',
    keywords: ['elder', 'elders', 'asish parida', 'biren pradhan', 'pradip roul', 'sarat singh', 'sishir puri'],
    reply: `Our Elders (Church Board 2026–29):\n\n1. Mr. Asish Baran Parida\n2. Mr. Biren Kumar Pradhan\n3. Mr. Pradip Kumar Roul\n4. Mr. Sarat Kumar Singh\n5. Mr. Sishir Baran Puri\n\nElders were selected on 21st & 23rd January 2026 by the five-member Supervisory Committee.`
  },

  // ── DEACONS ────────────────────────────────────────────────
  {
    id: 'deacons',
    keywords: ['deacon', 'deaconess', 'church board', 'board members', 'leadership team', 'church leaders'],
    reply: `Church Board — Deacons & Deaconesses (2026–29):\n\nDeacons:\nMr. Adit Jena, Mr. Amrut Kumar Jena, Mr. Benjamin Peter, Mr. Bipra Charan Digal, Mr. Gokula Chandra Pradhan, Mr. Manas Ranjan Behera, Mr. Prafulla Kumar Dash, Mr. Pravat Kumar Chand, Mr. Rajsekhar Sahu, Mr. Ranjan Gan, Mr. Santosh Kumar Nayak, Mr. Satya Ranjan Singh, Mr. Sudhir Kumar Swain\n\nDeaconesses:\nMs. Swarnamayee Patra, Ms. Madhuleeta Samantaray\n\nStand-by Members:\nMr. Samir Kumar Patro, Prof. Anup Kumar Samantaray, Ms. Madhusmita Rout`
  },

  // ── ADDRESS / LOCATION ─────────────────────────────────────
  {
    id: 'address',
    keywords: ['address', 'location', 'where is the church', 'direction', 'how to reach', 'find church', 'church place', 'situated', 'lokseva', 'unit 4', 'unit-4', 'bhubaneswar church', 'map', 'navigate', 'google map'],
    reply: `Church of Christ (Union Church), Bhubaneswar\n\n📍 Lokseva Marg, Unit-4, PO Box 751001\nBhubaneswar, Odisha, India\n\n🗺️ Google Maps: https://www.google.com/maps/place/Union+Church,+Unit+4+Main+St,+Unit+4,+Bhouma+Nagar,+Bhubaneswar,+Odisha+751001\n\nYou can also click "Locate on Map" on our website homepage.`
  },

  // ── CONTACT ────────────────────────────────────────────────
  {
    id: 'contact',
    keywords: ['contact', 'phone', 'number', 'call', 'reach', 'helpline', 'whatsapp', 'get in touch', 'phone number', 'mobile'],
    reply: `Contact Church of Christ (Union Church):\n\n📞 General / WhatsApp: +91 7656852269\n📧 Pastor's Email: pastor@unionchurch.in\n📧 Secretary's Email: secretary@unionchurch.in\n\nFor prayers/support, call a Pastor directly:\n- Rev. Dr. Ayub Chhinchani: +91 6370484780\n- Rev. Songram Keshari Singh: +91 9437284415\n- Rev. Satish Pani: +91 7008535404`
  },

  // ── EMAIL ──────────────────────────────────────────────────
  {
    id: 'email',
    keywords: ['email', 'mail', 'email address', 'write to', 'send email', 'email id'],
    reply: `Our email addresses:\n\n📧 pastor@unionchurch.in — Pastoral support, prayer needs, general inquiries\n📧 secretary@unionchurch.in — Church matters, events, administrative queries`
  },

  // ── DONATION / TITHE / OFFERING ────────────────────────────
  {
    id: 'donation',
    keywords: ['donat', 'tithe', 'offering', 'give', 'giving', 'contribution', 'fund', 'money', 'support ministry', 'financial', 'payment'],
    reply: `To tithe, give offerings, or make donations to support the ministry, please visit the "Tithe, Offering & Donation" section on our website.\n\nFor specific bank or UPI details, please contact:\n- Treasurer: Mr. Suranjan Thomas\n- Church Office: +91 7656852269\n- Email: secretary@unionchurch.in\n\n"Each of you should give what you have decided in your heart to give... for God loves a cheerful giver." — 2 Corinthians 9:7`
  },

  // ── PRAYER REQUEST SUBMISSION ──────────────────────────────
  {
    id: 'prayer_request',
    keywords: ['submit prayer', 'send prayer', 'prayer request', 'prayer need', 'submit request', 'intercession request', 'pray for me', 'need prayer'],
    reply: `To submit a Prayer Request:\n\n🌐 On our website: Go to Activities → Prayer Zones (in the navigation header). Select your zone from the map and click the "Prayer Request" button on your zone card.\n\nYou can also:\n📞 Call/WhatsApp: +91 7656852269\n📧 Email: pastor@unionchurch.in\n\nOur Pastors, Deacons, and church family will intercede for you. You are not alone!`
  },

  // ── PRAYER ZONES OVERVIEW ──────────────────────────────────
  {
    id: 'prayer_zones',
    keywords: ['prayer zone', 'all zones', 'list zones', 'how many zones', 'zones list', 'prayer map', 'zone map', 'find zone', 'my zone', 'which zone', 'zone coordinator', 'prayer zones'],
    reply: `We have 16 Prayer Zones across Bhubaneswar. Each zone holds Cottage Prayer every Thursday at homes within that area.\n\n1.  Bethesda — Unit-1/2/3, Bapuji Nagar, Acharya Vihar (PIN: 751009, 751001, 751022, 751013) [Mr. Biswajeet Samantaray: 79786 19310]\n2.  Ebenezer — Unit-4, Madhusudan Nagar, AG Colony (PIN: 751022, 751001, 751008) [Rev. Amos Chandra Pradhan: 94381 13974]\n3.  Gethsemane — Unit-6, Airport Area, Forest Park (PIN: 751001, 751003, 751009, 751020) [Mr. Ashok Kumar Kar: 82801 65572]\n4.  Hebron — Nayapalli, VIP Colony, IRC Village (PIN: 751012, 751015) [Rev. Oriel Singh: 99378 24639]\n5.  Golgotha — Sahid Nagar, Satya Nagar, Vani Vihar (PIN: 751007, 751004) [Ms. Mita Sahu: 93370 31389]\n6.  Sinai — Unit-8, Baramunda, Raj Bhavan Colony (PIN: 751008, 751003) [Mr. Ratan Kumar Das: 94391 92703]\n7.  Bethel — BJB Nagar, Jharpada, Kalpana Area (PIN: 751018, 751006, 751014) [Er. Michael Rajesh Behera: 94399 19188]\n8.  Emmaus — Old Town, Samantarapur, Rabi Talkies (PIN: 751002) [Mr. Santanu Kumar Rout: 94370 26699]\n9.  Bethany — Sundarpada, Lingaraj Station (PIN: 751002) [Mr. Rajesh Ku. Mohapatra: 63709 68169]\n10. Sophia — NALCO Nagar, Maitri Vihar, Samanta Vihar (PIN: 751013, 751016, 751017, 751023) [Mrs. Ranjeeta Kumar: 89176 91909]\n11. Horeb — Rasulgarh, GGP Colony, Phulnakhara (PIN: 751010, 751025) [Mr. Bibhuti Ranjan Sen: 94395 58510]\n12. Mizpah — Patia, KIIT, Niladri Vihar, Sailashree Vihar (PIN: 751016, 751017, 751021, 751024, 751031) [Mr. Amon Chandra Nag: 94379 64773]\n13. Hermon — Kalinga Nagar, SUM Hospital, Khandagiri (PIN: 751003, 751030) [Mr. Sandeep Mohanty: 94373 53081]\n14. Nazareth — Tamando, Kalinga Vihar, Patrapada (PIN: 751019, 751030, 752054) [Mr. K Tulasi Rao: 94373 87127]\n15. Zion — VSS Nagar, Mancheswar Railway Colony (PIN: 751007, 751013, 751016, 751017) [Dr. Happy Born Nayak: 94370 51610]\n16. Elim — Pokhariput, Jagamara, Dumduma (PIN: 751019, 751020, 751030) [Mr. Chinmay Muduli: 99370 03507]\n\n🗺️ View the interactive map: go to Activities → Prayer Zones on our website.\nTell me your area or PIN code and I'll find your exact zone!`
  },

  // ════════════════════════════════════════════════════════════
  // 16 INDIVIDUAL PRAYER ZONE INTENTS
  // Source: prayerZonesData.js (verified line by line)
  // Each includes: zone name, pincodes, all areas, all coordinators
  // ════════════════════════════════════════════════════════════

  // ── ZONE 1: BETHESDA ───────────────────────────────────────
  {
    id: 'zone_bethesda',
    keywords: [
      'bethesda', 'unit 1', 'unit 2', 'unit 3', 'unit-1', 'unit-2', 'unit-3',
      'bapuji nagar', 'ashok nagar', 'kharavela nagar', 'unit 9', 'unit-9',
      'acharya vihar', 'rrl colony', 'chandrama', '751009'
    ],
    reply: `Your area falls under the Bethesda Zone (Zone 1).\n\n📍 Areas Covered:\nUnit-1, Unit-2, Unit-3, Bapuji Nagar, Ashok Nagar, Kharavela Nagar, Unit-9, Acharya Vihar, RRL Colony, Chandrama Appt.\n\n📮 Pincodes: 751009, 751001, 751022, 751013\n\n👤 Zone Coordinators:\n- Mr. Biswajeet Samantaray: 79786 19310\n- Mr. Santosh Nayak: 99372 14214\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 2: EBENEZER ───────────────────────────────────────
  {
    id: 'zone_ebenezer',
    keywords: [
      'ebenezer', 'unit 4', 'unit-4', 'madhusudan nagar',
      'ag colony', 'a g colony', 'police colony', '120 battalion', 'mla colony', '751022'
    ],
    reply: `Your area falls under the Ebenezer Zone (Zone 2).\n\n📍 Areas Covered:\nUnit-4, Madhusudan Nagar, A G Colony (Old & New), Police Colony, 120 Battalion, MLA Colony\n\n📮 Pincodes: 751022, 751001, 751008\n\n👤 Zone Coordinators:\n- Mr. Asim Das: 943730 69462\n- Mr. Prasant Das: 63722 12253\n- Rev. Amos Chandra Pradhan: 9438113974\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 3: GETHSEMANE ─────────────────────────────────────
  {
    id: 'zone_gethsemane',
    keywords: [
      'gethsemane', 'unit 6', 'unit-6', 'surya nagar', 'airport area',
      'ganga nagar', 'ouat', 'forest park', 'new forest park', '751020'
    ],
    reply: `Your area falls under the Gethsemane Zone (Zone 3).\n\n📍 Areas Covered:\nUnit-6, Surya Nagar, Airport Area, Ganga Nagar, OUAT Area, Forest Park, New Forest Park\n\n📮 Pincodes: 751001, 751003, 751009, 751020\n\n👤 Zone Coordinators:\n- Mr. Ashok Kumar Kar: 82801 65572\n- Mr. Asit Mohanty: 99383 71901\n- Mr. Sandeep Kumar: 99370 03361\n- Ms. Nilima Nayak: 89843 47495\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 4: HEBRON ─────────────────────────────────────────
  {
    id: 'zone_hebron',
    keywords: [
      'hebron', 'nayapalli', 'vip colony', 'rental colony',
      'irc village', 'jayadev vihar', '751012', '751015'
    ],
    reply: `Your area falls under the Hebron Zone (Zone 4).\n\n📍 Areas Covered:\nNayapalli, VIP Colony, Rental Colony, IRC Village, Jayadev Vihar\n\n📮 Pincodes: 751012, 751015\n\n👤 Zone Coordinators:\n- Prof. Anup Ku. Samantaray: 94373 07452 / 90900 80871\n- Rev. Oriel Singh: 99378 24639\n- Mr. Purnanada Pradhan (A): 94392 63392\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 5: GOLGOTHA ───────────────────────────────────────
  {
    id: 'zone_golgotha',
    keywords: [
      'golgotha', 'sahid nagar', 'satya nagar', 'vani vihar', '751007', '751004'
    ],
    reply: `Your area falls under the Golgotha Zone (Zone 5).\n\n📍 Areas Covered:\nSahid Nagar, Satya Nagar, Vani Vihar\n\n📮 Pincodes: 751007, 751004\n\n👤 Zone Coordinators:\n- Mrs. Reena Pradhan\n- Ms. Mita Sahu: 93370 31389\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 6: SINAI ──────────────────────────────────────────
  {
    id: 'zone_sinai',
    keywords: [
      'sinai', 'unit 8', 'unit-8', 'stewart school', 'brit colony',
      'dav school', 'raj bhavan', 'behera sahi', 'baramunda', '751008'
    ],
    reply: `Your area falls under the Sinai Zone (Zone 6).\n\n📍 Areas Covered:\nStewart School Area, BRIT Colony, DAV School Area, Unit-8, Raj Bhavan Colony, Behera Sahi, Baramunda\n\n📮 Pincodes: 751008, 751003\n\n👤 Zone Coordinators:\n- Mr. Ratan Kumar Das: 94391 92703\n- Mr. Sanjeeb Kumar Das (no phone listed)\n- Mr. Sanjeeb Ch Pradhan: 76060 87764\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 7: BETHEL ─────────────────────────────────────────
  {
    id: 'zone_bethel',
    keywords: [
      'bethel', 'badagada', 'kalpana', 'bjb nagar', 'lewis road',
      'buddha nagar', 'gautam nagar', 'jharpada', 'canal road',
      'cuttack puri road', '751018', '751006', '751014'
    ],
    reply: `Your area falls under the Bethel Zone (Zone 7).\n\n📍 Areas Covered:\nBadagada BRIT Colony, Kalpana Area, Cuttack-Puri Road, BJB Nagar, Lewis Road, Buddha Nagar, Gautam Nagar, Jharpada, Canal Road\n\n📮 Pincodes: 751018, 751006, 751014\n\n👤 Zone Coordinators:\n- Er. Michael Rajesh Behera: 94399 19188\n- Mr. Rajballabh Supakar: 88954 35749\n- Mr. Swarajya Jena: 94372 61383\n- Mr. Samuel Pradhan: 73810 23430\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 8: EMMAUS ─────────────────────────────────────────
  {
    id: 'zone_emmaus',
    keywords: [
      'emmaus', 'old town', 'samantarapur', 'rabi talkies',
      'bramheswarpatna', 'brahmeswarpatna', 'satyasai temple', '751002'
    ],
    reply: `Your area falls under the Emmaus Zone (Zone 8).\n\n📍 Areas Covered:\nOld Town Area, Samantarapur, Rabi Talkies Area, Bramheswarpatna, Satyasai Temple Area\n\n📮 Pincode: 751002\n\n👤 Zone Coordinators:\n- Mr. Santanu Kumar Rout: 94370 26699\n- Mr. J C Pal (no phone listed)\n- Mr. Gourab Bardhan: 94370 52547\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 9: BETHANY ────────────────────────────────────────
  {
    id: 'zone_bethany',
    keywords: [
      'bethany', 'sundarpada', 'lingaraj station', 'lingaraj road station',
      'kapila prasad'
    ],
    reply: `Your area falls under the Bethany Zone (Zone 9).\n\n📍 Areas Covered:\nSundarpada, Lingaraj Road Station Area, Kapila Prasad\n\n📮 Pincode: 751002\n\n👤 Zone Coordinators:\n- Mr. Rajesh Ku. Mohapatra: 63709 68169\n- Mr. Alekh Chandra Das (no phone listed)\n- Mr. Prafulla Kumar Dash: 94398 75527\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 10: SOPHIA ────────────────────────────────────────
  {
    id: 'zone_sophia',
    keywords: [
      'sophia', 'nalco nagar', 'nalco', 'samanta vihar', 'osap',
      'maitri vihar', 'bda colony', 'bda basti', 'gajapati nagar b',
      '751013', '751016', '751017', '751023'
    ],
    reply: `Your area falls under the Sophia Zone (Zone 10).\n\n📍 Areas Covered:\nNALCO Nagar, Samanta Vihar, OSAP, Maitri Vihar, BDA Colony, BDA Basti, Gajapati Nagar - B\n\n📮 Pincodes: 751013, 751016, 751017, 751023\n\n👤 Zone Coordinators:\n- Mrs. Ranjeeta Kumar: 89176 91909\n- Mr. Deba Ranjan Pani: 88951 86975\n- Mr. Daniel Digal (no phone listed)\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 11: HOREB ─────────────────────────────────────────
  {
    id: 'zone_horeb',
    keywords: [
      'horeb', 'rasulgarh', 'ggp colony', 'phulnakhara', 'kesura',
      '751010', '751025'
    ],
    reply: `Your area falls under the Horeb Zone (Zone 11).\n\n📍 Areas Covered:\nGGP Colony, Phulnakhara, Kesura, Rasulgarh\n\n📮 Pincodes: 751010, 751025\n\n👤 Zone Coordinators:\n- Mr. Bibhuti Ranjan Sen: 94395 58510\n- Mr. V L S S Raj: 94398 00281 / 97771 05840\n- Mr. Ranjan Gan: 93372 61878\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 12: MIZPAH ────────────────────────────────────────
  {
    id: 'zone_mizpah',
    keywords: [
      'mizpah', 'patia', 'kiit', 'niladri vihar', 'sailashree vihar',
      'saileshree vihar', 'kanan vihar', 'city commercial centre',
      'prasanti vihar', 'nandan vihar', '751021', '751024', '751031'
    ],
    reply: `Your area falls under the Mizpah Zone (Zone 12).\n\n📍 Areas Covered:\nPatia, KIIT Campus, Niladri Vihar, Saileshree Vihar, Kanan Vihar, City Commercial Centre, Prasanti Vihar, Nandan Vihar\n\n📮 Pincodes: 751016, 751017, 751021, 751024, 751031\n\n👤 Zone Coordinators:\n- Mr. Amon Chandra Nag: 94379 64773\n- Rev. Satya Ranjan Singh: 96688 09337\n- Mr. Suranjan Thomas: 94385 68600\n- Mr. Ashok Kumar Nanda: 89175 97757\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 13: HERMON ────────────────────────────────────────
  {
    id: 'zone_hermon',
    keywords: [
      'hermon', 'kalinga studio', 'kalinga nagar', 'sum hospital',
      'khandagiri bari', 'malipada', 'ghatikia', 'bharatpur',
      '751003', '751030'
    ],
    reply: `Your area falls under the Hermon Zone (Zone 13).\n\n📍 Areas Covered:\nKalinga Studio Area, Kalinga Nagar, SUM Hospital Area, Khandagiri Bari, Malipada, Ghatikia, Bharatpur\n\n📮 Pincodes: 751003, 751030\n\n👤 Zone Coordinator:\n- Mr. Sandeep Mohanty: 94373 53081\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 14: NAZARETH ──────────────────────────────────────
  {
    id: 'zone_nazareth',
    keywords: [
      'nazareth', 'tamando', 'patrapada', 'udayagiri vihar',
      'alu godam', 'satyasai enclave', 'tata ariana', '751019', '752054'
    ],
    reply: `Your area falls under the Nazareth Zone (Zone 14).\n\n📍 Areas Covered:\nTamando, Kalinga Vihar, Patrapada, Udayagiri Vihar, Alu Godam, Satyasai Enclave, Tata Ariana, Khandagiri\n\n📮 Pincodes: 751019, 751030, 752054\n\n👤 Zone Coordinators:\n- Mr. K Tulasi Rao: 94373 87127\n- Mr. Braja Kishore Das: 84569 83222\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 15: ZION ──────────────────────────────────────────
  {
    id: 'zone_zion',
    keywords: [
      'zion', 'vss nagar', 'mancheswar', 'railway colony',
      'it colony', 'rangamatia', 'sainik school', 'chakeisiani',
      'netaji enclave', 'gajapati nagar a'
    ],
    reply: `Your area falls under the Zion Zone (Zone 15).\n\n📍 Areas Covered:\nVSS Nagar, Gajapati Nagar - A (Near Sainik School), Rangamatia, Mancheswar Railway Colony, IT Colony, Chakeisiani, Netaji Enclave\n\n📮 Pincodes: 751007, 751013, 751016, 751017\n\n👤 Zone Coordinators:\n- Dr. Happy Born Nayak: 94370 51610\n- Mr. Arup Das (no phone listed)\n- Mr. Abhijeet Mohapatra: 94393 39794\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ── ZONE 16: ELIM ──────────────────────────────────────────
  {
    id: 'zone_elim',
    keywords: [
      'elim', 'pokhariput', 'jagamara', 'jagamohan nagar', 'ganesh nagar',
      'krishna garden', 'dharma vihar', 'satabdi nagar', 'dumduma',
      'soubhagya nagar', 'cosmopolis', 'dn oxypark', 'sai enclave', 'aiginia'
    ],
    reply: `Your area falls under the Elim Zone (Zone 16).\n\n📍 Areas Covered:\nPokhariput, Jagamara, Jagamohan Nagar, Ganesh Nagar, Krishna Garden, Dharma Vihar, Satabdi Nagar, Dumduma, Soubhagya Nagar, Khandagiri, Cosmopolis, DN Oxypark, Sai Enclave & Aiginia\n\n📮 Pincodes: 751019, 751020, 751030\n\n👤 Zone Coordinators:\n- Mr. Chinmay Muduli: 99370 03507\n- Mr. Amrut Jena: 98612 82886\n- Mr. Adit Kumar Jena: 95830 66358\n\nCottage Prayer is held every Thursday — contact your coordinator for this week's venue.`
  },

  // ════════════════════════════════════════════════════════════
  // SATELLITE CHURCHES (3 main + mission fields)
  // Source: chatbot_knowledge.txt + service-times/page.js
  // ════════════════════════════════════════════════════════════
  {
    id: 'satellite_churches',
    keywords: [
      'satellite church', 'worship center', 'branch church',
      'cs pur', 'chandrasekharpur', 'kalinga vihar church',
      'sundarpada church', 'jagatsinghpur', 'baripada', 'nayagarh',
      'satellite worship', 'branch'
    ],
    reply: `We have 3 Satellite Worship Centers in Bhubaneswar:\n\n1. Chandrasekharpur (C.S. Pur) Worship Center\n   📅 Every Sunday at 10:00 AM\n   Coordinator: Mr. Amon Chandra Nag\n\n2. Kalinga Vihar Worship Center\n   📅 Every Sunday at 10:00 AM (Est. 12th July 2015)\n   Lord's Supper: 3rd Sunday of the month\n\n3. Sundarpada Worship Center\n   📅 Every Sunday at 10:00 AM (Est. 26th Feb 2017)\n   Coordinator: Evg. Ranjit Singh\n   Lord's Supper: 4th Sunday of the month\n\nWorship is also conducted at mission fields in: Jagatsinghpur, Baripada, and Nayagarh.\n\n⚠️ On Christmas & Good Friday, only the main church service is held — no satellite center services.`
  },

  // ── TESTIMONY ──────────────────────────────────────────────
  {
    id: 'testimony',
    keywords: ['testimony', 'testimonies', 'share testimony', 'read testimony', 'faith story', 'share your story', 'upload testimony'],
    reply: `You can read and share testimonies on our website!\n\n📖 To read testimonies: Visit the "Share Your Testimony" section on the homepage (scroll down).\n\n✍️ To submit your own: Click "Share a Testimony" and fill in the form. Your story of faith and deliverance will encourage others in the church family!\n\n"They triumphed over him by the blood of the Lamb and by the word of their testimony." — Revelation 12:11`
  },

  // ── YOUTUBE / VIDEOS ───────────────────────────────────────
  {
    id: 'youtube',
    keywords: ['youtube', 'video', 'sermon', 'watch', 'prato jyoti', 'santi ro barta', 'devotional', 'broadcast', 'live', 'messages', 'programme', 'cocbhubaneswar'],
    reply: `Our YouTube channel features 3 regularly updated programmes:\n\n1. 🎤 Sermon — Sunday sermons and messages by our Pastors and guest speakers\n2. 🌟 Prato Jyoti — Devotional video programme (updated regularly)\n3. 🕊️ Santi ro Barta — Gospel messages in Odia (updated regularly)\n\n📺 Watch at: youtube.com/cocbhubaneswar\n\nUpcoming livestreams are listed in the "Upcoming Events" section on our homepage. New premieres appear as they are scheduled — stay connected!`
  },

  // ── BLOG ───────────────────────────────────────────────────
  {
    id: 'blog',
    keywords: ['blog', 'article', 'read', 'devotion', 'inspiration', 'post', 'publication', 'blogs'],
    reply: `Visit the "Blog & Inspiration" section on our website homepage to read devotional articles, messages, and inspiring stories written by our Pastors and church members.\n\nNew blog posts are published regularly. You can also find the Blog link in the website navigation menu.`
  },

  // ── SOCIAL MEDIA ───────────────────────────────────────────
  {
    id: 'social_media',
    keywords: ['facebook', 'instagram', 'twitter', 'social media', 'follow us', 'social', 'fb', 'insta'],
    reply: `Follow us on social media:\n\n📘 Facebook: facebook.com/cocbhubaneswar\n📺 YouTube: youtube.com/cocbhubaneswar\n📸 Instagram: instagram.com/cocbbsr\n🐦 Twitter/X: twitter.com/COCUCBBSR`
  },

  // ── CHURCH HISTORY ─────────────────────────────────────────
  {
    id: 'history',
    keywords: ['history', 'established', 'founded', 'started', 'when was', 'how old', 'origin', 'registration', 'society'],
    reply: `Church of Christ (Union Church), Bhubaneswar is located in the heart of the city and serves as a Worship Center meeting the spiritual needs of the people.\n\nIn 1998, the Church was registered as a society under the Societies Registration Act.\n\n"God has been gracious and we are here not by our strength but by His faithfulness."\n\nWe now have 16 Prayer Zones across Bhubaneswar, 3 satellite worship centers, and active mission fields across Odisha.`
  },

  // ── CHURCH UPDATES ─────────────────────────────────────────
  {
    id: 'updates',
    keywords: ['notice', 'weekly notice', 'update', 'announcement', 'church update', 'news', 'bulletin', 'special programme', 'speaking arrangement'],
    reply: `Our Church Updates section (on the homepage) has 3 live sections updated regularly:\n\n1. 📋 Weekly Notices — Church notices and weekly updates\n2. 📅 Special Programmes — Upcoming special events\n3. 🎤 Speaking Arrangements — Speaker schedules for services\n\nCheck the homepage or the navigation for the latest information.`
  },

  // ── FEEDBACK ──────────────────────────────────────────────
  {
    id: 'feedback',
    keywords: ['feedback', 'suggestion', 'complaint', 'review', 'feedback form'],
    reply: `We value your feedback! Please use the Feedback Form available in the footer of our website to share your suggestions, prayer needs, or any inquiries with the church team.`
  },

  // ── WHAT WE BELIEVE ───────────────────────────────────────
  {
    id: 'beliefs',
    keywords: ['believe', 'beliefs', 'doctrine', 'faith', 'statement of faith', 'what we believe', 'denomination', 'church of christ'],
    reply: `Church of Christ (Union Church) is a Christian congregation that holds firm to the Word of God. For our full Statement of Faith and doctrinal beliefs, visit the "About → What We Believe" section on our website.\n\nOur Lord and Savior Jesus Christ said: "I am the Way, the Truth, and the Life" — John 14:6`
  },

  // ── MISSION FIELDS ────────────────────────────────────────
  {
    id: 'missions',
    keywords: ['mission', 'outreach', 'mission field', 'evangelism', 'mayurbhanj', 'jajpur', 'kendrapada', 'nayagarh', 'jagatsinghpur'],
    reply: `Our church actively supports mission fields across Odisha:\n\n- Mayurbhanj\n- Jagatsinghpur\n- Kendrapada\n- Nayagarh\n- Jajpur (newly opening)\n\nMission fields are prayed for during our Quarterly Prayer Week. Evangelist teams are actively working in tribal areas to plant churches and spread the Gospel.`
  },

  // ── SUPERVISORY COMMITTEE ─────────────────────────────────
  {
    id: 'supervisory',
    keywords: ['supervisory committee', 'supervisory', 'five member', 'committee', 'governance', 'election'],
    reply: `The Church Board elections are conducted by a five-member Supervisory Committee. The Church Board (2026–29) was elected on 21st & 23rd January 2026. Visit the "About → Supervisory Committee" page on our website for more details.`
  },

];


// ─────────────────────────────────────────────────────────────
// STAGE 3: MATCHING ENGINE
// Scores each intent by total keyword character length matched.
// Longer/more-specific keyword = higher score = wins.
// ─────────────────────────────────────────────────────────────
export function matchIntent(normalizedText) {
  let bestMatch = null;
  let bestScore = 0;

  for (const intent of INTENTS) {
    let score = 0;
    for (const kw of intent.keywords) {
      if (normalizedText.includes(kw)) {
        score += kw.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = intent;
    }
  }

  return bestScore > 0 ? bestMatch : null;
}


// ─────────────────────────────────────────────────────────────
// FALLBACK
// ─────────────────────────────────────────────────────────────
export const FALLBACK_SUGGESTIONS = [
  'Service Timings', 'Pastors', 'Prayer Zones', 'Baptism Classes',
  'Youth Fellowship', "Women's Fellowship", 'Contact Us', 'Donation',
  'YouTube / Sermons', 'Prayer Request', 'Blog', 'Testimonies'
];

export const FALLBACK_REPLY = `I'm not sure I understood that. Here are some things I can help with — tap one to ask:`;

// ─────────────────────────────────────────────────────────────
// OFF-TOPIC DETECTOR
// Catches math, general knowledge, and clearly non-church/
// non-biblical questions before they reach the AI.
// Returns true if the message is off-topic.
// ─────────────────────────────────────────────────────────────
export function isOffTopic(normalizedText) {
  // Pure math expressions (e.g. "2+1", "5 * 3", "what is 10/2")
  if (/\b\d+\s*[+\-*/^x×÷]\s*\d+/.test(normalizedText)) return true;
  if (/\bwhat(\sis)?\s+\d+\s*(plus|minus|times|divided by|\+|\-|\*|\/|x)\s*\d+/i.test(normalizedText)) return true;
  if (/^\s*[\d\s+\-*/^x×÷().]+\s*[=?]?\s*$/.test(normalizedText)) return true;
  // Clearly off-topic subject keywords (non-biblical, non-church)
  const offTopicTerms = [
    'calculate', 'calculator', 'maths', 'algebra', 'geometry', 'trigonometry',
    'chemistry', 'physics', 'biology', 'periodic table', 'atom', 'molecule',
    'capital city', 'president', 'prime minister', 'stock market', 'cricket',
    'football', 'bollywood', 'movie', 'film', 'song', 'music band',
    'recipe', 'cook', 'weather', 'forecast', 'temperature',
    'programming', 'python', 'javascript', 'html', 'css', 'code',
    'write a poem', 'write an essay', 'tell me a joke',
  ];
  return offTopicTerms.some(term => normalizedText.includes(term));
}

