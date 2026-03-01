import { useState, useMemo } from "react";

// ─── FACTOR DEFINITIONS ───────────────────────────────────────────────────────
const FACTORS = [
  { id: "metro",     label: "Infrastructure & Metro",    icon: "🚇", defaultWeight: 20, desc: "Current metro access + upcoming lines within 1km" },
  { id: "employment",label: "Employment Proximity",       icon: "🏢", defaultWeight: 20, desc: "Distance to major IT parks, SEZs, tech corridors" },
  { id: "supply",    label: "Supply / Demand Balance",    icon: "🏗️", defaultWeight: 15, desc: "Inventory absorption rate vs new launches" },
  { id: "trajectory",label: "Historical Price Trajectory",icon: "📈", defaultWeight: 15, desc: "3-year CAGR momentum and consistency" },
  { id: "social",    label: "Social Infrastructure",      icon: "🏫", defaultWeight: 10, desc: "Schools, hospitals, malls, F&B density" },
  { id: "policy",    label: "Policy & Govt Tailwinds",    icon: "🏛️", defaultWeight: 10, desc: "BDA master plan, SEZ, corridor designations" },
  { id: "liveability",label: "Liveability & Environment", icon: "🌿", defaultWeight: 5,  desc: "Green cover, lake proximity, flood risk, noise" },
  { id: "affordability",label: "Affordability Gap",       icon: "💰", defaultWeight: 5,  desc: "Gap between current price and estimated ceiling" },
];

// ─── RAW FACTOR SCORES (0–10) per area ────────────────────────────────────────
// metro: 10=operational station, 8=station <500m upcoming, 6=station 500m-2km upcoming, 4=nearby bus/rail, 2=none
// employment: 10=in IT park zone, 8=<3km, 6=3-8km, 4=8-15km, 2=>15km
// supply: 10=very constrained supply high demand, 5=balanced, 2=oversupply
// trajectory: based on 3yr CAGR data above
// social: 10=excellent schools+hospitals+malls, 5=decent, 2=sparse
// policy: 10=multiple active schemes/corridors, 5=some, 2=none
// liveability: 10=green+lakes+low pollution, 5=average, 2=industrial/noisy
// affordability: 10=large gap to ceiling (cheap area near good infra), 5=moderate, 2=already at ceiling

