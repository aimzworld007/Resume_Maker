"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "en" | "bn";

const translations = {
  en: {
    "nav.home": "Home",
    "nav.templates": "Templates",
    "nav.builder": "Builder",
    "nav.build": "Build",
    "nav.tools": "Tools",
    "nav.dashboard": "Dashboard",
    "nav.account": "Account",
    "nav.donate": "Donate",
    "nav.login": "Login",
    "nav.register": "Register",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "hero.title": "Build your CV in minutes.",
    "hero.subtitle": "Pick a template. Add your details. Download a clean PDF.",
    "hero.start": "Start building",
    "hero.templates": "Templates",
    "hero.freePdf": "Free PDF",
    "hero.ats": "ATS check",
    "hero.guest": "Start as guest",
    "home.templates": "Templates",
    "home.useTemplate": "Use template",
    "home.allTemplates": "All templates",
    "home.everything": "Everything you need",
    "home.steps": "Three simple steps",
    "home.step1": "Choose a template",
    "home.step2": "Add your details",
    "home.step3": "Download PDF",
    "home.ready": "Ready to build?",
    "feature.steps": "Guided steps",
    "feature.stepsDesc": "One small step at a time.",
    "feature.ats": "ATS check",
    "feature.atsDesc": "Catch issues before applying.",
    "feature.templates": "Templates",
    "feature.templatesDesc": "Political, UAE, executive & more.",
    "feature.pdf": "PDF export",
    "feature.pdfDesc": "Clean, ready to send.",
    "builder.step": "Step",
    "builder.of": "of",
    "builder.back": "Back",
    "builder.skip": "Skip",
    "builder.next": "Next",
    "builder.preview": "Preview",
    "builder.download": "Download PDF",
    "builder.save": "Save Resume",
    "builder.update": "Update Resume",
    "builder.saveOnline": "Save Online",
    "builder.optional": "Optional",
    "builder.chooseTemplate": "Choose template",
    "builder.personalInfo": "Personal Information",
    "builder.moreDetails": "Additional Personal Details",
    "builder.political": "Political Profile",
    "builder.summary": "Professional Profile",
    "builder.experience": "Experience",
    "builder.education": "Education",
    "builder.certifications": "Certifications",
    "builder.projects": "Projects",
    "builder.languages": "Languages",
    "builder.references": "References",
    "builder.extras": "Additional Sections",
    "builder.design": "Customize",
    "step.template": "Template",
    "step.start": "Start",
    "step.profile": "Personal",
    "step.details": "More details",
    "step.summary": "Summary",
    "step.experience": "Experience",
    "step.education": "Education",
    "step.projects": "Projects",
    "step.extras": "Extras",
    "step.customize": "Design",
    "step.signature": "Signature",
    "step.review": "Finish",
    "footer.builder": "Builder",
    "footer.templates": "Templates",
    "footer.tools": "Tools",
    "footer.login": "Login",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms",
    "footer.support": "Support the Project"
  },
  bn: {
    "nav.home": "হোম",
    "nav.templates": "টেমপ্লেট",
    "nav.builder": "বিল্ডার",
    "nav.build": "তৈরি করুন",
    "nav.tools": "টুলস",
    "nav.dashboard": "ড্যাশবোর্ড",
    "nav.account": "অ্যাকাউন্ট",
    "nav.donate": "ডোনেট",
    "nav.login": "লগইন",
    "nav.register": "রেজিস্টার",
    "theme.light": "লাইট",
    "theme.dark": "ডার্ক",
    "hero.title": "কয়েক মিনিটে আপনার CV তৈরি করুন।",
    "hero.subtitle": "টেমপ্লেট বেছে নিন। তথ্য দিন। পরিষ্কার PDF ডাউনলোড করুন।",
    "hero.start": "তৈরি শুরু করুন",
    "hero.templates": "টেমপ্লেট",
    "hero.freePdf": "ফ্রি PDF",
    "hero.ats": "ATS চেক",
    "hero.guest": "গেস্ট হিসেবে শুরু",
    "home.templates": "টেমপ্লেট",
    "home.useTemplate": "টেমপ্লেট ব্যবহার করুন",
    "home.allTemplates": "সব টেমপ্লেট",
    "home.everything": "যা যা দরকার",
    "home.steps": "তিনটি সহজ ধাপ",
    "home.step1": "টেমপ্লেট বেছে নিন",
    "home.step2": "আপনার তথ্য দিন",
    "home.step3": "PDF ডাউনলোড করুন",
    "home.ready": "তৈরি করতে প্রস্তুত?",
    "feature.steps": "ধাপে ধাপে গাইড",
    "feature.stepsDesc": "একবারে একটি ছোট ধাপ।",
    "feature.ats": "ATS চেক",
    "feature.atsDesc": "আবেদনের আগে সমস্যা ধরুন।",
    "feature.templates": "টেমপ্লেট",
    "feature.templatesDesc": "রাজনৈতিক, UAE, এক্সিকিউটিভ ও আরও।",
    "feature.pdf": "PDF এক্সপোর্ট",
    "feature.pdfDesc": "পরিষ্কার, পাঠানোর জন্য প্রস্তুত।",
    "builder.step": "ধাপ",
    "builder.of": "/",
    "builder.back": "পেছনে",
    "builder.skip": "বাদ দিন",
    "builder.next": "পরবর্তী",
    "builder.preview": "প্রিভিউ",
    "builder.download": "PDF ডাউনলোড",
    "builder.save": "CV সেভ করুন",
    "builder.update": "CV আপডেট করুন",
    "builder.saveOnline": "অনলাইনে সেভ করুন",
    "builder.optional": "ঐচ্ছিক",
    "builder.chooseTemplate": "টেমপ্লেট বেছে নিন",
    "builder.personalInfo": "ব্যক্তিগত তথ্য",
    "builder.moreDetails": "আরও ব্যক্তিগত তথ্য",
    "builder.political": "রাজনৈতিক প্রোফাইল",
    "builder.summary": "পেশাগত প্রোফাইল",
    "builder.experience": "অভিজ্ঞতা",
    "builder.education": "শিক্ষা",
    "builder.certifications": "সার্টিফিকেট",
    "builder.projects": "প্রজেক্ট",
    "builder.languages": "ভাষা",
    "builder.references": "রেফারেন্স",
    "builder.extras": "আরও সেকশন",
    "builder.design": "ডিজাইন",
    "step.template": "টেমপ্লেট",
    "step.start": "শুরু",
    "step.profile": "ব্যক্তিগত",
    "step.details": "আরও তথ্য",
    "step.summary": "সারসংক্ষেপ",
    "step.experience": "অভিজ্ঞতা",
    "step.education": "শিক্ষা",
    "step.projects": "প্রজেক্ট",
    "step.extras": "অতিরিক্ত",
    "step.customize": "ডিজাইন",
    "step.signature": "স্বাক্ষর",
    "step.review": "শেষ ধাপ",
    "footer.builder": "বিল্ডার",
    "footer.templates": "টেমপ্লেট",
    "footer.tools": "টুলস",
    "footer.login": "লগইন",
    "footer.privacy": "গোপনীয়তা নীতি",
    "footer.terms": "শর্তাবলি",
    "footer.support": "প্রজেক্টে সহায়তা করুন"
  }
} as const;

export type TranslationKey = keyof (typeof translations)["en"];

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}>({
  language: "en",
  setLanguage: () => undefined,
  t: (key) => translations.en[key]
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const saved = localStorage.getItem("buildcv-lang");
    if (saved === "bn" || saved === "en") setLanguageState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = language === "bn" ? "bn" : "en";
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    localStorage.setItem("buildcv-lang", next);
  }, []);

  const t = useCallback((key: TranslationKey) => translations[language][key] ?? translations.en[key], [language]);

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
