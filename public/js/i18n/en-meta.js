export const EN_DEEP_DIVE_DATA = {
  '广东': {
    gdpNotes: 'National economic censuses revised baseline accounting in 2008, 2013, and 2018. In 2020, upward census population revision (126M) adjusted per-capita figures.',
    empNotes: '2018 marks a sharp statistical break: 2005-2017 shows registered urban unemployment (structurally understated); 2018+ tracks surveyed urban unemployment including resident migrant workers. NBS began publishing private-sector wages in 2009 (2005-2008 null); 2024 private pay averaged 51.8% of non-private units.',
    housingNotes: 'Provincial mean peaked in 2021 (16,850 RMB/sqm) before cooling nationwide. Core Shenzhen (>70k peak) and Guangzhou (>38k) reached 25-35x price-to-income, whereas northern Yunfu and Heyuan remain 5,000-6,500 RMB/sqm.',
    analogies: [
      {
        title: 'Food-Courier Housing Cost Scale',
        text: 'A full-time Shenzhen Longhua courier paying ~1,600 RMB/mo for a single urban-village room (at ~4.8 RMB/delivery) works his first 333 deliveries each month purely for shelter—over 37% of a ~900-order month.',
        basis: '2024 PRD urban-village rent sampling & platform piece-rate courier pay'
      },
      {
        title: 'Working-Couple Home Savings Horizon',
        text: 'For a 90 sqm outer-ring flat at 3.2M RMB, a dual-earner private-sector couple saving 100% of their 140k RMB joint income would wait ~23 years; at a realistic 35% savings rate, full payoff stretches to 65 years.',
        basis: '2024 Guangzhou-Shenzhen non-core median resale vs. private dual-earner household income'
      }
    ]
  },
  '四川': {
    gdpNotes: 'Post-2008 Wenchuan reconstruction drove a fixed-asset surge; the 4th Economic Census mildly revised historical series.',
    empNotes: 'Traditional labor exporter; post-2018 surveyed unemployment reflects rural-to-urban migrant and gig-market frictions. Private-unit wage data starts in 2009.',
    housingNotes: 'Central Chengdu averages 18-25k RMB/sqm while Dazhou, Bazhong, and Zigong remain 5,000-6,500 RMB/sqm—sharp unipolar price polarization.',
    analogies: [
      {
        title: 'Left-Behind Elder Basic Pension Purchasing Power',
        text: 'Rural seniors aged 60+ in mountainous Sichuan receive ~135 RMB/mo in basic pension. At rural market prices (~2.8 RMB/jin rice, ~8 RMB/jin cooking oil), that buys roughly 17.5 kg of rice plus one jug of oil.',
        basis: '2024 Sichuan minimum urban-rural basic pension & rural market food prices'
      },
      {
        title: 'Core Chengdu vs. Hilly East Savings Divide',
        text: 'A 90 sqm flat in central Chengdu (~24k/sqm = 2.16M RMB) takes an average non-private dual-earner couple (~160k/yr) 13.5 years of total gross income—versus ~4 years for a returning migrant family in Guangyuan or Bazhong (~4,800/sqm).',
        basis: '2024 prefecture new-home transaction filings & Chengdu dual-earner statistics'
      }
    ]
  },
  '黑龙江': {
    gdpNotes: '[Major Downward Reset]: In 2019, following the 4th National Economic Census, provincial GDP was revised down ~17% to strip inflated legacy industrial output, creating a visible step change.',
    empNotes: 'Wide gulf between state units (oilfields, public institutions) and scarce private youth jobs. NBS private-unit wages start in 2009.',
    housingNotes: 'Provincial mean reflects core Harbin; coal-depleting Hegang and Shuangyashan resale flats trade at 20-50k RMB total (1,500-2,500 RMB/sqm), China’s lowest price-to-income tier.',
    analogies: [
      {
        title: 'The Hidden Ledger Behind Hegang’s "20k RMB Flat"',
        text: 'Buying an old 50 sqm flat in Hegang can cost ~25k RMB upfront, yet 6 months of mandatory winter district heating (26 RMB/sqm) costs 1,300 RMB/yr—more than half a month’s pay for a local 2,200 RMB/mo gig worker.',
        basis: '2024 resource-city heating tariffs & local gig-worker monthly pay'
      },
      {
        title: 'Inverted Generational Purchasing Power in Daqing',
        text: 'A retired state oilfield worker in Daqing draws 4,500-6,000 RMB/mo plus enterprise annuity reserves, whereas a 30-year-old warehouse clerk nets 2,200-2,600 RMB/mo while self-funding 1,000+ RMB/mo flexible social insurance.',
        basis: '2024 enterprise pension averages vs. flexible-employment contribution floors'
      }
    ]
  },
  '贵州': {
    gdpNotes: 'Ranked top-3 nationally in GDP growth for nearly a decade (2010-2020), propelled by massive expressway and bridge capex.',
    empNotes: 'Large youth outflow to coastal factories contrasts with wide local pay gaps between civil-service payrolls and private SMEs. Private wages begin in 2009.',
    housingNotes: 'Guiyang’s massive Huaguoyuan redevelopment (~500k residents) kept capital-city average prices moderate despite terrain scarcity.',
    analogies: [
      {
        title: 'Relocated Highland Family’s Monthly Utility & HOA Ledger',
        text: 'A five-person family relocated from remote valleys (zero cash spent on firewood or spring water) to a county resettlement flat faces ~320 RMB/mo in water, power, gas, and HOA fees—consuming rural allowances without steady town wages.',
        basis: '2024 Guizhou post-relocation community follow-up monitoring'
      },
      {
        title: 'Power-Hungry Cloud Centers vs. Modest Local Job Multiplier',
        text: 'A 200k-server Gui’an cloud hub consumes >300 GWh/yr (matching an entire small county), yet daily on-site staffing is just 60-80 engineers and security/cleaning staff—under one-tenth the direct jobs per million RMB capex of coastal light manufacturing.',
        basis: '2024 Gui’an East-Data-West-Computing energy & headcount ratios'
      }
    ]
  },
  '新疆': {
    gdpNotes: 'Oil, gas, and coal extraction track national energy demand; the 4th Economic Census standardized heavy-industry accounting.',
    empNotes: 'SOE oilfields (Karamay/Tarim) and power grids pull non-private wages upward while southern oasis surplus rural labor moves into local textile parks. Private wages start in 2009.',
    housingNotes: 'Urumqi peaked near 8,500-9,500 RMB/sqm (2021), Changji/Ili at 5,000-7,000, and southern Kashgar/Hotan counties at 3,000-4,200 RMB/sqm.',
    analogies: [
      {
        title: 'Cotton Picker Mechanization Dividend',
        text: 'Manual picking once cost farmers 600-800 RMB/mu (over a third of gross income); today a six-row mechanical cotton harvester cuts operating cost to 180-220 RMB/mu, saving nearly 500 RMB per mu.',
        basis: '2024 Xinjiang mechanized cotton harvesting vs. historical manual rates'
      },
      {
        title: 'The 2,000-km Freight Penalty on Yarn & Aluminum',
        text: 'Pit-head power and raw materials trim 1,500-2,000 RMB/ton off local yarn or electrolytic aluminum costs, yet shipping a container by rail to coastal mills adds 650-850 RMB/ton—consuming ~40% of the energy-cost edge.',
        basis: '2024 Urumqi Railway out-of-region bulk freight tariffs'
      }
    ]
  },
  '上海': {
    gdpNotes: 'Expo 2010 infrastructure and service upgrades accelerated growth; 2020 census population verification (24.87M) calibrated per-capita output.',
    empNotes: 'Finance, IC R&D, and MNCs raise averages while hundreds of thousands of retail, cleaning, and hospitality workers earn 4,000-6,000 RMB/mo. Private wages start in 2009.',
    housingNotes: 'Official averages include distant Chongming/Jinshan new builds; inner/middle-ring mature resale averages 80-120k RMB/sqm (>30x income).',
    analogies: [
      {
        title: 'Barista vs. Banker: Inverted Rent Burden in One City',
        text: 'A Jing’an barista earning 5,500 RMB/mo pays 2,200 RMB/mo (40% of income) for a 9 sqm Baoshan partitioned room, whereas a Lujiazui banker earning 50k RMB/mo spends under 10% on upscale housing.',
        basis: '2024 Shanghai service wage samples & brokerage shared-room listings'
      },
      {
        title: 'Home-Care Ledger for an 85-Year-Old Living Alone',
        text: 'Hiring a live-in caregiver in a walk-up Huangpu apartment runs 6,500-7,500 RMB/mo plus meals and medical supplies (~9,000 RMB total)—leaving a >2,500 RMB monthly shortfall even after top-tier Long-Term Care Insurance and a ~6,000 RMB pension.',
        basis: '2024 Shanghai eldercare market medians & LTCI Grade-6 benefit schedules'
      }
    ]
  },
  '河南': {
    gdpNotes: '2018 census standardized historical totals; Foxconn’s Zhengzhou Airport Zone launch transformed provincial export volumes.',
    empNotes: 'Abundant general labor keeps private vs. non-private wages separated by ~1.85x. Private wages start in 2009.',
    housingNotes: 'Zhengzhou urban core retreated from 14-18k RMB/sqm peaks to 10-12k across 2021-2024; county seats trade around 3,500-4,800 RMB/sqm.',
    analogies: [
      {
        title: 'Visualizing Gaokao Admission Odds in Scale',
        text: 'Over 1.3M students sit the gaokao annually across one Project-211 campus and zero 985 universities. Roughly 0.03% enter Tsinghua or Peking—equivalent to just 9 seats in the front row of a 30,000-seat stadium.',
        basis: 'Provincial gaokao candidate counts & Double First-Class admission quotas'
      },
      {
        title: 'Peak-Season Assembly Bonuses & Migratory Churn',
        text: 'During Aug-Oct smartphone ramps, Zhengzhou Foxconn lines pay 7,000-9,000 RMB 90-day retention bonuses pushing net pay toward ~8,000 RMB/mo; by Feb-Apr slowdowns, zero bonuses and shorter shifts drop pay to 2,600-3,200 RMB/mo.',
        basis: '2024 Zhengzhou Airport Zone staffing-agency seasonal bonus logs'
      }
    ]
  },
  '西藏': {
    gdpNotes: 'Smallest aggregate provincial economy, posting steady capex growth backed by national mega-projects (Sichuan-Tibet rail, hydro).',
    empNotes: 'High-altitude public hardship stipends lift non-private salaries to top national tiers while rural herders depend on policy transfers and grazing. Private wages start in 2009.',
    housingNotes: 'Lhasa commercial flat prices reflect steep inward haulage of cement and steel, serving mainly civil servants and traders.',
    analogies: [
      {
        title: 'Breaking Down a 100 RMB Public Budget Outlay',
        text: 'Tibet raises ~32B RMB in own-source revenue against >250B RMB in general spending (12.8% self-sufficiency)—meaning out of every 100 RMB spent on roads, clinics, and schools, ~87 RMB arrives via central transfers and partner provinces.',
        basis: 'Xizang annual fiscal final accounts & central transfer disclosures'
      },
      {
        title: 'High-Altitude Weight Premium on Building Materials',
        text: 'Rebar or cement leaving Qinghai/Sichuan plants at 300-450 RMB/ton accumulates 500-650 RMB in rail freight, 5,000m pass trucking, and high-altitude unloading to reach 800-1,100 RMB/ton on Lhasa sites (+120% logistics markup).',
        basis: '2024 Xizang construction cost bulletins & inbound bulk freight logs'
      }
    ]
  }
};

