export const TRANSLATIONS = {
  en: {
    brandName: 'JanSamasya',
    tagline: 'Your Voice. Your Location. Your Accountability.',
    navHome: 'Home',
    navExplore: 'Explore Issues',
    navMap: 'Live Map',
    navReport: 'Report Issue',
    navDashboard: 'Dashboard',
    navLogin: 'Sign In',
    navRegister: 'Register',
    navLogout: 'Sign Out',
    heroTitle: "India's Intelligent Civic Grievance & Accountability Platform",
    heroSubtitle:
      'Report public infrastructure issues with exact LGD administrative locations—urban wards or rural Gram Panchayats—and route them transparently to the responsible government authority.',
    pilotBanner: 'Verified Pilot Active: Uttar Pradesh (Meerut District) | Nationwide LGD Architecture',
    ctaReport: 'Report an Issue',
    ctaExplore: 'Explore Public Reports',
    statsTotal: 'Total Reports',
    statsResolved: 'Resolved',
    statsPending: 'Pending / Active',
    statsEscalated: 'Escalated',
    demoDisclaimer: 'Sample pilot records tagged "DEMO" are clearly separated from live citizen submissions.',
    urban: 'Urban (Municipal / ULB)',
    rural: 'Rural (Panchayati Raj)',
    selectState: 'State / Union Territory',
    selectDistrict: 'District',
    selectUlb: 'Urban Local Body (Nagar Nigam / Palika / Panchayat)',
    selectWard: 'Ward',
    selectTehsil: 'Sub-District / Tehsil',
    selectBlock: 'Development Block',
    selectGp: 'Gram Panchayat',
    selectVillage: 'Village',
    pinCode: 'PIN Code',
    detectGps: 'Detect GPS Location',
    submitComplaint: 'Submit Civic Grievance',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications yet.'
  },
  hi: {
    brandName: 'जनसमस्या',
    tagline: 'आपकी आवाज़। आपका स्थान। आपकी जवाबदेही।',
    navHome: 'मुख्य पृष्ठ',
    navExplore: 'शिकायतें देखें',
    navMap: 'लाइव मानचित्र',
    navReport: 'शिकायत दर्ज करें',
    navDashboard: 'डैशबोर्ड',
    navLogin: 'लॉगिन',
    navRegister: 'पंजीकरण',
    navLogout: 'लॉगआउट',
    heroTitle: 'भारत का बुद्धिमान नागरिक शिकायत एवं जवाबदेही मंच',
    heroSubtitle:
      'सटीक LGD प्रशासनिक स्थान (शहरी वार्ड या ग्रामीण ग्राम पंचायत) के साथ जन-सुविधा समस्याओं की रिपोर्ट करें और पारदर्शी रूप से जिम्मेदार विभाग तक पहुँचाएँ।',
    pilotBanner: 'सत्यापित पायलट सक्रिय: उत्तर प्रदेश (मेरठ जिला) | राष्ट्रीय LGD संरचना',
    ctaReport: 'समस्या दर्ज करें',
    ctaExplore: 'सार्वजनिक शिकायतें देखें',
    statsTotal: 'कुल शिकायतें',
    statsResolved: 'निस्तारित',
    statsPending: 'लंबित / सक्रिय',
    statsEscalated: 'एस्केलेटेड',
    demoDisclaimer: '"DEMO" टैग वाले पायलट उदाहरण वास्तविक नागरिक शिकायतों से स्पष्ट रूप से अलग दिखाए गए हैं।',
    urban: 'शहरी क्षेत्र (नगर निकाय)',
    rural: 'ग्रामीण क्षेत्र (पंचायती राज)',
    selectState: 'राज्य / केंद्र शासित प्रदेश',
    selectDistrict: 'जिला',
    selectUlb: 'नगरीय निकाय (नगर निगम / पालिका / पंचायत)',
    selectWard: 'वार्ड',
    selectTehsil: 'तहसील / उप-जिला',
    selectBlock: 'विकास खंड (ब्लॉक)',
    selectGp: 'ग्राम पंचायत',
    selectVillage: 'ग्राम (गाँव)',
    pinCode: 'पिन कोड',
    detectGps: 'GPS लोकेशन प्राप्त करें',
    submitComplaint: 'शिकायत दर्ज करें',
    notifications: 'सूचनाएं',
    markAllRead: 'सभी पढ़ा हुआ चिह्नित करें',
    noNotifications: 'अभी कोई सूचना नहीं है।'
  }
};

export function t(key, lang = 'en') {
  return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
}

export function pickLocalized(item, lang = 'en') {
  if (!item) return '';
  if (lang === 'hi' && item.nameHi) return item.nameHi;
  return item.nameEn || item.name || '';
}
