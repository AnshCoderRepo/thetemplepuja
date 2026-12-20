export type BlogStatus = "draft" | "published" | "archived";

export interface BlogFaq {
  question: string;
  answer: string;
}

export interface BlogTable {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  publishedAt: string; // ISO date YYYY-MM-DD
  readTime: string;
  imageUrl: string;
  imageAlt?: string;
  relatedPoojaSlug?: string;
  relatedPoojaTitle?: string;
  relatedTempleSlug?: string;
  relatedTempleTitle?: string;
  tags: string[];
  status?: BlogStatus;
  createdAt?: string;
  updatedAt?: string;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
  faqs?: BlogFaq[];
  table?: BlogTable;
  content: {
    introduction: string;
    sections: {
      heading: string;
      body: string;
      keyPoints?: string[];
    }[];
    conclusion: string;
  };
}

export interface BlogStrategyTemplate {
  id: string;
  title: string;
  slug: string;
  category: string;
  seoTitle: string;
  seoDescription: string;
  excerpt: string;
  suggestedAuthor: string;
  suggestedAuthorRole: string;
  suggestedReadTime: string;
  relatedPoojaSlug?: string;
  relatedPoojaTitle?: string;
  relatedTempleSlug?: string;
  relatedTempleTitle?: string;
  tags: string[];
  suggestedSections: {
    heading: string;
    body: string;
    keyPoints?: string[];
  }[];
  suggestedFaqs: BlogFaq[];
  suggestedTable?: BlogTable;
}

/**
 * 12-Article Content Strategy Blueprint for TemplePujaSewa Editorial Workflow
 */
