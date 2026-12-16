import type { LocaleCode } from "@/domain";

export interface TranslationPack {
  brandTagline: string;
  navHome: string;
  navFarm: string;
  navCompare: string;
  navBudget: string;
  navRentals: string;
  navBookings: string;
  navOwner: string;
  navReview: string;
  navAdmin: string;
  heroHeadline: string;
  heroSupport: string;
  ctaPlanCrop: string;
  ctaFindEquipment: string;
  villageLabel: string;
  signIn: string;
  signOut: string;
  listenSummary: string;
  listenShort: string;
  stopAudio: string;
  profitLabel: string;
  lossLabel: string;
  breakEvenLabel: string;
  soilTestNeeded: string;
  addSoilTest: string;
  seeAllCharges: string;
  askToRent: string;
  askFarmWiseTitle: string;
  askPlaceholder: string;
  chooseYourField: string;
  changeField: string;
  editLocation: string;
  forgetLocation: string;
  qToday: string;
  qField: string;
  qCrops: string;
  qEarn: string;
  qEquipment: string;
  demoDataLabel: string;
  openHourlyForecast: string;
  compareCropsAction: string;
  changeBudgetAction: string;
}

export const TRANSLATIONS: Record<LocaleCode, TranslationPack> = {
  "en-IN": {
    brandTagline: "Field evidence, season budgets and local equipment",
    navHome: "Dashboard",
    navFarm: "My farm",
    navCompare: "Compare",
    navBudget: "Budget",
    navRentals: "Rentals",
    navBookings: "Bookings",
    navOwner: "Owner",
    navReview: "Review",
    navAdmin: "Admin",
    heroHeadline: "What can I grow here, and what will it cost?",
    heroSupport:
      "Compare crops for your field, plan this season’s costs and rent equipment from nearby farmers.",
    ctaPlanCrop: "Plan my crop",
    ctaFindEquipment: "Find equipment",
    villageLabel: "Your village",
    signIn: "Sign in",
    signOut: "Sign out",
    listenSummary: "Listen to summary",
    listenShort: "Listen",
    stopAudio: "Stop",
    profitLabel: "Profit",
    lossLabel: "Loss",
    breakEvenLabel: "Break-even price",
    soilTestNeeded: "Soil test needed",
    addSoilTest: "Add a soil test",
    seeAllCharges: "See all charges",
    askToRent: "Ask to rent",
    askFarmWiseTitle: "Ask FarmWise AI",
    askPlaceholder: "Ask about today’s rain, crops, pumps or costs",
    chooseYourField: "Choose your field",
    changeField: "Change field",
    editLocation: "Edit location",
    forgetLocation: "Forget saved location",
    qToday: "What is happening today?",
    qField: "What do we know about my field?",
    qCrops: "Which crops can I consider?",
    qEarn: "What might I earn?",
    qEquipment: "Where can I find equipment?",
    demoDataLabel: "Demo data",
    openHourlyForecast: "Open hourly forecast",
    compareCropsAction: "Compare crops",
    changeBudgetAction: "Change budget assumptions",
  },
  "hi-IN": {
    brandTagline: "खेत का प्रमाण, मौसम का बजट और स्थानीय उपकरण किराया",
    navHome: "डैशबोर्ड",
    navFarm: "मेरा खेत",
    navCompare: "फसल तुलना",
    navBudget: "बजट",
    navRentals: "किराया",
    navBookings: "बुकिंग",
    navOwner: "मालिक",
    navReview: "समीक्षा",
    navAdmin: "प्रशासन",
    heroHeadline: "मैं यहाँ क्या उगा सकता हूँ, और इसकी लागत क्या होगी?",
    heroSupport:
      "अपने खेत के लिए फसलों की तुलना करें, इस मौसम का खर्च जांचें और पास के किसानों से उपकरण किराए पर लें।",
    ctaPlanCrop: "मेरी फसल की योजना",
    ctaFindEquipment: "उपकरण खोजें",
    villageLabel: "आपका गाँव",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    listenSummary: "सारांश सुनें",
    listenShort: "सुनें",
    stopAudio: "रोकें",
    profitLabel: "मुनाफा",
    lossLabel: "नुकसान",
    breakEvenLabel: "लागत बराबर कीमत",
    soilTestNeeded: "मिट्टी जांच आवश्यक",
    addSoilTest: "मिट्टी जांच जोड़ें",
    seeAllCharges: "सभी शुल्क देखें",
    askToRent: "किराए के लिए पूछें",
    askFarmWiseTitle: "Ask FarmWise AI",
    askPlaceholder: "आज की बारिश, फसल, पंप या बचत के बारे में पूछें",
    chooseYourField: "अपना खेत चुनें",
    changeField: "खेत बदलें",
    editLocation: "स्थान बदलें",
    forgetLocation: "सहेजा स्थान हटाएं",
    qToday: "आज मौसम कैसा रहेगा?",
    qField: "मेरे खेत की जानकारी क्या है?",
    qCrops: "मैं कौन सी फसलें चुन सकता हूँ?",
    qEarn: "मेरी अनुमानित कमाई क्या होगी?",
    qEquipment: "पास में उपकरण कहाँ मिलेंगे?",
    demoDataLabel: "डेमो डेटा",
    openHourlyForecast: "घंटेवार मौसम देखें",
    compareCropsAction: "फसल तुलना करें",
    changeBudgetAction: "बजट अनुमान बदलें",
  },
  "mr-IN": {
    brandTagline: "शेताचा पुरावा, हंगामी बजेट आणि जवळची अवजारे",
    navHome: "डॅशबोर्ड",
    navFarm: "माझे शेत",
    navCompare: "पीक तुलना",
    navBudget: "बजेट",
    navRentals: "भाडे",
    navBookings: "बुकिंग",
    navOwner: "मालक",
    navReview: "तपासणी",
    navAdmin: "प्रशासन",
    heroHeadline: "मी येथे काय पिकवू शकतो, आणि त्यासाठी खर्च किती येईल?",
    heroSupport:
      "तुमच्या शेतासाठी पिकांची तुलना करा, या हंगामाचा खर्च तपासा आणि जवळच्या शेतकऱ्यांकडून अवजारे भाड्याने घ्या.",
    ctaPlanCrop: "पीक नियोजन करा",
    ctaFindEquipment: "अवजारे शोधा",
    villageLabel: "तुमचे गाव",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    listenSummary: "सारांश ऐका",
    listenShort: "ऐका",
    stopAudio: "थांबवा",
    profitLabel: "नफा",
    lossLabel: "तोटा",
    breakEvenLabel: "खर्च भरून निघणारा दर",
    soilTestNeeded: "माती परीक्षण आवश्यक",
    addSoilTest: "माती तपासणी जोडा",
    seeAllCharges: "सर्व शुल्क पहा",
    askToRent: "भाड्यासाठी विचारा",
    askFarmWiseTitle: "Ask FarmWise AI",
    askPlaceholder: "आजचा पाऊस, पीक, पंप किंवा बचत याबद्दल विचारा",
    chooseYourField: "तुमचे शेत निवडा",
    changeField: "शेत बदला",
    editLocation: "ठिकाण बदला",
    forgetLocation: "जतन केलेले ठिकाण काढा",
    qToday: "आज हवामान कसे राहील?",
    qField: "माझ्या शेताबद्दल काय माहिती आहे?",
    qCrops: "कोणती पिके घेता येतील?",
    qEarn: "अंदाजे उत्पन्न किती मिळेल?",
    qEquipment: "जवळ अवजारे कुठे मिळतील?",
    demoDataLabel: "डेमो माहिती",
    openHourlyForecast: "तासानुसार हवामान पहा",
    compareCropsAction: "पीक तुलना पहा",
    changeBudgetAction: "बजेट अंदाज बदला",
  },
};