export const EN_LANDMARKS_DATA = {
  '广东': { title: 'Canton Tower · Yantian Port · Urban Village', tagline: 'Global supply-chain frontier & migrant foothold', category: 'Trade Hub & Urban Livelihoods', highlights: ['Canton Tower hyperboloid waist', 'Yantian deepwater quay cranes', 'Container stacks', 'Ocean freighter', 'Dense urban-village tenements'], livelihoodNotes: 'Hosts >20M inter-provincial workers balancing night-shift factory/port shifts with tight urban-village rents.', badgeText: 'Canton Tower · Yantian Port' },
  '四川': { title: 'Giant Panda Habitat · Leshan Buddha · Terraced Tea', tagline: 'Upper Yangtze ecology & clean hydro heartland', category: 'Ecology & Clean Energy', highlights: ['Bamboo-forest giant pandas', 'Leshan red-sandstone cliff Buddha', 'Jinsha River cascade hydro arch dam', 'Terraced tea slopes'], livelihoodNotes: 'Steep western gorges supply green hydro eastward while Sichuanese migrant builders work nationwide.', badgeText: 'Pandas · Jinsha Hydro' },
  '黑龙江': { title: 'Black-Soil Granary · Daqing Oilfield · Snow Forests', tagline: 'National food-security anchor & legacy oil base', category: 'Grain Farming & Heavy Energy', highlights: ['Daqing nodding pumpjacks', 'Modern grain silo clusters', 'Golden wheat plains', 'Snow-covered pine cabins'], livelihoodNotes: 'Mechanized grain farms feed the nation while resource cities confront aging and youth outflow.', badgeText: 'Black-Soil Granary · Daqing' },
  '贵州': { title: 'Canyon Suspension Bridge · Karst Peaks · Cloud Hub', tagline: 'World’s highest bridges & "East-Data-West-Computing"', category: 'Bridges & Cloud Infrastructure', highlights: ['Karst cone towers', 'Beipanjiang km-high suspension bridge', 'Gui’an hillside data domes', 'Satellite uplinks'], livelihoodNotes: 'Record bridges linked every county by road while mountain farmers adapt to towns and e-commerce.', badgeText: 'Canyon Bridge · Cloud Hub' },
  '新疆': { title: 'Tianshan Peaks · Dabancheng Turbines · White Cotton', tagline: 'Silk Road energy corridor & mechanized oasis farming', category: 'Clean Power & Oasis Farming', highlights: ['Tianshan glaciated ridges', 'Dabancheng wind turbines', 'Gobi solar matrices', 'Mechanized cotton harvesters'], livelihoodNotes: 'Gobi wind-solar arrays expand alongside mechanized cotton oases tied tightly to water quotas.', badgeText: 'Tianshan · Wind Power' },
  '上海': { title: 'Lujiazui Skyline · Yangshan Port · E-Bike Couriers', tagline: 'Global finance core & urban service pulse', category: 'Finance Core & Gig Mobility', highlights: ['Oriental Pearl 3-sphere tower', 'Shanghai Tower spiral', 'Jin Mao stepped tower', 'Yangshan quay cranes', 'Delivery e-bikes'], livelihoodNotes: 'Hundreds of thousands of riders and domestic staff power Lujiazui from distant suburban rentals.', badgeText: 'Lujiazui · Deepwater Port' },
  '河南': { title: 'Central Plains Wheat · Zhengzhou HSR · OEM Parks', tagline: 'China’s staple granary & radial rail crossroads', category: 'Grain Belt & OEM Assembly', highlights: ['Golden wheat fields & silos', 'Zhengzhou East radial HSR viaducts', 'Fuxing streamlined EMU', 'Electronics assembly halls'], livelihoodNotes: '1/16 of arable land yields 1/10 of China’s grain while millions ride HSR between farms and factories.', badgeText: 'Grain Basket · Radial HSR' },
  '西藏': { title: 'Potala Palace · Qinghai-Tibet Sky Rail · Yaks', tagline: 'Roof of the World water tower & high-altitude rail', category: 'Highland Culture & Rail', highlights: ['Potala Palace stepped golden roofs', 'Pressurized green plateau train', 'Long-haired black yaks', 'Five-color prayer flags'], livelihoodNotes: 'At 4,000m+ mean elevation, herders tend yaks as railway crews maintain permafrost tracks.', badgeText: 'Potala · Plateau Sky Rail' },
  '北京': { title: 'Forbidden City · Temple of Heaven · Hutong Couriers', tagline: '3,000-year capital heritage & national AI/S&T engine', category: 'Heritage Capital & Sci-Tech', highlights: ['Hall of Supreme Harmony golden roofs', 'Temple of Heaven blue triple roof', 'Zhongguancun tech blocks', 'Hutong courier tricycles'], livelihoodNotes: 'Morning courier tricycles weave between imperial walls and Zhongguancun coding labs.', badgeText: 'Forbidden City · Tech Labs' },
  '陕西': { title: 'Giant Wild Goose Pagoda · Cave Dwellings · Apples', tagline: 'Silk Road origin & greening Loess Plateau', category: 'Silk Road & Loess Farming', highlights: ['Seven-tier brick pagoda', 'Terraced loess yaodong caves', 'Terracotta pit platform', 'Northern Shaanxi apple orchards'], livelihoodNotes: 'Loess greening pushed vegetation 400 km north while young growers sell orchard apples via cold-chain.', badgeText: 'Wild Goose Pagoda · Yaodong' },
  '湖北': { title: 'Three Gorges Dam · Five-Tier Locks · Optics Valley', tagline: 'Middle Yangtze golden waterway & optoelectronics hub', category: 'Mega Hydro & Photonics', highlights: ['Three Gorges concrete gravity dam', 'Cascade ship locks & river barges', 'Optics Valley light sculpture', 'Yangtze cable-stayed towers'], livelihoodNotes: '10,000-ton river convoys climb ship locks while Optics Valley engineers build global fiber.', badgeText: 'Three Gorges · Yangtze Cargo' },
  '山东': { title: 'Offshore Aquaculture · Shouguang Greenhouses · Port', tagline: 'Maritime logistics powerhouse & China’s vegetable basket', category: 'Ocean Economy & Greenhouses', highlights: ['Deep-sea smart fish cages', 'Shouguang glass greenhouses', 'Qingdao Port automated AGVs', 'Coastal wooden trawlers'], livelihoodNotes: 'Year-round Shouguang vegetable growers and 24/7 automated quay workers supply northern cities.', badgeText: 'Sea Cages · Shouguang' },
  '浙江': { title: 'E-Commerce Cloud Hub · Wupeng Boats · Longjing Tea', tagline: 'Digital retail birthplace & agile private enterprise', category: 'Digital Commerce & Waterways', highlights: ['Future Sci-Tech e-commerce ark', 'Wuzhen stone arch canal bridge', 'Oar-sculled black-canopy boat', 'Terraced Longjing tea ridges'], livelihoodNotes: 'Yiwu stall owners, late-night livestream hosts, and tea pickers drive flexible private growth.', badgeText: 'Sci-Tech Hub · Canal Boats' },
  '江苏': { title: 'Cleanroom Wafer Fabs · Suzhou Gardens · Canal Barges', tagline: 'China’s #1 manufacturing spine & Grand Canal heritage', category: 'Wafer Fabs & Canal Logistics', highlights: ['Semiconductor cleanroom ducts', 'Suzhou upturned eaves pavilion', 'Grand Canal container tugboats', 'Water-grid rice paddies'], livelihoodNotes: 'Technicians run cleanroom shifts while canal barge families haul industrial freight year-round.', badgeText: 'Wafer Fabs · Canal Fleet' },
  '内蒙古': { title: 'Steppe Yurts · Kubuqi Desert Solar · Mining Trucks', tagline: 'Northern ecological shield & #1 electricity exporter', category: 'Steppe & Heavy Energy', highlights: ['Traditional white-felt yurts', 'Kubuqi desert PV sea', '100-ton open-pit dump trucks', 'Grazing white sheep'], livelihoodNotes: 'Herdsmen tend pastures beside 100-ton mine haulers feeding power to North China.', badgeText: 'Steppe Yurts · Desert PV' },
  '重庆': { title: 'Liziba Through-Building Monorail · Raffles · Hotpot', tagline: '8D layered mountain metropolis & upper-Yangtze factory hub', category: 'Mountain Transit & Industry', highlights: ['Monorail passing through apartment', 'Twin-river sail skyscrapers', 'Cliffside stilted houses', 'Nine-grid street hotpot'], livelihoodNotes: 'Porters climb steep stone steps past yellow taxis and late-night hotpot alleyways.', badgeText: 'Sky Monorail · Twin Rivers' },
  '福建': { title: 'Hakka Round Tulou · CATL Battery Plant · Sea Rafts', tagline: 'Clan timber architecture & world-#1 EV battery hub', category: 'Hakka Heritage & EV Batteries', highlights: ['Nanjing 3-tier round Tulou', 'CATL zero-carbon battery plant', 'Coastal oyster/abalone grid rafts', 'Nearshore fishing boats'], livelihoodNotes: 'Shellfish farmers tend coastal rafts while Ningde line workers assemble global EV batteries.', badgeText: 'Hakka Tulou · EV Batteries' },
  '云南': { title: 'Yuanyang Mirror Terraces · Dounan Flowers · Elephants', tagline: 'Highland biodiversity hotspot & Asia’s cut-flower hub', category: 'Highland Ecology & Blooms', highlights: ['Hani mirror rice terraces', 'Dounan cut-flower glasshouses', 'Xishuangbanna bamboo stilts', 'Wild Asian elephant herd'], livelihoodNotes: 'Hani terraces step down valleys while 3 AM flower auctions air-ship blooms nationwide.', badgeText: 'Mirror Terraces · Dounan Blooms' },
  '广西': { title: 'Elephant Trunk Hill · Cormorant Rafts · Mini-EVs', tagline: 'Guilin karst icon & ASEAN sea-land corridor', category: 'Karst Scenery & ASEAN Gate', highlights: ['Guilin limestone arch peak', 'Lijiang cormorant bamboo raft', 'Bamboo-shoot terraced hills', 'Liuzhou micro commute EVs'], livelihoodNotes: 'Bamboo rafts glide past Liuzhou plants turning out affordable commuter mini-EVs.', badgeText: 'Guilin Karst · Micro EVs' },
  '甘肃': { title: 'Mogao Cliff Pavilions · Camel Caravans · Spaceport', tagline: '2,000-year Hexi Corridor & Shenzhou rocket base', category: 'Silk Road Heritage & Space', highlights: ['Mogao 9-story red cliff shrine', 'Singing Sand Dunes camel train', 'Jiuquan rocket umbilical tower', 'Hexi wind turbines'], livelihoodNotes: 'Desert conservators preserve millennia-old murals while spaceport crews launch Shenzhou rockets.', badgeText: 'Mogao Grottoes · Jiuquan' },
  '安徽': { title: 'Huangshan Pines · Horse-Head Walls · Hefei EVs', tagline: 'Huizhou architectural roots & rising Yangtze tech hub', category: 'Huizhou Heritage & Tech Hub', highlights: ['Huangshan granite cliff & pine', 'Hongcun stepped white-wall roofs', 'Half-moon village pond', 'Hefei automated EV line'], livelihoodNotes: 'Historic stone-wall craftsmanship meets robotic EV welding arms in modern Hefei.', badgeText: 'Huangshan · Huizhou Walls' },
  '河北': { title: 'Xiong’an New Area · Green Blast Furnaces · Freight', tagline: 'Low-carbon future city & steel-belt decarbonization', category: 'New Area & Steel Upgrade', highlights: ['Xiong’an timber-lattice hall', 'Ultra-low-emission steel furnace', 'Baiyangdian reed wetlands', 'Long-haul freight semis'], livelihoodNotes: 'Steelworkers retrofit clean furnaces while heavy trucks link northern ports and Beijing.', badgeText: 'Xiong’an · Green Steel' }
};