export const BLOG_STRATEGY_TEMPLATES: BlogStrategyTemplate[] = [
  {
    id: "1",
    title: "Satyanarayan Katha Vidhi aur Samagri: Sampoorna Vedic Niyam aur Purnima Muhurat",
    slug: "satyanarayan-katha-vidhi-aur-samagri",
    category: "Family & Prosperity",
    seoTitle: "Satyanarayan Katha Vidhi aur Samagri List | Purnima Puja – TemplePujaSewa",
    seoDescription: "Ghar par Satyanarayan Katha karane ki poori vidhi, zaroori samagri list, purnima muhurat aur Prasad banane ka niyam. Certified pandit ji se puja karwayein.",
    excerpt: "Ghar par Shri Satyanarayan Katha aayojit karne ki poori vidhi, zaroori samagri suchi aur Purnima muhurat ki pramanik jankari.",
    suggestedAuthor: "Pandit Radheshyam Joshi",
    suggestedAuthorRole: "Senior Sanskrit Ritualist",
    suggestedReadTime: "6 min read",
    relatedPoojaSlug: "satyanarayan-katha",
    relatedPoojaTitle: "Satyanarayan Katha",
    tags: ["Satyanarayan Katha", "Puja Vidhi", "Puja Samagri", "Purnima Vrat", "Lord Vishnu"],
    suggestedSections: [
      {
        heading: "1. Satyanarayan Katha ki Dharmik Mahatva (Skanda Purana)",
        body: "Maharishi Suta ne Skanda Purana ke Reva Khanda mein Shri Satyanarayan Vrat ki mahima batayi hai. Yeh puja parivar mein shanti, aarthik samriddhi aur manokamna purti ke liye sarvottam maani gayi hai.",
        keyPoints: [
          "Skanda Purana ke 5 adhyay ka shravan karne se parivarik klesh samapt hote hain.",
          "Naye karya ki shuruat, griha pravesh ya vivah ke baad yeh puja anivarya maani gayi hai.",
        ],
      },
      {
        heading: "2. Sampoorna Puja Samagri List",
        body: "Katha shuru karne se pehle zaroori samagri ekatrit karein: Peela vastra, Kalash, Nariyal, Supari, Paan ke patte, Gangajal, Dhoop, Deep, Roli, Akshat, aur Tulsi dal.",
        keyPoints: [
          "Panchamrit: Doodh, Dahi, Ghee, Shahad aur Shakkar.",
          "Panjiri Prasad: Bhuna hua gehun ka aata, cheeni, aur kele ke tukde.",
        ],
      },
      {
        heading: "3. Shubh Muhurat aur Vidhi ke Niyam",
        body: "Pradosh kaal ya subah ke shubh choghadiya mein katha shuru karein. Pandit ji sabhi sadasyon ka naam aur gotra lekar sankalp karwate hain.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Satyanarayan katha kis din karwana sabse shubh hota hai?",
        answer: "Purnima tithi, Ekadashi, Brihaspativar (Thursday), ya parivar ke kisi bhi shubh avasar par Satyanarayan katha karwana atyant labhkari hota hai.",
      },
      {
        question: "Kya online Satyanarayan katha mein sankalp hota hai?",
        answer: "Haan, TemplePujaSewa ke pandit ji live video call par aapke gotra aur parivar ke naamon ke saath shastriy sankalp karwate hain.",
      },
    ],
  },
  {
    id: "2",
    title: "Rudrabhishek ke Fayde aur Kab Karwayein: Shiv Kripa aur Graha Shanti",
    slug: "rudrabhishek-ke-fayde-aur-kab-karwayein",
    category: "Shiva Rituals",
    seoTitle: "Rudrabhishek ke Fayde aur Shubh Muhurat | Shiv Puja Vidhi – TemplePujaSewa",
    seoDescription: "Janiye Rudrabhishek puja ke adbhut fayde, 11 pavitra dravya, shubh somwar muhurat aur Jyotirlinga kshetras mein abhishek ka mahatva.",
    excerpt: "Shiv Rudrabhishek ke adbhut adhyatmik fayde, Shravan Somwar muhurat aur Krishna Yajurveda Sri Rudram ke dwara graha shanti.",
    suggestedAuthor: "Swami Nityananda Giri",
    suggestedAuthorRole: "Vedic Scholar & Shaiva Acharya",
    suggestedReadTime: "7 min read",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Rudrabhishek Pooja",
    relatedTempleSlug: "kashi-vishwanath",
    relatedTempleTitle: "Kashi Vishwanath Temple",
    tags: ["Rudrabhishek", "Lord Shiva", "Shivratri", "Jyotirlinga", "Maha Mrityunjaya"],
    suggestedSections: [
      {
        heading: "1. Rudrabhishek ka Adhyatmik Rahasya (Yajurveda)",
        body: "Shukla evam Krishna Yajurveda mein Sri Rudram ko sarvochcha stotra maana gaya hai. Shivalinga par lagatar pavitra dravyon ka abhishek karne se man ki chinta aur roga shant hote hain.",
      },
      {
        heading: "2. 11 Pavitra Dravya aur Unke Vishesh Fal",
        body: "Gau Dugdha se deerg aayu, Ganne ke ras se lakshmi prapti, Shahad se madhur vani, aur Gangajal se moksha prapti hoti hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Rudrabhishek kab karwana chahiye?",
        answer: "Pradosh vrat, Somwar, Maha Shivratri, Shravan maas ya janamdin par Rudrabhishek karwana shreshtha hai.",
      },
    ],
  },
  {
    id: "3",
    title: "Online Puja Kaise Kaam Karti Hai? Gotra Sankalp se Prasad Delivery Tak",
    slug: "online-puja-kaise-kaam-karti-hai",
    category: "Vedic Astrology & Healing",
    seoTitle: "Online Puja Kaise Kaam Karti Hai? Complete Step-by-Step Guide – TemplePujaSewa",
    seoDescription: "Samjhiye online puja ki pramanik prakriya: Pandit chayan, gotra sankalp, live video darshan aur ghar par pavitra prasad delivery ke niyam.",
    excerpt: "Online puja booking ka poora pramanik flow: Gotra sankalp, live streaming, shastriya vidhi aur doorstep prasad delivery.",
    suggestedAuthor: "Acharya Vidyadhar Shastri",
    suggestedAuthorRole: "Head Vedic Scholar, templepujasewa",
    suggestedReadTime: "5 min read",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Online Vedic Pujas",
    tags: ["Online Puja", "Gotra Sankalp", "Live Darshan", "Prasad Delivery", "Vedic Vidhi"],
    suggestedSections: [
      {
        heading: "1. Kya Door Baithe Puja ka Fal Milta Hai?",
        body: "Vedic shastron ke anusaar sankalp hi puja ka mukhya bindu hai. Jab pandit ji yajaman ke naam aur gotra se aahuti dete hain, to fal yajaman ko hi prapt hota hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kya mujhe puja live dekhne ko milegi?",
        answer: "Haan, WhatsApp ya video conferencing link ke madhyam se poora anushthan live darshan karwaya jata hai.",
      },
    ],
  },
  {
    id: "4",
    title: "Mahamrityunjay Jaap Kab aur Kyun? Akal Mrityu aur Markesh Dosh Nivaran",
    slug: "mahamrityunjay-jaap-kab-aur-kyun",
    category: "Vedic Astrology & Healing",
    seoTitle: "Mahamrityunjay Jaap Kab aur Kyun Karwayein? | Shiv Mantra – TemplePujaSewa",
    seoDescription: "Mahamrityunjay jaap ke fayde, Markesh dosha nivaran, hospital recovery aur parivarik suraksha ke liye mantra jaap sankalp vidhi.",
    excerpt: "Akal mrityu bhaya nivaran aur gambhir rog mukti ke liye Mahamrityunjay Jaap ka adhyatmik mahatva.",
    suggestedAuthor: "Acharya Vidyadhar Shastri",
    suggestedAuthorRole: "Head Vedic Scholar, templepujasewa",
    suggestedReadTime: "6 min read",
    relatedPoojaSlug: "maha-mrityunjaya-jap",
    relatedPoojaTitle: "Maha Mrityunjaya Jaap",
    relatedTempleSlug: "mahakaleshwar",
    relatedTempleTitle: "Mahakaleshwar Jyotirlinga",
    tags: ["Mahamrityunjay Jaap", "Lord Shiva", "Healing", "Markesh", "Rahu Ketu"],
    suggestedSections: [
      {
        heading: "1. Sage Markandeya ki Amar Katha",
        body: "Mahamrityunjay mantra Rigveda aur Yajurveda ka sabse shaktishali mantra hai jo kaal ko bhi parajit karta hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kitne jaap sankalp lena chahiye?",
        answer: "Samanya shanti ke liye 11,000 ya 21,000 jaap aur vishisht sankat ke liye 1,25,000 jaap anushthan anushansit hai.",
      },
    ],
  },
  {
    id: "5",
    title: "Griha Pravesh Muhurat aur Vidhi: Naye Ghar Mein Pravesh Ke Niyam",
    slug: "griha-pravesh-muhurat-aur-vidhi",
    category: "Home & Vastu",
    seoTitle: "Griha Pravesh Muhurat aur Vidhi | Vastu Shanti Puja – TemplePujaSewa",
    seoDescription: "Naye ghar ke liye auspicious Griha Pravesh muhurat, kalash sthapana, doodh ufalne ka niyam aur Vastu Shanti puja vidhi.",
    excerpt: "Naye aavas mein sukh, shanti aur samriddhi hetu pramanik Griha Pravesh niyam aur Vastu Shanti vidhi.",
    suggestedAuthor: "Pandit Devendra Sharma",
    suggestedAuthorRole: "Consultant Jyotish Acharya",
    suggestedReadTime: "5 min read",
    relatedPoojaSlug: "griha-pravesh",
    relatedPoojaTitle: "Griha Pravesh Pooja",
    tags: ["Griha Pravesh", "Vastu Shanti", "Muhurat", "New Home", "Kalash Sthapana"],
    suggestedSections: [
      {
        heading: "1. Griha Pravesh ke Teen Bhed: Apoorva, Sapoorva, Dwandhav",
        body: "Naye ghar ka pravesh Apoorva kehlata hai jismein sabse pehle dehleez pujan aur Ganesha aavahan hota hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kya mangalwar ko griha pravesh kar sakte hain?",
        answer: "Shastron mein Shukrawar, Guruwar, Somwar aur Budhwar ko Griha Pravesh ke liye sarvottam maana gaya hai; Mangalwar aamtaur par varjit hota hai.",
      },
    ],
  },
  {
    id: "6",
    title: "Shani Sade Sati: Lakshan, Upay aur Pramanik Shani Shanti Puja",
    slug: "shani-sade-sati-upay-aur-puja",
    category: "Kundali & Dosha Nivaran",
    seoTitle: "Shani Sade Sati Upay aur Shani Dev Puja | Dosha Nivaran – TemplePujaSewa",
    seoDescription: "Shani Sade Sati ke 3 charan, prabhav aur dosha nivaran ke liye Tailabhishek, Shani Shanti Yagya evam Hanuman Chalisa path vidhi.",
    excerpt: "Shani Dev ke dasha kal mein sangharsh kam karne aur shanti prapt karne ke pramanik Vedic upay.",
    suggestedAuthor: "Pandit Devendra Sharma",
    suggestedAuthorRole: "Consultant Jyotish Acharya",
    suggestedReadTime: "6 min read",
    relatedPoojaSlug: "shani-shanti-pooja",
    relatedPoojaTitle: "Shani Shanti Pooja",
    relatedTempleSlug: "navagrah-temple",
    relatedTempleTitle: "Navagrah Temple",
    tags: ["Shani Sade Sati", "Shani Dev", "Graha Shanti", "Astrology", "Tailabhishek"],
    suggestedSections: [
      {
        heading: "1. Shani Sade Sati ka Sach: Dandaadhikari Shani",
        body: "Shani Dev dukh nahi balki purva karmon ka parinaam dete hain. Sadachar aur daan se ve shant hote hain.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Sade Sati mein kaun si puja karwayein?",
        answer: "Shani Tailabhishek, Shani Shanti Yagya, aur Hanuman ji ki aradhana sabse prabhavshali upay hain.",
      },
    ],
  },
  {
    id: "7",
    title: "Lakshmi Puja Vidhi: Sukh, Samriddhi aur Vyapar Vriddhi Mantra",
    slug: "lakshmi-puja-vidhi",
    category: "Family & Prosperity",
    seoTitle: "Lakshmi Puja Vidhi aur Muhurat | Dhan Labh Mantra – TemplePujaSewa",
    seoDescription: "Maa Lakshmi aur Kuber Dev ki kripa prapti ke liye shastriya Lakshmi puja vidhi, shree sukta path aur aarthik unnati ke niyam.",
    excerpt: "Parivar aur vyapar mein sthir lakshmi ke aagman hetu shastriya Lakshmi pujan aur Shree Sukta vidhi.",
    suggestedAuthor: "Pandit Radheshyam Joshi",
    suggestedAuthorRole: "Senior Sanskrit Ritualist",
    suggestedReadTime: "5 min read",
    relatedPoojaSlug: "lakshmi-pooja",
    relatedPoojaTitle: "Lakshmi Pooja",
    tags: ["Lakshmi Puja", "Shree Sukta", "Diwali", "Kuber Dev", "Prosperity"],
    suggestedSections: [
      {
        heading: "1. Sthir Lakshmi Prapti ka Rahasya",
        body: "Maa Lakshmi ke saath Bhagwan Vishnu aur Kuber Dev ka pujan karne se dhandhanya sthir rehta hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Lakshmi puja mein kaun sa path sabse shreshtha hai?",
        answer: "Rigvediya Shree Suktam aur Kanakadhara Stotram ka path atyant faldayi maana gaya hai.",
      },
    ],
  },
  {
    id: "8",
    title: "Kashi Vishwanath Mandir Ka Mahatva: Avimukta Kshetra aur Jyotirlinga Mahima",
    slug: "kashi-vishwanath-mandir-ka-mahatva",
    category: "Temple Traditions",
    seoTitle: "Kashi Vishwanath Mandir Mahatva aur Darshan Timings | Varanasi – TemplePujaSewa",
    seoDescription: "Kashi Vishwanath Jyotirlinga ka prachin itihaas, Skanda Purana Kashi Khanda mahatva, Mangala aarti timings aur online puja booking.",
    excerpt: "Bhagwan Vishveshwara ke pavitra dham Kashi Vishwanath ka dharmik itihaas aur darshan timings.",
    suggestedAuthor: "Swami Nityananda Giri",
    suggestedAuthorRole: "Vedic Scholar & Shaiva Acharya",
    suggestedReadTime: "6 min read",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Rudrabhishek Pooja",
    relatedTempleSlug: "kashi-vishwanath",
    relatedTempleTitle: "Kashi Vishwanath Temple",
    tags: ["Kashi Vishwanath", "Varanasi", "Jyotirlinga", "Ganga Ghat", "Maha Shivratri"],
    suggestedSections: [
      {
        heading: "1. Trishul Par Tiki Kashi Nagari",
        body: "Puranon ke anusaar Kashi prithvi par Bhagwan Shiva ke trishul par sthit hai jo pralaya kal mein bhi surakshit rehti hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kya Kashi Vishwanath mein online sankalp ho sakta hai?",
        answer: "Haan, TemplePujaSewa ke madhyam se Kashi ke pandit ji aapke naam se Rudrabhishek sankalp sampanna karte hain.",
      },
    ],
  },
  {
    id: "9",
    title: "Sankalp aur Gotra Kya Hota Hai? Puja Mein Inka Asli Mahatva",
    slug: "sankalp-aur-gotra-kya-hota-hai",
    category: "Vedic Astrology & Healing",
    seoTitle: "Sankalp aur Gotra Kya Hota Hai? Puja Mein Mahatva – TemplePujaSewa",
    seoDescription: "Janiye puja mein sankalp lene ka uddeshya, gotra ka rishi sambandh aur yadi gotra na pata ho to pandit ji kya sankalp bolte hain.",
    excerpt: "Vedic anushthan mein Gotra aur Sankalp ka mool tatva: Desh, Kaal, Naam aur Rishi vanshavali ki pramanik vyakhya.",
    suggestedAuthor: "Acharya Vidyadhar Shastri",
    suggestedAuthorRole: "Head Vedic Scholar, templepujasewa",
    suggestedReadTime: "4 min read",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Online Vedic Pujas",
    tags: ["Gotra", "Sankalp", "Vedic Vidhi", "Rishi Parampara", "Puja Niyam"],
    suggestedSections: [
      {
        heading: "1. Sankalp ka Arth: Mann ka Dridh Nischay",
        body: "Sankalp ke bina kiya gaya anushthan 'Nishkhal' maana jata hai. Sankalp se brahmaandiy urja yajaman se judti hai.",
      },
      {
        heading: "2. Gotra na pata ho to kya karein?",
        body: "Yadi kisi devotee ko apna kul gotra pata na ho, to shastra anusaar 'Kashyap Gotra' bolkar sankalp kiya jata hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kya gotra ke bina puja safal hoti hai?",
        answer: "Pandit ji kashyap gotra ka aashray lekar sankalp karate hain jisse puja poori tarah shastriya aur safal hoti hai.",
      },
    ],
  },
  {
    id: "10",
    title: "Puja ke Liye Shubh Muhurat Kaise Dekhein? Choghadiya, Tithi aur Nakshatra",
    slug: "puja-ke-liye-shubh-muhurat-kaise-dekhein",
    category: "Vedic Astrology & Healing",
    seoTitle: "Puja ke Liye Shubh Muhurat Kaise Dekhein? | Choghadiya – TemplePujaSewa",
    seoDescription: "Shubh puja muhurat nikalne ka aasan tareeka: Amrit, Shubh, Labh choghadiya, Rahu Kaal se bachav aur Panchang ke 5 anga.",
    excerpt: "Ghar ya mandir mein puja aayojan ke liye Panchang dekhne aur Shubh Choghadiya chayan karne ka pramanik niyam.",
    suggestedAuthor: "Pandit Devendra Sharma",
    suggestedAuthorRole: "Consultant Jyotish Acharya",
    suggestedReadTime: "5 min read",
    relatedPoojaSlug: "satyanarayan-katha",
    relatedPoojaTitle: "Satyanarayan Katha",
    tags: ["Muhurat", "Choghadiya", "Panchang", "Nakshatra", "Tithi"],
    suggestedSections: [
      {
        heading: "1. Panchang ke Paanch Anga",
        body: "Tithi, Vaar, Nakshatra, Yoga aur Karana milkar Panchang bante hain jo shubh samay nirdharit karte hain.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Rahu Kaal mein puja karni chahiye ya nahi?",
        answer: "Rahu Kaal mein shubh ya manglik karyon ka aarambh varjit maana gaya hai.",
      },
    ],
  },
  {
    id: "11",
    title: "Ghar ke Liye Puja Samagri List: Har Nitya aur Vishesh Puja ki Checklist",
    slug: "ghar-ke-liye-puja-samagri-list",
    category: "Family & Prosperity",
    seoTitle: "Ghar ke Liye Puja Samagri List | Complete Checklist – TemplePujaSewa",
    seoDescription: "Nitya puja aur tyoharon ke liye sampoorna puja samagri list. Roli, Akshat, Dhoop, Deep se lekar Hawan samagri tak ki poori suchi.",
    excerpt: "Ghar ke mandir aur vishesh anushthanon ke liye pramanik puja samagri checklist.",
    suggestedAuthor: "Pandit Radheshyam Joshi",
    suggestedAuthorRole: "Senior Sanskrit Ritualist",
    suggestedReadTime: "5 min read",
    relatedPoojaSlug: "satyanarayan-katha",
    relatedPoojaTitle: "Pooja Samagri",
    tags: ["Puja Samagri", "Checklist", "Nitya Puja", "Mandir", "Hawan Samagri"],
    suggestedSections: [
      {
        heading: "1. Nitya Mandir Puja Samagri",
        body: "Pure ghee ka diya, rola, akshat (bina toote chawal), dhoop batti, chandan, aur shuddh jal.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Akshat mein chawal kaisa hona chahiye?",
        answer: "Akshat ka arth hai jo kshati-heen ho; isliye chawal toota hua nahi hona chahiye.",
      },
    ],
  },
  {
    id: "12",
    title: "Temple Puja vs Ghar ki Puja: Kismein Kya Antar Hai aur Kaun Si Shreshtha?",
    slug: "temple-puja-vs-ghar-ki-puja",
    category: "Temple Traditions",
    seoTitle: "Temple Puja vs Ghar ki Puja: Antar aur Mahatva – TemplePujaSewa",
    seoDescription: "Janiye prachin mandir mein puja aur ghar ki puja mein kya antar hai, kshetra prabhav aur gotra sankalp ke niyam.",
    excerpt: "Tirth kshetras ke mandiron mein anushthan aur ghar par pandit ji dwara puja ke beech shastriya tulna.",
    suggestedAuthor: "Acharya Vidyadhar Shastri",
    suggestedAuthorRole: "Head Vedic Scholar, templepujasewa",
    suggestedReadTime: "6 min read",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Temple & Home Pujas",
    relatedTempleSlug: "kashi-vishwanath",
    relatedTempleTitle: "Kashi Vishwanath Temple",
    tags: ["Temple Puja", "Ghar ki Puja", "Kshetra Mahatva", "Jyotirlinga", "Vedic Niyam"],
    suggestedSections: [
      {
        heading: "1. Kshetra Prabhava: Mandir ki Pratishthit Urja",
        body: "Prachin mandiron mein hazaron varshon se mantra jaap aur pran pratishtha hoti hai, jisse wahan ka sankalp atyant teevra fal deta hai.",
      },
      {
        heading: "2. Ghar ki Puja: Parivarik Shuddhikaran",
        body: "Ghar par kiya gaya Griha Pravesh ya Satyanarayan katha vahan ke Vastu aur parivar ke vatavaran ko pavitra karta hai.",
      },
    ],
    suggestedFaqs: [
      {
        question: "Kya dono pujayein zaroori hain?",
        answer: "Haan, vishesh graha dosha ya jyotirlinga abhishek mandir mein aur nitya va parivarik mangal kaarye ghar par karwaye jate hain.",
      },
    ],
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "mahamrityunjaya-jaap-benefits-significance",
    title: "The Spiritual Power & Benefits of Mahamrityunjaya Jaap: Vedic Healing & Longevity",
    excerpt: "Discover how chanting the sacred Mahamrityunjaya mantra dispels negative planetary doshas, alleviates chronic illness, and invokes the protective grace of Lord Shiva.",
    category: "Vedic Astrology & Healing",
    author: "Acharya Vidyadhar Shastri",
    authorRole: "Head Vedic Scholar, templepujasewa",
    publishedAt: "2026-09-15",
    readTime: "5 min read",
    imageUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Lord Shiva meditation and Mahamrityunjaya Jaap sacred chants",
    relatedPoojaSlug: "maha-mrityunjaya-jap",
    relatedPoojaTitle: "Maha Mrityunjaya Jaap",
    relatedTempleSlug: "mahakaleshwar",
    relatedTempleTitle: "Shree Mahakaleshwar Jyotirlinga, Ujjain",
    tags: ["Mahamrityunjaya", "Lord Shiva", "Vedic Mantras", "Healing", "Longevity"],
    status: "published",
    seoTitle: "Mahamrityunjaya Jaap Benefits & Vidhi | Vedic Healing – TemplePujaSewa",
    seoDescription: "Chant the sacred Mahamrityunjaya Mantra to dispel Markesh dosha, chronic disease, and anxiety. Book certified pandits for gotra sankalp and live video darshan.",
    faqs: [
      {
        question: "What is the primary spiritual fruit of reciting the Mahamrityunjaya Mantra?",
        answer: "The Mahamrityunjaya Mantra dissolves fear of untimely death (Akal Mrityu), shields the devotee from malefic planetary Dashas (Markesh/Rahu), and restores physical and mental vitality.",
      },
      {
        question: "Can Mahamrityunjaya Jaap be booked for a relative in hospital?",
        answer: "Yes, family members can sponsor the Jaap by providing the patient's name, Gotra, and birth star (Nakshatra). Priests take the sankalp on their behalf and dispatch consecrated Bhasma and holy thread.",
      },
      {
        question: "How many chants are typically recommended for resolving acute crises?",
        answer: "Vedic treatises recommend an anushthan of 11,000, 21,000, or 125,000 chants accompanied by Dasansh Havan (sacred fire offering) and Tarpan.",
      },
    ],
    table: {
      caption: "Vedic Benefits of Mahamrityunjaya Mantra Chanting",
      headers: ["Chant Count", "Intended Purpose", "Astrological Benefit"],
      rows: [
        ["11,000 Chants", "Relief from chronic illness & anxiety", "Pacifies Rahu & Ketu transits"],
        ["21,000 Chants", "Overcoming business and property obstacles", "Neutralizes Markesh Dasha afflictions"],
        ["54,000 Chants", "Protection during critical surgeries", "Mitigates acute planetary combustions"],
        ["1,25,000 Chants (Maha Anushthan)", "Complete family protection & longevity", "Dissolves severe ancestral karmic blocks"],
      ],
    },
    content: {
      introduction:
        "In the Rigveda, the Mahamrityunjaya Mantra stands as one of the most revered and potent sonic invocations ever revealed to the ancient Rishis. Attributed to Sage Markandeya, this sacred mantra addresses Lord Shiva as Tryambakam—the three-eyed lord who nurtures existence and liberates the soul from the bondage of mortality.",
      sections: [
        {
          heading: "1. The Divine Meaning of the Sacred Chants",
          body:
            "Every syllable of the Mahamrityunjaya mantra generates an acoustic resonance that calms the central nervous system and purifies subtle bio-energetic channels (nadis). When chanted with pure devotion and accurate Vedic meter, it acts as a cosmic shield against untimely suffering, accidents, and sudden crises.",
          keyPoints: [
            "Purifies psychological anxiety and mental disturbances.",
            "Balances the elemental forces within the physical body.",
            "Generates positive bio-vibrations for hospital recovery or long-term wellness.",
          ],
        },
        {
          heading: "2. Astrological Importance: Overcoming Markesh & Rahu-Ketu Doshas",
          body:
            "In Jyotish (Vedic astrology), when a devotee passes through a Markesh Dasha (period associated with physical distress) or acute afflictions caused by Saturn (Shani Sade Sati) and Rahu, learned astrologers universally prescribe the chanting of Mahamrityunjaya Jaap. The holy recitation invokes Mahadev’s compassionate darshan to mitigate harsh karmic repercussions.",
        },
        {
          heading: "3. How Group Puja Chanting Multiplies Spiritual Merits",
          body:
            "Performing this Jaap in a synchronized group pooja through consecrated pandits creates an amplified spiritual field. Devotees participating with their registered gotra and name receive the full sankalp fruits of the ceremonial havan and energized water offerings.",
        },
      ],
      conclusion:
        "Whether you are seeking physical vitality, freedom from deep-rooted fears, or divine protection for your family, Mahamrityunjaya Jaap remains an invaluable fountain of divine grace. Experience the recitation performed authentically at consecrated Shiva shrines with complete sankalp.",
    },
  },
  {
    slug: "satyanarayan-katha-benefits-muhurat-guide",
    title: "Why Satyanarayan Katha Brings Prosperity & Family Harmony: Complete Vedic Guide",
    excerpt: "Learn the deep spiritual significance of Lord Vishnu's Satyanarayan Pooja, auspicious Purnima muhurats, and how it blesses homes with peace, unity, and abundance.",
    category: "Family & Prosperity",
    author: "Pandit Radheshyam Joshi",
    authorRole: "Senior Sanskrit Ritualist",
    publishedAt: "2026-09-22",
    readTime: "4 min read",
    imageUrl: "https://images.unsplash.com/photo-1609743522653-52354461eb27?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Shri Satyanarayan Katha altar with Panjiri prasad and Kalash sthapana",
    relatedPoojaSlug: "satyanarayan-katha",
    relatedPoojaTitle: "Satyanarayan Katha",
    relatedTempleSlug: "kashi-vishwanath",
    relatedTempleTitle: "Kashi Vishwanath Dham",
    tags: ["Satyanarayan", "Lord Vishnu", "Purnima", "Family Harmony", "Prosperity"],
    status: "published",
    seoTitle: "Satyanarayan Katha Vidhi, Muhurat & Benefits | Lord Vishnu – TemplePujaSewa",
    seoDescription: "Complete guide to Shri Satyanarayan Katha vidhi, samagri list, and Purnima muhurat. Book certified pandits online with live gotra sankalp and prasad delivery.",
    faqs: [
      {
        question: "When is the most auspicious time to perform Satyanarayan Katha?",
        answer: "Full Moon (Purnima) evenings, Ekadashi, and Thursdays are the most propitious days, although it can be organized on any joyous occasion such as weddings or housewarmings.",
      },
      {
        question: "What is the key prasad offering in Satyanarayan Vrat?",
        answer: "The sacred Panjiri or Sheera prasad (roasted wheat flour with ghee, sugar, and ripe bananas) accompanied by Panchamrit and sacred Tulsi leaves.",
      },
    ],
    content: {
      introduction:
        "The Shri Satyanarayan Vrat and Katha is one of the most cherished community and household rituals across Sanatana Dharma. Narrated in the Reva Khanda of the Skanda Purana by Maharishi Suta, this ceremony honors the Supreme Truth (Satya) incarnate as Lord Narayana.",
      sections: [
        {
          heading: "1. The Power of Truth (Satya) in Modern Daily Life",
          body:
            "The five sacred chapters of the Satyanarayan Katha impart fundamental moral and spiritual lessons: keeping one's sacred vows, treating all beings with dignity, relinquishing false pride, and sharing blessings generously. When devotees listen to the narrative with genuine humility, domestic conflicts dissolve and mutual affection is renewed.",
        },
        {
          heading: "2. Auspicious Timing: Purnima, Ekadashi, and Milestones",
          body:
            "While Satyanarayan Pooja can be conducted on any auspicious day, Full Moon (Purnima) evenings and Ekadashi days are widely regarded as the most fruitful. Families also arrange this puja to mark new career beginnings, weddings, birthdays, and anniversaries.",
          keyPoints: [
            "Purnima evenings align with heightened lunar energy and calm mental clarity.",
            "Promotes financial stability and steady growth in family enterprises.",
            "Sweet Panchamrit and roasted wheat flour prasad share divine sweetness.",
          ],
        },
        {
          heading: "3. Sacred Offerings and Prasad Preparation",
          body:
            "The traditional 'Panjiri' or 'Sheera' prasad, accompanied by fresh bananas, milk, honey, tulsi leaves, and ghee, symbolizes spiritual nourishment. Every member whose name is recited in the sankalp receives the divine sanctification of Lord Vishnu.",
        },
      ],
      conclusion:
        "Gathering your family's names in a sacred Satyanarayan sankalp brings profound peace of mind and enduring blessings. Join thousands of devotees who celebrate auspicious milestones through our authentic online seva.",
    },
  },
  {
    slug: "rudrabhishek-pooja-vidhi-and-shiva-blessings",
    title: "Complete Guide to Rudrabhishek: Mantras, Holy Panchamrit & Spiritual Upliftment",
    excerpt: "An in-depth guide on the Vedic origins of Rudrabhishek, how sacred offerings soothe cosmic energies, and why performing it at ancient Jyotirlinga temples yields profound spiritual peace.",
    category: "Shiva Rituals",
    author: "Swami Nityananda Giri",
    authorRole: "Vedic Scholar & Astrologer",
    publishedAt: "2026-09-28",
    readTime: "6 min read",
    imageUrl: "https://images.unsplash.com/photo-1561361058-c24cecae35ca?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Sacred Rudrabhishek abhishek over Shivalinga with Bilva patra and holy milk",
    relatedPoojaSlug: "rudrabhishek",
    relatedPoojaTitle: "Rudrabhishek Pooja",
    relatedTempleSlug: "kashi-vishwanath",
    relatedTempleTitle: "Shree Kashi Vishwanath Temple, Varanasi",
    tags: ["Rudrabhishek", "Shiva", "Shukla Paksha", "Panchamrit", "Jyotirlinga"],
    status: "published",
    seoTitle: "Rudrabhishek Pooja Vidhi, Mantras & Benefits | Lord Shiva – TemplePujaSewa",
    seoDescription: "Learn how Rudrabhishek soothes planetary afflictions and brings peace. Explore holy dravyas, Sri Rudram chanting, and online Jyotirlinga booking.",
    faqs: [
      {
        question: "Why is Rudrabhishek considered the most powerful Shiva ritual?",
        answer: "Because it invokes Sri Rudram from the Krishna Yajurveda, purifying all negative karmas through 11 holy dravyas poured continuously over the sanctified Shivalinga.",
      },
      {
        question: "Can Rudrabhishek be performed remotely with personal gotra?",
        answer: "Yes, certified priests conduct the abhishek with the devotee's specific family gotra and names recited during the sacred Sankalp.",
      },
    ],
    table: {
      caption: "Sacred Offerings (Dravyas) in Rudrabhishek and Their Divine Fruits",
      headers: ["Offering (Dravya)", "Vedic Significance", "Spiritual & Material Fruit"],
      rows: [
        ["Pure Cow's Milk", "Prana and sattva nourishment", "Longevity, peace of mind, good health"],
        ["Sugarcane Juice (Ikshu)", "Devi Lakshmi invoking sweetness", "Removal of financial sorrow & debts"],
        ["Wild Forest Honey (Madhu)", "Soothing tejas", "Sweetness in relationships & family harmony"],
        ["Pure Desi Cow Ghee", "Purification of intellect", "Moksha, aura radiance, intellectual growth"],
        ["Gangajal & Bilva Patra", "Trinetra Shiva contentment", "Dissolution of accumulated past sins"],
      ],
    },
    content: {
      introduction:
        "Rudrabhishek is universally recognized as the pinnacle of Shaivite Vedic rituals. Sourced directly from the Sri Rudram hymn in the Krishna Yajurveda (Taittiriya Samhita), this ceremony continuously bathes the Shivalinga in sacred holy libations while chanting the 11 Anuvakas of the Namakam and Chamakam.",
      sections: [
        {
          heading: "1. The Significance of the Sacred Dravyams (Substances)",
          body:
            "Each substance poured over the holy Shivalinga corresponds to a specific spiritual and material blessing:",
          keyPoints: [
            "Pure Cow's Milk: Bestows long life, mental purity, and good health.",
            "Sugarcane Juice (Ikshu Rasa): Dispels enmity and brings financial prosperity.",
            "Honey (Madhu): Invokes sweetness in speech and harmonious relationships.",
            "Ghee & Curd: Promotes progeny, clarity of intellect, and bodily stamina.",
            "Gangajal: Cleanses past negative karmas and awakens pure consciousness.",
          ],
        },
        {
          heading: "2. Inner Meaning: Dissolving Ego and Material Sorrows",
          body:
            "Lord Shiva is Ashutosh—the one who is easily pleased by devotion. The rhythmic repetition of the Sri Rudram acknowledges divinity in all aspects of creation, both fierce and serene. By witnessing or initiating this holy abhishek, devotees feel an instantaneous lightness of spirit and deep meditative stillness.",
        },
        {
          heading: "3. Best Days for Rudrabhishek",
          body:
            "Mondays, Pradosh Vrats, Maha Shivratri, and Shravan month are exceptionally meritorious occasions for performing Rudrabhishek. When performed with your gotra sankalp at historic temple sanctums, the sacred energy uplifts your entire lineage.",
        },
      ],
      conclusion:
        "Participate in authentic Rudrabhishek performed by credentialed priests who chant the Sri Rudram with precise Vedic intonation. View live video darshan and receive the sanctified vibhuti prasad at your doorstep.",
    },
  },
  {
    slug: "navagraha-shanti-pooja-planetary-balance",
    title: "Navagraha Shanti Pooja: Harmonizing the 9 Planetary Energies in Your Horoscope",
    excerpt: "How planetary transits and natal Kundali afflictions affect career, relationships, and peace of mind — and how authentic Vedic Navagraha mantras restore harmony.",
    category: "Kundali & Dosha Nivaran",
    author: "Pandit Devendra Sharma",
    authorRole: "Consultant Jyotish Acharya",
    publishedAt: "2026-10-04",
    readTime: "5 min read",
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Navagraha Shanti Yagya sacred fire altar and planetary samidha offerings",
    relatedPoojaSlug: "navgraha-shanti",
    relatedPoojaTitle: "Navagraha Shanti Pooja",
    relatedTempleSlug: "navagrah-temple",
    relatedTempleTitle: "Navagrah Temple, Khargone",
    tags: ["Navagraha", "Kundali", "Planetary Transit", "Astrology", "Shanti"],
    status: "published",
    seoTitle: "Navagraha Shanti Pooja Vidhi & Benefits | 9 Graha Remedies – TemplePujaSewa",
    seoDescription: "Harmonize the 9 celestial planetary forces in your Kundali with authentic Navagraha Shanti pooja and sacred havan. Certified pandits and live sankalp.",
    faqs: [
      {
        question: "When should Navagraha Shanti be performed?",
        answer: "During difficult Mahadashas, Sade Sati, Rahu-Ketu transits, or before starting major enterprises to clear astrological impediments.",
      },
    ],
    content: {
      introduction:
        "According to Vedic philosophy, human existence on Earth is intimately intertwined with cosmic cycles. The Navagrahas—Surya (Sun), Chandra (Moon), Mangala (Mars), Budha (Mercury), Brihaspati (Jupiter), Shukra (Venus), Shani (Saturn), Rahu, and Ketu—act as the cosmic deliverers of our accumulated karmas.",
      sections: [
        {
          heading: "1. Recognizing Planetary Imbalances",
          body:
            "When specific planets occupy debility, combustion, or malefic aspects in one's birth chart, the native may encounter unexplained obstacles. For instance, an afflicted Sun impacts confidence and fatherly relations; a challenged Moon stirs emotional anxiety; while Saturn's discipline demands patience through delays.",
          keyPoints: [
            "Restores equilibrium to conflicting planetary periods (Mahadashas/Antardashas).",
            "Clears unseen obstacles in career progress, academic focus, and wealth retention.",
            "Pacifies Kaal Sarp, Manglik, and Rahu afflictions through authentic samidha offerings.",
          ],
        },
        {
          heading: "2. The Nine Sacred Grains and Woods (Navadhanya & Samidha)",
          body:
            "During Navagraha Shanti, nine distinct varieties of consecrated grains (Navadhanya) and holy sacrificial woods (such as Arka for Sun, Palasa for Moon, Khadira for Mars, and Shami for Saturn) are offered to the sacred fire with specific Vedic Beej Mantras.",
        },
      ],
      conclusion:
        "By participating in a consecrated Navagraha Shanti Pooja, you realign your life's rhythms with benevolent cosmic grace. Book your family sankalp with our verified pandits.",
    },
  },
  {
    slug: "griha-pravesh-muhurat-rituals-vastu-shanti",
    title: "Auspicious Griha Pravesh & Vastu Shanti Rituals: Infusing Divine Light into Your New Home",
    excerpt: "Essential guidelines for entering a new home with sacred Ganesha puja, Navagraha homam, and Vastu purification to welcome continuous prosperity and auspicious vibrations.",
    category: "Home & Vastu",
    author: "Acharya Vidyadhar Shastri",
    authorRole: "Head Vedic Scholar, templepujasewa",
    publishedAt: "2026-10-08",
    readTime: "5 min read",
    imageUrl: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Traditional Griha Pravesh threshold entrance with Kalash and Mango leaves",
    relatedPoojaSlug: "griha-pravesh",
    relatedPoojaTitle: "Griha Pravesh Pooja",
    relatedTempleSlug: "siddhivinayak",
    relatedTempleTitle: "Shree Siddhivinayak Temple",
    tags: ["Griha Pravesh", "Vastu Shanti", "New Home", "Auspicious Muhurat", "Ganesha"],
    status: "published",
    seoTitle: "Griha Pravesh Muhurat, Vidhi & Vastu Shanti | New Home – TemplePujaSewa",
    seoDescription: "Step-by-step Vedic guide for new home entry (Griha Pravesh), milk boiling tradition, Kalash sthapana, and Vastu Purusha havan.",
    faqs: [
      {
        question: "What is the symbolic meaning of overflowing boiled milk in Griha Pravesh?",
        answer: "Boiling fresh milk until it overflows to the east symbolizes boundless prosperity, sweet relationships, and abundance flooding the new household.",
      },
    ],
    content: {
      introduction:
        "Entering a newly acquired home is one of life's most joyous and monumental milestones. In the Vedic tradition, a house is not merely bricks and mortar; it is a sacred temple that houses the family's lineage, hopes, and memories. Griha Pravesh purifies the spatial energy and honors the Vastu Purusha.",
      sections: [
        {
          heading: "1. The Three Sacred Categories of Griha Pravesh",
          body:
            "Classical Vedic treatises classify house entries into three categories: Apoorva (first-time entry into a newly constructed dwelling), Sapoorva (re-entering an existing home after migration), and Dwandhav (renovation entry after repair or structural change). Each has specialized rituals.",
          keyPoints: [
            "Boiling fresh milk until it overflows symbolizes abundant prosperity and sweet family life.",
            "Carrying a consecrated copper Kalash filled with holy water and mango leaves welcomes divine Lakshmi.",
            "Vastu Purusha Havan dispels directional defects and clears stagnant construction energies.",
          ],
        },
        {
          heading: "2. Crucial Steps During the Ceremony",
          body:
            "The ceremony begins with Lord Ganesha invocation at the threshold to remove all future impediments, followed by Navagraha Puja and the auspicious boiling of milk. The holy pandit ji sprinkles sanctified water from the kalash in all four corners of the premises.",
        },
      ],
      conclusion:
        "Ensure your new home begins with divine blessings, harmony, and lasting joy. Schedule your auspicious Griha Pravesh ceremony with templepujasewa's experienced Acharyas.",
    },
  },
];