export interface RankedVoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  isNaturalIndian: boolean;
  isHindiOrMarathi: boolean;
  score: number;
}

const HINGLISH_HINT_RE =
  /\b(aaj|abhi|baarish|bachega|baje|beech|chahiye|dhaan|fasal|ghante|haan|hai|hain|hogi|jaanch|karo|khet|kiraya|kitna|kul|mein|mere|mitti|nahi|paas|paani|rupaye|sabse|sakta|sambhavna|sinchai|subah|shyam|taapman|zyada)\b/i;

const HINGLISH_TO_DEVANAGARI_WORDS: Record<string, string> = {
  aaj: "आज",
  aap: "आप",
  abhi: "अभी",
  aur: "और",
  baarish: "बारिश",
  bachega: "बचेगा",
  bachat: "बचत",
  baje: "बजे",
  beech: "बीच",
  chahiye: "चाहिए",
  chahenge: "चाहेंगे",
  dekhna: "देखना",
  dhaan: "धान",
  fasal: "फ़सल",
  forecast: "मौसम अनुमान",
  ghante: "घंटे",
  haan: "हाँ",
  hai: "है",
  hain: "हैं",
  ho: "हो",
  hogi: "होगी",
  jaanch: "जांच",
  ka: "का",
  ke: "के",
  ki: "की",
  ko: "को",
  khet: "खेत",
  kiraya: "किराया",
  kitna: "कितना",
  kul: "कुल",
  kya: "क्या",
  lene: "लेने",
  mein: "में",
  mere: "मेरे",
  mitti: "मिट्टी",
  mujhe: "मुझे",
  nahi: "नहीं",
  paas: "पास",
  paani: "पानी",
  pipe: "पाइप",
  pump: "पंप",
  rupaye: "रुपये",
  sabse: "सबसे",
  sakta: "सकता",
  sambhavna: "संभावना",
  se: "से",
  sinchai: "सिंचाई",
  subah: "सुबह",
  shyam: "शाम",
  taapman: "तापमान",
  zyada: "ज़्यादा",
};