export const EN_SOURCES_REGISTRY = {
  NBS_2024_COMM: { title: 'NBS & Provincial 2024 Statistical Communiqués', agency: 'National Bureau of Statistics (NBS) & Provincial Bureaus', years: '2024', confidence: 'High (Official Annual Communiqué)', notes: 'Covers 2024 regional GDP, year-end resident population, three-sector shares, and disposable income across 31 mainland regions.' },
  MOF_FISCAL_2024: { title: 'MOF & Provincial 2024 General Public Budget Final Accounts', agency: 'Ministry of Finance (MOF) & Provincial Finance Bureaus', years: '2024', confidence: 'High (Official Fiscal Settlement)', notes: 'Fiscal self-sufficiency = own-source general public revenue ÷ general public expenditure × 100%. Regions below 40% rely heavily on central transfers.' },
  MIIT_NBS_2024: { title: 'NBS Industrial Yearbooks, MIIT Clusters & Customs Trade Data', agency: 'MIIT / NBS / General Administration of Customs', years: '2024', confidence: 'High (Cross-Verified Trade & Output)', notes: 'Verifies above-scale industrial output, key commodity shares, advanced manufacturing clusters, and provincial foreign trade totals.' },
  NBS_YB_GDP: { title: 'China Statistical Yearbook (2006-2025) — Regional GDP', agency: 'NBS Department of National Accounts', years: '2005-2024', confidence: 'High (Authoritative Official Accounts)', notes: 'Current-price nominal totals and comparable-price growth rates; historical figures revised under the 2nd, 3rd, and 4th National Economic Censuses (2008, 2013, 2018).' },
  NBS_YB_HOUSE: { title: 'China Statistical Yearbook — Avg. Commodity Housing Prices', agency: 'NBS Fixed Asset Investment Statistics', years: '2005-2024', confidence: 'High (Unified Reporting System)', notes: 'Total commercial residential sales value divided by sold floor area (RMB/sqm); provincial means are pulled upward by capitals and core cities.' },
  NBS_YB_UNEMP: { title: 'China Statistical Yearbook — Unemployment & Average Wages', agency: 'NBS Population & Employment / MHRSS', years: '2005-2024', confidence: 'Medium (2009 private-wage start; 2018 survey break)', notes: '[Methodology Breaks]: (1) 2005-2017 registered rates exclude most migrants and are non-comparable with 2018+ surveyed rates; (2) NBS began releasing urban private-unit wages in 2009 (2005-2008 intentionally left blank).' },
  NBS_CENSUS_7: { title: 'Seventh National Population Census Bulletins & Long-Form Tables', agency: 'State Council 7th Census Office (NBS)', years: '2020', confidence: 'High (Universal Full-Count Census)', notes: 'Provides resident/hukou counts, age brackets (0-14, 15-59, 60+), inter-provincial migration matrix, and education levels.' },
  NBS_2025_COMM: { title: 'NBS National Household Income & Consumption Survey Communiqué', agency: 'NBS Household Survey Office', years: '2025', confidence: 'High (160k-Household Diary Sample)', notes: 'National disposable income mean (43,377 RMB), median (36,231 RMB), and five-quintile distribution benchmarks.' },
  HK_CSD_2024: { title: 'Hong Kong Annual Digest of Statistics & Household Surveys', agency: 'Census and Statistics Department (C&SD), HKSAR', years: '2024-2025', confidence: 'High (Separate SAR Framework)', notes: 'Compiled in HKD and converted at 2024 avg rate (~1 HKD ≈ 0.916 RMB). Gini (~0.539) reflects steep inequality and long public-housing queues.' },
  MO_DSEC_2024: { title: 'Macau DSEC Annual Economic & Demographic Releases', agency: 'Statistics and Census Service (DSEC), Macau SAR', years: '2024-2025', confidence: 'High (Separate SAR Framework)', notes: 'Compiled in MOP (~1 MOP ≈ 0.89 RMB). Gaming-heavy base paired with annual resident cash transfers creates high visitor-flow sensitivity.' },
  TW_DGBAS_2024: { title: 'Taiwan DGBAS National Accounts & Manpower Survey', agency: 'Directorate-General of Budget, Accounting and Statistics (DGBAS)', years: '2024', confidence: 'Medium (Separate Statistical Framework)', notes: 'Converted at 2024 avg rate (~1 RMB ≈ 4.45 NTD); semiconductor exports coexist with decade-long non-tech wage stagnation and high Taipei home prices.' }
};