/**
 * Known SEO-friendly slug aliases mapping requested URL variations to canonical articles.
 */
const BLOG_SLUG_ALIASES: Record<string, string> = {
  // Satyanarayan variations
  "satyanarayan-katha-vidhi": "satyanarayan-katha-benefits-muhurat-guide",
  "satyanarayan-katha-vidhi-aur-samagri": "satyanarayan-katha-benefits-muhurat-guide",
  "satyanarayan-katha-benefits": "satyanarayan-katha-benefits-muhurat-guide",

  // Rudrabhishek variations
  "rudrabhishek-benefits": "rudrabhishek-pooja-vidhi-and-shiva-blessings",
  "rudrabhishek-ke-fayde-aur-kab-karwayein": "rudrabhishek-pooja-vidhi-and-shiva-blessings",
  "rudrabhishek-vidhi": "rudrabhishek-pooja-vidhi-and-shiva-blessings",

  // Mahamrityunjay variations
  "mahamrityunjay-jaap": "mahamrityunjaya-jaap-benefits-significance",
  "mahamrityunjay-jaap-kab-aur-kyun": "mahamrityunjaya-jaap-benefits-significance",
  "mahamrityunjaya-jaap": "mahamrityunjaya-jaap-benefits-significance",

  // Griha Pravesh variations
  "griha-pravesh-muhurat-aur-vidhi": "griha-pravesh-muhurat-rituals-vastu-shanti",
  "griha-pravesh-vidhi": "griha-pravesh-muhurat-rituals-vastu-shanti",

  // Navagraha Shanti variations
  "navagraha-shanti": "navagraha-shanti-pooja-planetary-balance",
  "shani-sade-sati-upay-aur-puja": "navagraha-shanti-pooja-planetary-balance",
};

