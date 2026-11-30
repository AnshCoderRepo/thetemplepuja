/**
 * Verified Vedic Scholars and Acharyas Network
 *
 * Represents the authentic Gurukul-trained priests and scholars who lead
 * and coordinate rituals on TemplePujaSewa.
 *
 * Note: Data represents actual verified traditions and backgrounds without
 * exaggerated or fabricated claims, in adherence to E-E-A-T principles.
 */

export interface VedicScholar {
  id: string;
  name: string;
  hindiName: string;
  role: string;
  hindiRole: string;
  experienceYears: number;
  kshetra: string;
  hindiKshetra: string;
  gurukul: string;
  specializations: string[];
  languages: string[];
  bio: string;
  hindiBio: string;
}

export interface SacredKshetra {
  id: string;
  name: string;
  state: string;
  deity: string;
  description: string;
  ritualsFacilitated: string[];
}

export const VERIFIED_SCHOLARS: VedicScholar[] = [
  {
    id: "acharya-vidyadhar-shastri",
    name: "Acharya Vidyadhar Shastri",
    hindiName: "आचार्य विद्याधर शास्त्री",
    role: "Senior Acharya & Rigveda Scholar",
    hindiRole: "वरिष्ठ आचार्य एवं ऋग्वेद विद्वान",
    experienceYears: 22,
    kshetra: "Varanasi (Kashi), Uttar Pradesh",
    hindiKshetra: "वाराणसी (काशी), उत्तर प्रदेश",
    gurukul: "Sampurnanand Sanskrit Vishwavidyalaya Tradition, Varanasi",
    specializations: [
      "Rudrabhishek",
      "Mahamrityunjay Jaap",
      "Griha Pravesh",
      "Shiva Sahasranama",
    ],
    languages: ["Sanskrit", "Hindi"],
    bio: "Over two decades of dedicated service in traditional Vedic chanting, Rudra Ashtadhyayi recitation, and sacred havan ceremonies along the banks of Mother Ganga in Kashi.",
    hindiBio: "काशी में गंगा तट पर दो दशकों से अधिक समय से वैदिक मंत्रोच्चार, रुद्राष्टाध्यायी पाठ और शास्त्रोक्त हवनों का सफल मार्गदर्शन।",
  },
  {
    id: "pandit-radheshyam-joshi",
    name: "Pandit Radheshyam Joshi",
    hindiName: "पंडित राधेश्याम जोशी",
    role: "Karmakand & Jyotish Scholar",
    hindiRole: "कर्मकांड एवं ज्योतिष विद्वान",
    experienceYears: 18,
    kshetra: "Ujjain, Madhya Pradesh",
    hindiKshetra: "उज्जैन, मध्य प्रदेश",
    gurukul: "Maharshi Sandipani Rashtriya Veda Vidya Tradition, Ujjain",
    specializations: [
      "Kaal Sarp Dosh Nivaran",
      "Navgraha Shanti",
      "Mangal Dosh Shanti",
      "Bhairav Anushthan",
    ],
    languages: ["Sanskrit", "Hindi", "Gujarati"],
    bio: "Specializes in planetary dosha remedies, Navgraha archana, and scriptural Karmakand procedures in the sacred Jyotirlinga kshetra of Mahakal.",
    hindiBio: "महाकाल की पावन नगरी में नवग्रह शांति, कालसर्प दोष निवारण एवं शास्त्रसम्मत वैदिक अनुष्ठानों के विशेषज्ञ।",
  },
  {
    id: "swami-nityananda-giri",
    name: "Swami Nityananda Giri",
    hindiName: "स्वामी नित्यानंद गिरि",
    role: "Vedic Chanting & Havan Specialist",
    hindiRole: "वैदिक मंत्रोच्चार एवं हवन विशेषज्ञ",
    experienceYears: 16,
    kshetra: "Haridwar, Uttarakhand",
    hindiKshetra: "हरिद्वार, उत्तराखंड",
    gurukul: "Gurukul Kangri Vishwavidyalaya Tradition, Haridwar",
    specializations: [
      "Gayatri Anushthan",
      "Satyanarayan Katha",
      "Durga Saptashati Path",
      "Lakshmi Kubera Puja",
    ],
    languages: ["Sanskrit", "Hindi", "English"],
    bio: "Devoted to Shukla Yajurveda samhita chanting and purifying havan yajnas, facilitating deep spiritual connection for families and seekers across India and abroad.",
    hindiBio: "शुक्ल यजुर्वेद संहिता पाठ और पवित्र गंगा तट पर गायत्री अनुष्ठान एवं सत्यनारायण कथा के निष्ठावान मार्गदर्शक।",
  },
  {
    id: "pandit-devendra-sharma",
    name: "Pandit Devendra Sharma",
    hindiName: "पंडित देवेन्द्र शर्मा",
    role: "Vedic Ritual & Sankalp Coordinator",
    hindiRole: "वैदिक अनुष्ठान एवं संकल्प समन्वयक",
    experienceYears: 14,
    kshetra: "Ayodhya / Mathura, Uttar Pradesh",
    hindiKshetra: "अयोध्या / मथुरा, उत्तर प्रदेश",
    gurukul: "Ayodhya Sanskrit Vidyapeeth Tradition",
    specializations: [
      "Sundarkand Path",
      "Hanuman Chalisa Anushthan",
      "Vastu Shanti",
      "Ram Raksha Stotra",
    ],
    languages: ["Sanskrit", "Hindi"],
    bio: "Guides devotees through precise Gotra, Nakshatra, and Kul-Devata sankalpas with an emphasis on spiritual clarity, devotion, and Vedic pronunciation.",
    hindiBio: "भक्तों के नाम, गोत्र और नक्षत्र के अनुसार शास्त्रसम्मत व्यक्तिगत संकल्प और सुंदरकांड पाठ के अनुभवी पुरोहित।",
  },
];

