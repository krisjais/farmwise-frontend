import Link from "next/link";
import { Fragment } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  FlaskConical,
  Sprout,
  Tractor,
} from "lucide-react";
import { useFarmWise } from "@/components/FarmWiseProvider";
import type { LocaleCode } from "@/domain";

const HOME_COPY = {
  "en-IN": {
    eyebrow: "Tools for the season ahead",
    headline: "Good seasons start with",
    land: "your land.",
    intro: "Soil insight, crop choices, clear costs, and equipment close to home.",
    start: "Start with my farm",
    explore: "Explore FarmWise",
    topics: ["Soil", "Crops", "Budget", "Equipment"],
    season: "Plan your season",
    essentials: "The essentials, in one place.",
    seasonBody: "Start with your field. Use the information that matters to make your next decision.",
    planning: [
      { title: "Understand your soil", description: "Keep lab results and regional estimates clear." },
      { title: "Compare crop options", description: "Review crops against your field conditions." },
      { title: "Plan your costs", description: "See expected costs alongside confirmed expenses." },
    ],
    equipmentLabel: "Equipment for your farm",
    localEquipment: "Local equipment",
    equipmentHeadline: "Use what you need. Share what you don’t.",
    equipmentBody: "Keep affordable rentals at the heart of FarmWise, with buying and selling used equipment as another option.",
    findRent: "Find equipment to rent",
    buySell: "Buy or sell used equipment",
    begin: "A good place to begin",
    profile: "Set up your farm profile.",
    addField: "Add your field",
    imageAlt: "Farm equipment ready for field work",
    islandAlt: "Illustration of terraced farmland floating above the clouds",
    fieldToSeason: "Field to season",
    planTagline: "A clearer way to plan.",
    equipmentWay: "Equipment, your way",
    rentBuySell: "Rent · Buy · Sell",
    illustrative: "Illustrative 3D view",
  },
  "hi-IN": {
    eyebrow: "आने वाले खेती के मौसम के लिए आसान साधन",
    headline: "अच्छे मौसम की शुरुआत होती है",
    land: "आपकी ज़मीन से।",
    intro: "मिट्टी की जानकारी, फसल के विकल्प, साफ़ लागत और पास के कृषि उपकरण।",
    start: "अपने खेत से शुरू करें",
    explore: "FarmWise देखें",
    topics: ["मिट्टी", "फसलें", "बजट", "उपकरण"],
    season: "मौसम की योजना बनाएँ",
    essentials: "ज़रूरी जानकारी, एक ही जगह।",
    seasonBody: "अपने खेत से शुरुआत करें। अगला फैसला लेने के लिए काम की जानकारी देखें।",
    planning: [
      { title: "मिट्टी को समझें", description: "प्रयोगशाला रिपोर्ट और क्षेत्रीय अनुमानों को अलग-अलग देखें।" },
      { title: "फसलों की तुलना करें", description: "अपने खेत की परिस्थितियों के अनुसार फसलें परखें।" },
      { title: "खर्च की योजना बनाएँ", description: "अनुमानित लागत और पक्के खर्च साथ में देखें।" },
    ],
    equipmentLabel: "आपके खेत के लिए उपकरण",
    localEquipment: "पास के कृषि उपकरण",
    equipmentHeadline: "ज़रूरत का उपकरण लें, अपना उपकरण साझा करें।",
    equipmentBody: "FarmWise में किफ़ायती किराये को प्राथमिकता दें। इस्तेमाल किए हुए उपकरण खरीदने और बेचने का विकल्प भी उपलब्ध है।",
    findRent: "किराये के उपकरण खोजें",
    buySell: "इस्तेमाल किए उपकरण खरीदें या बेचें",
    begin: "शुरुआत यहाँ से करें",
    profile: "अपने खेत की जानकारी जोड़ें।",
    addField: "अपने खेत का विवरण जोड़ें",
    imageAlt: "खेत में काम के लिए तैयार कृषि उपकरण",
    islandAlt: "बादलों के ऊपर तैरते सीढ़ीदार खेत का चित्र",
    fieldToSeason: "खेत से मौसम तक",
    planTagline: "खेती की योजना का आसान तरीका।",
    equipmentWay: "आपकी ज़रूरत के उपकरण",
    rentBuySell: "किराया · खरीदें · बेचें",
    illustrative: "उदाहरणात्मक 3D दृश्य",
  },
  "mr-IN": {
    eyebrow: "पुढील हंगामासाठी उपयुक्त साधने",
    headline: "चांगल्या हंगामाची सुरुवात होते",
    land: "तुमच्या जमिनीपासून.",
    intro: "मातीची माहिती, पिकांचे पर्याय, स्पष्ट खर्च आणि जवळची शेतीची अवजारे.",
    start: "माझ्या शेतापासून सुरुवात करा",
    explore: "FarmWise पाहा",
    topics: ["माती", "पिके", "अंदाजपत्रक", "अवजारे"],
    season: "हंगामाचे नियोजन करा",
    essentials: "आवश्यक माहिती, एकाच ठिकाणी.",
    seasonBody: "तुमच्या शेतापासून सुरुवात करा. पुढचा निर्णय घेण्यासाठी उपयुक्त माहिती वापरा.",
    planning: [
      { title: "तुमची माती समजून घ्या", description: "प्रयोगशाळेचे निकाल आणि प्रादेशिक अंदाज वेगळे पाहा." },
      { title: "पीक पर्यायांची तुलना करा", description: "तुमच्या शेताच्या परिस्थितीनुसार पिकांचा आढावा घ्या." },
      { title: "खर्चाचे नियोजन करा", description: "अपेक्षित खर्च आणि निश्चित खर्च एकत्र पाहा." },
    ],
    equipmentLabel: "तुमच्या शेतासाठी अवजारे",
    localEquipment: "जवळची शेतीची अवजारे",
    equipmentHeadline: "गरजेची अवजारे वापरा. तुमची अवजारे इतरांना द्या.",
    equipmentBody: "FarmWise मध्ये परवडणाऱ्या भाड्याच्या अवजारांना प्राधान्य आहे. वापरलेली अवजारे खरेदी-विक्रीचाही पर्याय उपलब्ध आहे.",
    findRent: "भाड्याची अवजारे शोधा",
    buySell: "वापरलेली अवजारे खरेदी करा किंवा विका",
    begin: "सुरुवात इथून करा",
    profile: "तुमच्या शेताची माहिती भरा.",
    addField: "तुमच्या शेताची माहिती जोडा",
    imageAlt: "शेतकामासाठी तयार शेतीची अवजारे",
    islandAlt: "ढगांवर तरंगणाऱ्या पायऱ्यांच्या शेताचे चित्र",
    fieldToSeason: "शेतापासून हंगामापर्यंत",
    planTagline: "नियोजन करण्याचा सोपा मार्ग.",
    equipmentWay: "तुमच्या गरजेनुसार अवजारे",
    rentBuySell: "भाड्याने · खरेदी · विक्री",
    illustrative: "प्रातिनिधिक 3D दृश्य",
  },
} satisfies Record<LocaleCode, {
  eyebrow: string; headline: string; land: string; intro: string; start: string; explore: string;
  topics: string[]; fieldToSeason: string; planTagline: string; equipmentWay: string; rentBuySell: string; illustrative: string;
  season: string; essentials: string; seasonBody: string;
  planning: Array<{ title: string; description: string }>;
  equipmentLabel: string; localEquipment: string; equipmentHeadline: string; equipmentBody: string;
  findRent: string; buySell: string; begin: string; profile: string; addField: string; imageAlt: string; islandAlt: string;
}>;

