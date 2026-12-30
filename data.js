/* Roomify Data Layer
 * Preserves all room planner items & 3D shapes while enriching each piece with
 * authentic SKUs, materials, finishes, styles, room suitability, ratings, and care notes.
 */

const SC = 28; // pixels per foot on the 2D floorplan canvas
const CR = "#F4EFE6";

const RAW_FURNITURE = [
  ["Bed","Beds",450,6,7,"#5C756D","bed"],
  ["Single Bed","Beds",280,3.5,6.5,"#7A909E","bed"],
  ["Wardrobe","Storage",320,4,2,"#5D4838","wardrobe"],
  ["Bookshelf","Storage",140,3,1,"#8B6B4F","shelf"],
  ["Desk","Tables",180,4,2,"#8F6D4E","desk"],
  ["Dining Table","Tables",360,5,3,"#7A543B","table"],
  ["Side Table","Tables",60,1.5,1.5,"#8A6A4F","table"],
  ["Sofa","Sofas",520,6.5,3,"#A99B89","sofa"],
  ["Armchair","Seating",210,3,3,"#3F5C4E","sofa"],
  ["Office Chair","Seating",90,1.8,1.8,"#2B2824","chair"],
  ["Rug","Decor",70,6,4,"#D5C4AC","rug"],
  ["Plant","Decor",25,1.5,1.5,"#4E6E47","plant"],
  ["Floor Lamp","Lighting",45,1,1,"#C29F68","lamp"],
  ["TV Unit","Storage",230,5,1.5,"#3A3C42","tv"],
  ["Queen Bed","Beds",520,5,6.8,"#B8A895","bed"],
  ["Kids Bed","Beds",220,3,5.5,"#C9A875","bed"],
  ["Bunk Bed","Beds",480,3.5,6.5,"#946E4E","bed"],
  ["Crib","Beds",180,2.5,4.5,"#EFE5D8","bed"],
  ["Daybed","Beds",340,3.5,6.5,"#566F82","bed"],
  ["King Bed","Beds",700,6.5,7,"#6D6762","bed"],
  ["Loveseat","Sofas",340,5,3,"#6E7854","sofa"],
  ["L-Shaped Sectional","Sofas",760,9,6,"#555D61","sofa"],
  ["Sofa Bed","Sofas",480,6.5,3,"#857F7A","sofa"],
  ["Chesterfield Sofa","Sofas",640,7,3,"#6E4234","sofa"],
  ["Recliner","Sofas",330,3,3,"#7A5443","sofa"],
  ["Accent Chair","Seating",150,2.5,2.5,"#BA8A52","chair"],
  ["Dining Chair","Seating",60,1.6,1.6,"#7D5E45","chair"],
  ["Bar Stool","Seating",55,1.3,1.3,"#2E2F33","stool"],
  ["Ottoman","Seating",80,2,2,"#9E6240","stool"],
  ["Bench","Seating",120,4,1.5,"#8A6A4F","table"],
  ["Rocking Chair","Seating",170,2.5,3,"#8E6446","chair"],
  ["Coffee Table","Tables",130,3.5,2,"#6B4A32","table"],
  ["Round Dining Table","Tables",300,4,4,"#8F6344","round"],
  ["Console Table","Tables",150,4,1.2,"#5A4636","table"],
  ["Study Desk","Tables",160,4,2,"#B89668","desk"],
  ["Office Desk","Tables",260,5,2.5,"#3A3C42","desk"],
  ["Dressing Table","Tables",210,3.5,1.5,"#E3D7C5","dresser"],
  ["Bedside Table","Tables",70,1.5,1.5,"#8A6A4F","dresser"],
  ["Kids Study Table","Tables",110,3,2,"#D4B47B","desk"],
  ["Round Side Table","Tables",55,1.5,1.5,"#B59468","round"],
  ["3-Door Wardrobe","Storage",460,6,2,"#635142","wardrobe"],
  ["Chest of Drawers","Storage",240,3.5,1.7,"#7F6149","dresser"],
  ["Shoe Rack","Storage",65,3,1,"#5A4636","shelf"],
  ["Display Cabinet","Storage",380,3,1.2,"#75573F","shelf"],
  ["Toy Storage","Storage",90,3,1.5,"#CEB382","dresser"],
  ["Kitchen Cabinet","Storage",280,4,2,"#BFC6C4","wardrobe"],
  ["Pantry Cabinet","Storage",310,3,2,"#8EA08B","wardrobe"],
  ["Table Lamp","Lighting",30,1,1,"#D6C2A3","lamp"],
  ["Arc Lamp","Lighting",120,1.5,1.5,"#2A2C30","lamp"],
  ["Reading Lamp","Lighting",55,1,1,"#4D6575","lamp"],
  ["Chandelier","Lighting",200,2.5,2.5,"#C6A468","lamp"],
  ["Round Rug","Decor",80,5,5,"#B7BAA8","rug"],
  ["Large Area Rug","Decor",140,8,5,"#A88E76","rug"],
  ["Palm Plant","Decor",55,2,2,"#476940","plant"],
  ["Floor Mirror","Decor",110,2,0.5,"#7A5E47","mirror"],
  ["Wall Art","Decor",45,3,0.3,"#9E6240","art"],
  ["Flower Vase","Decor",20,0.8,0.8,"#7C6F62","plant"],
  ["Kids Play Mat","Decor",40,5,4,"#D9B7A3","rug"],
  ["Refrigerator","Kitchen",650,3,2.5,"#C2C8CC","fridge"],
  ["Kitchen Island","Kitchen",420,5,2.5,"#D8D4CC","table"],
  ["Bar Table","Kitchen",200,4,1.5,"#2E2F33","table"],
  ["Dining Set (4 chairs)","Sets",620,4,6,"#8F6344","dset",{t:"r",tl:4,tw:3,n:2,cc:"#5E6B52"}],
  ["Dining Set (6 chairs)","Sets",880,6,6,"#6B4A32","dset",{t:"r",tl:6,tw:3,n:3,cc:"#9E6240"}],
  ["Dining Set (8 chairs)","Sets",1180,7.5,6.2,"#4F3A2B","dset",{t:"r",tl:7.5,tw:3.2,n:4,cc:"#2E2F33"}],
  ["Round Dining Set (4 chairs)","Sets",540,6.5,6.5,"#B59468","dset",{t:"o",tr:1.75,n:4,cc:"#6C7B68"}],
  ["Round Dining Set (6 chairs)","Sets",780,7.8,7.8,"#8B6144","dset",{t:"o",tr:2.4,n:6,cc:"#4C6070"}],
  ["Study Table with Chair","Sets",280,4,3.5,"#B89668","study",{tl:4,tw:2,cc:"#2B2824",pc:0}],
  ["Computer Desk with Chair","Sets",360,5,3.7,"#3A3C42","study",{tl:5,tw:2.2,cc:"#2B2824",pc:1}],
  ["Vanity Set (Classic Mirror)","Sets",420,3.5,3,"#EAE0D1","vanity",{m:0,cc:"#A98268"}],
  ["Vanity Set (Round Mirror)","Sets",460,3.5,3,"#DFD3C1","vanity",{m:1,cc:"#8B837D"}],
  ["Makeup Table with LED Mirror","Sets",540,4,3,"#F7F5F0","vanity",{m:2,cc:"#C89B96"}],
  ["Bathtub","Bathroom",650,5.5,2.5,"#FAF9F6","tub"],
  ["Toilet","Bathroom",220,1.6,2.4,"#FAF9F6","toilet"],
  ["Wash Basin","Bathroom",260,2.5,1.7,"#F4F2ED","basin"],
  ["Shower Cabin","Bathroom",480,3,3,"#C7DBE3","shower"],
  ["Washing Machine","Bathroom",420,2.3,2.3,"#E5E6E4","washer"],
  ["Cooking Range","Kitchen",520,2.5,2.2,"#C2C6C9","stove"],
  ["Kitchen Sink Unit","Kitchen",340,4,2,"#EFECE5","sink"],
  ["Kitchen Counter","Kitchen",260,5,2,"#ECE7DD","counter"],
  ["Garden Chair","Garden",85,1.8,1.8,"#5E6B52","chair"],
  ["Garden Armchair","Garden",160,2.6,2.6,"#B59468","sofa"],
  ["Garden Bench","Garden",190,4.5,1.7,"#7F5E44","bench"],
  ["Garden Table Set (4 chairs)","Garden",420,6.1,6.1,"#F4F2ED","dset",{t:"o",tr:1.6,n:4,cc:"#3B6B64"}],
  ["Garden Table Set (6 chairs)","Garden",560,6,6,"#EFECE5","dset",{t:"r",tl:6,tw:3,n:3,cc:"#A67B4E"}],
  ["Bistro Set (2 chairs)","Garden",240,5.3,5.3,"#2E2F33","dset",{t:"o",tr:1.2,n:2,cc:"#5C756D"}],
  ["Patio Umbrella","Garden",180,7,7,"#B8B0A0","umbrella"],
  ["Sun Lounger","Garden",210,2.2,6,"#C9B39A","lounger"],
  ["Swing Seat","Garden",380,4.5,3,"#4C6070","swing"],
  ["Fire Pit","Garden",150,3,3,"#6E6A65","firepit"],
  ["BBQ Grill","Garden",260,3,2,"#45484C","bbq"],
  ["Planter Box","Garden",60,3,1.2,"#9B6A4C","planter"],
  ["Garden Tree","Garden",120,4,4,"#476640","tree"],
  ["Hedge","Garden",70,6,1.5,"#354D31","hedge"],
  ["Flower Bed","Garden",50,5,2,"#C78D7E","flowers"],
  ["Fountain","Garden",420,3.5,3.5,"#C6C3BC","fountain"],
  ["Garden Lamp","Garden",55,1,1,"#2C2E30","lamp"]
];