const ZONES = [
  {
    id: "central", name: "Central Bangalore", tagline: "The Heritage Core",
    color: "#F59E0B", glow: "rgba(245,158,11,0.15)", border: "rgba(245,158,11,0.3)", icon: "🏛️",
    areas: [
      { name: "MG Road / Brigade Road",     vibe: "Commercial & Upscale",      metro: "Purple",                   avgRent: "₹35–70k",  psf: "₹15,000–22,000", known: "Shopping, nightlife, expat hub",           appr: {2020:-2,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:9,employment:8,supply:3,trajectory:7,social:9,policy:5,liveability:5,affordability:2} },
      { name: "Indiranagar",                vibe: "Trendy & Cosmopolitan",     metro: "Purple",                   avgRent: "₹30–65k",  psf: "₹12,000–18,000", known: "100ft Road cafes, premium dining",         appr: {2020:-1,2021:6,2022:12,2023:14,2024:12,2025:9},  scores: {metro:9,employment:7,supply:4,trajectory:8,social:9,policy:5,liveability:6,affordability:3} },
      { name: "Koramangala",                vibe: "Startup & Vibrant",         metro: "Yellow (nearby)",          avgRent: "₹25–60k",  psf: "₹11,000–17,000", known: "Billionaire St, startup ecosystem",        appr: {2020:-2,2021:7,2022:13,2023:16,2024:13,2025:10}, scores: {metro:6,employment:8,supply:4,trajectory:9,social:9,policy:5,liveability:6,affordability:4} },
      { name: "Richmond Town / Lavelle Rd", vibe: "Luxury & Quiet",            metro: "Purple (nearby)",          avgRent: "₹40–90k",  psf: "₹18,000–28,000", known: "Heritage bungalows, embassies",            appr: {2020:-3,2021:4,2022:9,2023:11,2024:10,2025:8},   scores: {metro:7,employment:6,supply:3,trajectory:6,social:8,policy:4,liveability:7,affordability:2} },
      { name: "Vasanth Nagar",              vibe: "Serene & Central",          metro: "Green (nearby)",           avgRent: "₹25–55k",  psf: "₹12,000–17,000", known: "Palace grounds proximity",                 appr: {2020:-2,2021:4,2022:9,2023:11,2024:9,2025:7},    scores: {metro:7,employment:6,supply:3,trajectory:6,social:8,policy:4,liveability:7,affordability:3} },
      { name: "Benson Town",                vibe: "Colonial Charm",            metro: "None",                     avgRent: "₹20–45k",  psf: "₹10,000–15,000", known: "Old Bangalore character, churches",        appr: {2020:-3,2021:3,2022:8,2023:10,2024:8,2025:6},    scores: {metro:3,employment:6,supply:4,trajectory:5,social:7,policy:3,liveability:7,affordability:4} },
      { name: "Shivajinagar",               vibe: "Dense & Connected",         metro: "Pink (upcoming)",          avgRent: "₹15–35k",  psf: "₹9,000–14,000",  known: "Central business district, courts",        appr: {2020:-2,2021:4,2022:9,2023:11,2024:10,2025:8},   scores: {metro:7,employment:7,supply:5,trajectory:6,social:7,policy:6,liveability:4,affordability:5} },
      { name: "Frazer Town",                vibe: "Cultural Melting Pot",      metro: "None",                     avgRent: "₹18–40k",  psf: "₹9,500–14,500",  known: "Multi-cultural, restaurants",              appr: {2020:-2,2021:4,2022:8,2023:10,2024:9,2025:7},    scores: {metro:3,employment:6,supply:4,trajectory:5,social:7,policy:3,liveability:6,affordability:5} },
      { name: "Cox Town",                   vibe: "Quiet Heritage",            metro: "None",                     avgRent: "₹16–38k",  psf: "₹9,000–13,500",  known: "Old bungalows, quiet lanes",               appr: {2020:-3,2021:3,2022:7,2023:9,2024:8,2025:6},     scores: {metro:3,employment:5,supply:4,trajectory:5,social:6,policy:3,liveability:7,affordability:5} },
      { name: "Ulsoor",                     vibe: "Lake-facing Residential",   metro: "Purple (nearby)",          avgRent: "₹20–45k",  psf: "₹10,000–16,000", known: "Ulsoor Lake, defence area",                appr: {2020:-1,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:7,employment:6,supply:4,trajectory:7,social:7,policy:4,liveability:8,affordability:4} },
      { name: "Sadashivanagar",             vibe: "Elite & Leafy",             metro: "Green (nearby)",           avgRent: "₹35–80k",  psf: "₹20,000–32,000", known: "Politicians, IAS officers, golf club",     appr: {2020:-2,2021:4,2022:8,2023:10,2024:9,2025:7},    scores: {metro:6,employment:5,supply:2,trajectory:6,social:7,policy:4,liveability:9,affordability:1} },
      { name: "Cunningham Road",            vibe: "Diplomatic & Upscale",      metro: "Green (nearby)",           avgRent: "₹30–70k",  psf: "₹16,000–24,000", known: "Consulates, five-star hotels",             appr: {2020:-2,2021:4,2022:9,2023:11,2024:10,2025:8},   scores: {metro:7,employment:6,supply:3,trajectory:6,social:8,policy:4,liveability:7,affordability:2} },
    ]
  },
  {
    id: "east", name: "East Bangalore", tagline: "The IT Corridor",
    color: "#8B5CF6", glow: "rgba(139,92,246,0.15)", border: "rgba(139,92,246,0.3)", icon: "💻",
    areas: [
      { name: "Whitefield",                 vibe: "IT Hub & Expat",            metro: "Purple",                   avgRent: "₹20–55k",  psf: "₹8,000–14,000",  known: "ITPL, Phoenix Marketcity, ISKCON",          appr: {2020:0,2021:7,2022:14,2023:18,2024:15,2025:10},  scores: {metro:9,employment:10,supply:6,trajectory:9,social:8,policy:7,liveability:6,affordability:5} },
      { name: "Marathahalli",               vibe: "Mid-Range IT",              metro: "Purple (nearby)",          avgRent: "₹15–35k",  psf: "₹6,500–10,000",  known: "ORR junction, affordable IT living",        appr: {2020:-1,2021:6,2022:12,2023:15,2024:12,2025:9},  scores: {metro:7,employment:9,supply:5,trajectory:8,social:7,policy:5,liveability:5,affordability:6} },
      { name: "Bellandur",                  vibe: "Young Professionals",       metro: "Blue (upcoming)",          avgRent: "₹18–40k",  psf: "₹7,000–13,000",  known: "Bellandur Lake, Cessna tech park",          appr: {2020:0,2021:7,2022:15,2023:18,2024:14,2025:10},  scores: {metro:7,employment:9,supply:6,trajectory:9,social:7,policy:6,liveability:5,affordability:6} },
      { name: "Sarjapur Road",              vibe: "Growth Corridor",           metro: "Red (planned)",            avgRent: "₹15–38k",  psf: "₹6,000–12,000",  known: "Ecospace, luxury gated communities",        appr: {2020:1,2021:9,2022:18,2023:22,2024:18,2025:12},  scores: {metro:5,employment:8,supply:7,trajectory:10,social:7,policy:8,liveability:7,affordability:7} },
      { name: "KR Puram",                   vibe: "Affordable Transit Hub",    metro: "Purple + Blue",            avgRent: "₹10–25k",  psf: "₹5,500–9,000",   known: "Major rail–metro interchange",              appr: {2020:0,2021:5,2022:10,2023:13,2024:12,2025:9},   scores: {metro:9,employment:7,supply:6,trajectory:7,social:6,policy:6,liveability:5,affordability:7} },
      { name: "Brookefield / ITPL",         vibe: "Premium IT Zone",           metro: "Purple",                   avgRent: "₹22–50k",  psf: "₹9,000–14,000",  known: "Forum Shantiniketan, Sigma Tech Park",      appr: {2020:0,2021:7,2022:13,2023:16,2024:13,2025:10},  scores: {metro:8,employment:10,supply:5,trajectory:8,social:8,policy:6,liveability:6,affordability:5} },
      { name: "Varthur / Gunjur",           vibe: "Emerging Suburb",           metro: "None",                     avgRent: "₹10–22k",  psf: "₹4,500–7,500",   known: "New layouts, Varthur Lake area",            appr: {2020:1,2021:8,2022:16,2023:20,2024:16,2025:11},  scores: {metro:3,employment:7,supply:8,trajectory:9,social:5,policy:6,liveability:6,affordability:9} },
      { name: "Kadugodi",                   vibe: "New Development",           metro: "Purple (terminal)",        avgRent: "₹12–28k",  psf: "₹5,000–9,000",   known: "Whitefield end-station, rapid growth",      appr: {2020:1,2021:8,2022:15,2023:19,2024:16,2025:11},  scores: {metro:8,employment:8,supply:8,trajectory:9,social:6,policy:7,liveability:6,affordability:8} },
      { name: "Hoodi",                      vibe: "Mid-Segment IT",            metro: "Purple",                   avgRent: "₹14–32k",  psf: "₹6,000–9,500",   known: "EPIP Zone, Hoodi Junction",                 appr: {2020:0,2021:6,2022:12,2023:15,2024:12,2025:9},   scores: {metro:8,employment:9,supply:6,trajectory:8,social:7,policy:6,liveability:6,affordability:6} },
      { name: "Mahadevapura",               vibe: "Dense IT Suburb",           metro: "Purple (nearby)",          avgRent: "₹12–28k",  psf: "₹5,500–9,000",   known: "Outer Ring Road tech parks",                appr: {2020:0,2021:6,2022:11,2023:14,2024:11,2025:8},   scores: {metro:7,employment:9,supply:5,trajectory:7,social:6,policy:5,liveability:5,affordability:6} },
      { name: "Tin Factory / Banaswadi",    vibe: "Affordable East",           metro: "Purple",                   avgRent: "₹10–22k",  psf: "₹5,000–8,500",   known: "Tin Factory junction, growing area",        appr: {2020:-1,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:8,employment:6,supply:6,trajectory:6,social:6,policy:5,liveability:5,affordability:7} },
      { name: "CV Raman Nagar",             vibe: "Mid-Range Residential",     metro: "Purple (nearby)",          avgRent: "₹12–28k",  psf: "₹6,000–9,500",   known: "HAL, Defence colony, old layout",           appr: {2020:-1,2021:5,2022:9,2023:12,2024:10,2025:8},   scores: {metro:7,employment:7,supply:5,trajectory:6,social:7,policy:4,liveability:6,affordability:6} },
      { name: "Old Airport Road / HAL",     vibe: "Defence & Legacy",          metro: "Purple",                   avgRent: "₹18–40k",  psf: "₹9,000–14,000",  known: "HAL Airport heritage, good schools",        appr: {2020:-1,2021:5,2022:10,2023:13,2024:11,2025:9},  scores: {metro:8,employment:7,supply:4,trajectory:7,social:8,policy:5,liveability:6,affordability:4} },
    ]
  },
  {
    id: "west", name: "West & North Bangalore", tagline: "Industrial Heart & Airport Belt",
    color: "#22C55E", glow: "rgba(34,197,94,0.15)", border: "rgba(34,197,94,0.3)", icon: "🏭",
    areas: [
      { name: "Rajajinagar",                vibe: "Established & Affluent",    metro: "Green",                    avgRent: "₹20–50k",  psf: "₹14,000–20,000", known: "World Trade Centre, Orion Mall",            appr: {2020:-1,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:9,employment:6,supply:3,trajectory:6,social:8,policy:5,liveability:6,affordability:3} },
      { name: "Malleswaram",                vibe: "Heritage & Family",         metro: "Green",                    avgRent: "₹18–45k",  psf: "₹12,000–17,000", known: "Old Bangalore culture, Sampige Rd",         appr: {2020:-1,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:9,employment:5,supply:3,trajectory:6,social:8,policy:4,liveability:7,affordability:3} },
      { name: "Yeshwanthpur",               vibe: "Industrial to Residential", metro: "Green",                    avgRent: "₹14–32k",  psf: "₹8,000–13,000",  known: "ISRO campus, Peenya Industries",            appr: {2020:-1,2021:5,2022:10,2023:13,2024:11,2025:9},  scores: {metro:9,employment:6,supply:5,trajectory:7,social:7,policy:5,liveability:5,affordability:5} },
      { name: "Hebbal",                     vibe: "Luxury & Lake View",        metro: "Blue (upcoming)",          avgRent: "₹22–55k",  psf: "₹9,000–17,000",  known: "Hebbal Lake, Manyata Tech Park",            appr: {2020:0,2021:7,2022:14,2023:17,2024:14,2025:10},  scores: {metro:7,employment:8,supply:5,trajectory:8,social:7,policy:7,liveability:8,affordability:5} },
      { name: "Yelahanka",                  vibe: "Planned Township",          metro: "Blue (upcoming)",          avgRent: "₹12–30k",  psf: "₹5,500–10,000",  known: "Airport proximity, Air Force Station",      appr: {2020:1,2021:8,2022:16,2023:20,2024:17,2025:12},  scores: {metro:7,employment:6,supply:7,trajectory:9,social:6,policy:8,liveability:7,affordability:8} },
      { name: "Devanahalli",                vibe: "Airport Zone",              metro: "Blue (upcoming)",          avgRent: "₹8–20k",   psf: "₹4,000–8,500",   known: "KIA Airport, Aerospace SEZ, BIAL",          appr: {2020:2,2021:10,2022:18,2023:22,2024:19,2025:14}, scores: {metro:6,employment:7,supply:9,trajectory:10,social:5,policy:10,liveability:8,affordability:10} },
      { name: "Thanisandra",                vibe: "High Growth North",         metro: "Pink + Blue (upcoming)",   avgRent: "₹15–35k",  psf: "₹6,500–11,000",  known: "Manyata Tech Park, Lodha projects",         appr: {2020:1,2021:8,2022:15,2023:19,2024:16,2025:12},  scores: {metro:7,employment:8,supply:7,trajectory:9,social:6,policy:7,liveability:6,affordability:7} },
      { name: "Nagawara",                   vibe: "Upcoming Interchange",      metro: "Pink + Blue (upcoming)",   avgRent: "₹14–30k",  psf: "₹6,000–10,000",  known: "Lake view, upcoming metro hub",             appr: {2020:0,2021:7,2022:13,2023:16,2024:14,2025:11},  scores: {metro:8,employment:7,supply:6,trajectory:8,social:6,policy:7,liveability:7,affordability:6} },
      { name: "RR Nagar",                   vibe: "Affordable West",           metro: "Green (nearby)",           avgRent: "₹10–25k",  psf: "₹5,000–9,000",   known: "Reserve forest views, BDA layouts",         appr: {2020:-1,2021:5,2022:9,2023:11,2024:9,2025:7},    scores: {metro:5,employment:5,supply:6,trajectory:5,social:6,policy:4,liveability:8,affordability:7} },
      { name: "Vijayanagar",                vibe: "West BLR Staple",           metro: "Purple",                   avgRent: "₹12–28k",  psf: "₹7,000–11,000",  known: "Orion Mall proximity, west BLR hub",        appr: {2020:-1,2021:5,2022:9,2023:11,2024:9,2025:7},    scores: {metro:8,employment:5,supply:4,trajectory:5,social:7,policy:4,liveability:6,affordability:5} },
      { name: "Peenya",                     vibe: "Industrial Fringe",         metro: "Green",                    avgRent: "₹8–18k",   psf: "₹4,500–7,500",   known: "Asia's largest industrial estate",          appr: {2020:-2,2021:3,2022:7,2023:9,2024:8,2025:6},     scores: {metro:8,employment:5,supply:5,trajectory:4,social:4,policy:4,liveability:3,affordability:7} },
      { name: "Dasarahalli",                vibe: "Affordable North-West",     metro: "Green",                    avgRent: "₹8–18k",   psf: "₹4,000–7,000",   known: "Upcoming infrastructure, affordable",       appr: {2020:-2,2021:4,2022:8,2023:11,2024:9,2025:7},    scores: {metro:8,employment:4,supply:6,trajectory:5,social:4,policy:5,liveability:5,affordability:8} },
      { name: "Kogilu / Jakkur",            vibe: "Quiet North Suburb",        metro: "None",                     avgRent: "₹10–22k",  psf: "₹4,500–8,000",   known: "Jakkur Aerodrome, lake-facing plots",        appr: {2020:0,2021:6,2022:12,2023:16,2024:14,2025:10},  scores: {metro:3,employment:5,supply:7,trajectory:8,social:5,policy:6,liveability:8,affordability:8} },
      { name: "Hennur",                     vibe: "Fast Growing North-East",   metro: "None",                     avgRent: "₹12–28k",  psf: "₹5,500–9,500",   known: "Hennur Road corridor, new projects",        appr: {2020:0,2021:7,2022:14,2023:18,2024:15,2025:11},  scores: {metro:4,employment:7,supply:7,trajectory:9,social:6,policy:6,liveability:6,affordability:7} },
    ]
  },
  {
    id: "south", name: "South Bangalore", tagline: "The Planned Residential Belt",
    color: "#EC4899", glow: "rgba(236,72,153,0.15)", border: "rgba(236,72,153,0.3)", icon: "🌳",
    areas: [
      { name: "Jayanagar",                  vibe: "Family & Well-Planned",     metro: "Green",                    avgRent: "₹18–45k",  psf: "₹11,000–17,000", known: "4th Block shopping, grid roads, parks",     appr: {2020:-1,2021:5,2022:10,2023:12,2024:10,2025:8},  scores: {metro:9,employment:5,supply:3,trajectory:6,social:9,policy:4,liveability:8,affordability:3} },
      { name: "JP Nagar",                   vibe: "Modern Family",             metro: "Green + Orange (planned)", avgRent: "₹14–35k",  psf: "₹8,000–13,000",  known: "Lalbagh proximity, good schools",           appr: {2020:-1,2021:5,2022:10,2023:13,2024:11,2025:9},  scores: {metro:8,employment:5,supply:4,trajectory:7,social:8,policy:6,liveability:8,affordability:5} },
      { name: "Banashankari",               vibe: "Traditional South BLR",     metro: "Green",                    avgRent: "₹12–30k",  psf: "₹7,000–12,000",  known: "Banashankari Temple, cultural hub",         appr: {2020:-1,2021:5,2022:9,2023:11,2024:9,2025:7},    scores: {metro:9,employment:5,supply:4,trajectory:5,social:7,policy:4,liveability:7,affordability:5} },
      { name: "BTM Layout",                 vibe: "Young & Affordable",        metro: "Yellow",                   avgRent: "₹12–30k",  psf: "₹7,000–11,000",  known: "Student & startup crowd, dense",            appr: {2020:0,2021:6,2022:12,2023:15,2024:12,2025:9},   scores: {metro:8,employment:7,supply:5,trajectory:7,social:7,policy:5,liveability:5,affordability:6} },
      { name: "HSR Layout",                 vibe: "Startup & Upscale",         metro: "Yellow + Blue (upcoming)", avgRent: "₹18–45k",  psf: "₹9,000–14,000",  known: "Agara Lake, Sector 7 dining scene",         appr: {2020:0,2021:7,2022:14,2023:17,2024:14,2025:10},  scores: {metro:8,employment:8,supply:5,trajectory:8,social:8,policy:6,liveability:7,affordability:5} },
      { name: "Electronic City",            vibe: "Self-Contained IT Town",    metro: "Yellow",                   avgRent: "₹10–25k",  psf: "₹4,500–8,500",   known: "Infosys, Wipro, Bosch campuses",            appr: {2020:1,2021:7,2022:14,2023:17,2024:15,2025:11},  scores: {metro:8,employment:10,supply:6,trajectory:8,social:6,policy:6,liveability:5,affordability:7} },
      { name: "Kanakapura Road",            vibe: "Green & Peaceful",          metro: "Green",                    avgRent: "₹10–28k",  psf: "₹4,500–8,000",   known: "Art of Living campus, NICE Road",           appr: {2020:0,2021:7,2022:13,2023:16,2024:14,2025:10},  scores: {metro:7,employment:4,supply:7,trajectory:8,social:5,policy:6,liveability:9,affordability:8} },
      { name: "Yelachenahalli / Gottigere", vibe: "Quiet South End",           metro: "Green + Pink (upcoming)",  avgRent: "₹8–20k",   psf: "₹4,000–7,000",   known: "Affordable, emerging layouts",              appr: {2020:0,2021:6,2022:11,2023:14,2024:12,2025:9},   scores: {metro:8,employment:4,supply:7,trajectory:7,social:5,policy:6,liveability:7,affordability:9} },
      { name: "Bommanahalli",               vibe: "Affordable South-East",     metro: "Yellow",                   avgRent: "₹10–22k",  psf: "₹5,000–8,500",   known: "Hosur Road corridor, good connectivity",   appr: {2020:0,2021:6,2022:12,2023:15,2024:12,2025:9},   scores: {metro:7,employment:7,supply:6,trajectory:7,social:6,policy:5,liveability:5,affordability:7} },
      { name: "Begur",                      vibe: "Quiet Budget Suburb",       metro: "None",                     avgRent: "₹8–18k",   psf: "₹4,000–6,500",   known: "Begur Lake, peaceful residential",          appr: {2020:0,2021:5,2022:10,2023:12,2024:10,2025:8},   scores: {metro:3,employment:5,supply:7,trajectory:6,social:4,policy:4,liveability:8,affordability:9} },
      { name: "Hulimavu",                   vibe: "Emerging South",            metro: "Pink (upcoming)",          avgRent: "₹10–22k",  psf: "₹5,000–8,000",   known: "Bannerghatta Road access, new projects",   appr: {2020:0,2021:6,2022:12,2023:15,2024:13,2025:10},  scores: {metro:6,employment:5,supply:7,trajectory:7,social:5,policy:6,liveability:7,affordability:8} },
      { name: "Bannerghatta Road",          vibe: "Nature-Adjacent",           metro: "None",                     avgRent: "₹12–30k",  psf: "₹5,500–9,000",   known: "Bannerghatta Forest, IIM Bangalore",        appr: {2020:0,2021:6,2022:11,2023:14,2024:12,2025:9},   scores: {metro:3,employment:5,supply:6,trajectory:7,social:6,policy:5,liveability:9,affordability:7} },
      { name: "Silk Board / Hongasandra",   vibe: "Transit Junction Zone",     metro: "Yellow + Blue (upcoming)", avgRent: "₹12–28k",  psf: "₹5,500–9,500",   known: "Key junction, improving infra",             appr: {2020:0,2021:6,2022:12,2023:16,2024:14,2025:11},  scores: {metro:8,employment:8,supply:6,trajectory:8,social:6,policy:6,liveability:4,affordability:7} },
      { name: "Parappana Agrahara",         vibe: "Budget South-East",         metro: "Yellow (nearby)",          avgRent: "₹7–16k",   psf: "₹3,500–6,000",   known: "Electronic City buffer zone, affordable",  appr: {2020:0,2021:5,2022:10,2023:13,2024:11,2025:8},   scores: {metro:6,employment:8,supply:7,trajectory:6,social:4,policy:5,liveability:5,affordability:9} },
    ]
  }
];

