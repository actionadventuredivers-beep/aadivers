/*!
 * Clair FAQ Cache — Verified Answers for Action Adventure Divers
 * Zero-token responses for pricing-critical and high-frequency questions
 * 
 * Include BEFORE clair-widget.js:
 *   <script src="js/clair-faq-cache.js"></script>
 *   <script src="js/clair-widget.js"></script>
 */

(function () {
  'use strict';

  // Verified FAQ answers - SOURCE OF TRUTH for pricing and policies
  // These answers bypass the LLM entirely for guaranteed accuracy
  var FAQ_CACHE = {
    // ========== PRICING (CRITICAL - MUST BE EXACT) ==========
    'how much is a two-tank dive': {
      answer: 'A two-tank dive is **$150** per person. This includes two guided dives at different sites, full equipment rental, surface interval with fruit, and marine park fees.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is a single tank dive': {
      answer: 'A single tank dive is **$75** per person. Includes one guided dive (45–60 min), full equipment rental, and marine park fees.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is a night dive': {
      answer: 'A night dive is **$115** per person. Includes torch, full equipment, and departs at 5:45 PM. Fairlyland is the most popular night dive site.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is discover scuba': {
      answer: 'Discover Scuba is **$125** per person. Includes pool/classroom session, one supervised open-water dive, all equipment, and PADI Discover Scuba certification. No prior certification needed.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is open water': {
      answer: 'Open Water Diver course is **$375** per person. Includes PADI e-learning (purchased separately from PADI), pool sessions, open-water dives, all materials and equipment. Full lifetime certification.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is advanced open water': {
      answer: 'Advanced Open Water is **$315** per person. Includes 5 adventure dives (Deep and Navigation required, plus 3 electives), all materials and equipment.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is referral': {
      answer: 'Referral course is **$300** per person. For divers who have completed classroom/pool elsewhere and need only open-water dives.',
      tokens: 0,
      category: 'pricing'
    },
    'how much is nitrox': {
      answer: 'Nitrox fills are **$15 per tank** (32% or 36%).',
      tokens: 0,
      category: 'pricing'
    },
    'group discount': {
      answer: 'Groups of **6 or more** receive a discounted rate. We can mix divers, snorkellers, and course students. Contact us with group size for a custom quote.',
      tokens: 0,
      category: 'pricing'
    },
    'what is included in the price': {
      answer: 'All dive packages include: tanks, weights, professional PADI guide, and full equipment rental (mask, fins, BCD, regulator, wetsuit). Marine park fees included. Bring only swimsuit, towel, and reef-safe sunscreen.',
      tokens: 0,
      category: 'pricing'
    },

    // ========== OPERATIONS ==========
    'are you open saturdays': {
      answer: 'No, we are **closed Saturdays** (day of rest). Business hours Mon–Fri 8 AM – 6 PM. Morning dives depart 8:15 AM, evening dives 5:45 PM.',
      tokens: 0,
      category: 'operations'
    },
    'what are your hours': {
      answer: 'Business hours: Mon–Fri 8 AM – 6 PM. **Closed Saturdays**. Morning dives depart 8:15 AM, evening dives 5:45 PM.',
      tokens: 0,
      category: 'operations'
    },
    'when do dives leave': {
      answer: 'Morning departure: **8:15 AM**. Evening departure: **5:45 PM**. Closed Saturdays.',
      tokens: 0,
      category: 'operations'
    },

    // ========== MEDICAL (SAFETY-CRITICAL) ==========
    'i have asthma can i dive': {
      answer: 'Only a doctor can give dive medical clearance. Asthma requires physician approval — ideally a dive medicine specialist. We require all divers to complete a medical questionnaire. Please consult your doctor before booking.',
      tokens: 0,
      category: 'medical'
    },
    'medical clearance': {
      answer: 'Only a doctor can give dive clearance. Complete our medical questionnaire. Conditions requiring physician approval: asthma, heart conditions, diabetes, epilepsy, pregnancy, ear/sinus issues, recent surgery, medications. Consult a dive medicine specialist.',
      tokens: 0,
      category: 'medical'
    },

    // ========== REFRESHER ==========
    'refresher course': {
      answer: 'We offer **Refresher (ReActivate)** sessions — about 1 hour reviewing key skills in shallow water/pool before your dive. Perfect if you haven\'t dived in years. Malgretoute and Fairlyland are great gentle sites for your first dive back.',
      tokens: 0,
      category: 'refresher'
    },
    'haven\'t dived in years': {
      answer: 'Very common! We run **Refresher (ReActivate)** sessions — ~1 hour in shallow water reviewing key skills before you head out. Malgretoute and Fairlyland are lovely gentle sites for a first dive back. How long has it been?',
      tokens: 0,
      category: 'refresher'
    },

    // ========== DIVE SITES ==========
    'what dive sites do you run': {
      answer: 'We dive **8 sites**, all 2–5 minutes from Hummingbird Beach:\n\n**Beginner:**\n- Fairlyland (5–18m, reef, shore/boat, night dives)\n- Anse Chastanet Reef (3–16m, shore entry, great for Discover Scuba)\n- Malgretoute (5–25m, gentle wall, seahorses, frogfish, turtles)\n\n**Intermediate:**\n- Superman\'s Flight (20–30m, drift, eagle rays, turtles)\n- Chester\'s Fave (10–28m, wall/drift, Chester\'s favorite)\n\n**Advanced:**\n- The Pinnacles (15–30m, nurse sharks, swim-throughs)\n- Chili\'s Fave (18–35m, eagle rays, stronger current)\n- Trou Diable (25–40m, reef sharks, deep channel)',
      tokens: 0,
      category: 'sites'
    },
    'beginner dive sites': {
      answer: 'Best for beginners: **Fairlyland** (5–18m, reef, night dives), **Anse Chastanet Reef** (3–16m, shore entry, great for Discover Scuba), **Malgretoute** (5–25m, gentle wall, seahorses, turtles). All 2–5 min boat ride.',
      tokens: 0,
      category: 'sites'
    },
    'advanced dive sites': {
      answer: 'Advanced sites: **The Pinnacles** (15–30m, nurse sharks, swim-throughs, Nov–Jun), **Chili\'s Fave** (18–35m, eagle rays, stronger current, Jan–Apr), **Trou Diable** (25–40m, reef sharks, deep channel, Dec–Jun). Require Advanced Open Water + recent experience.',
      tokens: 0,
      category: 'sites'
    },

    // ========== SNORKELING ==========
    'can i snorkel': {
      answer: 'Yes! **Fairlyland** and **Anse Chastanet Reef** are excellent snorkel sites — coral starts in just a few metres. We offer dedicated snorkel trips or can combine snorkelling with diving for mixed groups.',
      tokens: 0,
      category: 'snorkeling'
    },
    'snorkeling': {
      answer: 'Yes! **Fairlyland** and **Anse Chastanet Reef** are excellent snorkel sites — coral starts in just a few metres. We offer dedicated snorkel trips or can combine snorkelling with diving for mixed groups.',
      tokens: 0,
      category: 'snorkeling'
    },

    // ========== BOOKING ==========
    'how do i book': {
      answer: 'Booking is quick: use the form at **#contact**, WhatsApp **+1 (758) 485-1317**, or email **info@aadivers.net**. Include your dates, number of divers, certification level, and interests. We reply within ~2 hours on business days. Closed Saturdays.',
      tokens: 0,
      category: 'booking'
    },
    'availability': {
      answer: 'I can\'t see live availability. For booking: WhatsApp **+1 (758) 485-1317**, use the **#contact** form, or email **info@aadivers.net** with your dates and cert level. Team replies within ~2 hours on business days. Closed Saturdays.',
      tokens: 0,
      category: 'booking'
    },

    // ========== EQUIPMENT ==========
    'equipment rental': {
      answer: 'All gear included: mask, fins, BCD, regulator, wetsuit, tank, weights — wide range of sizes. Dive computers available to rent. Bring swimsuit, towel, reef-safe sunscreen (we sell reef-safe options at the shop).',
      tokens: 0,
      category: 'equipment'
    },
    'can i bring my own gear': {
      answer: 'Absolutely! Many experienced divers prefer their own gear. Recommend servicing before travel. We can rinse and store your gear between dives. Rental gear included in price if you need anything.',
      tokens: 0,
      category: 'equipment'
    },

    // ========== WEATHER/CANCELLATION ==========
    'bad weather': {
      answer: 'Soufrière Bay is naturally protected — we dive most days year-round. If conditions are unsafe, we reschedule or modify the plan. Weather cancellation = alternative dates or full refund. Dec–May usually best visibility.',
      tokens: 0,
      category: 'weather'
    },
    'cancellation policy': {
      answer: 'If we cancel for weather: alternative dates or full refund. If you cancel, contact us as soon as possible. Closed Saturdays.',
      tokens: 0,
      category: 'weather'
    },

    // ========== CONSERVATION ==========
    'reef safe sunscreen': {
      answer: 'We **require reef-safe sunscreen**. Chemical sunscreens with oxybenzone/octinoxate damage coral larvae and cause bleaching. We provide reef-safe options at the shop.',
      tokens: 0,
      category: 'conservation'
    },
    'conservation': {
      answer: 'We participate in: reef restoration (coral propagation/transplanting), lionfish management (Chester actively spears invasive lionfish), reef-safe sunscreen requirement, no-touch diving policy, community partnerships (beach cleanups, reef monitoring, ocean literacy). Every diver supports local conservation.',
      tokens: 0,
      category: 'conservation'
    },

    // ========== CONTACT ==========
    'phone number': {
      answer: 'WhatsApp/Call: **+1 (758) 485-1317** or **+1 (758) 459-5599**. Email: **info@aadivers.net**. We respond within ~2 hours on business days. Closed Saturdays.',
      tokens: 0,
      category: 'contact'
    },
    'contact': {
      answer: 'WhatsApp/Call: **+1 (758) 485-1317** or **+1 (758) 459-5599**. Email: **info@aadivers.net**. Hummingbird Beach, Mamin, Soufrière, St. Lucia. Respond within ~2 hours on business days. Closed Saturdays.',
      tokens: 0,
      category: 'contact'
    },

    // ========== GETTING THERE ==========
    'how to get there': {
      answer: 'Fly into **Hewanorra Intl Airport (UVF)** — 45 min drive to Soufrière. We\'re on **Hummingbird Beach**, next to Still Beach Resort. Taxis readily available. If staying in Soufrière, short walk or taxi.',
      tokens: 0,
      category: 'location'
    },
    'where are you located': {
      answer: '**Hummingbird Beach Resort**, Mamin, Soufrière, St. Lucia. Next to Still Beach Resort. 45 min from UVF airport.',
      tokens: 0,
      category: 'location'
    }
  };

  // Normalize question for matching
  function normalize(q) {
    return String(q || '')
      .toLowerCase()
      .replace(/[?.!,;:]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Find best FAQ match
  function findMatch(question) {
    var norm = normalize(question);
    
    // Exact key match first
    if (FAQ_CACHE[norm]) return FAQ_CACHE[norm];
    
    // Partial match - check if question contains key phrases
    var bestMatch = null;
    var bestScore = 0;
    
    Object.keys(FAQ_CACHE).forEach(function(key) {
      var keywords = key.split(' ');
      var score = 0;
      keywords.forEach(function(kw) {
        if (norm.indexOf(kw) > -1) score += kw.length;
      });
      if (score > bestScore) {
        bestScore = score;
        bestMatch = FAQ_CACHE[key];
      }
    });
    
    // Require minimum score for partial match
    return bestScore > 8 ? bestMatch : null;
  }

  // Public API
  window.ClairFAQ = {
    cache: FAQ_CACHE,
    find: findMatch,
    normalize: normalize,
    
    // Check if question has a cached answer
    hasAnswer: function(question) {
      return !!findMatch(question);
    },
    
    // Get cached answer
    getAnswer: function(question) {
      var match = findMatch(question);
      return match ? match.answer : null;
    }
  };

  console.log('[Clair FAQ] Cache loaded with ' + Object.keys(FAQ_CACHE).length + ' verified answers');
})();