const CAT_CODE = {
  Beds:"BD", Sofas:"SF", Seating:"ST", Tables:"TB", Storage:"SR",
  Lighting:"LT", Decor:"DC", Kitchen:"KT", Sets:"ES", Bathroom:"BT", Garden:"GD"
};

const CAT_META = {
  Beds: { material: "Solid white oak & linen upholstery", care: "Dust timber monthly; rotate mattress every 3 months. Allow 24 in clearance on each accessible side.", rooms: ["Bedroom"] },
  Sofas: { material: "Kiln-dried beech frame & performance fabric", care: "Vacuum cushions weekly and rotate back pillows. Maintain 16–18 in gap to coffee table.", rooms: ["Living Room", "Office"] },
  Seating: { material: "Bent ash wood & woven textile", care: "Wipe timber with a damp cloth; avoid direct radiator heat.", rooms: ["Living Room", "Dining Room", "Office"] },
  Tables: { material: "FSC-certified walnut or white oak veneer", care: "Use coasters under hot mugs and nourish surface oil annually.", rooms: ["Living Room", "Dining Room", "Office", "Bedroom"] },
  Storage: { material: "Engineered core with solid wood fronts", care: "Anchor tall units to wall studs. Leave 20 in in front for hinged doors to swing clear.", rooms: ["Bedroom", "Living Room", "Office", "Kitchen"] },
  Lighting: { material: "Brushed brass & linen or opal glass shade", care: "Pair with 2700K warm LED bulbs for calm evening contrast.", rooms: ["Living Room", "Bedroom", "Dining Room", "Office"] },
  Decor: { material: "Hand-tufted wool, stoneware, or solid oak", care: "Rotate rugs twice a year to keep daylight wear even.", rooms: ["Living Room", "Bedroom", "Dining Room"] },
  Kitchen: { material: "Brushed stainless steel & honed quartz", care: "Clean stone with pH-neutral soap. Maintain 36 in walkway between island and cabinets.", rooms: ["Kitchen"] },
  Sets: { material: "Matched solid timber & upholstered seating", care: "Check overall footprint including pulled-out chair clearance before ordering.", rooms: ["Dining Room", "Office", "Bedroom"] },
  Bathroom: { material: "Glazed vitreous china & tempered glass", care: "Ventilate after showers and seal grout lines yearly.", rooms: ["Bathroom", "Laundry Room"] },
  Garden: { material: "Weather-treated teak & powder-coated steel", care: "Cover cushions in winter and oil exterior teak every spring.", rooms: ["Garden", "Balcony"] }
};