const ALL_AREAS = ZONES.flatMap(z => z.areas.map(a => ({ ...a, zoneId: z.id, zoneName: z.name, zoneColor: z.color, zoneIcon: z.icon })));
const YEARS = [2020, 2021, 2022, 2023, 2024, 2025];

function computeX(scores, weights) {
  const totalW = Object.values(weights).reduce((s, v) => s + v, 0);
  if (totalW === 0) return 0;
  let raw = 0;
  FACTORS.forEach(f => { raw += (scores[f.id] || 0) * (weights[f.id] || 0); });
  return parseFloat(((raw / totalW) * 10).toFixed(1)); // scale to 0–100
}

function xColor(x) {
  if (x >= 75) return "#06b6d4";
  if (x >= 65) return "#10b981";
  if (x >= 55) return "#22c55e";
  if (x >= 45) return "#a3e635";
  if (x >= 35) return "#f59e0b";
  return "#ef4444";
}

function xLabel(x) {
  if (x >= 75) return "Exceptional";
  if (x >= 65) return "High";
  if (x >= 55) return "Good";
  if (x >= 45) return "Moderate";
  if (x >= 35) return "Low";
  return "Weak";
}

function apprColor(v) {
  if (v < 0)   return "#ef4444";
  if (v < 5)   return "#6b7280";
  if (v < 10)  return "#a3e635";
  if (v < 15)  return "#22c55e";
  if (v < 20)  return "#10b981";
  return "#06b6d4";
}

