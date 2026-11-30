-- ============================================================
-- blog_posts seed: 6 articles from blogContent.ts
-- Run this in the Supabase SQL editor
-- ============================================================

-- Create table if it does not exist yet
create table if not exists blog_posts (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  title       text not null,
  excerpt     text not null default '',
  category    text not null default '',
  date        text not null default '',
  read_time   text not null default '',
  image       text not null default '',
  body        jsonb not null default '[]',
  published   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Enable RLS
alter table blog_posts enable row level security;

-- Policies (idempotent via DO block)
do $$ begin
  if not exists (select 1 from pg_policies where tablename='blog_posts' and policyname='Public read published') then
    create policy "Public read published" on blog_posts for select using (published = true);
  end if;
  if not exists (select 1 from pg_policies where tablename='blog_posts' and policyname='Service full access') then
    create policy "Service full access" on blog_posts using (auth.role() = 'service_role');
  end if;
end $$;

-- Seed posts (upsert by slug)
insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'how-to-season-a-new-clay-tandoor',
  'How to Season a New Clay Tandoor for the First Time',
  'Proper seasoning extends the life of your tandoor and ensures authentic flavour from day one. Follow these steps before your first commercial service.',
  'Tips & Care',
  'Nov 2025',
  '5 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"A new clay tandoor is not ready to use straight out of the box. Before your first commercial service, the clay walls need to be gradually heat-cured — a process called seasoning. Skip this step and you risk cracks forming in the walls during high-heat cooking, which can shorten the life of your tandoor by years."},{"type":"h2","text":"Why Seasoning Matters"},{"type":"p","text":"Raw clay contains moisture and microscopic air pockets. If you fire the tandoor to full temperature immediately, the rapid expansion of that moisture causes the clay to crack. Seasoning slowly drives out moisture and strengthens the clay structure so it can safely handle temperatures above 400°C during service."},{"type":"h2","text":"What You Need"},{"type":"ul","items":["Mustard oil or ghee (500 ml)","Salt (1 cup)","Spinach leaves or wet cloth","Charcoal or wood (small quantity)","Wire brush for cleaning"]},{"type":"h2","text":"Step-by-Step Seasoning Process"},{"type":"h3","text":"Day 1 — Coat the Interior"},{"type":"p","text":"Using your hands or a cloth, coat the entire inner surface of the tandoor with mustard oil. Work the oil into every corner, especially around the base and the clay pot. Allow it to absorb for 30 minutes."},{"type":"h3","text":"Day 1 — First Low Burn (1–2 hours)"},{"type":"p","text":"Light a small bed of charcoal or wood at the base of the tandoor. Keep the flame low — the target temperature is 150–200°C. The tandoor should feel warm to the touch on the outside but not hot. Let it run for 1–2 hours, then allow it to cool completely overnight."},{"type":"h3","text":"Day 2 — Medium Burn + Salt Rub"},{"type":"p","text":"Mix salt with a little water to make a thick paste and rub it over the inner walls. Light another batch of charcoal and bring the tandoor to a medium heat (250–300°C) for 2 hours. The salt draws out remaining moisture. Cool overnight again."},{"type":"h3","text":"Day 3 — Full Burn"},{"type":"p","text":"On the third day, run the tandoor at full heat (350–400°C) for 3–4 hours. At this point the clay should be fully cured and deep amber in colour on the inside. If you see any cracks at this stage, apply a mixture of clay and salt, let it dry, then repeat."},{"type":"tip","text":"Pro Tip: Some tandoor manufacturers recommend placing wet spinach leaves on the inner walls during the first burn. The leaves help distribute heat evenly and prevent hot spots that cause uneven curing."},{"type":"h2","text":"After Seasoning: First Cook"},{"type":"p","text":"Your first cook should be simple breads like roti or naan — no marinades or oil. This helps finish the curing process naturally. After the first week of service, the tandoor will be fully broken in and ready for high-volume commercial use."},{"type":"h2","text":"Common Mistakes to Avoid"},{"type":"ul","items":["Never pour cold water into a hot tandoor — thermal shock will crack the clay","Do not rush the process — three days is the minimum for proper curing","Avoid using synthetic oils; ghee or mustard oil are traditional for a reason","Do not season outdoors in rain or cold weather — humidity interferes with the process"]},{"type":"p","text":"A well-seasoned tandoor from Raj Tandoor can last 5–8 years in heavy commercial use with proper care. If you need a replacement clay pot, we supply them separately and can guide you through the re-seasoning process."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'choosing-the-right-commercial-gas-stove',
  'Choosing the Right Commercial Gas Stove for Your Restaurant',
  'Single burner, double burner, or a full cooking range? We break down what capacity, BTU, and build quality mean for your kitchen throughput.',
  'Buying Guide',
  'Oct 2025',
  '7 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"Choosing a commercial gas stove is one of the most important equipment decisions you will make for your kitchen. The wrong choice means bottlenecks during peak service, higher gas bills, and equipment that wears out faster than it should. This guide walks you through every factor you need to consider."},{"type":"h2","text":"Understanding BTU Output"},{"type":"p","text":"BTU (British Thermal Unit) is the measure of heat output per hour. The higher the BTU, the faster the stove heats and cooks. For commercial kitchens in India, a standard single burner should output at least 20,000–30,000 BTU. High-performance burners for wok cooking or high-volume operations go up to 100,000 BTU."},{"type":"ul","items":["Light duty (small café, bakery): 15,000–25,000 BTU per burner","Medium duty (restaurant, dhaba): 30,000–60,000 BTU per burner","Heavy duty (hotel kitchen, catering): 60,000–100,000+ BTU per burner"]},{"type":"h2","text":"How Many Burners Do You Need?"},{"type":"p","text":"The number of burners depends on your menu complexity and covers per hour. As a rule: plan for one burner per 15–20 covers served simultaneously. A 50-cover restaurant typically needs 4–6 burners at a minimum. Add extra burners if you have multiple cuisines running in parallel."},{"type":"h2","text":"Build Quality: What to Look For"},{"type":"h3","text":"Body Material"},{"type":"p","text":"The best commercial stoves use heavy-gauge stainless steel (Grade 304) for the body and spill trays. Mild steel is cheaper but rusts quickly in a humid kitchen. Cast iron burner heads are preferred for durability and even heat distribution."},{"type":"h3","text":"Pilot vs. Electronic Ignition"},{"type":"p","text":"Standing pilot ignition is more reliable in hot, humid kitchen conditions. Electronic ignition can fail in moisture-heavy environments unless specifically rated for commercial kitchens. For most Indian restaurants, manual ignition with a piezo spark is the most practical choice."},{"type":"h3","text":"Gas Type Compatibility"},{"type":"p","text":"Ensure the stove is rated for the gas supply you use — LPG (propane/butane) or piped natural gas (PNG). The orifice sizes differ between the two. Using the wrong type reduces efficiency and can be dangerous."},{"type":"tip","text":"Important: Always check that the stove comes with a valid ISI mark (IS 4246 for domestic; IS 11796 for commercial) or relevant BIS certification. This is a legal requirement and ensures the equipment meets Indian safety standards."},{"type":"h2","text":"Range vs. Individual Burner Units"},{"type":"p","text":"A cooking range (a series of burners on a single platform with an oven underneath) saves space and centralises cooking. Separate modular burner units give more flexibility — you can reconfigure the kitchen layout as your menu evolves. For new kitchens with uncertain menus, modular units are safer."},{"type":"h2","text":"Raj Tandoor Recommendation"},{"type":"p","text":"For a 30–60 cover restaurant serving North Indian cuisine, we typically recommend a 4-burner SS cooking range with 35,000–45,000 BTU per burner, cast iron heads, and a bottom oven for bread warming. Contact us for a free kitchen layout consultation."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'stainless-steel-kitchen-equipment-maintenance',
  '5 Essential Maintenance Tips for Stainless Steel Kitchen Equipment',
  'Commercial SS equipment lasts decades with correct care. Learn how to prevent corrosion, maintain shine, and avoid costly repairs.',
  'Maintenance',
  'Oct 2025',
  '4 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"Stainless steel is the backbone of a commercial kitchen — it is hygienic, durable, and resistant to heat. But even Grade 304 SS will pit, discolour, and corrode if not maintained correctly. These five tips will keep your equipment looking and performing like new for years."},{"type":"h2","text":"1. Clean in the Direction of the Grain"},{"type":"p","text":"Stainless steel has a visible grain pattern (like wood). Always wipe and scrub in the direction of this grain, never across it. Scrubbing across the grain creates microscopic scratches that trap food particles and harbour bacteria, eventually leading to discolouration and surface pitting."},{"type":"h2","text":"2. Never Use Chlorine-Based Cleaners"},{"type":"p","text":"Bleach, hypochlorite solutions, and cleaners containing chlorine are the number-one cause of SS corrosion in commercial kitchens. Chlorine ions attack the chromium oxide layer that gives stainless steel its corrosion resistance. Use food-safe neutral pH cleaners or dedicated stainless steel cleaners instead."},{"type":"ul","items":["Safe to use: Diluted dish soap, citric acid solution, dedicated SS cleaners","Never use: Bleach, hypochlorite, chlorinated tap water (for soaking)","Avoid: Steel wool pads — they leave iron particles that rust on the SS surface"]},{"type":"h2","text":"3. Remove Standing Water After Every Use"},{"type":"p","text":"Water left standing on SS surfaces — especially near welds and joints — will eventually cause water spots and staining. After washing, always dry equipment with a clean cloth or allow it to air-dry completely before the next service. Install equipment with a slight slope so water drains naturally."},{"type":"h2","text":"4. Inspect Welds and Joints Monthly"},{"type":"p","text":"The weakest points in fabricated SS equipment are the welds and joints. Food debris collects here and creates conditions for corrosion. During monthly maintenance, disassemble removable parts and clean joint areas with a soft brush. If you notice discolouration around a weld, clean it with a paste of baking soda and water, then rinse thoroughly."},{"type":"tip","text":"At Raj Tandoor, our SS fabrication uses TIG welding for all food-contact joints. TIG welds are smoother and have fewer crevices than MIG welds, making them significantly easier to clean and less prone to bacterial buildup."},{"type":"h2","text":"5. Polish Twice a Year"},{"type":"p","text":"A food-safe SS polish applied twice a year does more than restore shine — it deposits a protective layer on the surface that slows oxidation and makes future cleaning easier. Apply with a soft cloth in the direction of the grain. This is especially important for equipment near high-humidity areas like dishwashers or pot washing stations."},{"type":"h2","text":"What About Rust Spots?"},{"type":"p","text":"If you do spot rust (usually orange-brown dots near welds or scratches), act immediately. Apply a paste of cream of tartar and water, leave for 10 minutes, then scrub gently in the direction of the grain. For severe corrosion, contact us — it may indicate a Grade 202 piece was substituted for Grade 304, which requires replacement."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'understanding-btu-commercial-kitchen',
  'Understanding BTU: What It Means for Your Commercial Kitchen',
  'BTU determines how fast and how hot your burners get. Here''s how to calculate the right output for your volume without overpaying for capacity you don''t need.',
  'Education',
  'Sep 2025',
  '6 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"BTU — British Thermal Unit — is a unit of heat energy. In commercial kitchen equipment, it measures the heat output of a burner per hour. Understanding BTU is essential when buying stoves, fryers, and grills because it directly determines how fast you can cook and how many covers your kitchen can serve."},{"type":"h2","text":"What Is One BTU?"},{"type":"p","text":"One BTU is the amount of heat required to raise the temperature of one pound of water by 1°F. In practical terms, a 30,000 BTU burner can boil a large pot of water in roughly 10–12 minutes; a 60,000 BTU burner can do it in 5–6 minutes. That difference matters enormously during a 200-cover dinner service."},{"type":"h2","text":"BTU Requirements by Kitchen Type"},{"type":"ul","items":["Café / Snack bar (under 50 covers): 20,000–30,000 BTU per burner","Casual restaurant / Dhaba (50–150 covers): 35,000–55,000 BTU per burner","Full-service restaurant (150–300 covers): 55,000–80,000 BTU per burner","Hotel banquet kitchen / Catering (300+ covers): 80,000–150,000 BTU per burner","Wok / Chinese high-heat cooking: 100,000–200,000 BTU (jet burner)"]},{"type":"h2","text":"More BTU Doesn''t Always Mean Better"},{"type":"p","text":"A common mistake is buying the highest BTU burner available. Very high-output burners use more gas, generate more heat in the kitchen (increasing air conditioning load), and require more experienced chefs to control. For most Indian restaurant applications, a 40,000–60,000 BTU burner hits the sweet spot between performance and running cost."},{"type":"h2","text":"BTU and Gas Consumption"},{"type":"p","text":"Here is how to estimate your monthly gas cost. A 50,000 BTU burner running at 60% capacity for 8 hours a day consumes approximately 10 kg of LPG per week (at current Ahmedabad commercial LPG prices). Multiply by number of burners and you have a rough monthly gas budget for equipment planning."},{"type":"tip","text":"Energy Saving Tip: Burners operating at full BTU are rarely more efficient than those at 70–80% output. Modulating burners (which adjust flame automatically) can reduce gas consumption by 15–20% compared to fixed-output burners, with payback in under 18 months for a busy restaurant."},{"type":"h2","text":"BTU vs. kW: Which Does India Use?"},{"type":"p","text":"Indian commercial equipment is increasingly rated in both BTU and kW. The conversion: 1 kW = 3,412 BTU/hr. So a 15 kW burner equals roughly 51,000 BTU/hr. When comparing equipment from European manufacturers (kW ratings) with Indian products (BTU ratings), always convert to the same unit before comparing."},{"type":"h2","text":"Ask Raj Tandoor"},{"type":"p","text":"If you are unsure what BTU rating fits your operation, share your menu and cover count with our team. We will recommend the right equipment configuration — no upselling, just the right fit for your kitchen."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'tandoor-vs-gas-oven-roti-production',
  'Tandoor vs Gas Oven: Which is Better for Commercial Roti Production?',
  'Both produce excellent bread, but they suit very different operations. We compare speed, texture, fuel cost, and maintenance overhead.',
  'Comparison',
  'Sep 2025',
  '8 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"Roti, naan, paratha — bread is at the heart of North Indian cuisine. The equipment you use to produce it shapes not just the flavour but your kitchen economics. This comparison covers everything from fuel cost to bread texture so you can make an informed decision."},{"type":"h2","text":"The Tandoor: Authentic Flavour, High Heat"},{"type":"p","text":"A clay tandoor operates at 350–480°C, far hotter than any gas oven. The intense radiant heat combined with the porous clay walls creates the characteristic char, smoke, and chewiness that cannot be replicated by any other method. Naan cooked in a tandoor takes 60–90 seconds per piece; roti slightly less."},{"type":"ul","items":["Flavour: Unmatched — the clay imparts a subtle earthiness; char gives depth","Speed: Extremely fast once at temperature (60–90 seconds per bread)","Fuel: Charcoal (traditional) or gas (commercial); LPG-fired tandoors are most common","Skill: Requires a trained tandoor chef; learning curve is 2–4 weeks","Maintenance: Clay pot replacement every 3–5 years; daily cleaning essential"]},{"type":"h2","text":"The Gas Deck Oven: Consistency and Scale"},{"type":"p","text":"A gas deck oven (or rotary roti machine) operates at 200–300°C with precise temperature control. It produces consistent, uniform bread — which is exactly what large-scale bakeries, QSR chains, and institutional catering need. A single rotary roti machine can produce 800–1200 rotis per hour with one operator."},{"type":"ul","items":["Flavour: Consistent, clean — lacks the char and smoke of a tandoor","Speed: Higher throughput for simple roti (800–1200/hour with rotary machine)","Fuel: PNG or LPG; more fuel-efficient than a tandoor at equivalent output","Skill: Lower — machine-operated rotary systems need minimal training","Maintenance: Regular cleaning; mechanical parts require periodic servicing"]},{"type":"h2","text":"Side-by-Side Comparison"},{"type":"ul","items":["Naan / Tandoori roti: Tandoor wins — no alternative for authentic texture","Plain roti at high volume (500+ per day): Gas rotary machine wins on cost","Kulcha / Stuffed bread: Tandoor wins — requires the high-heat blister effect","QSR / Fast food chain: Gas oven wins — consistency and speed at scale","Fine dining / Restaurant: Tandoor wins — guests expect authentic presentation","Cloud kitchen / Delivery: Gas oven wins — standardised output, lower labour"]},{"type":"tip","text":"Many successful restaurants run both: a tandoor for naan and tandoori dishes, and a gas griddle or small deck oven for plain roti production during peak hours. This hybrid approach gives you authentic flavour where it matters and volume where it is needed."},{"type":"h2","text":"Running Cost Comparison (Ahmedabad 2025 LPG Rates)"},{"type":"p","text":"A gas tandoor (25,000 BTU) running 8 hours per day consumes approximately 6–8 kg of LPG per day. A gas deck oven at equivalent bread output uses 4–6 kg. The tandoor costs roughly 25–30% more in fuel but produces a product that commands 40–60% higher menu prices for bread items."},{"type":"h2","text":"Our Recommendation"},{"type":"p","text":"If your menu features tandoori items — naan, tandoori chicken, seekh kebab — invest in a quality clay tandoor. If you need high-volume plain roti production for a school canteen, hospital, or QSR, a rotary machine pays for itself quickly. For everything else, talk to us — we will find the right fit."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

insert into blog_posts (slug, title, excerpt, category, date, read_time, image, body, published)
values (
  'cloud-kitchen-equipment-checklist',
  'Setting Up a Cloud Kitchen: Essential Equipment Checklist',
  'Opening a delivery-only kitchen? Here''s the compact, high-output equipment setup that lets you maximise output from a small footprint.',
  'Business Tips',
  'Aug 2025',
  '6 min',
  '/images/raj-tandoor-product.webp',
  '[{"type":"p","text":"Cloud kitchens — delivery-only commercial kitchens with no dine-in space — are one of the fastest-growing food business formats in India. With lower rent and no front-of-house costs, they can be highly profitable. But the right equipment setup is critical: in a 300–500 sq ft space, every piece of equipment must justify its footprint."},{"type":"h2","text":"Core Cooking Equipment"},{"type":"ol","items":["2–4 burner commercial gas stove (40,000–50,000 BTU per burner) — the backbone of your kitchen","Commercial deep fryer (10–15L capacity) — essential if your menu includes fried items","Tandoor (gas-fired, 18-inch pot) — if your menu includes Indian breads or tandoori items","Commercial griddle / tawa — for rotis, dosas, tikkas","Convection oven — for baking, roasting, and grilling without open flame"]},{"type":"h2","text":"Refrigeration"},{"type":"p","text":"Cold storage is non-negotiable in a cloud kitchen — you will be prepping in bulk to handle order surges. The minimum setup:"},{"type":"ul","items":["Under-counter refrigerator (200–300L) — for immediate prep ingredients","Upright deep freezer (300–500L) — for meat, dough, and meal-prepped components","Refrigerated prep table — if you have space; saves time during peak hours"]},{"type":"h2","text":"Stainless Steel Fabrication"},{"type":"p","text":"Custom SS fabrication is where cloud kitchens save the most space. A good fabrication shop can build work tables, shelving, and sinks exactly to your dimensions — maximising every centimetre of your 300–500 sq ft space. Essential fabrications:"},{"type":"ul","items":["SS work table with under-shelf (custom size to fit your layout)","Wall-mounted shelving for dry storage and utensils","Single or double bowl SS sink with drain board","Pass-through shelf at packaging station height"]},{"type":"h2","text":"Ventilation — Do Not Underestimate It"},{"type":"p","text":"A cloud kitchen without proper exhaust becomes unbearable within 20 minutes of service starting. You need a commercial exhaust hood above each cooking station with a minimum static pressure rated for your BTU output. Plan for at least 400 CFM of exhaust per 10,000 BTU of cooking equipment."},{"type":"tip","text":"Regulatory Note: Most municipal corporations require a valid fire NOC and ventilation certificate before granting an FSSAI licence to a cloud kitchen. Plan your exhaust system before you finalise the space — retrofitting it is expensive."},{"type":"h2","text":"Packaging Station"},{"type":"p","text":"The packaging station is where your money is — slow packaging loses ratings on Swiggy and Zomato. Dedicate a separate SS work table (at least 4 feet) with:"},{"type":"ul","items":["Heat lamp to keep food warm during packaging","Label printer within arm''s reach","Tamper-evident seal dispenser","Shelving for different packaging sizes"]},{"type":"h2","text":"Budget Estimate (Ahmedabad, 2025)"},{"type":"p","text":"A complete cloud kitchen equipment setup for a 1–2 cuisine operation typically runs ₹3.5–6 lakh for quality commercial-grade equipment. This includes cooking equipment, refrigeration, SS fabrication, and ventilation. Contact Raj Tandoor for a customised quote — we supply and install complete cloud kitchen setups across Gujarat."}]'::jsonb,
  true
)
on conflict (slug) do update set
  title      = excluded.title,
  excerpt    = excluded.excerpt,
  category   = excluded.category,
  date       = excluded.date,
  read_time  = excluded.read_time,
  image      = excluded.image,
  body       = excluded.body,
  published  = excluded.published,
  updated_at = now();

select slug, title, category, published from blog_posts order by created_at;