const STYLES = ["Scandinavian", "Modern", "Mid-Century", "Classic", "Boho", "Industrial", "Coastal"];

const FINISH_SETS = {
  wood: ["#8F6344", "#634632", "#C9A875", "#2E2B28"],
  fabric: ["#A99B89", "#3F5C4E", "#555D61", "#9E6240"],
  neutral: ["#E8E2D6", "#B8A895", "#6D6762", "#2B2824"],
  outdoor: ["#5E6B52", "#8F6344", "#3B6B64", "#2E2F33"]
};

const F = RAW_FURNITURE.map((a, i) => {
  const [n, c, p, w, h, col, s, k] = a;
  const meta = CAT_META[c] || CAT_META.Decor;
  const style =
    /Chesterfield|Classic|Chandelier|Display/.test(n) ? "Classic" :
    /Boho|Rattan|Swing|Palm/.test(n) ? "Boho" :
    /Industrial|Bar Stool|Arc Lamp|Office|Computer|BBQ/.test(n) ? "Industrial" :
    /Coastal|Daybed|Bistro|Lounger/.test(n) ? "Coastal" :
    /Sectional|LED|Kitchen|Shower|Toilet|Basin|Washing/.test(n) ? "Modern" :
    i % 3 === 0 ? "Mid-Century" : "Scandinavian";

  const rating = +(4.3 + ((i * 3 + 2) % 7) * 0.1).toFixed(1);
  const reviews = 14 + ((i * 23) % 138);
  const swatches = ["Beds","Sofas","Seating","Decor"].includes(c) ? [col, ...FINISH_SETS.fabric.filter(x => x !== col)].slice(0,4)
    : c === "Garden" ? [col, ...FINISH_SETS.outdoor.filter(x => x !== col)].slice(0,4)
    : ["Tables","Storage","Sets"].includes(c) ? [col, ...FINISH_SETS.wood.filter(x => x !== col)].slice(0,4)
    : [col, ...FINISH_SETS.neutral.filter(x => x !== col)].slice(0,4);

  return {
    n, c, p, w, h, col, s, k,
    sku: `RM-${CAT_CODE[c] || "XX"}-${String(i + 1).padStart(3, "0")}`,
    material: meta.material,
    care: meta.care,
    rooms: meta.rooms,
    style,
    rating,
    reviews,
    lead: p >= 500 ? "Made to order · 2 weeks" : "In stock · 3–5 days",
    swatches,
    desc: `Thoughtfully proportioned ${n.toLowerCase()} crafted for everyday ${meta.rooms[0].toLowerCase()} living. Footprint measures ${w} × ${h} ft with durable finishes designed to pair naturally with warm oak, stone, and limewash tones.`
  };
});