export function detectSpeechLocale(text: string, fallbackLocale: LocaleCode): LocaleCode {
  if (/[\u0900-\u097F]/.test(text)) {
    return fallbackLocale === "mr-IN" ? "mr-IN" : "hi-IN";
  }
  if (HINGLISH_HINT_RE.test(text)) {
    return "hi-IN";
  }
  return fallbackLocale;
}

export function normalizeTextForIndianSpeech(text: string, targetLocale: LocaleCode): string {
  let out = text.replace(/\s+/g, " ").trim();
  const useHindiUnits = targetLocale === "hi-IN" || targetLocale === "mr-IN";

  // Currency & scientific units spoken clearly
  out = out.replace(/₹\s?([\d,]+(?:\.\d+)?)/g, useHindiUnits ? "$1 रुपये" : "$1 rupees");
  out = out.replace(/(-?\d+(?:\.\d+)?)\s*°\s*C\b/gi, useHindiUnits ? "$1 डिग्री सेल्सियस" : "$1 degrees Celsius");
  out = out.replace(/(\d+(?:\.\d+)?)\s*%/g, useHindiUnits ? "$1 प्रतिशत" : "$1 percent");
  out = out.replace(/(\d+(?:\.\d+)?)\s*mm\b/gi, useHindiUnits ? "$1 मिलीमीटर" : "$1 millimeters");
  out = out.replace(/\bpH\b/g, useHindiUnits ? "पी एच" : "p H");

  if (targetLocale === "hi-IN" && !/[\u0900-\u097F]/.test(text) && HINGLISH_HINT_RE.test(text)) {
    out = out.replace(/(\d{1,2})\s+to\s+(\d{1,2})\s*(am|pm)\b/gi, "$1 से $2 बजे");
    out = out.replace(/\b([A-Za-z]+)\b/g, (word) => {
      const mapped = HINGLISH_TO_DEVANAGARI_WORDS[word.toLowerCase()];
      return mapped ?? word;
    });
  }

  return out;
}

