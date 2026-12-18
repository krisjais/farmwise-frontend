"use client";

import Link from "next/link";
import { ArrowRight, Calculator, CloudRain, FlaskConical, Scale, ShieldCheck, Sprout } from "lucide-react";
import { PublicSiteShell } from "@/components/PublicSiteShell";
import { useFarmWise } from "@/components/FarmWiseProvider";
import type { LocaleCode } from "@/domain";

type EvidenceCopy = {
  badge: string;
  heading: string;
  intro: string;
  imageAlt: string;
  pilotPlot: string;
  plotName: string;
  soilChecksTitle: string;
  soilChecksBody: string;
  openFarm: string;
  cards: Array<{ title: string; body: string }>;
  ctaTitle: string;
  ctaBody: string;
  compare: string;
};

const EVIDENCE_COPY: Record<LocaleCode, EvidenceCopy> = {
  "en-IN": {
    badge: "Field Evidence & Crop Suitability",
    heading: "Every recommendation starts with your real field constraints",
    intro: "GPS sets your location—it never guesses soil chemistry. FarmWise keeps 250 m SoilGrids baseline estimates strictly separate from Soil Health Card lab readings so crop checks stay honest.",
    imageAlt: "Irrigated agricultural field in the Chhatrapati Sambhajinagar pilot area",
    pilotPlot: "Phulambri Pilot Plot",
    plotName: "South Bund · 2.0 Acres (0.8094 ha)",
    soilChecksTitle: "Two reproducible soil checks",
    soilChecksBody: "At 75.30°E, 19.95°N, ISRIC SoilGrids returns 7.0 pH (0–5 cm, 250 m). At 75.34°E, 19.88°N, NoData (-32768) returns null and prompts a lab test instead of guessing.",
    openFarm: "Open My Farm & Soil",
    cards: [
      { title: "Constraint-First Crop Fit", body: "Compare Paddy, Kharif Onion, and Soybean side-by-side. Limiting water or drainage conditions always appear first, and high mandi prices never hide a field risk." },
      { title: "7-Day Weather & Mandi Context", body: "Open-Meteo 7-day forecasts and dated APMC mandi modal ranges sit beside your crop rules, with honest live, cached, or sample labels." },
      { title: "4-Scenario Break-Even Sheet", body: "Stress-test a base harvest against a 20% price drop, 20% yield drop, or both—with clear profit/loss wording and break-even per quintal." },
      { title: "Reviewer-Approved Rules", body: "Every crop rule carries its source, reviewer, and validity date. Missing inputs prompt clear next questions instead of invented scores." },
    ],
    ctaTitle: "Ready to check crops for your field?",
    ctaBody: "Compare Rice, Onion, and Soybean with water and drainage controls.",
    compare: "Compare Crops Now",
  },
  "hi-IN": {
    badge: "खेत की जानकारी और फसल की उपयुक्तता",
    heading: "हर सिफ़ारिश आपके खेत की वास्तविक परिस्थितियों से शुरू होती है",
    intro: "GPS खेत का स्थान बताता है—मिट्टी की रासायनिक संरचना का अनुमान नहीं लगाता। FarmWise, 250 मीटर के SoilGrids अनुमानों को मृदा स्वास्थ्य कार्ड की प्रयोगशाला जाँच से अलग रखता है, ताकि फसल का आकलन भरोसेमंद रहे।",
    imageAlt: "छत्रपति संभाजीनगर पायलट क्षेत्र का सिंचित खेत",
    pilotPlot: "फुलंब्री पायलट खेत",
    plotName: "दक्षिणी मेड़ · 2.0 एकड़ (0.8094 हेक्टेयर)",
    soilChecksTitle: "मिट्टी की दो स्पष्ट जाँचें",
    soilChecksBody: "75.30°E, 19.95°N पर ISRIC SoilGrids, 7.0 pH का अनुमान देता है (0–5 सेमी, 250 मीटर)। 75.34°E, 19.88°N पर NoData (-32768) का परिणाम null आता है, इसलिए अनुमान लगाने के बजाय प्रयोगशाला जाँच की सलाह दी जाती है।",
    openFarm: "मेरा खेत और मिट्टी खोलें",
    cards: [
      { title: "पहले खेत की सीमाएँ, फिर फसल चयन", body: "धान, खरीफ प्याज और सोयाबीन की साथ-साथ तुलना करें। पानी या जल-निकासी की सीमाएँ पहले दिखाई जाती हैं, इसलिए ऊँची मंडी कीमत खेत का जोखिम नहीं छिपाती।" },
      { title: "7-दिन का मौसम और मंडी जानकारी", body: "Open-Meteo का 7-दिन का पूर्वानुमान और तारीख़ सहित APMC मंडी भाव फसल नियमों के साथ दिखते हैं। लाइव, कैश या नमूना डेटा स्पष्ट रूप से चिह्नित रहता है।" },
      { title: "4 स्थितियों में लागत-बराबरी", body: "आधार फसल की तुलना 20% कम कीमत, 20% कम उपज या दोनों के साथ करें। मुनाफ़ा/नुकसान और प्रति क्विंटल लागत-बराबरी साफ़ दिखाई जाती है।" },
      { title: "समीक्षक से स्वीकृत नियम", body: "हर फसल नियम के साथ उसका स्रोत, समीक्षक और वैधता तिथि दी जाती है। जानकारी अधूरी होने पर काल्पनिक अंक के बजाय अगला ज़रूरी सवाल दिखता है।" },
    ],
    ctaTitle: "अपने खेत के लिए फसलें जाँचना चाहते हैं?",
    ctaBody: "पानी और जल-निकासी विकल्पों के साथ धान, प्याज और सोयाबीन की तुलना करें।",
    compare: "अभी फसलों की तुलना करें",
  },
  "mr-IN": {
    badge: "शेताची माहिती आणि पीक योग्यता",
    heading: "प्रत्येक शिफारस तुमच्या शेतातील खऱ्या परिस्थितीपासून सुरू होते",
    intro: "GPS शेताचे स्थान दाखवतो—मातीतील रसायनांचा अंदाज लावत नाही. FarmWise 250 मीटरचे SoilGrids अंदाज मृदा आरोग्य पत्रिकेतील प्रयोगशाळेच्या नोंदींपासून वेगळे ठेवते, त्यामुळे पीक तपासणी स्पष्ट राहते.",
    imageAlt: "छत्रपती संभाजीनगर पायलट क्षेत्रातील सिंचन केलेले शेत",
    pilotPlot: "फुलंब्री पायलट शेत",
    plotName: "दक्षिण बांध · 2.0 एकर (0.8094 हेक्टर)",
    soilChecksTitle: "मातीच्या दोन स्पष्ट तपासण्या",
    soilChecksBody: "75.30°E, 19.95°N येथे ISRIC SoilGrids 7.0 pH चा अंदाज देते (0–5 सेमी, 250 मीटर). 75.34°E, 19.88°N येथे NoData (-32768) मुळे null मिळते; अंदाज बांधण्याऐवजी प्रयोगशाळेची तपासणी सुचवली जाते.",
    openFarm: "माझे शेत आणि माती उघडा",
    cards: [
      { title: "आधी शेताच्या मर्यादा, मग पीक निवड", body: "भात, खरीप कांदा आणि सोयाबीनची बाजूबाजूने तुलना करा. पाणी किंवा निचऱ्याच्या मर्यादा आधी दाखवल्या जातात; जास्त बाजारभावामुळे शेतातील धोका लपवला जात नाही." },
      { title: "7 दिवसांचे हवामान आणि बाजारभाव", body: "Open-Meteo चा 7 दिवसांचा अंदाज आणि दिनांकासह APMC बाजारभाव पीक नियमांजवळ दिसतात. थेट, साठवलेली किंवा नमुना माहिती स्पष्टपणे दाखवली जाते." },
      { title: "4 परिस्थितींमधील समतोल खर्च", body: "मूळ अंदाजाची तुलना 20% कमी भाव, 20% कमी उत्पादन किंवा दोन्ही घडल्यास करा. नफा/तोटा आणि प्रति क्विंटल समतोल भाव स्पष्ट दिसतो." },
      { title: "पुनरावलोककाने मान्य केलेले नियम", body: "प्रत्येक पीक नियमासोबत स्रोत, पुनरावलोकक आणि वैधता तारीख दिली जाते. माहिती अपुरी असल्यास बनावट गुणांऐवजी पुढचा आवश्यक प्रश्न दाखवला जातो." },
    ],
    ctaTitle: "तुमच्या शेतासाठी पिके तपासायची आहेत?",
    ctaBody: "पाणी आणि निचऱ्याचे पर्याय बदलून भात, कांदा आणि सोयाबीनची तुलना करा.",
    compare: "आता पीक तुलना करा",
  },
};