// Theme quick-presets for the Planner toolbar
const T = {
  Scandi: ["#F5F2EC", "#D9C7AE"],
  Minimal: ["#EFECE5", "#C7BEB2"],
  Warm: ["#F2E7D8", "#B6916E"],
  Sage: ["#E6ECE6", "#C2B6A3"],
  Moody: ["#33353A", "#68584A"]
};

// Upgraded 12 Architectural Color Schemes with named paints & moods
const S = [
  {
    name: "Limestone & Pine", mood: "Neutral", rooms: "Living · Bedroom",
    desc: "Our signature studio palette: soft chalk walls anchored by deep forest pine and walnut.",
    colors: [["Chalk","#F5F2EC"],["Limestone","#DDD5C7"],["White Oak","#BFA688"],["Pine","#2A493D"],["Walnut","#4A372B"]]
  },
  {
    name: "Warm Oat & Clay", mood: "Warm", rooms: "Living · Dining",
    desc: "Sun-baked plaster tones grounded by brushed terracotta and warm espresso timber.",
    colors: [["Oatmilk","#F6EDE0"],["Sandstone","#DEC8AE"],["Clay","#B87E5B"],["Terracotta","#9E5338"],["Espresso","#3E2B22"]]
  },
  {
    name: "Nordic Mist", mood: "Cool", rooms: "Office · Bedroom",
    desc: "Crisp daylight greys paired with muted fjord blue for calm, focused work spaces.",
    colors: [["Frost","#F0F3F4"],["Pebble","#CFD7DA"],["Fjord","#7D9AA6"],["Slate Blue","#435E6B"],["Ink","#1F2A30"]]
  },
  {
    name: "Quiet Sage", mood: "Earthy", rooms: "Bedroom · Kitchen",
    desc: "Soft botanical greens that quieten bright rooms and pair effortlessly with brass.",
    colors: [["Alabaster","#F3F3EC"],["Putty","#D6D4C7"],["Eucalyptus","#9DAE9B"],["Sage","#5E765B"],["Moss","#2F3F2E"]]
  },
  {
    name: "Sienna Linen", mood: "Warm", rooms: "Dining · Lounge",
    desc: "Rich amber upholstery and parchment walls inspired by Mediterranean courtyards.",
    colors: [["Parchment","#F4EFE4"],["Raw Silk","#E3D3BA"],["Honey Oak","#C39A67"],["Sienna","#9A5C3B"],["Umber","#473225"]]
  },
  {
    name: "Coastal Driftwood", mood: "Cool", rooms: "Living · Guest",
    desc: "Weathered timber and sea-salt whites that keep compact rooms airy and open.",
    colors: [["Sea Salt","#F2F5F5"],["Driftwood","#D5D1C8"],["Harbor","#8EA8B2"],["Deep Teal","#39636E"],["Anchor","#20343A"]]
  },
  {
    name: "Gallery Monochrome", mood: "Neutral", rooms: "Office · Loft",
    desc: "Balanced architectural neutrals ranging from pure gesso to matte iron.",
    colors: [["Gesso","#FAF9F6"],["Ash","#DDDBD5"],["Concrete","#9E9B94"],["Graphite","#4B4945"],["Iron","#1D1C1A"]]
  },
  {
    name: "Evening Library", mood: "Moody", rooms: "Study · Dining",
    desc: "Low-glare charcoal and smoked plum warmed with aged brass accents.",
    colors: [["Bone","#E6E0D6"],["Warm Brass","#B99A62"],["Saddle","#7A4E3A"],["Dusk","#3D404A"],["Charcoal","#222428"]]
  },
  {
    name: "Desert Olive", mood: "Earthy", rooms: "Living · Entry",
    desc: "Sun-bleached stone paired with dusty olive and hand-thrown pottery tones.",
    colors: [["Adobe","#F2E8DC"],["Travertine","#DAC7B0"],["Camel","#BD9870"],["Olive","#6A7348"],["Bark","#3B3025"]]
  },
  {
    name: "Heritage Manor", mood: "Moody", rooms: "Dining · Study",
    desc: "Deep oxblood and midnight navy softened by aged cream millwork.",
    colors: [["Ivory","#F4EFE3"],["Antique Gold","#C4A66F"],["Oxblood","#6F2C38"],["Midnight","#22354D"],["Onyx","#1C1D20"]]
  },
  {
    name: "Soft Cashmere", mood: "Neutral", rooms: "Bedroom · Nursery",
    desc: "Ultra-soft muted blush and warm greige for gentle morning light.",
    colors: [["Pearl","#F7F3EF"],["Cashmere","#E4D8CF"],["Blush Clay","#CFAEA3"],["Taupe","#9C8A7E"],["Cocoa","#4E4039"]]
  },
  {
    name: "Forest Cabin", mood: "Earthy", rooms: "Lounge · Office",
    desc: "Tactile cedar wood and deep evergreen built for cozy afternoon reading.",
    colors: [["Birch","#EFEADF"],["Warm Ash","#D0C4B0"],["Cedar","#9A6D48"],["Spruce","#335042"],["Pine Bark","#262B27"]]
  }
];