function scoreVoice(v: SpeechSynthesisVoice, targetLocale?: LocaleCode): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;

  if (
    name.includes("swara") ||
    name.includes("madhur") ||
    name.includes("neerja") ||
    name.includes("prabhat") ||
    name.includes("aarohi") ||
    name.includes("manohar") ||
    name.includes("google हिन्दी") ||
    name.includes("google hindi")
  ) {
    score += 120;
  }
  if (name.includes("natural") || name.includes("neural") || name.includes("online")) {
    score += 45;
  }
  if (lang === "hi-in" || lang === "mr-in" || lang === "en-in") {
    score += 40;
  } else if (lang.startsWith("hi") || lang.startsWith("mr")) {
    score += 30;
  }
  if (targetLocale) {
    const tLang = targetLocale.toLowerCase();
    const tPrefix = tLang.split("-")[0];
    if (lang === tLang) score += 60;
    else if (lang.startsWith(tPrefix)) score += 35;
    else if (lang.endsWith("-in")) score += 15;
  }
  if (lang === "en-us" || name.includes("david") || name.includes("mark") || name.includes("zira")) {
    score -= 25;
  }
  return score;
}

export function listRankedIndianVoices(): {
  voices: RankedVoiceOption[];
  hasHindiOrIndianVoice: boolean;
} {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return { voices: [], hasHindiOrIndianVoice: false };
  }
  const raw = window.speechSynthesis.getVoices();
  const ranked: RankedVoiceOption[] = raw
    .map((v) => {
      const nameL = v.name.toLowerCase();
      const langL = v.lang.toLowerCase();
      const isHindiOrMarathi = langL.startsWith("hi") || langL.startsWith("mr");
      const isNaturalIndian =
        (isHindiOrMarathi || langL === "en-in") &&
        (nameL.includes("natural") ||
          nameL.includes("neural") ||
          nameL.includes("google") ||
          nameL.includes("swara") ||
          nameL.includes("madhur") ||
          nameL.includes("neerja") ||
          nameL.includes("prabhat") ||
          nameL.includes("aarohi") ||
          nameL.includes("manohar"));
      return {
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        isNaturalIndian,
        isHindiOrMarathi,
        score: scoreVoice(v),
      };
    })
    .sort((a, b) => b.score - a.score);

  const hasHindiOrIndianVoice = ranked.some((v) => v.isHindiOrMarathi || v.lang.toLowerCase() === "en-in");
  return { voices: ranked, hasHindiOrIndianVoice };
}

export function isSpeechSynthesisAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function speakText(
  text: string,
  locale: LocaleCode,
  onEnd?: () => void,
  preferredVoiceUri?: string | null
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const speechLocale = detectSpeechLocale(text, locale);
  const voices = window.speechSynthesis.getVoices();

  const manualMatch = preferredVoiceUri
    ? voices.find((v) => v.voiceURI === preferredVoiceUri)
    : undefined;
  const bestAutoMatch = [...voices].sort(
    (a, b) => scoreVoice(b, speechLocale) - scoreVoice(a, speechLocale)
  )[0];
  const chosenVoice = manualMatch ?? bestAutoMatch;

  // Only transliterate Hinglish to Devanagari when an Indian/Hindi voice is reading it
  const hasIndianVoiceForHindi =
    chosenVoice &&
    (chosenVoice.lang.toLowerCase().startsWith("hi") ||
      chosenVoice.lang.toLowerCase().startsWith("mr") ||
      chosenVoice.name.toLowerCase().includes("hindi") ||
      chosenVoice.name.includes("हिन्दी"));

  const spokenText = normalizeTextForIndianSpeech(
    text,
    hasIndianVoiceForHindi || /[\u0900-\u097F]/.test(text) ? speechLocale : locale
  );

  const utterance = new SpeechSynthesisUtterance(spokenText);
  utterance.lang = chosenVoice?.lang ?? speechLocale;
  utterance.rate = 0.96;
  utterance.pitch = 1.02;
  if (chosenVoice) {
    utterance.voice = chosenVoice;
  }
  if (onEnd) {
    utterance.onend = onEnd;
    utterance.onerror = onEnd;
  }
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