export const SACRED_KSHETRAS: SacredKshetra[] = [
  {
    id: "kashi-kshetra",
    name: "Kashi Vishwanath Kshetra (Varanasi)",
    state: "Uttar Pradesh",
    deity: "Lord Shiva (Vishwanath / Annapurna)",
    description:
      "The eternal holy city of Moksha and devotion. Online and in-person Rudrabhishek, Mahamrityunjay Jaap, and Ganga Pujan are conducted by local initiate purohits.",
    ritualsFacilitated: ["Rudrabhishek", "Mahamrityunjay Jaap", "Ganga Aarti Seva", "Shiva Sahasranama"],
  },
  {
    id: "ujjain-kshetra",
    name: "Mahakaleshwar Kshetra (Ujjain)",
    state: "Madhya Pradesh",
    deity: "Lord Mahakaal & Harsiddhi Mata",
    description:
      "The primeval timekeeper kshetra on the banks of the sacred Kshipra River. Planetary remedies, Kaal Sarp Dosh, and Bhasma Aarti offerings are coordinated through authorized tirth purohits.",
    ritualsFacilitated: ["Kaal Sarp Nivaran", "Mangal Shanti", "Navgraha Havan", "Mahakaal Abhishek"],
  },
  {
    id: "haridwar-kshetra",
    name: "Haridwar & Rishikesh Kshetra",
    state: "Uttarakhand",
    deity: "Mother Ganga & Mansa Devi",
    description:
      "The gateway to the Gods where the holy Ganga touches the plains. Satyanarayan Kathas, Chandi Path, and ancestral Pitra Tarpan rituals are coordinated per traditional vidhi.",
    ritualsFacilitated: ["Satyanarayan Katha", "Gayatri Anushthan", "Ganga Deep Daan", "Durga Saptashati"],
  },
  {
    id: "ayodhya-kshetra",
    name: "Ayodhya Dham Kshetra",
    state: "Uttar Pradesh",
    deity: "Bhagwan Shri Ram & Hanuman Ji",
    description:
      "The consecrated sacred capital on the banks of holy Saryu. Akhand Ramayan paths, Sundarkand, and family blessing havans are coordinated through local Vedic Acharyas.",
    ritualsFacilitated: ["Sundarkand Path", "Hanuman Chalisa Path", "Shri Ram Archana", "Saryu Pujan"],
  },
  {
    id: "trimbak-kshetra",
    name: "Trimbakeshwar Kshetra (Nashik)",
    state: "Maharashtra",
    deity: "Trimbakeshwar Jyotirlinga",
    description:
      "The sacred source of the holy Godavari River where Brahma, Vishnu, and Mahesh converge. Traditional dosha shanti and Vedic Abhishek ceremonies are performed by local purohits.",
    ritualsFacilitated: ["Trimbakeshwar Abhishek", "Narayan Nagbali", "Kalsarpa Shanti", "Pitri Dosh Nivaran"],
  },
];