const FAM = [
  ["Terracotta","#A85B40"],["Amber","#C98B4B"],["Ochre","#C9A656"],["Sage","#6E8B70"],
  ["Forest","#2A493D"],["Teal","#387173"],["Fjord","#5B7E96"],["Navy","#243B55"],
  ["Plum","#65495C"],["Blush","#C79C96"],["Walnut","#6B4A32"],["Limestone","#CFC6B8"],
  ["Charcoal","#3A3835"],["Ink","#1F1D1A"],["Chalk","#F5F2EC"]
];

// Real-world Architectural Materials Library
const MATERIALS = [
  { name: "Wide-Plank White Oak", cat: "Flooring", col: "#C9AD88", finish: "Matte UV Oil", origin: "European FSC Oak", tier: "$$", durability: "High", css: "repeating-linear-gradient(0deg,#C9AD88 0px,#C9AD88 22px,#BA9C77 23px,#D1B795 45px)", care: "Sweep dry; damp mop monthly with oak soap.", target: "floor" },
  { name: "Smoked Walnut Herringbone", cat: "Flooring", col: "#6E4F3A", finish: "Brushed Satin", origin: "American Walnut", tier: "$$$", durability: "High", css: "repeating-linear-gradient(45deg,#6E4F3A 0px,#6E4F3A 18px,#5F4230 19px,#785842 36px)", care: "Use felt pads under furniture legs.", target: "floor" },
  { name: "Honed Travertine Tile", cat: "Flooring", col: "#DDD2C0", finish: "Unfilled Honed", origin: "Tivoli Quarry", tier: "$$$", durability: "Very High", css: "linear-gradient(135deg,#E2D8C7,#D5C8B2 55%,#E6DCCB)", care: "Seal annually; avoid acidic cleaners.", target: "floor" },
  { name: "Venetian Terrazzo", cat: "Flooring", col: "#CFCAC2", finish: "Low-Sheen Polish", origin: "Marble & Cement", tier: "$$$", durability: "Very High", css: "radial-gradient(circle at 20% 30%,#9A8E80 3px,transparent 4px),radial-gradient(circle at 70% 60%,#5C564F 4px,transparent 5px),radial-gradient(circle at 45% 80%,#B6896B 3px,transparent 4px),#DCD7CF", care: "Clean with pH-neutral stone wash.", target: "floor" },
  { name: "Mineral Limewash", cat: "Walls", col: "#F0EBE1", finish: "Chalk Matte", origin: "Slaked Lime & Clay", tier: "$$", durability: "Medium", css: "radial-gradient(circle at 30% 40%,#F6F2EA,#E8E1D4 65%,#DDD5C6)", care: "Touch up gently with feathered brush.", target: "wall" },
  { name: "Sand Venetian Plaster", cat: "Walls", col: "#DED4C4", finish: "Velvet Hand-Trowel", origin: "Natural Marble Dust", tier: "$$$", durability: "High", css: "linear-gradient(120deg,#E5DCCC,#D3C7B4 50%,#E0D6C6)", care: "Dust softly; spot wipe with damp linen.", target: "wall" },
  { name: "Chalk White Eggshell", cat: "Walls", col: "#F7F5F0", finish: "Washable Eggshell", origin: "Zero-VOC Acrylic", tier: "$", durability: "High", css: "linear-gradient(180deg,#FAF8F4,#F2EFE8)", care: "Easy wipe-clean for busy hallways.", target: "wall" },
  { name: "Deep Pine Matte", cat: "Walls", col: "#2A493D", finish: "Dead Flat", origin: "Low-VOC Mineral", tier: "$$", durability: "Medium", css: "linear-gradient(160deg,#305245,#233D33)", care: "Best for dining rooms, studies, and feature walls.", target: "wall" },
  { name: "Oatmeal Belgian Linen", cat: "Textiles", col: "#D7CCB9", finish: "Heavyweight 420gsm", origin: "Flanders, Belgium", tier: "$$", durability: "Medium-High", css: "repeating-linear-gradient(90deg,rgba(0,0,0,0.03) 0 1px,transparent 1px 4px),repeating-linear-gradient(0deg,rgba(0,0,0,0.03) 0 1px,transparent 1px 4px),#D7CCB9", care: "Air regularly; removable covers cold-wash gentle.", target: "item" },
  { name: "Ivory Wool Bouclé", cat: "Textiles", col: "#EBE5DA", finish: "Looped Pile", origin: "New Zealand Wool", tier: "$$$", durability: "High", css: "radial-gradient(rgba(90,80,70,0.12) 1px,transparent 1.6px) 0 0/6px 6px,#EDE7DC", care: "Vacuum with soft upholstery brush.", target: "item" },
  { name: "Saddle Aniline Leather", cat: "Textiles", col: "#8C593B", finish: "Natural Patina", origin: "Full-Grain Hide", tier: "$$$", durability: "Very High", css: "linear-gradient(135deg,#996242,#7C4D31 60%,#925D3D)", care: "Condition once a year; ages richer over time.", target: "item" },
  { name: "Moss Wool Felt", cat: "Textiles", col: "#586B56", finish: "Tightly Milled", origin: "Pure Virgin Wool", tier: "$$", durability: "High", css: "radial-gradient(rgba(255,255,255,0.06) 1px,transparent 1.5px) 0 0/4px 4px,#586B56", care: "Naturally stain-resistant; blot spills immediately.", target: "item" },
  { name: "Brushed Antique Brass", cat: "Wood & Metal", col: "#BFA065", finish: "Unlacquered Satin", origin: "Solid Architectural Brass", tier: "$$$", durability: "Very High", css: "linear-gradient(110deg,#C9AB70,#A98A52 48%,#D0B57D)", care: "Develops natural warm patina with touch.", target: "item" },
  { name: "Blackened Steel", cat: "Wood & Metal", col: "#2B2D2F", finish: "Powder-Coated Matte", origin: "Cold-Rolled Steel", tier: "$$", durability: "Very High", css: "linear-gradient(135deg,#35383B,#222426)", care: "Wipe with dry microfiber cloth.", target: "item" },
  { name: "Natural Cane Rattan", cat: "Wood & Metal", col: "#C8A97C", finish: "Open Radio Weave", origin: "Indonesian Rattan", tier: "$$", durability: "Medium", css: "repeating-linear-gradient(45deg,rgba(80,55,25,0.16) 0 2px,transparent 2px 7px),repeating-linear-gradient(-45deg,rgba(80,55,25,0.16) 0 2px,transparent 2px 7px),#CEB083", care: "Keep away from extreme dryness.", target: "item" },
  { name: "Fumed Ash Timber", cat: "Wood & Metal", col: "#54473C", finish: "Wire-Brushed Matte", origin: "Nordic Ash", tier: "$$", durability: "High", css: "repeating-linear-gradient(0deg,#54473C 0 10px,#4B3F35 11px,#5D4F43 22px)", care: "Dust along grain; ideal for shelving and frames.", target: "item" }
];