export function CinematicExperience() {
  const { locale } = useFarmWise();
  const copy = HOME_COPY[locale];
  const planningLinks = [
    { ...copy.planning[0], href: "/evidence", icon: FlaskConical },
    { ...copy.planning[1], href: "/compare", icon: Sprout },
    { ...copy.planning[2], href: "/budget", icon: Calculator },
  ];
  return (
    <div className="bg-[#F5F3E8] text-[#10251C]">
      <section className="farmwise-hero-canvas relative isolate overflow-hidden text-[#10251C]">
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 top-20 h-80 w-80 rounded-full bg-[#BCEB68]/25 blur-3xl" />
        <div className="relative mx-auto grid min-h-[min(820px,calc(100svh-64px))] w-full max-w-[1400px] grid-cols-1 items-center gap-2 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-12 lg:gap-2 lg:py-12">
          <div className="relative z-10 pb-7 lg:col-span-5 lg:pb-0">
            <p className="mb-6 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.19em] text-[#52745A] sm:text-xs">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#74A747] shadow-[0_0_0_4px_rgba(116,167,71,0.14)]" />
              {copy.eyebrow}
            </p>
            <h1 className="max-w-[600px] text-balance text-[3.2rem] font-semibold leading-[0.99] tracking-[-0.055em] sm:text-7xl lg:text-[5rem]">
              {copy.headline} <span className="text-[#19765D]">{copy.land}</span>
            </h1>
            <p className="mt-6 max-w-[470px] text-base leading-7 text-[#33473A]/80 sm:text-lg sm:leading-8">{copy.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/farm" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#146B55] px-5 font-semibold text-white shadow-[0_10px_26px_rgba(20,107,85,0.2)] transition hover:-translate-y-0.5 hover:bg-[#0F5A47]">
                {copy.start}<ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="#planning-title" className="inline-flex min-h-12 items-center rounded-xl border border-[#10251C]/20 bg-white/55 px-5 font-semibold text-[#10251C] transition hover:border-[#146B55]/45 hover:bg-white">
                {copy.explore}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-[#52745A] sm:text-sm">
              {copy.topics.map((topic, index) => <Fragment key={topic}><span>{topic}</span>{index < copy.topics.length - 1 && <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#91A583]" />}</Fragment>)}
            </div>
          </div>

          <div className="relative mx-auto h-[390px] w-full max-w-[720px] sm:h-[520px] lg:col-span-7 lg:h-[620px]">
            <div aria-hidden="true" className="absolute inset-[5%] rounded-full border border-[#55836B]/20 bg-[radial-gradient(circle_at_50%_45%,rgba(255,255,255,0.68),rgba(255,255,255,0)_70%)]" />
            <img src="/images/chapter1-island.jpg" alt={copy.islandAlt} className="absolute left-[3%] top-[18%] h-[68%] w-[94%] object-cover object-center shadow-[0_28px_60px_rgba(23,54,40,0.2)] sm:top-[15%] sm:h-[72%]" />
            <div className="absolute right-[4%] top-[8%] z-10 w-[180px] rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-[0_18px_48px_rgba(23,54,40,0.14)] backdrop-blur-sm sm:right-[5%] sm:w-[205px] sm:p-4">
              <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#64836C]">{copy.fieldToSeason}</p>
              <p className="mt-2 text-sm font-semibold leading-snug text-[#173628] sm:text-base">{copy.planTagline}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[9px] font-semibold text-[#477153] sm:text-[10px]">
                {copy.topics.slice(0, 3).map((topic) => <span key={topic} className="rounded-full bg-[#E8F1DF] px-2 py-1">{topic}</span>)}
              </div>
            </div>
            <div className="absolute bottom-[5%] left-[1%] z-10 flex max-w-[250px] items-center gap-3 rounded-2xl border border-white/10 bg-[#173628]/95 p-3.5 text-white shadow-[0_18px_48px_rgba(17,45,31,0.24)] sm:bottom-[3%] sm:left-[4%] sm:p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#BCEB68] text-[#173628]"><Tractor aria-hidden="true" className="h-5 w-5" /></span>
              <span><span className="block text-xs font-bold sm:text-sm">{copy.equipmentWay}</span><span className="mt-0.5 block text-[10px] text-white/70 sm:text-xs">{copy.rentBuySell}</span></span>
            </div>
            <span className="absolute bottom-[6%] right-[4%] z-10 rounded-full bg-[#F8FAF3]/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#52745A] shadow-sm">{copy.illustrative}</span>
          </div>
        </div>
      </section>

      <section aria-labelledby="planning-title" className="px-5 py-20 sm:px-8 sm:py-24">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
          <div className="max-w-md lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#896044]">{copy.season}</p>
            <h2 id="planning-title" className="mt-4 text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
              {copy.essentials}
            </h2>
            <p className="mt-4 max-w-sm leading-7 text-[#10251C]/70">
              {copy.seasonBody}
            </p>
          </div>

          <div className="divide-y divide-[#10251C]/15 border-y border-[#10251C]/15 lg:col-span-8">
            {planningLinks.map(({ title, description, href, icon: Icon }, index) => (
              <Link
                key={href}
                href={href}
                className="group grid min-h-[94px] grid-cols-[42px_1fr_24px] items-center gap-4 py-5 transition-colors hover:bg-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#007A6E] sm:grid-cols-[48px_1fr_24px]"
              >
                <span className="font-mono text-xs text-[#896044]">0{index + 1}</span>
                <span>
                  <span className="flex items-center gap-2 font-semibold text-[#10251C]">
                    <Icon aria-hidden="true" className="h-4 w-4 text-[#147765]" />
                    {title}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[#10251C]/65">{description}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="h-5 w-5 text-[#147765] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="equipment-title" className="bg-[#10251C] px-5 py-16 text-[#F5F3E8] sm:px-8 sm:py-20">
        <div className="mx-auto grid max-w-[1180px] items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="relative min-h-[260px] overflow-hidden rounded-2xl lg:col-span-5 lg:min-h-[340px]">
            <img
              src="/images/equip-tractor.jpg"
              alt={copy.imageAlt}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#10251C]/55 to-transparent" />
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-lg bg-[#10251C]/85 px-3 py-2 text-sm font-medium text-white">
              <Tractor aria-hidden="true" className="h-4 w-4 text-[#BCEB68]" />
              {copy.equipmentLabel}
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#BCEB68]">{copy.localEquipment}</p>
            <h2 id="equipment-title" className="mt-4 max-w-xl text-3xl font-semibold leading-tight tracking-[-0.03em] sm:text-4xl">
              {copy.equipmentHeadline}
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              {copy.equipmentBody}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/rentals" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#BCEB68] px-4 font-semibold text-[#10251C] transition hover:bg-[#c9ee84]">
                {copy.findRent} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/marketplace" className="inline-flex min-h-11 items-center rounded-xl border border-white/30 px-4 font-semibold text-white transition hover:bg-white/10">
                {copy.buySell}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 py-14 sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-[1180px] flex-col items-start justify-between gap-5 border-b border-[#10251C]/15 pb-10 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#896044]">{copy.begin}</p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">{copy.profile}</h2>
          </div>
          <Link href="/farm" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#10251C] px-4 font-semibold text-white transition hover:bg-[#1a3a2c]">
            {copy.addField} <ArrowRight className="h-4 w-4 text-[#BCEB68]" />
          </Link>
        </div>
      </section>
    </div>
  );
}
