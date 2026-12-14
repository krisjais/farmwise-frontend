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
  heroHeadline: string;
  heroSupport: string;
  ctaPlanCrop: string;
  ctaFindEquipment: string;
  villageLabel: string;
  signIn: string;
  signOut: string;
  listenSummary: string;
  stopAudio: string;
  profitLabel: string;
  lossLabel: string;
  breakEvenLabel: string;
  soilTestNeeded: string;
  addSoilTest: string;
  seeAllCharges: string;
  askToRent: string;
}

export const TRANSLATIONS: Record<LocaleCode, TranslationPack> = {
  "en-IN": {
    brandTagline: "Field evidence, season budgets and local equipment",
    navHome: "Home",
    navFarm: "My farm",
    navCompare: "Compare",
    navBudget: "Budget",
    navRentals: "Rentals",
    navBookings: "Bookings",
    navOwner: "Owner",
    navReview: "Review",
    heroHeadline: "What can I grow here, and what will it cost?",
    heroSupport:
      "Compare crops for your field, plan this season’s costs and rent equipment from nearby farmers.",
    ctaPlanCrop: "Plan my crop",
    ctaFindEquipment: "Find equipment",
    villageLabel: "Your village",
    signIn: "Sign in",
    signOut: "Sign out",
    listenSummary: "Listen",
    stopAudio: "Stop",
    profitLabel: "Profit",
    lossLabel: "Loss",
    breakEvenLabel: "Break-even price",
    soilTestNeeded: "Soil test needed",
    addSoilTest: "Add a soil test",
    seeAllCharges: "See all charges",
    askToRent: "Ask to rent",
  },
  "hi-IN": {
    brandTagline: "खेत का प्रमाण, मौसम का बजट और स्थानीय उपकरण किराया",
    navHome: "मुख्य पृष्ठ",
    navFarm: "मेरा खेत",
    navCompare: "फसल तुलना",
    navBudget: "बजट",
    navRentals: "किराया",
    navBookings: "बुकिंग",
    navOwner: "मालिक",
    navReview: "समीक्षा",
    heroHeadline: "मैं यहाँ क्या उगा सकता हूँ, और इसकी लागत क्या होगी?",
    heroSupport:
      "अपने खेत के लिए फसलों की तुलना करें, इस मौसम का खर्च जांचें और पास के किसानों से उपकरण किराए पर लें।",
    ctaPlanCrop: "मेरी फसल की योजना",
    ctaFindEquipment: "उपकरण खोजें",
    villageLabel: "आपका गाँव",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    listenSummary: "सुनें",
    stopAudio: "रोकें",
    profitLabel: "मुनाफा",
    lossLabel: "नुकसान",
    breakEvenLabel: "लागत बराबर कीमत",
    soilTestNeeded: "मिट्टी जांच आवश्यक",
    addSoilTest: "मिट्टी जांच जोड़ें",
    seeAllCharges: "सभी शुल्क देखें",
    askToRent: "किराए के लिए पूछें",
  },
  "mr-IN": {
    brandTagline: "शेताचा पुरावा, हंगामी बजेट आणि जवळची अवजारे",
    navHome: "मुख्यपृष्ठ",
    navFarm: "माझे शेत",
    navCompare: "पीक तुलना",
    navBudget: "बजेट",
    navRentals: "भाडे",
    navBookings: "बुकिंग",
    navOwner: "मालक",
    navReview: "तपासणी",
    heroHeadline: "मी येथे काय पिकवू शकतो, आणि त्यासाठी खर्च किती येईल?",
    heroSupport:
      "तुमच्या शेतासाठी पिकांची तुलना करा, या हंगामाचा खर्च तपासा आणि जवळच्या शेतकऱ्यांकडून अवजारे भाड्याने घ्या.",
    ctaPlanCrop: "पीक नियोजन करा",
    ctaFindEquipment: "अवजारे शोधा",
    villageLabel: "तुमचे गाव",
    signIn: "साइन इन",
    signOut: "साइन आउट",
    listenSummary: "ऐका",
    stopAudio: "थांबवा",
    profitLabel: "नफा",
    lossLabel: "तोटा",
    breakEvenLabel: "खर्च भरून निघणारा दर",
    soilTestNeeded: "माती परीक्षण आवश्यक",
    addSoilTest: "माती तपासणी जोडा",
    seeAllCharges: "सर्व शुल्क पहा",
    askToRent: "भाड्यासाठी विचारा",
  },
};

export function speakText(text: string, locale: LocaleCode, onEnd?: () => void): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(locale.split("-")[0]));
  if (match) {
    utterance.voice = match;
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