// Room Quick-Start definitions
const RT = {
  "Bedroom": { size: [14, 12], desc: "Calm proportions for queen or king bed", avg: "$1,450" },
  "Living Room": { size: [16, 13], desc: "Seating lounge with circulation path", avg: "$1,980" },
  "Dining Room": { size: [14, 12], desc: "Room for 6–8 seat table & cabinet", avg: "$1,620" },
  "Kitchen": { size: [12, 10], desc: "Work triangle with island seating", avg: "$2,150" },
  "Office": { size: [12, 10], desc: "Focused desk zone & library wall", avg: "$1,050" },
  "Kids Room": { size: [12, 11], desc: "Sleep, play mat & study space", avg: "$890" },
  "Bathroom": { size: [9, 9], desc: "Compact wet zone with vanity", avg: "$1,610" },
  "Garden": { size: [20, 14], desc: "Patio dining, shade & planting", avg: "$1,580" }
};

// Curated Room Presets (8 complete lookbook spaces)
const P = [
  ["Oak & Sage Bedroom", [14,12], "#EFEBE1", "#C9AD88", [["Rug",4,5],["Bed",4,0.4],["Bedside Table",2.2,0.4],["Bedside Table",10.3,0.4],["Table Lamp",2.45,0.65],["Wardrobe",9.5,9.6,2],["Vanity Set (Classic Mirror)",0.2,6.8,1],["Palm Plant",11.4,6.4]], "Scandinavian", "Bedroom", "Soft limewash plaster paired with solid white oak and sage linen for restorative sleep."],
  ["Warm Scandi Living", [16,13], "#F5F2EC", "#C9AD88", [["Large Area Rug",4,4.2],["TV Unit",5.5,0.3],["Bookshelf",11.8,0.3],["Sofa",4.8,9.2,2],["Coffee Table",6.2,6.2],["Armchair",12.1,6.4,3],["Palm Plant",13.4,2],["Floor Lamp",1.1,1.1]], "Scandinavian", "Living Room", "Open living lounge balancing oatmeal linen seating, deep forest armchair, and warm oak."],
  ["Quiet Home Study", [12,10], "#F0F3F4", "#C7BEB2", [["Computer Desk with Chair",3.5,0.3],["Bookshelf",8.7,0.3],["Arc Lamp",10.1,2.2],["Armchair",7.1,6.3,2],["Display Cabinet",0.4,8.2,2],["Palm Plant",9.8,7.8]], "Modern", "Office", "Low-glare north-light office setup combining ergonomic focus with a reading corner."],
  ["Playful Kids Suite", [12,11], "#F6EDE0", "#D1B795", [["Kids Play Mat",3.5,4],["Kids Bed",0.3,0.3],["Toy Storage",8.2,0.3],["Study Table with Chair",7.5,7.1,2],["Bookshelf",0.3,9.6,2]], "Scandinavian", "Kids Room", "Clear center floor space for play, bordered by accessible storage and study zone."],
  ["Sunlit Modern Kitchen", [12,10], "#F2EFE8", "#BFC6C4", [["Refrigerator",0.3,0.3],["Kitchen Sink Unit",3.5,0.3],["Cooking Range",7.7,0.3],["Kitchen Island",3.5,4.4],["Bar Stool",4.2,7.2],["Bar Stool",5.8,7.2],["Bar Stool",7.4,7.2],["Palm Plant",9.9,7.9]], "Modern", "Kitchen", "Clean galley-plus-island layout with generous 36-inch working clearance throughout."],
  ["Walnut Dining Room", [14,12], "#F4EFE4", "#6E4F3A", [["Large Area Rug",3,3.5],["Dining Set (6 chairs)",4,3],["Display Cabinet",10.5,0.3],["Floor Mirror",0.3,4.2,1],["Palm Plant",11.8,9.4]], "Classic", "Dining Room", "Formal yet relaxed six-seat dining space anchored by dark walnut herringbone flooring."],
  ["Earthy Boho Lounge", [16,13], "#F2E7D8", "#B6916E", [["Round Rug",5.5,4],["Loveseat",5.2,9.2,2],["Coffee Table",6.2,6.2],["Accent Chair",2,6.2,1],["Accent Chair",11.8,6.2,3],["Console Table",6,0.3],["Palm Plant",1.2,1.2],["Floor Lamp",13.5,1.2]], "Boho", "Living Room", "Conversation-first seating circle layered with round jute rug, terracotta, and foliage."],
  ["Minimal Master Suite", [15,13], "#FAF9F6", "#DDD2C0", [["Large Area Rug",3.5,4],["King Bed",4.2,0.4],["Bedside Table",2.4,0.4],["Bedside Table",11,0.4],["Bench",5.5,7.8],["3-Door Wardrobe",8.5,10.6,2],["Reading Lamp",1.2,10.4],["Floor Mirror",0.4,5.5,1]], "Modern", "Bedroom", "Architectural sanctuary framed in honed travertine, crisp chalk walls, and generous storage."]
];