function apprBg(v) {
  if (v < 0)  return "rgba(239,68,68,0.1)";
  if (v < 5)  return "rgba(107,114,128,0.07)";
  if (v < 10) return "rgba(163,230,53,0.09)";
  if (v < 15) return "rgba(34,197,94,0.1)";
  if (v < 20) return "rgba(16,185,129,0.11)";
  return "rgba(6,182,212,0.11)";
}

function cumulative(appr) {
  let v = 100;
  YEARS.forEach(y => { v = v * (1 + (appr[y] || 0) / 100); });
  return Math.round(v - 100);
}

function metroColor(m) {
  if (m.includes("Purple")) return "#8B5CF6";
  if (m.includes("Green"))  return "#22C55E";
  if (m.includes("Yellow")) return "#F59E0B";
  if (m.includes("Pink"))   return "#EC4899";
  if (m.includes("Blue"))   return "#3B82F6";
  if (m.includes("Orange")) return "#F97316";
  if (m.includes("Red"))    return "#EF4444";
  return "#4a5568";
}

// Mini bar for factor breakdown
function FactorBar({ score, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <div style={{ flex: 1, height: 4, background: "#1a1a2e", borderRadius: 2, overflow: "hidden" }}>
        <div style={{ width: `${score * 10}%`, height: "100%", background: color, borderRadius: 2, transition: "width 0.4s ease" }} />
      </div>
      <span style={{ fontFamily: "monospace", fontSize: 9, color: "#6b7280", minWidth: 14 }}>{score}</span>
    </div>
  );
}