export const EN_GEO_DIVIDER_DATA = {
  huLine: {
    name: 'Hu Huanyong Line (Heihe-Tengchong Line)',
    shortName: 'Hu Line',
    subtitle: 'Heihe (Heilongjiang) to Tengchong (Yunnan) — tracks the ~400 mm annual precipitation isohyet',
    segALabel: 'Southeast Half (43.8% land area)',
    segBLabel: 'Northwest Half (56.2% land area)',
    stats: [
      { label: 'Resident Population Split', val: '94.2% : 5.8%', desc: '~1.33B southeast vs. ~80M northwest' },
      { label: 'Share of National GDP', val: '95.7% : 4.3%', desc: 'Over 95% of output sits east of the line' },
      { label: 'Density Contrast', val: '>300 vs <15 /km²', desc: 'Over 20x higher population density in the southeast' },
      { label: 'Hydro-Climate Boundary', val: '400 mm Isohyet', desc: 'Separates monsoon crop plains from arid steppes & plateaus' }
    ],
    insight: 'First drawn in 1935, the Hu Line has stayed remarkably stable for 90 years: monsoon alluvial plains sustain manufacturing and megacities in the southeast, while the northwest anchors ecology and clean energy.'
  },
  qinlingLine: {
    name: 'Qinling-Huaihe Line (North-South Divide)',
    shortName: 'Qinling-Huaihe',
    subtitle: 'Qinling Mountains to Huaihe River — January 0°C isotherm & 800 mm rainfall boundary',
    segALabel: 'South China (South of Line)',
    segBLabel: 'North China (North of Line)',
    stats: [
      { label: 'Share of National GDP', val: '65.2% : 34.8%', desc: 'Concentrated coastal & Yangtze export clusters in the south' },
      { label: 'Winter District Heating', val: 'Unheated vs Central', desc: 'Central municipal steam heat north of the Huaihe; self-heating south' },
      { label: 'Cropping & Staple Grain', val: 'Paddy Rice vs Wheat', desc: '2-3 rice harvests/yr south vs. dryland wheat rotations north' },
      { label: 'Industrial Specialization', val: 'Export Light vs Energy/Heavy', desc: 'Private electronics & trade south vs. coal/grain backbone north' }
    ],
    insight: 'Dividing humid subtropical from semi-humid temperate zones, this boundary drives winter heating bills, South-North water transfers, and regional housing insulation standards.'
  },
  staircase: {
    name: 'Three Topographic Staircase Steps',
    shortName: '3 Terrain Steps',
    subtitle: 'Tibetan Plateau (>4,000m) -> Basins & Plateaus (1,000-2,000m) -> Coastal Plains (<500m)',
    segALabel: '3rd Step (<500m)',
    segBLabel: '2nd Step (1k-2km)',
    segCLabel: '1st Step (>4km)',
    stats: [
      { label: 'Share of National GDP', val: '71.5% : 28% : 0.5%', desc: 'Coastal ports, interior energy basins, and alpine plateau' },
      { label: 'Population Share', val: '66% : 33% : <1%', desc: 'Population drops steeply with every step upward' },
      { label: 'Hydro Potential on Steps', val: '>80% of China', desc: 'Jinsha, Three Gorges, and Upper Yellow drop-zones' },
      { label: 'Land Area Share', val: '29% : 45% : 26%', desc: 'First step covers over one-quarter of national land' }
    ],
    insight: 'China’s west-high, east-low staircase lets Pacific moisture reach inland and drives rivers eastward—turning steep step-edge gorges into the physical engine of West-to-East hydropower.'
  }
};