const CARD_ICONS = [Scale, CloudRain, Calculator, ShieldCheck];
const CARD_ACCENTS = [
  { bar: "bg-[#062756]", icon: "bg-[#E6ECF5] text-[#062756]" },
  { bar: "bg-[#007A6E]", icon: "bg-[#E0F2EF] text-[#007A6E]" },
  { bar: "bg-[#57B809]", icon: "bg-[#ECFAD9] text-[#4EA808]" },
  { bar: "bg-gradient-to-r from-[#062756] via-[#007A6E] to-[#57B809]", icon: "bg-[#EEF5F2] text-[#007A6E]" },
];

export default function EvidencePage() {
  const { locale } = useFarmWise();
  const copy = EVIDENCE_COPY[locale];

  return (
    <PublicSiteShell>
      <section className="border-b border-[#DCE7E1] bg-gradient-to-br from-white via-[#F4FAF7] to-[#E6F4EC] py-12 sm:py-16">
        <div className="mx-auto max-w-[1280px] space-y-4 px-4 sm:px-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#E6ECF5] px-3 py-1 text-[12px] font-semibold text-[#062756]">
            <FlaskConical aria-hidden="true" className="h-3.5 w-3.5 text-[#007A6E]" />
            {copy.badge}
          </span>
          <h1 className="max-w-3xl text-[32px] font-bold leading-[1.1] tracking-tight text-[#062756] sm:text-[44px]">{copy.heading}</h1>
          <p className="max-w-2xl text-[16px] leading-relaxed text-[#334E68]">{copy.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] space-y-10 px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <article className="dash-card flex flex-col overflow-hidden lg:col-span-5">
            <div className="relative h-72 overflow-hidden">
              <img src="/images/hero-field.jpg" alt={copy.imageAlt} className="h-full w-full object-cover" />
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#062756]/80 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86EFAC]">{copy.pilotPlot}</p>
                  <p className="text-[16px] font-bold">{copy.plotName}</p>
                </div>
                <span className="rounded-lg bg-white/15 px-2.5 py-1 font-mono-figures text-[11px]">LGD 548101</span>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 bg-white p-6">
              <div className="space-y-2">
                <h2 className="text-[18px] font-bold text-[#062756]">{copy.soilChecksTitle}</h2>
                <p className="text-[14px] leading-relaxed text-[#334E68]">{copy.soilChecksBody}</p>
              </div>
              <Link href="/farm" className="inline-flex h-10 self-start items-center justify-center gap-2 rounded-xl bg-[#007A6E] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#006157]">
                <span>{copy.openFarm}</span><ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </article>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-7">
            {copy.cards.map((card, index) => {
              const Icon = CARD_ICONS[index];
              const accent = CARD_ACCENTS[index];
              return (
                <article key={card.title} className="dash-card flex flex-col overflow-hidden">
                  <div className={`h-1 w-full ${accent.bar}`} />
                  <div className="space-y-3 p-5">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent.icon}`}>
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </div>
                    <h2 className="text-[18px] font-bold text-[#062756]">{card.title}</h2>
                    <p className="text-[13px] leading-relaxed text-[#334E68]">{card.body}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="dash-card flex flex-col justify-between gap-4 bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F2EF] text-[#007A6E]">
              <Sprout aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#062756]">{copy.ctaTitle}</h2>
              <p className="text-[13px] text-[#5C728A]">{copy.ctaBody}</p>
            </div>
          </div>
          <Link href="/compare" className="inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-xl bg-[#062756] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#0B3570] sm:self-auto">
            <span>{copy.compare}</span><ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </PublicSiteShell>
  );
}