export default function App() {
  const defaultWeights = Object.fromEntries(FACTORS.map(f => [f.id, f.defaultWeight]));
  const [weights, setWeights] = useState(defaultWeights);
  const [activeZone, setActiveZone] = useState("all");
  const [search, setSearch] = useState("");
  const [sortCol, setSortCol] = useState("x");
  const [sortDir, setSortDir] = useState(1);
  const [expandedRow, setExpandedRow] = useState(null);
  const [showWeights, setShowWeights] = useState(true);

  const totalWeight = Object.values(weights).reduce((s, v) => s + v, 0);

  const handleWeight = (id, val) => {
    setWeights(w => ({ ...w, [id]: Math.max(0, Math.min(100, Number(val))) }));
  };

  const resetWeights = () => setWeights(defaultWeights);

  const rows = useMemo(() => ALL_AREAS.map(a => ({
    ...a, x: computeX(a.scores, weights), cum: cumulative(a.appr)
  })), [weights]);

  const filtered = rows.filter(a => {
    const zoneOk = activeZone === "all" || a.zoneId === activeZone;
    const q = search.toLowerCase();
    return zoneOk && (!q || a.name.toLowerCase().includes(q) || a.known.toLowerCase().includes(q) || a.vibe.toLowerCase().includes(q));
  }).sort((a, b) => {
    if (sortCol === "name") return (a.name < b.name ? -1 : 1) * sortDir;
    const av = sortCol === "x" ? a.x : sortCol === "cum" ? a.cum : sortCol.startsWith("y") ? a.appr[parseInt(sortCol.slice(1))] : 0;
    const bv = sortCol === "x" ? b.x : sortCol === "cum" ? b.cum : sortCol.startsWith("y") ? b.appr[parseInt(sortCol.slice(1))] : 0;
    return (bv - av) * sortDir;
  });

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => -d); else { setSortCol(col); setSortDir(1); }
  };

  const th = (col, label, align = "left", minW = null) => (
    <th onClick={() => handleSort(col)} style={{
      textAlign: align, padding: "9px 8px", fontSize: 10, fontWeight: 700,
      letterSpacing: "0.07em", textTransform: "uppercase", whiteSpace: "nowrap",
      color: sortCol === col ? "#a78bfa" : "#4a5568", background: "#070b12",
      cursor: "pointer", userSelect: "none", borderBottom: "1px solid #1a1a2e",
      position: "sticky", top: 0, zIndex: 2, minWidth: minW,
    }}>
      {label}{sortCol === col ? (sortDir === 1 ? " ↓" : " ↑") : ""}
    </th>
  );

  // top 5 by X for the summary strip
  const top5 = [...filtered].sort((a, b) => b.x - a.x).slice(0, 5);

  return (
    <div style={{ background: "#07090f", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif", color: "#e2e8ef" }}>

      {/* ── HEADER ── */}
      <div style={{ background: "linear-gradient(160deg,#0c0f1e 0%,#07090f 100%)", borderBottom: "1px solid #131825", padding: "20px 20px 16px" }}>
        <div style={{ fontSize: 10, letterSpacing: "0.22em", color: "#364156", textTransform: "uppercase", marginBottom: 4, fontWeight: 600 }}>Bengaluru · Real Estate Intelligence</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h1 style={{ fontSize: "clamp(1.3rem,2.8vw,2rem)", fontWeight: 800, margin: "0 0 2px", letterSpacing: "-0.025em", background: "linear-gradient(110deg,#f0f4ff 10%,#818cf8 60%,#c084fc 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Bangalore Growth Potential · X Score
            </h1>
            <p style={{ color: "#4a5568", fontSize: 11, margin: 0 }}>{ALL_AREAS.length} areas · 8 weighted factors · Live score recomputes as you adjust weights</p>
          </div>
          <button onClick={() => setShowWeights(v => !v)} style={{ background: showWeights ? "rgba(129,140,248,0.15)" : "rgba(255,255,255,0.03)", border: `1px solid ${showWeights ? "rgba(129,140,248,0.4)" : "#1a1a2e"}`, borderRadius: 7, padding: "7px 14px", color: showWeights ? "#818cf8" : "#6b7280", fontSize: 12, fontWeight: 700, cursor: "pointer", letterSpacing: "0.03em" }}>
            ⚖️ {showWeights ? "Hide" : "Show"} Weight Controls
          </button>
        </div>
      </div>

      {/* ── WEIGHT CONTROLS ── */}
      {showWeights && (
        <div style={{ background: "#0a0d16", borderBottom: "1px solid #131825", padding: "16px 20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#c4c4d4", letterSpacing: "0.04em" }}>FACTOR WEIGHTS</span>
              <span style={{ marginLeft: 10, fontSize: 10, color: totalWeight === 100 ? "#22c55e" : "#f59e0b", fontFamily: "monospace" }}>
                Total: {totalWeight}% {totalWeight !== 100 ? "⚠ (doesn't need to sum to 100 — scores are normalized)" : "✓"}
              </span>
            </div>
            <button onClick={resetWeights} style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", borderRadius: 6, padding: "5px 12px", color: "#ef4444", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
              ↺ Reset Defaults
            </button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 10 }}>
            {FACTORS.map(f => (
              <div key={f.id} style={{ background: "#0d1120", border: "1px solid #131825", borderRadius: 9, padding: "11px 13px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 700, color: "#dde1f0" }}>{f.icon} {f.label}</div>
                    <div style={{ fontSize: 10, color: "#4a5568", marginTop: 2 }}>{f.desc}</div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8 }}>
                    <input type="number" min="0" max="100" value={weights[f.id]}
                      onChange={e => handleWeight(f.id, e.target.value)}
                      style={{ width: 44, background: "#141828", border: "1px solid #1e2540", borderRadius: 5, padding: "3px 6px", color: "#a78bfa", fontFamily: "monospace", fontSize: 13, fontWeight: 700, textAlign: "center", outline: "none" }} />
                    <span style={{ fontSize: 11, color: "#4a5568" }}>%</span>
                  </div>
                </div>
                <input type="range" min="0" max="40" value={weights[f.id]}
                  onChange={e => handleWeight(f.id, e.target.value)}
                  style={{ width: "100%", accentColor: "#818cf8", cursor: "pointer", height: 4 }} />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#2a3050", marginTop: 2 }}>
                  <span>0%</span><span>20%</span><span>40%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── TOP 5 STRIP ── */}
      <div style={{ background: "#08090f", borderBottom: "1px solid #131825", padding: "12px 20px", display: "flex", gap: 8, alignItems: "center", overflowX: "auto" }}>
        <span style={{ fontSize: 10, color: "#4a5568", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap" }}>Top X →</span>
        {top5.map((a, i) => (
          <div key={a.name} style={{ display: "flex", alignItems: "center", gap: 7, background: "#0d1120", border: `1px solid ${xColor(a.x)}30`, borderRadius: 8, padding: "6px 10px", whiteSpace: "nowrap", flexShrink: 0 }}>
            <span style={{ fontFamily: "monospace", fontSize: 10, color: "#4a5568" }}>#{i + 1}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#dde1f0" }}>{a.name}</span>
            <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 800, color: xColor(a.x), background: `${xColor(a.x)}15`, padding: "2px 7px", borderRadius: 5 }}>{a.x}</span>
          </div>
        ))}
      </div>

      {/* ── ZONE FILTERS + SEARCH ── */}
      <div style={{ padding: "12px 20px 0", display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
        {[{ id: "all", name: "All Zones", icon: "🗺️", color: "#818cf8", count: ALL_AREAS.length },
          ...ZONES.map(z => ({ id: z.id, name: z.name.split(" ")[0], icon: z.icon, color: z.color, count: z.areas.length }))
        ].map(z => (
          <button key={z.id} onClick={() => setActiveZone(z.id)} style={{ background: activeZone === z.id ? `${z.color}15` : "rgba(255,255,255,0.02)", border: `1px solid ${activeZone === z.id ? z.color + "50" : "#131825"}`, borderRadius: 7, padding: "6px 12px", cursor: "pointer", outline: "none", display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ fontSize: 14 }}>{z.icon}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: activeZone === z.id ? z.color : "#6b7280" }}>{z.name}</span>
            <span style={{ fontSize: 9, color: "#4a5568", fontFamily: "monospace" }}>{z.count}</span>
          </button>
        ))}
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Search..."
          style={{ background: "#0d1120", border: "1px solid #131825", borderRadius: 7, padding: "6px 12px", color: "#e2e8ef", fontSize: 12, outline: "none", width: 200, marginLeft: "auto" }} />
        <span style={{ fontSize: 11, color: "#4a5568" }}><strong style={{ color: "#818cf8" }}>{filtered.length}</strong> / {ALL_AREAS.length}</span>
      </div>

      {/* X score legend */}
      <div style={{ padding: "8px 20px 0", display: "flex", gap: "6px 16px", flexWrap: "wrap", alignItems: "center" }}>
        <span style={{ fontSize: 10, color: "#364156", fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>X Score:</span>
        {[["≥75","Exceptional","#06b6d4"],["65–74","High","#10b981"],["55–64","Good","#22c55e"],["45–54","Moderate","#a3e635"],["35–44","Low","#f59e0b"],["<35","Weak","#ef4444"]].map(([range, label, color]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#6b7280" }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: color }} />
            {range} {label}
          </div>
        ))}
      </div>

      {/* ── TABLE ── */}
      <div style={{ padding: "10px 20px 0", overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 2px", fontSize: 11 }}>
          <thead>
            <tr>
              {th("name",  "Area")}
              {th("zone",  "Zone")}
              {th("metro", "Metro Line")}
              {th("rent",  "Rent/mo")}
              {th("psf",   "₹/sq.ft")}
              {YEARS.map(y => th("y" + y, String(y), "center", 44))}
              {th("cum",   "2019→'25", "center", 54)}
              {th("x",     "⚡ X Score", "center", 72)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((a, i) => {
              const zone = ZONES.find(z => z.id === a.zoneId);
              const isExpanded = expandedRow === a.name;
              const xc = xColor(a.x);
              return (
                <>
                  <tr key={a.name}
                    onClick={() => setExpandedRow(isExpanded ? null : a.name)}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={e => Array.from(e.currentTarget.cells).forEach(c => c.style.background = "#0c1018")}
                    onMouseLeave={e => Array.from(e.currentTarget.cells).forEach(c => c.style.background = isExpanded ? "#0a0f1a" : "transparent")}
                  >
                    <td style={{ padding: "9px 8px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", whiteSpace: "nowrap", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ color: "#2a3555", fontSize: 9 }}>{isExpanded ? "▼" : "▶"}</span>
                        <span style={{ fontWeight: 700, color: "#dde1f0", fontSize: 12 }}>{a.name}</span>
                      </div>
                      <div style={{ fontSize: 10, color: "#4a5568", marginTop: 1, paddingLeft: 14 }}>{a.vibe}</div>
                    </td>
                    <td style={{ padding: "9px 8px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", whiteSpace: "nowrap", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <span style={{ fontSize: 10, fontWeight: 700, color: zone.color, background: `${zone.color}15`, border: `1px solid ${zone.color}30`, padding: "2px 7px", borderRadius: 20 }}>
                        {zone.icon} {zone.name.split(" ")[0]}
                      </span>
                    </td>
                    <td style={{ padding: "9px 8px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", whiteSpace: "nowrap", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      {a.metro.split(" + ").map((m, mi) => {
                        const mc = metroColor(m);
                        return <span key={mi} style={{ fontSize: 9, fontWeight: 700, color: mc, background: `${mc}15`, border: `1px solid ${mc}35`, padding: "2px 5px", borderRadius: 20, marginRight: 2, display: "inline-block", marginBottom: 1 }}>{m}</span>;
                      })}
                    </td>
                    <td style={{ padding: "9px 8px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", whiteSpace: "nowrap", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <span style={{ color: "#34d399", fontWeight: 700, fontFamily: "monospace", fontSize: 11 }}>{a.avgRent}</span>
                    </td>
                    <td style={{ padding: "9px 8px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", whiteSpace: "nowrap", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <span style={{ color: "#60a5fa", fontWeight: 700, fontFamily: "monospace", fontSize: 11 }}>{a.psf}</span>
                    </td>
                    {YEARS.map(y => {
                      const v = a.appr[y];
                      return (
                        <td key={y} style={{ padding: "7px 4px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", textAlign: "center", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                          <span style={{ display: "inline-block", fontFamily: "monospace", fontSize: 10, fontWeight: 700, color: apprColor(v), background: apprBg(v), padding: "2px 5px", borderRadius: 4, minWidth: 36, textAlign: "center" }}>
                            {v > 0 ? "+" : ""}{v}%
                          </span>
                        </td>
                      );
                    })}
                    <td style={{ padding: "7px 4px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", textAlign: "center", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <span style={{ display: "inline-block", fontFamily: "monospace", fontSize: 11, fontWeight: 800, color: apprColor(a.cum), background: apprBg(a.cum), padding: "3px 7px", borderRadius: 5, border: `1px solid ${apprColor(a.cum)}25`, minWidth: 46, textAlign: "center" }}>
                        +{a.cum}%
                      </span>
                    </td>
                    {/* X SCORE CELL */}
                    <td style={{ padding: "7px 4px", borderBottom: isExpanded ? "none" : "1px solid #0c0e18", textAlign: "center", background: isExpanded ? "#0a0f1a" : "transparent" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <span style={{ fontFamily: "monospace", fontSize: 15, fontWeight: 900, color: xc, lineHeight: 1 }}>{a.x}</span>
                        <span style={{ fontSize: 8, fontWeight: 700, color: xc, background: `${xc}15`, padding: "1px 6px", borderRadius: 10, letterSpacing: "0.04em", textTransform: "uppercase" }}>{xLabel(a.x)}</span>
                        {/* mini bar */}
                        <div style={{ width: 52, height: 3, background: "#1a1a2e", borderRadius: 2, overflow: "hidden" }}>
                          <div style={{ width: `${a.x}%`, height: "100%", background: xc, borderRadius: 2, transition: "width 0.5s ease" }} />
                        </div>
                      </div>
                    </td>
                  </tr>

                  {/* ── EXPANDED FACTOR BREAKDOWN ── */}
                  {isExpanded && (
                    <tr key={a.name + "-expand"}>
                      <td colSpan={7 + YEARS.length + 2} style={{ padding: "0 8px 12px 8px", background: "#0a0f1a", borderBottom: "1px solid #0c0e18" }}>
                        <div style={{ padding: "12px 16px", background: "#0c1018", borderRadius: 8, border: "1px solid #131825" }}>
                          <div style={{ fontSize: 11, fontWeight: 700, color: "#818cf8", marginBottom: 10, letterSpacing: "0.06em", textTransform: "uppercase" }}>
                            ⚡ X Score Breakdown — {a.name}
                          </div>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 8 }}>
                            {FACTORS.map(f => {
                              const score = a.scores[f.id] || 0;
                              const contrib = ((score * weights[f.id]) / (Object.values(weights).reduce((s, v) => s + v, 0) || 1)).toFixed(1);
                              return (
                                <div key={f.id} style={{ background: "#0d1120", borderRadius: 6, padding: "9px 10px", border: "1px solid #131825" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 5 }}>
                                    <span style={{ fontSize: 11, color: "#b0b8d0" }}>{f.icon} {f.label}</span>
                                    <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
                                      <span style={{ fontSize: 9, color: "#4a5568", fontFamily: "monospace" }}>wt:{weights[f.id]}%</span>
                                      <span style={{ fontSize: 11, fontWeight: 700, color: score >= 7 ? "#22c55e" : score >= 5 ? "#a3e635" : "#f59e0b", fontFamily: "monospace" }}>{score}/10</span>
                                    </div>
                                  </div>
                                  <FactorBar score={score} color={score >= 7 ? "#22c55e" : score >= 5 ? "#a3e635" : score >= 3 ? "#f59e0b" : "#ef4444"} />
                                  <div style={{ fontSize: 9, color: "#364156", marginTop: 4 }}>Contributes <strong style={{ color: "#6b7280" }}>{contrib} pts</strong> to X</div>
                                </div>
                              );
                            })}
                          </div>
                          <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #131825", display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap" }}>
                            <div style={{ fontSize: 11, color: "#6b7280" }}>Known for: <span style={{ color: "#9ca3af" }}>{a.known}</span></div>
                            <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ fontSize: 11, color: "#6b7280" }}>Final X Score:</span>
                              <span style={{ fontFamily: "monospace", fontSize: 20, fontWeight: 900, color: xc }}>{a.x}</span>
                              <span style={{ fontSize: 11, color: xc, fontWeight: 700 }}>{xLabel(a.x)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* FOOTER */}
      <div style={{ padding: "16px 20px", borderTop: "1px solid #0c0e18", marginTop: 12 }}>
        <p style={{ fontSize: 10, color: "#2a3050", margin: 0, lineHeight: 1.8 }}>
          <strong style={{ color: "#364156" }}>X Score methodology:</strong> Weighted composite of 8 factors, each scored 0–10 by area. Weights are normalized so they don't need to sum to 100. Click any row to expand individual factor breakdown. Factor scores are research-based estimates from ANAROCK, 99acres, NoBroker, and primary market analysis. Not financial advice.
        </p>
      </div>
    </div>
  );
}