export const EN_DIVIDER_MARKERS = {
  heihe: { label: 'Heihe', title: 'Northern anchor of Hu Line: 94% SE vs 6% NW population' },
  tengchong: { label: 'Tengchong', title: 'Southern anchor of Hu Line: 94% SE vs 6% NW population' },
  huTag: { text: 'Hu Line: 94% SE / 6% NW', title: 'Hu Huanyong Line marks China’s enduring demographic and economic divide' },
  qhTag: { text: 'Qinling-Huaihe: N/S Divide', title: '800 mm rainfall / Jan 0°C / central winter heating divide' },
  staircase1Tag: { text: 'Step 1 / Step 2 Boundary', title: 'Kunlun-Qilian-Hengduan (>4,000m plateau to 1,000-2,000m basins)' },
  staircase2Tag: { text: 'Step 2 / Step 3 Boundary', title: 'Greater Khingan-Taihang-Wushan-Xuefeng (to <500m eastern plains)' }
};

export const EN_MAP_FILTERS = {
  fiscal_low: 'Fiscal Self-Sufficiency < 40%',
  aging_deep: 'Deep Aging (60+ >= 22%)',
  inflow_hub: 'Net Population Inflow Hubs',
  housing_high: 'High Housing Burden (>= 14x)'
};

export const EN_RIVER_NAMES = {
  '长江': 'Yangtze River',
  '黄河': 'Yellow River',
  '珠江': 'Pearl River',
  '淮河': 'Huaihe River',
  '松花江': 'Songhua River',
  '黑龙江': 'Heilongjiang (Amur)',
  '塔里木河': 'Tarim River',
  '雅鲁藏布江': 'Yarlung Tsangpo',
  '澜沧江': 'Lancang (Mekong)'
};