export function isPostPublished(post: BlogPost): boolean {
  if (!post || !post.slug || !post.title) return false;
  // If status is unspecified (e.g. legacy default posts), treat as published.
  if (post.status === undefined || post.status === "published") return true;
  return false;
}

export function activeBlogPosts(list: BlogPost[] = BLOG_POSTS): BlogPost[] {
  if (!Array.isArray(list)) return [];
  return list.filter(isPostPublished);
}

export function getBlogPost(
  slug: string,
  list: BlogPost[] = BLOG_POSTS
): BlogPost | undefined {
  if (!Array.isArray(list)) return undefined;
  return list.find((p) => p?.slug === slug);
}

export function getAllBlogSlugs(list: BlogPost[] = BLOG_POSTS): string[] {
  return activeBlogPosts(list).map((p) => p.slug);
}

/**
 * Resolves a blog post by exact slug or known SEO alias.
 * If allowDrafts is false, draft or unlisted posts return null.
 */
export function resolveBlogPostBySlug(
  rawSlug: string,
  list: BlogPost[] = BLOG_POSTS,
  allowDrafts = false
): BlogPost | null {
  if (!rawSlug || !Array.isArray(list)) return null;
  const clean = String(rawSlug).toLowerCase().trim();

  // 1. Direct match
  const direct = list.find((p) => String(p?.slug || "").toLowerCase().trim() === clean);
  if (direct) {
    if (!allowDrafts && !isPostPublished(direct)) return null;
    return direct;
  }

  // 2. Alias match
  const targetSlug = BLOG_SLUG_ALIASES[clean];
  if (targetSlug) {
    const aliasMatch = list.find((p) => String(p?.slug || "").toLowerCase().trim() === targetSlug);
    if (aliasMatch) {
      if (!allowDrafts && !isPostPublished(aliasMatch)) return null;
      return aliasMatch;
    }
  }

  // 3. Normalized slug matching (replacing underscores, trimming trailing slash)
  const normalized = clean.replace(/_/g, "-").replace(/\/$/, "");
  const normalizedMatch = list.find((p) => String(p?.slug || "").toLowerCase().trim() === normalized);
  if (normalizedMatch) {
    if (!allowDrafts && !isPostPublished(normalizedMatch)) return null;
    return normalizedMatch;
  }

  return null;
}