// Fixtures taxonomy
const FG = ["Windows","Doors","Curtains & Blinds","Fans","Climate / AC","Lighting","Chandeliers"];
const FX = [
  ["window","Classic Window","w","#6B4423",0],["bigwin","Large Picture Window","w","#5A4636",0],
  ["arch","Arched Window","w","#2E2D2A",0],["slide","Sliding Window","w","#5A4636",0],
  ["round","Round Window","w","#6B4423",0],["french","French Window (tall)","w","#F5F2EC",0],
  ["casem1","Single Casement","w","#6B4423",0],["casem2","Double Casement","w","#6B4423",0],
  ["bay","Bay Window","w","#6B4423",0],["grid","Black Grid Window","w","#2B2824",0],
  ["door","Solid Oak Door","w","#8A6A4F",1],["ddoor","Double Panel Door","w","#634632",1],["gdoor","Glass Terrace Door","w","#2B2824",1],
  ["curtain","Linen Curtains","w","#A99B89",2],["sheer","Sheer Voile Curtains","w","#F7F5F0",2],["blind","Wooden Blinds","w","#C9A875",2],
  ["fan","Ceiling Fan (4 blades)","c","#E8E4DC",3],["fan3","Ceiling Fan (3 blades)","c","#E8E4DC",3],
  ["fan5","Walnut Fan (5 blades)","c","#6E4F3A",3],["fanl","Fan with Warm Light","c","#C2A168",3],
  ["wfan","Wall Fan","w","#E8E4DC",3],["pfan","Pedestal Fan","f","#D9D5CD",3],["exh","Exhaust Fan","w","#E8E4DC",3],
  ["sac","Split AC Unit","w","#F4F2ED",4],["wac","Window AC","w","#E4E2DC",4],
  ["cac","Ceiling Cassette AC","c","#F4F2ED",4],["tac","Tower AC","f","#EAE7E0",4],
  ["sconce","Brass Wall Sconce","w","#E6C994",5],["bulb","Pendant Bulb","c","#FFD9A0",5],
  ["pend","Dome Pendant Light","c","#C29F68",5],["spot","Recessed Spotlight","c","#FFF3D6",5],
  ["tube","Linear Bar Light","c","#F4F7FA",5],["panel","Flush LED Panel","c","#F4F7FA",5],["strip","Cove LED Strip","c","#FFE5B4",5],
  ["chand","Crystal Chandelier","c","#FFE2B0",6],["ring","Modern Ring Chandelier","c","#FFF3D6",6],
  ["sput","Sputnik Chandelier","c","#FFE2B0",6],["wagon","Wagon Wheel Chandelier","c","#FFD9A0",6],
  ["clus","Glass Globe Cluster","c","#FFE9C4",6],["drum","Linen Drum Pendant","c","#EFE2C6",6]
];
const HW = {casem1:1.3,casem2:2,bay:2.7,grid:1.6,window:1.8,bigwin:3,arch:1.8,slide:2.6,round:1.5,french:2.4,door:1.5,ddoor:2.8,gdoor:1.5,curtain:2.7,sheer:2.7,blind:1.9,sconce:0.3,wfan:0.9,exh:0.9,sac:2.2,wac:1.6};
const CRD = {fan:1.8,fan3:1.8,fan5:2,fanl:1.8,chand:1.8,ring:1.8,sput:1.8,wagon:1.9,clus:1.1,drum:1.4,bulb:0.6,pend:0.8,spot:0.5,tube:1.2,panel:1.2,strip:1.2,cac:1.4,tac:0.8,pfan:0.8};
const FGS = ["Win","Door","Curtain","Fan","AC","Light","Chand."];