export const EN_MIGRATION_INDUSTRIES = {
  '电子制造/服装/餐饮': 'Electronics OEM / Apparel / Dining',
  '民营轻工/电商仓储': 'Light Mfg / E-Commerce Warehousing',
  '机械装备/物流装配': 'Machinery / Logistics & Assembly',
  '建筑/安保保洁/餐饮': 'Construction / Security & Cleaning',
  '电子厂/建筑工地/餐饮': 'Electronics Plants / Construction',
  '纺织/制鞋/机械': 'Textiles / Footwear / Machinery',
  '双城经济圈日常通勤与流动': 'Chengdu-Chongqing Twin-City Commute',
  '棉田采收/油田/建筑': 'Cotton Harvest / Oilfields / Construction',
  '电子装配/家电制造': 'Electronics / Appliances Assembly',
  '五金模具/日用品制造': 'Hardware Molds / Daily Goods',
  '电子制造业/服务业/创业': 'Electronics Mfg / Services / SMEs',
  '先进制造业/建筑市政': 'Advanced Mfg / Municipal Construction',
  '民营经济/外卖快递': 'Private SMEs / Delivery & Couriers',
  '家政护理/商贸流通/医疗': 'Home Care / Wholesale / Healthcare',
  '电子加工/玩具服装': 'Electronics / Toys & Apparel',
  '纺织印染/皮革五金': 'Textiles / Leather & Hardware',
  '电子流水线/餐饮零售': 'Factory Assembly / Dining & Retail',
  '服装定制/精密制造': 'Garment Workshops / Precision Mfg',
  '重工装备/商贸/教育': 'Heavy Gear / Trade / Education',
  '寻根回迁/港口机械': 'Return Migration / Port Machinery',
  '候鸟旅居/养老服务/旅游': 'Winter Snowbird Retirement / Tourism',
  '跨城通勤/市政环卫/基础教育': 'Cross-Border Commute / Municipal Services',
  '轻工制造/电商物流/服务业': 'Light Industry / E-Commerce / Services',
  '纺织服装/机械加工/商贸': 'Apparel / Machining / Trade',
  '五金制造/日用百货/餐饮': 'Hardware / Daily Goods / Dining',
  '电子装配/建筑工程/物流': 'Electronics / Construction / Logistics',
  '纺织印染/小商品制造/电商分拣': 'Textiles / Small Goods / Parcel Sorting',
  '电子制造/制鞋/餐饮服务': 'Electronics / Footwear / Dining',
  '装备制造/电子装配/物流': 'Equipment / Electronics / Logistics',
  '鞋服纺织/电子代工/茶业商贸': 'Footwear & Apparel / OEM / Tea Trade',
  '制鞋/石材建材/餐饮服务': 'Footwear / Stone Materials / Dining',
  '纺织制鞋/食品加工/建筑': 'Textiles / Food Processing / Construction',
  '商贸创业/建材陶瓷/电商': 'Merchant Trade / Ceramics / E-Commerce',
  '电子研发/建筑工程/餐饮': 'Electronics R&D / Engineering / Dining',
  '精密制造/高校人才/物流': 'Precision Mfg / University Grads / Logistics',
  '信息软件/科研教育/服务业': 'Software IT / Research / Services',
  '商贸零售/餐饮/医疗求学': 'Retail / Dining / Medical & Study',
  '金融能源/餐饮服务/高等教育': 'Finance & Energy / Services / Study',
  '煤炭物流/钢铁建材/跨省通勤': 'Coal & Steel Logistics / Commuters',
  '机械装配/信息技术/商贸': 'Machinery / IT / Trade',
  '装备制造/港口物流/商贸': 'Machinery / Port Logistics / Trade',
  '文创传媒/软件信息/医疗服务': 'Media / Software / Healthcare',
  '海洋渔业/港口加工/养老回迁': 'Fisheries / Port Processing / Retirement',
  '候鸟旅居/康养地产/旅游服务': 'Winter Snowbirds / Wellness / Tourism',
  '高等教育/金融服务/能源总部': 'Universities / Finance / Energy HQs',
  '农牧商贸/能源运输/跨省就学': 'Agri-Trade / Energy Haulage / Schooling',
  '重工物流/医疗求学/商贸': 'Heavy Logistics / Study & Care / Trade',
  '能源化工/棉花采收/基建工程': 'Energy Chemicals / Cotton / Infrastructure',
  '电子装配/服装加工/餐饮': 'Electronics / Garments / Dining',
  '轻工制造/快递分拣/餐饮': 'Light Mfg / Express Sorting / Dining',
  '商贸物流/求学就医/农牧加工': 'Trade / Medical & Study / Agri-Processing',
  '医疗转诊/高等教育/商贸': 'Referral Healthcare / Study / Trade',
  '高校就学/能源技术/服务业': 'University Study / Energy Tech / Services',
  '商贸服务/高校人才/工程建设': 'Trade Services / Grads / Engineering',
  '煤化工/农牧运输/能源服务': 'Coal Chemicals / Livestock Haulage / Energy',
  '高等教育/软件信息/专业服务': 'Universities / IT / Professional Services',
  '医疗就医/高等教育/退休安置': 'Medical Care / Higher Ed / Retirement',
  '基建工程/商贸餐饮/文旅服务': 'Civil Engineering / Trade / Tourism',
  '青藏铁路沿线运维/商贸/牧业协作': 'Rail O&M / Trade / Pastoral Links',
  '港口物流/制造业/跨城通勤': 'Port Logistics / Mfg / Rail Commuting',
  '建筑工程/物流仓储/家政服务': 'Construction / Warehousing / Domestic Care',
  '港口航运/装备制造/商贸': 'Port Shipping / Machinery / Trade',
  '港口贸易/落户就学/服务业': 'Port Trade / Hukou Settlement / Services',
  '跨境专业服务/家政护理/商贸': 'Cross-Border Services / Care / Trade',
  '大湾区创业就业/跨境居住/养老': 'GBA Careers / Cross-Border Living & Care',
  '酒店文旅/建筑工程/零售服务': 'Resorts / Construction / Retail Services',
  '大湾区餐饮贸易/横琴就业居住': 'GBA Trade & Dining / Hengqin Commute',
  '电子科技/高端服务/半导体关联': 'Tech / High-End Services / Semiconductors',
  '芯片代工/机电贸易/半导体研发': 'Chip Foundry / Machinery Trade / R&D',
  '半导体配套/精密制造/商贸': 'Chip Supply Chain / Precision Mfg / Trade'
};

export const EN_MIGRATION_NOTES = {
  '全国最大跨省劳动力输送通道之一': 'One of China’s largest inter-provincial labor corridors',
  '集中于杭州、宁波、金华': 'Concentrated in Hangzhou, Ningbo, and Jinhua',
  '苏南昆山苏州核心': 'Centered on Kunshan & Suzhou in southern Jiangsu',
  '环京劳动力保障基石': 'Backbone service workforce for the Beijing metro',
  '珠三角传统川籍劳务主力': 'Traditional Sichuan workforce mainstay across the PRD',
  '温州台州集中': 'Clustered in Wenzhou and Taizhou factories',
  '成渝一体化高频往来': 'High-frequency Chengdu-Chongqing economic commuting',
  '传统‘川军闯新疆’通道': 'Classic Sichuan-to-Xinjiang seasonal and project corridor',
  '珠三角对口东西部扶贫协作': 'PRD east-west labor-pairing corridor',
  '浙中金华绍兴主选地': 'Primary destination in Jinhua and Shaoxing',
  '全国单一通道流向之最（‘广东南大门’）': 'China’s single largest provincial outflow corridor',
  '长三角苏皖紧密劳动力互补': 'Close Jiangsu-Anhui Yangtze Delta labor pairing',
  '杭州浙北核心来源': 'Key labor source for Hangzhou & northern Zhejiang',
  '上海市第一大外来人口来源省': 'Shanghai’s #1 source province of non-hukou residents',
  '赣深高铁打通两小时务工圈': 'Ganzhou-Shenzhen HSR 2-hour commute corridor',
  '义乌绍兴集中': 'Clustered in Yiwu and Shaoxing workshops',
  '粤桂两省地缘相连、语言相通': 'Adjacent geography and shared Cantonese ties',
  '广州海珠‘湖北村’纺织产业群': 'Guangzhou Haizhu garment-district cluster',
  '东北区域内部南向阶梯流动': 'Stepwise southward shift within the Northeast',
  '历史‘闯关东’的反向流动': 'Historical reverse return from Manchuria to Shandong',
  '‘东北第四省’三亚现象': 'Winter "4th Northeastern Province" snowbird shift to Sanya',
  '北三县燕郊跨省‘睡城’日常通勤': 'Daily cross-border commuter belt (Yanjiao -> Beijing)',
  '湘籍务工人员向长三角东向分流': 'Hunan workers branching eastward to Yangtze Delta',
  '鄂东劳务沿长江经济带东向流入浙北': 'Eastern Hubei flow down the Yangtze to northern Zhejiang',
  '桂籍劳动力向长三角制造业基地延伸': 'Guangxi workers extending into Yangtze Delta plants',
  '渝籍务工人员南下珠三角传统通道': 'Traditional Chongqing corridor south to the PRD',
  '滇籍劳动力长三角第一大流入省': 'Top Yangtze Delta destination for Yunnan workers',
  '沿云桂铁路南下珠三角务工主线': 'Yunnan-Guangxi rail line corridor to the PRD',
  '苏南昆山、苏州工业园滇籍务工集聚': 'Clustered in Kunshan & Suzhou industrial parks',
  '闽赣毗邻山区跨省务工主力通道': 'Border-mountain corridor into coastal Fujian',
  '泉州、晋江民营制造集群川籍主力': 'Sichuan workers anchoring Quanzhou-Jinjiang private mills',
  '黔籍劳动力东南沿海重要务工目的地': 'Key southeast-coast destination for Guizhou workers',
  '闽粤沿海经贸往来与创业外流': 'Coastal Fujian-Guangdong merchant & startup exchange',
  '关中及陕南劳动力南下珠三角就业': 'Guanzhong & southern Shaanxi flow to the PRD',
  '西安高校毕业生与技术工人东向流入': 'Xi’an graduates and technicians heading east',
  '京陕高铁沿线人才与服务业流动': 'High-speed rail talent & service flow to Beijing',
  '陇东及甘肃人口向关中中心城市集聚': 'Eastern Gansu residents gravitating toward Xi’an',
  '晋京地缘相邻，环京高净值与服务业流入': 'Adjacent Shanxi capital and service inflows to Beijing',
  '太行山东西两侧资源与基建配套流动': 'Taihang East-West coal, steel, and commuter corridor',
  '晋籍青壮年向长三角制造业外流': 'Shanxi youth heading to Yangtze Delta factories',
  '东北内部向沈阳、大连沿海都市圈梯次流动': 'Northeast shift into Shenyang & Dalian coastal hubs',
  '吉籍人才与服务业向首都圈集中': 'Jilin graduates and service workers entering Beijing',
  '胶东半岛及鲁中南长期双向人口联系': 'Longstanding Jilin-Jiaodong coastal migration ties',
  '冬季跨省旅居与退休人口南迁': 'Winter retiree and seasonal snowbird relocation',
  '蒙中东地区向首都圈核心人才输出': 'Central/eastern Inner Mongolia talent flow to Beijing',
  '坝上及蒙冀交界带日常经济联系': 'Borderland agro-energy commerce with northern Hebei',
  '蒙东四盟市向辽沈都市圈就近流动': 'Eastern four leagues gravitating to Shenyang-Liaoning',
  '河西走廊西出乌鲁木齐传统务工通道': 'Classic Hexi Corridor route westward to Urumqi',
  '陇中南劳动力远距离南下珠三角就业': 'Long-haul Gansu labor migration south to Guangdong',
  '浙甘东西部劳务协作稳定通道': 'Established Zhejiang-Gansu east-west labor corridor',
  '兰西城市群内部高频跨省往来': 'Frequent Lanzhou-Xining urban corridor exchange',
  '青藏高原东缘人口向成都核心圈流动': 'Eastern plateau flow toward the Chengdu metro',
  '西宁至西安西北区域中心人才流动': 'Xining-to-Xi’an northwest regional talent flow',
  '银川都市圈向西安区域中心外溢': 'Yinchuan metro professionals flowing to Xi’an',
  '宁蒙鄂尔多斯-乌海能源金三角跨省流动': 'Ningxia-Ordos-Wuhai energy golden triangle link',
  '宁籍高校毕业生与专业人才赴京发展': 'Ningxia graduates and specialists moving to Beijing',
  '高原人口基数较小，成都为藏区医疗教育核心承接地': 'Chengdu serves as core medical/ed hub for plateau residents',
  '川藏线入藏工程建设与服务业常驻劳动力': 'Sichuan builders and traders stationed along Tibet corridors',
  '高原邻近省区低基数稳定技术与商贸往来': 'Steady low-volume plateau tech & trade exchange',
  '津冀毗邻地区向滨海新区及市区主力流入': 'Adjacent Hebei workers commuting into Tianjin Binhai',
  '豫北劳动力向环渤海直辖市稳定输送': 'Northern Henan construction/care workers in Tianjin',
  '鲁北与胶东沿京沪线北上津门务工': 'Northern Shandong corridor north along Bohai Bay',
  '东北人口南下环渤海重要落户与就业节点': 'Key Bohai settlement and port-trade node from the Northeast',
  '口径：粤港跨境工作居住与大湾区往来': 'Scope: Cross-border GBA work & residency',
  '口径：粤澳横琴通勤与输入外雇': 'Scope: Hengqin commuters & imported non-resident staff',
  '口径：长三角与海峡两岸经贸就业往来': 'Scope: Cross-strait trade & Yangtze Delta work links',
  '口径：粤台与海峡两岸经贸就业往来': 'Scope: Cross-strait & Greater Bay Area work links',
  '口径：港澳跨境工作居住统计': 'Scope: HK-Macau cross-SAR commuting & residence',
  '口径：港台专业服务与商贸工作往来': 'Scope: HK-Taiwan financial & trade mobility',
  '口径：海峡两岸暨大湾区跨境就业关联': 'Scope: Cross-strait & GBA employment linkage'
};