const PAL = [
  ["Chalk White","#FAF9F6"],["Warm Ivory","#F5F2EC"],["Cream","#EFECE5"],["Oatmeal","#E4D8C7"],["Limestone","#D8CEBE"],["Warm Taupe","#B8A895"],["Ash Grey","#CFCBC4"],["Slate Grey","#8A867E"],["Charcoal","#45423E"],["Matte Black","#1F1D1A"],
  ["White Oak","#D1B795"],["Honey Oak","#C39A67"],["Teak","#9E7044"],["Walnut","#6B4A32"],["Smoked Oak","#4A372B"],["Espresso","#2E2119"],["Saddle","#8C593B"],["Umber","#5C4332"],
  ["Terracotta","#A85B40"],["Rust","#8E3F2C"],["Oxblood","#6F2C38"],["Blush Clay","#CFAEA3"],["Dusty Rose","#B58380"],["Ochre","#C9A656"],["Mustard","#B88E38"],["Aged Brass","#C2A168"],
  ["Eucalyptus","#9DAE9B"],["Sage","#6E8B70"],["Moss","#586B56"],["Pine","#2A493D"],["Deep Forest","#1F332B"],
  ["Ice Mist","#E4ECEF"],["Powder Blue","#B2C6CF"],["Fjord","#7D9AA6"],["Slate Blue","#435E6B"],["Deep Teal","#39636E"],["Midnight","#22354D"],
  ["Dusk","#3D404A"],["Plum","#65495C"],["Lavender Mist","#DDD8E4"]
];

const HT = ["Living Room","Kitchen","Bedroom","Bathroom","Dining Room","Office","Garden","Balcony","Kids Room","Laundry Room"];
const HR = {
  "Living Room": { p: 1, out: 0 },
  "Bedroom": { p: 0, out: 0 },
  "Kitchen": { p: 4, out: 0 },
  "Dining Room": { p: 5, out: 0 },
  "Office": { p: 2, out: 0 },
  "Kids Room": { p: 3, out: 0 },
  "Bathroom": { p: -1, s: [9,9], w: "#E4ECEF", f: "#CFCAC2", it: [["Bathtub",0.3,0.3],["Toilet",7,0.3],["Wash Basin",0.3,6.7,2],["Shower Cabin",5.7,5.7,2]], out: 0 },
  "Laundry Room": { p: -1, s: [8,8], w: "#EFECE5", f: "#C9C6BE", it: [["Washing Machine",0.3,0.3],["Bookshelf",3.5,0.3],["Kitchen Counter",0.3,5.7,2]], out: 0 },
  "Balcony": { p: -1, out: 1, s: [12,6], w: "#7F5E44", f: "#B08968", it: [["Bistro Set (2 chairs)",3.5,0.4],["Planter Box",0,4.6,2],["Planter Box",9,4.6,2],["Floor Lamp",10.5,0.5]] },
  "Garden": { p: -1, out: 1, s: [20,14], w: "#9A7C5F", f: "#779863", it: [["Garden Tree",1,1],["Garden Tree",15,1],["Hedge",7,0.3],["Flower Bed",1,11],["Garden Table Set (6 chairs)",6.5,4.8],["Patio Umbrella",6,4.3],["Sun Lounger",1,5],["Fountain",15.2,5.5],["Garden Bench",14.5,11.8,2],["Planter Box",6.5,11.8,2]] }
};
