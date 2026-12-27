import type { Locale } from "@/lib/i18n";

export interface ProfileCopy {
  tabs: {
    bookingsTitle: string;
    bookingsSubtitle: string;
    walletTitle: string;
    walletSubtitle: string;
    videosTitle: string;
    videosSubtitle: string;
    settingsTitle: string;
    settingsSubtitle: string;
    editBadge: string;
  };
  card: {
    changePhotoLabel: string;
    editProfile: string;
    addWhatsApp: string;
    gotraLabel: string;
    notSet: string;
    addCity: string;
    walletLabel: string;
    cashbackBadge: string;
  };
  gate: {
    title: string;
    subtitle: string;
    googleCta: string;
    orPhoneLookup: string;
    phonePlaceholder: string;
    notFound: string;
    lookupBtn: string;
    exploreLink: string;
  };
  banner: {
    addPhonePrompt: string;
    completeProfile: string;
  };
  links: {
    explorePujas: string;
    helpSupport: string;
    privacyTerms: string;
    signOut: string;
  };
  wallet: {
    cashbackBadge: string;
    cashbackHistory: string;
    useOnPuja: string;
    balanceHeading: string;
    balanceDesc: string;
    bookUseWallet: string;
    ledgerHeading: string;
    emptyLedger: string;
    defaultTxNote: string;
    balPrefix: string;
  };
  videos: {
    heading: string;
    subtitle: string;
    empty: string;
    ceremonySession: string;
    sacredRecording: string;
    watch: string;
    thankYouReview: string;
    rateCeremony: string;
    sharePlaceholder: string;
    submitting: string;
    submitReview: string;
    reviewErrorFallback: string;
    reviewNetworkError: string;
  };
  settings: {
    heading: string;
    subtitle: string;
    photoHeading: string;
    photoSub: string;
    uploadPhoto: string;
    updatingPhoto: string;
    removePhoto: string;
    pickIcon: string;
    fullName: string;
    fullNamePlaceholder: string;
    whatsappMobile: string;
    whatsappPlaceholder: string;
    gotra: string;
    gotraPlaceholder: string;
    city: string;
    cityPlaceholder: string;
    saveChanges: string;
    saving: string;
    photoUpdated: string;
    photoReverted: string;
    photoIconSetPrefix: string;
    invalidPhotoType: string;
    photoProcessError: string;
    photoUpdateError: string;
    profileUpdated: string;
    profileUpdateError: string;
    icons: {
      om: string;
      diya: string;
      lotus: string;
      kalash: string;
      temple: string;
      yantra: string;
    };
  };
  bookings: {
    emptyTitle: string;
    emptySubtitle: string;
    browsePujas: string;
    bookedOn: string;
    movedFrom: string;
    addonSingular: string;
    addonPlural: string;
    saved: string;
    walletUsed: string;
    cashback: string;
    recordingsHeading: string;
    watch: string;
    receipt: string;
    addVideo: string;
    reschedule: string;
    cancel: string;
    status: {
      confirmed: string;
      cancelled: string;
      rescheduled: string;
    };
    confirmDeleteVideo: string;
    videoModal: {
      notPlaying: string;
      openYoutube: string;
      opensExternal: string;
      watchFullscreen: string;
      notesHeading: string;
      openDirect: string;
      closePlayer: string;
    };
    addVideoModal: {
      heading: string;
      urlLabel: string;
      urlPlaceholder: string;
      urlHint: string;
      titleLabel: string;
      titleSuffix: string;
      notesLabel: string;
      notesPlaceholder: string;
      missingErr: string;
      successMsg: string;
      failErr: string;
      networkErr: string;
      saving: string;
      saveBtn: string;
      cancelBtn: string;
    };
    cancelDialog: {
      message: string;
      confirmBtn: string;
      keepBtn: string;
    };
    rescheduleForm: {
      title: string;
      eventHint: string;
      regularHint: string;
      newDate: string;
      newTime: string;
      timePlaceholder: string;
      saveBtn: string;
      keepBtn: string;
    };
    feedback: {
      cancelledOk: string;
      cancelFail: string;
      pickDate: string;
      enterTime: string;
      reschedOk: string;
      reschedFail: string;
    };
  };
  sidebar: {
    myAccountProfile: string;
    viewProfile: string;
    devoteeAccount: string;
    profileSuffix: string;
  };
  drafts: {
    title: string;
    draftSingular: string;
    draftPlural: string;
    more: string;
    paymentFailed: string;
    paymentPending: string;
    step: string;
    payNow: string;
    continueBtn: string;
    dismissDraft: string;
  };
}

export const PROFILE_COPY: Record<Locale, ProfileCopy> = {
  en: {
    tabs: {
      bookingsTitle: "My Activity",
      bookingsSubtitle: "Bookings & receipts",
      walletTitle: "Sacred Wallet",
      walletSubtitle: "Cashback & usage",
      videosTitle: "Puja Videos",
      videosSubtitle: "Recordings & reviews",
      settingsTitle: "Sankalp Profile",
      settingsSubtitle: "Name, WhatsApp & Gotra",
      editBadge: "Edit",
    },
    card: {
      changePhotoLabel: "Change profile photo or icon",
      editProfile: "Edit",
      addWhatsApp: "Add WhatsApp",
      gotraLabel: "Gotra:",
      notSet: "Not set",
      addCity: "Add city",
      walletLabel: "Sacred Wallet",
      cashbackBadge: "5% Cashback",
    },
    gate: {
      title: "Access Your Profile",
      subtitle:
        "Sign in with Google or password, or look up your bookings using your 10-digit mobile number.",
      googleCta: "Sign In / Continue with Google",
      orPhoneLookup: "or phone lookup",
      phonePlaceholder: "10-digit mobile number",
      notFound:
        "No profile found for this number. Please check and try again, or sign in.",
      lookupBtn: "View Bookings by Number",
      exploreLink: "New here? Explore Sacred Pujas →",
    },
    banner: {
      addPhonePrompt:
        "Add your WhatsApp number & Gotra for live puja and prasad updates.",
      completeProfile: "Complete Profile",
    },
    links: {
      explorePujas: "Explore Pujas",
      helpSupport: "Help & Support",
      privacyTerms: "Privacy & Terms",
      signOut: "Sign Out",
    },
    wallet: {
      cashbackBadge: "5% Puja Cashback",
      cashbackHistory: "Cashback History",
      useOnPuja: "Use on Puja →",
      balanceHeading: "Sacred Wallet Balance",
      balanceDesc:
        "5% cashback is credited automatically after every puja booking and can be redeemed at checkout.",
      bookUseWallet: "Book & Use Wallet →",
      ledgerHeading: "Wallet & Cashback Ledger",
      emptyLedger:
        "No wallet transactions yet. Book any puja to earn 5% cashback.",
      defaultTxNote: "Wallet balance added",
      balPrefix: "Bal:",
    },
    videos: {
      heading: "Puja Video Recordings",
      subtitle:
        "Watch your recorded ceremonies and leave feedback for the temple pandit.",
      empty: "Your ritual recording videos will appear here once uploaded.",
      ceremonySession: "Ceremony Session",
      sacredRecording: "Sacred Recording",
      watch: "Watch",
      thankYouReview: "Thank you for your review",
      rateCeremony: "Rate Ceremony:",
      sharePlaceholder: "Share your experience...",
      submitting: "Submitting...",
      submitReview: "Submit Review",
      reviewErrorFallback: "Failed to submit review.",
      reviewNetworkError: "Network error submitting feedback.",
    },
    settings: {
      heading: "Personal & Sankalp Details",
      subtitle:
        "Saved Name, Gotra, and WhatsApp mobile auto-fill when booking your next puja.",
      photoHeading: "Profile Image or Icon",
      photoSub: "Shown in your account and top header bar.",
      uploadPhoto: "Upload Photo",
      updatingPhoto: "Updating...",
      removePhoto: "Remove",
      pickIcon: "Or pick an icon",
      fullName: "Full Name",
      fullNamePlaceholder: "Your full name",
      whatsappMobile: "WhatsApp Mobile Number (10 digits)",
      whatsappPlaceholder: "e.g. 9876543210",
      gotra: "Gotra (for Sankalp)",
      gotraPlaceholder: "e.g. Kashyap, Bharadwaj",
      city: "City",
      cityPlaceholder: "e.g. Varanasi, New Delhi",
      saveChanges: "Save Changes",
      saving: "Saving...",
      photoUpdated: "Profile photo updated.",
      photoReverted: "Reverted to initial avatar.",
      photoIconSetPrefix: "Profile icon set to",
      invalidPhotoType: "Please select a valid PNG, JPG, or WebP image file.",
      photoProcessError:
        "Could not process the selected image. Please try another photo.",
      photoUpdateError: "Could not update profile photo.",
      profileUpdated: "Your devotee profile has been updated.",
      profileUpdateError: "Could not update profile.",
      icons: {
        om: "Om",
        diya: "Diya",
        lotus: "Lotus",
        kalash: "Kalash",
        temple: "Temple",
        yantra: "Yantra",
      },
    },
    bookings: {
      emptyTitle: "No pooja bookings yet",
      emptySubtitle:
        "When you book a pooja or temple seva, your schedule and receipts will appear here.",
      browsePujas: "Browse Pujas",
      bookedOn: "Booked",
      movedFrom: "Moved from",
      addonSingular: "add-on",
      addonPlural: "add-ons",
      saved: "Saved",
      walletUsed: "Wallet Used:",
      cashback: "Cashback",
      recordingsHeading: "Puja Video Recordings",
      watch: "Watch",
      receipt: "Receipt",
      addVideo: "Add Video",
      reschedule: "Reschedule",
      cancel: "Cancel",
      status: {
        confirmed: "confirmed",
        cancelled: "cancelled",
        rescheduled: "rescheduled",
      },
      confirmDeleteVideo:
        "Are you sure you want to remove this video link from your account?",
      videoModal: {
        notPlaying: "Video not playing or restricted?",
        openYoutube: "Open in YouTube",
        opensExternal:
          "This sacred recording link opens directly in your browser or video service.",
        watchFullscreen: "Watch Video in Fullscreen",
        notesHeading: "Pandit Sankalp & Ceremony Notes:",
        openDirect: "Open Direct Video Link",
        closePlayer: "Close Player",
      },
      addVideoModal: {
        heading: "Add Puja Video Link",
        urlLabel: "Video Link URL",
        urlPlaceholder: "e.g. https://youtu.be/... or Google Drive / Zoom link",
        urlHint:
          "Supports YouTube, Google Drive, Vimeo, Zoom cloud recordings, or direct MP4 links.",
        titleLabel: "Video Title",
        titleSuffix: "Sacred Puja Video & Darshan",
        notesLabel: "Puja Sankalp & Blessing Notes (Optional)",
        notesPlaceholder:
          "e.g. Performed with full Vedic rites and family sankalp at Kashi temple...",
        missingErr: "Please enter both the video link URL and video title.",
        successMsg: "Puja video link added successfully to your account!",
        failErr: "Failed to save video link.",
        networkErr: "Network error while saving video link.",
        saving: "Saving...",
        saveBtn: "Save Video",
        cancelBtn: "Cancel",
      },
      cancelDialog: {
        message:
          "Cancel this booking? Your seat will be released and a refund initiated within 5–7 business days.",
        confirmBtn: "Yes, Cancel Booking",
        keepBtn: "Keep Booking",
      },
      rescheduleForm: {
        title: "Move this booking to a new muhurat",
        eventHint:
          "This is an event slot — rescheduling moves your held seat to the new date.",
        regularHint:
          "Pick a fresh date and time — the pandit will perform the pooja then.",
        newDate: "New Date *",
        newTime: "New Time *",
        timePlaceholder: "e.g. 7:00 PM IST",
        saveBtn: "Save New Muhurat",
        keepBtn: "Keep Current Date",
      },
      feedback: {
        cancelledOk:
          "Booking cancelled. Your refund will be processed within 5–7 business days.",
        cancelFail: "This booking can no longer be cancelled.",
        pickDate: "Pick a new date for your pooja.",
        enterTime: "Enter the time for your new muhurat.",
        reschedOk: "Booking rescheduled — your new muhurat is confirmed.",
        reschedFail: "This booking can no longer be rescheduled.",
      },
    },
    sidebar: {
      myAccountProfile: "My Account Profile",
      viewProfile: "View Profile →",
      devoteeAccount: "Devotee Account",
      profileSuffix: "Profile →",
    },
    drafts: {
      title: "Complete Your Booking",
      draftSingular: "draft",
      draftPlural: "drafts",
      more: "more",
      paymentFailed: "Payment Failed",
      paymentPending: "Payment Pending",
      step: "Step",
      payNow: "Pay Now",
      continueBtn: "Continue",
      dismissDraft: "Dismiss draft",
    },
  },
  hi: {
    tabs: {
      bookingsTitle: "मेरी बुकिंग",
      bookingsSubtitle: "बुकिंग व रसीदें",
      walletTitle: "भक्ति वॉलेट",
      walletSubtitle: "कैशबैक व उपयोग",
      videosTitle: "पूजा वीडियो",
      videosSubtitle: "रिकॉर्डिंग व समीक्षा",
      settingsTitle: "संकल्प प्रोफ़ाइल",
      settingsSubtitle: "नाम, व्हाट्सएप व गोत्र",
      editBadge: "संपादित करें",
    },
    card: {
      changePhotoLabel: "प्रोफ़ाइल फ़ोटो या आइकन बदलें",
      editProfile: "संपादित करें",
      addWhatsApp: "व्हाट्सएप जोड़ें",
      gotraLabel: "गोत्र:",
      notSet: "दर्ज नहीं",
      addCity: "शहर जोड़ें",
      walletLabel: "भक्ति वॉलेट",
      cashbackBadge: "5% कैशबैक",
    },
    gate: {
      title: "अपनी प्रोफ़ाइल देखें",
      subtitle:
        "Google या पासवर्ड से लॉगिन करें, या अपने 10-अंकीय मोबाइल नंबर से बुकिंग खोजें।",
      googleCta: "लॉगिन करें / Google से जारी रखें",
      orPhoneLookup: "या मोबाइल नंबर से खोजें",
      phonePlaceholder: "10-अंकीय मोबाइल नंबर",
      notFound:
        "इस नंबर के लिए कोई प्रोफ़ाइल नहीं मिली। कृपया जांचें या लॉगिन करें।",
      lookupBtn: "नंबर से बुकिंग देखें",
      exploreLink: "नए भक्त हैं? पवित्र पूजाएँ देखें →",
    },
    banner: {
      addPhonePrompt:
        "लाइव पूजा और प्रसाद अपडेट के लिए अपना व्हाट्सएप नंबर व गोत्र जोड़ें।",
      completeProfile: "प्रोफ़ाइल पूरा करें",
    },
    links: {
      explorePujas: "पूजाएँ देखें",
      helpSupport: "सहायता व समर्थन",
      privacyTerms: "गोपनीयता व शर्तें",
      signOut: "लॉगआउट करें",
    },
    wallet: {
      cashbackBadge: "5% पूजा कैशबैक",
      cashbackHistory: "कैशबैक इतिहास",
      useOnPuja: "पूजा में उपयोग करें →",
      balanceHeading: "भक्ति वॉलेट शेष",
      balanceDesc:
        "प्रत्येक पूजा बुकिंग पर 5% कैशबैक स्वतः जुड़ता है और चेकआउट पर उपयोग किया जा सकता है।",
      bookUseWallet: "बुक करें व वॉलेट उपयोग करें →",
      ledgerHeading: "वॉलेट और कैशबैक विवरण",
      emptyLedger:
        "अभी कोई वॉलेट लेनदेन नहीं है। 5% कैशबैक पाने के लिए कोई भी पूजा बुक करें।",
      defaultTxNote: "वॉलेट शेष जोड़ा गया",
      balPrefix: "शेष:",
    },
    videos: {
      heading: "पूजा वीडियो रिकॉर्डिंग",
      subtitle:
        "अपनी रिकॉर्ड की गई वैदिक पूजा देखें और मंदिर के पंडित जी के लिए अनुभव साझा करें।",
      empty: "अपलोड होने पर आपकी पूजा वीडियो रिकॉर्डिंग यहाँ दिखाई देंगी।",
      ceremonySession: "पूजा सत्र",
      sacredRecording: "पवित्र रिकॉर्डिंग",
      watch: "देखें",
      thankYouReview: "आपकी समीक्षा के लिए धन्यवाद",
      rateCeremony: "पूजा को रेटिंग दें:",
      sharePlaceholder: "अपना अनुभव साझा करें...",
      submitting: "जमा हो रहा है...",
      submitReview: "समीक्षा भेजें",
      reviewErrorFallback: "समीक्षा भेजने में विफल रहा।",
      reviewNetworkError: "समीक्षा भेजते समय नेटवर्क त्रुटि हुई।",
    },
    settings: {
      heading: "व्यक्तिगत व संकल्प विवरण",
      subtitle:
        "यहाँ सहेजा गया नाम, गोत्र और व्हाट्सएप नंबर अगली पूजा बुकिंग में स्वतः भर जाता है।",
      photoHeading: "प्रोफ़ाइल फ़ोटो या आइकन",
      photoSub: "यह आपके खाते और शीर्ष बार में दिखाई देता है।",
      uploadPhoto: "फ़ोटो अपलोड करें",
      updatingPhoto: "अपडेट हो रहा है...",
      removePhoto: "हटाएँ",
      pickIcon: "या एक आइकन चुनें",
      fullName: "पूरा नाम",
      fullNamePlaceholder: "आपका पूरा नाम",
      whatsappMobile: "व्हाट्सएप मोबाइल नंबर (10 अंक)",
      whatsappPlaceholder: "जैसे 9876543210",
      gotra: "गोत्र (संकल्प के लिए)",
      gotraPlaceholder: "जैसे कश्यप, भारद्वाज",
      city: "शहर",
      cityPlaceholder: "जैसे वाराणसी, नई दिल्ली",
      saveChanges: "बदलाव सहेजें",
      saving: "सहेजा जा रहा है...",
      photoUpdated: "प्रोफ़ाइल फ़ोटो अपडेट हो गई।",
      photoReverted: "प्रारंभिक अक्षर आइकन पर वापस सेट किया गया।",
      photoIconSetPrefix: "प्रोफ़ाइल आइकन सेट किया गया:",
      invalidPhotoType: "कृपया मान्य PNG, JPG या WebP फ़ोटो चुनें।",
      photoProcessError:
        "चुनी गई फ़ोटो प्रोसेस नहीं हो सकी। कृपया दूसरी फ़ोटो चुनें।",
      photoUpdateError: "प्रोफ़ाइल फ़ोटो अपडेट नहीं हो सकी।",
      profileUpdated: "आपकी भक्त प्रोफ़ाइल अपडेट हो गई है।",
      profileUpdateError: "प्रोफ़ाइल अपडेट नहीं हो सकी।",
      icons: {
        om: "ॐ",
        diya: "दीया",
        lotus: "कमल",
        kalash: "कलश",
        temple: "मंदिर",
        yantra: "यंत्र",
      },
    },
    bookings: {
      emptyTitle: "अभी कोई पूजा बुकिंग नहीं है",
      emptySubtitle:
        "जब आप कोई पूजा या मंदिर सेवा बुक करेंगे, तो आपका कार्यक्रम और रसीद यहाँ दिखेंगे।",
      browsePujas: "पूजाएँ देखें",
      bookedOn: "बुकिंग तिथि:",
      movedFrom: "पहले की तिथि:",
      addonSingular: "अतिरिक्त चढ़ावा",
      addonPlural: "अतिरिक्त चढ़ावे",
      saved: "बचत",
      walletUsed: "वॉलेट उपयोग:",
      cashback: "कैशबैक",
      recordingsHeading: "पूजा वीडियो रिकॉर्डिंग",
      watch: "देखें",
      receipt: "रसीद",
      addVideo: "वीडियो जोड़ें",
      reschedule: "तिथि बदलें",
      cancel: "रद्द करें",
      status: {
        confirmed: "पुष्ट",
        cancelled: "रद्द",
        rescheduled: "पुनर्निर्धारित",
      },
      confirmDeleteVideo:
        "क्या आप वाकई इस वीडियो लिंक को अपने खाते से हटाना चाहते हैं?",
      videoModal: {
        notPlaying: "वीडियो नहीं चल रहा है?",
        openYoutube: "YouTube में खोलें",
        opensExternal:
          "यह पवित्र वीडियो लिंक सीधे आपके ब्राउज़र या वीडियो ऐप में खुलता है।",
        watchFullscreen: "फ़ुलस्क्रीन में वीडियो देखें",
        notesHeading: "पंडित संकल्प व पूजा विवरण:",
        openDirect: "सीधा वीडियो लिंक खोलें",
        closePlayer: "प्लेयर बंद करें",
      },
      addVideoModal: {
        heading: "पूजा वीडियो लिंक जोड़ें",
        urlLabel: "वीडियो लिंक URL",
        urlPlaceholder: "जैसे https://youtu.be/... या Google Drive / Zoom लिंक",
        urlHint:
          "YouTube, Google Drive, Vimeo, Zoom या सीधे MP4 लिंक समर्थित हैं।",
        titleLabel: "वीडियो शीर्षक",
        titleSuffix: "पवित्र पूजा वीडियो व दर्शन",
        notesLabel: "संकल्प व आशीर्वाद टिप्पणी (वैकल्पिक)",
        notesPlaceholder:
          "जैसे काशी मंदिर में पूर्ण वैदिक विधि और परिवार संकल्प के साथ संपन्न...",
        missingErr: "कृपया वीडियो लिंक URL और शीर्षक दोनों दर्ज करें।",
        successMsg: "पूजा वीडियो लिंक आपके खाते में सफलतापूर्वक जुड़ गया!",
        failErr: "वीडियो लिंक सहेजने में विफल रहा।",
        networkErr: "वीडियो लिंक सहेजते समय नेटवर्क त्रुटि हुई।",
        saving: "सहेजा जा रहा है...",
        saveBtn: "वीडियो सहेजें",
        cancelBtn: "रद्द करें",
      },
      cancelDialog: {
        message:
          "क्या यह बुकिंग रद्द करें? आपकी सीट मुक्त कर दी जाएगी और 5–7 कार्यदिवसों में रिफंड प्रक्रिया शुरू होगी।",
        confirmBtn: "हाँ, बुकिंग रद्द करें",
        keepBtn: "बुकिंग रखें",
      },
      rescheduleForm: {
        title: "इस बुकिंग को नए मुहूर्त पर बदलें",
        eventHint:
          "यह एक विशेष कार्यक्रम स्लॉट है — तिथि बदलने पर आपकी आरक्षित सीट नई तिथि पर चली जाएगी।",
        regularHint:
          "नई तिथि और समय चुनें — पंडित जी उसी मुहूर्त में पूजा संपन्न करेंगे।",
        newDate: "नई तिथि *",
        newTime: "नया समय *",
        timePlaceholder: "जैसे शाम 7:00 बजे IST",
        saveBtn: "नया मुहूर्त सहेजें",
        keepBtn: "वर्तमान तिथि रखें",
      },
      feedback: {
        cancelledOk:
          "बुकिंग रद्द कर दी गई। आपका रिफंड 5–7 कार्यदिवसों में संसाधित होगा।",
        cancelFail: "यह बुकिंग अब रद्द नहीं की जा सकती।",
        pickDate: "कृपया पूजा के लिए नई तिथि चुनें।",
        enterTime: "कृपया नए मुहूर्त का समय दर्ज करें।",
        reschedOk: "बुकिंग पुनर्निर्धारित हो गई — आपका नया मुहूर्त पुष्ट है।",
        reschedFail: "यह बुकिंग अब पुनर्निर्धारित नहीं की जा सकती।",
      },
    },
    sidebar: {
      myAccountProfile: "मेरा खाता प्रोफ़ाइल",
      viewProfile: "प्रोफ़ाइल देखें →",
      devoteeAccount: "भक्त खाता",
      profileSuffix: "प्रोफ़ाइल →",
    },
    drafts: {
      title: "अपनी बुकिंग पूरी करें",
      draftSingular: "ड्राफ्ट",
      draftPlural: "ड्राफ्ट",
      more: "और",
      paymentFailed: "भुगतान विफल",
      paymentPending: "भुगतान लंबित",
      step: "चरण",
      payNow: "अभी भुगतान करें",
      continueBtn: "जारी रखें",
      dismissDraft: "ड्राफ्ट हटाएँ",
    },
  },
  te: {
    tabs: {
      bookingsTitle: "నా బుకింగ్‌లు",
      bookingsSubtitle: "బుకింగ్‌లు & రసీదులు",
      walletTitle: "భక్తి వాలెట్",
      walletSubtitle: "క్యాష్‌బ్యాక్ & వినియోగం",
      videosTitle: "పూజా వీడియోలు",
      videosSubtitle: "రికార్డింగ్‌లు & సమీక్షలు",
      settingsTitle: "సంకల్ప ప్రొఫైల్",
      settingsSubtitle: "పేరు, వాట్సాప్ & గోత్రం",
      editBadge: "సవరించు",
    },
    card: {
      changePhotoLabel: "ప్రొఫైల్ ఫోటో లేదా ఐకాన్ మార్చండి",
      editProfile: "సవరించు",
      addWhatsApp: "వాట్సాప్ జోడించండి",
      gotraLabel: "గోత్రం:",
      notSet: "నమోదు కాలేదు",
      addCity: "నగరం జోడించండి",
      walletLabel: "భక్తి వాలెట్",
      cashbackBadge: "5% క్యాష్‌బ్యాక్",
    },
    gate: {
      title: "మీ ప్రొఫైల్‌ను చూడండి",
      subtitle:
        "Google లేదా పాస్‌వర్డ్‌తో సైన్ ఇన్ చేయండి, లేదా మీ 10-అంకెల మొబైల్ నంబర్‌తో బుకింగ్‌లను చూడండి.",
      googleCta: "సైన్ ఇన్ / Google తో కొనసాగండి",
      orPhoneLookup: "లేదా ఫోన్ నంబర్‌తో చూడండి",
      phonePlaceholder: "10-అంకెల మొబైల్ నంబర్",
      notFound:
        "ఈ నంబర్‌కు ప్రొఫైల్ కనబడలేదు. దయచేసి సరిచూసుకోండి లేదా సైన్ ఇన్ చేయండి.",
      lookupBtn: "నంబర్ ద్వారా బుకింగ్‌లు చూడండి",
      exploreLink: "కొత్తవారా? పవిత్ర పూజలను చూడండి →",
    },
    banner: {
      addPhonePrompt:
        "లైవ్ పూజ మరియు ప్రసాదం అప్‌డేట్‌ల కోసం మీ వాట్సాప్ నంబర్ & గోత్రాన్ని జోడించండి.",
      completeProfile: "ప్రొఫైల్ పూర్తి చేయండి",
    },
    links: {
      explorePujas: "పూజలు చూడండి",
      helpSupport: "సహాయం & మద్దతు",
      privacyTerms: "గోప్యత & నిబంధనలు",
      signOut: "సైన్ అవుట్",
    },
    wallet: {
      cashbackBadge: "5% పూజా క్యాష్‌బ్యాక్",
      cashbackHistory: "క్యాష్‌బ్యాక్ చరిత్ర",
      useOnPuja: "పూజపై ఉపయోగించండి →",
      balanceHeading: "భక్తి వాలెట్ బ్యాలెన్స్",
      balanceDesc:
        "ప్రతి పూజా బుకింగ్ తర్వాత 5% క్యాష్‌బ్యాక్ ఆటోమేటిక్‌గా జమ అవుతుంది మరియు చెక్‌అవుట్‌లో ఉపయోగించవచ్చు.",
      bookUseWallet: "బుక్ చేసి వాలెట్ ఉపయోగించండి →",
      ledgerHeading: "వాలెట్ & క్యాష్‌బ్యాక్ వివరాలు",
      emptyLedger:
        "ఇంకా వాలెట్ లావాదేవీలు లేవు. 5% క్యాష్‌బ్యాక్ పొందడానికి ఏదైనా పూజను బుక్ చేయండి.",
      defaultTxNote: "వాలెట్ బ్యాలెన్స్ జమ చేయబడింది",
      balPrefix: "బ్యాలెన్స్:",
    },
    videos: {
      heading: "పూజా వీడియో రికార్డింగ్‌లు",
      subtitle:
        "మీ రికార్డ్ చేయబడిన పూజలను చూడండి మరియు ఆలయ పండితునికి మీ అభిప్రాయాన్ని తెలియజేయండి.",
      empty: "అప్‌లోడ్ చేసిన తర్వాత మీ పూజా వీడియో రికార్డింగ్‌లు ఇక్కడ కనిపిస్తాయి.",
      ceremonySession: "పూజా సెషన్",
      sacredRecording: "పవిత్ర రికార్డింగ్",
      watch: "చూడండి",
      thankYouReview: "మీ సమీక్షకు ధన్యవాదాలు",
      rateCeremony: "రేటింగ్ ఇవ్వండి:",
      sharePlaceholder: "మీ అనుభవాన్ని పంచుకోండి...",
      submitting: "సమర్పిస్తోంది...",
      submitReview: "సమీక్ష పంపండి",
      reviewErrorFallback: "సమీక్ష పంపడం విఫలమైంది.",
      reviewNetworkError: "సమీక్ష పంపడంలో నెట్‌వర్క్ లోపం.",
    },
    settings: {
      heading: "వ్యక్తిగత & సంకల్ప వివరాలు",
      subtitle:
        "ఇక్కడ సేవ్ చేసిన పేరు, గోత్రం మరియు వాట్సాప్ నంబర్ తదుపరి పూజ బుకింగ్‌లో ఆటోమేటిక్‌గా నింపబడతాయి.",
      photoHeading: "ప్రొఫైల్ చిత్రం లేదా ఐకాన్",
      photoSub: "మీ ఖాతాలో మరియు పై హెడర్‌లో కనిపిస్తుంది.",
      uploadPhoto: "ఫోటో అప్‌లోడ్",
      updatingPhoto: "అప్‌డేట్ అవుతోంది...",
      removePhoto: "తొలగించు",
      pickIcon: "లేదా ఐకాన్ ఎంచుకోండి",
      fullName: "పూర్తి పేరు",
      fullNamePlaceholder: "మీ పూర్తి పేరు",
      whatsappMobile: "వాట్సాప్ మొబైల్ నంబర్ (10 అంకెలు)",
      whatsappPlaceholder: "ఉదా. 9876543210",
      gotra: "గోత్రం (సంకల్పం కోసం)",
      gotraPlaceholder: "ఉదా. కశ్యప, భారద్వాజ",
      city: "నగరం",
      cityPlaceholder: "ఉదా. వారణాసి, హైదరాబాద్",
      saveChanges: "మార్పులను సేవ్ చేయండి",
      saving: "సేవ్ అవుతోంది...",
      photoUpdated: "ప్రొఫైల్ ఫోటో అప్‌డేట్ చేయబడింది.",
      photoReverted: "అక్షరపు అవతార్‌కు మార్చబడింది.",
      photoIconSetPrefix: "ప్రొఫైల్ ఐకాన్ సెట్ చేయబడింది:",
      invalidPhotoType: "దయచేసి PNG, JPG లేదా WebP చిత్రాన్ని ఎంచుకోండి.",
      photoProcessError:
        "ఎంచుకున్న చిత్రాన్ని ప్రాసెస్ చేయలేకపోయాము. మరొక ఫోటోను ప్రయత్నించండి.",
      photoUpdateError: "ప్రొఫైల్ ఫోటోను అప్‌డేట్ చేయలేకపోయాము.",
      profileUpdated: "మీ భక్త ప్రొఫైల్ అప్‌డేట్ చేయబడింది.",
      profileUpdateError: "ప్రొఫైల్ అప్‌డేట్ చేయలేకపోయాము.",
      icons: {
        om: "ఓం",
        diya: "దీపం",
        lotus: "తామర",
        kalash: "కలశం",
        temple: "ఆలయం",
        yantra: "యంత్రం",
      },
    },
    bookings: {
      emptyTitle: "ఇంకా పూజా బుకింగ్‌లు లేవు",
      emptySubtitle:
        "మీరు పూజ లేదా ఆలయ సేవను బుక్ చేసినప్పుడు, మీ షెడ్యూల్ మరియు రసీదులు ఇక్కడ కనిపిస్తాయి.",
      browsePujas: "పూజలు చూడండి",
      bookedOn: "బుక్ చేసిన తేదీ:",
      movedFrom: "మునుపటి తేదీ:",
      addonSingular: "యాడ్-ఆన్",
      addonPlural: "యాడ్-ఆన్‌లు",
      saved: "ఆదా",
      walletUsed: "వాలెట్ వాడకం:",
      cashback: "క్యాష్‌బ్యాక్",
      recordingsHeading: "పూజా వీడియో రికార్డింగ్‌లు",
      watch: "చూడండి",
      receipt: "రసీదు",
      addVideo: "వీడియో జోడించు",
      reschedule: "తేదీ మార్చు",
      cancel: "రద్దు చేయి",
      status: {
        confirmed: "నిర్ధారించబడింది",
        cancelled: "రద్దు చేయబడింది",
        rescheduled: "తేదీ మార్చబడింది",
      },
      confirmDeleteVideo:
        "మీరు ఖచ్చితంగా ఈ వీడియో లింక్‌ను మీ ఖాతా నుండి తొలగించాలనుకుంటున్నారా?",
      videoModal: {
        notPlaying: "వీడియో ప్లే కావడం లేదా?",
        openYoutube: "YouTube లో తెరవండి",
        opensExternal:
          "ఈ పవిత్ర వీడియో లింక్ నేరుగా మీ బ్రౌజర్ లేదా వీడియో యాప్‌లో తెరుచుకుంటుంది.",
        watchFullscreen: "పూర్తి స్క్రీన్‌లో వీడియో చూడండి",
        notesHeading: "పండిత సంకల్పం & పూజా వివరాలు:",
        openDirect: "నేరుగా వీడియో లింక్ తెరవండి",
        closePlayer: "ప్లేయర్ మూసివేయి",
      },
      addVideoModal: {
        heading: "పూజా వీడియో లింక్ జోడించండి",
        urlLabel: "వీడియో లింక్ URL",
        urlPlaceholder: "ఉదా. https://youtu.be/... లేదా Google Drive / Zoom లింక్",
        urlHint:
          "YouTube, Google Drive, Vimeo, Zoom లేదా MP4 లింక్‌లు పనిచేస్తాయి.",
        titleLabel: "వీడియో శీర్షిక",
        titleSuffix: "పవిత్ర పూజా వీడియో & దర్శనం",
        notesLabel: "సంకల్పం & ఆశీర్వాద గమనికలు (ఐచ్ఛికం)",
        notesPlaceholder:
          "ఉదా. కాశీ ఆలయంలో సంపూర్ణ వేద విధితో కుటుంబ సంకల్పం చేయబడింది...",
        missingErr: "దయచేసి వీడియో లింక్ URL మరియు శీర్షిక రెండింటినీ నమోదు చేయండి.",
        successMsg: "పూజా వీడియో లింక్ మీ ఖాతాకు విజయవంతంగా జోడించబడింది!",
        failErr: "వీడియో లింక్‌ను సేవ్ చేయడం విఫలమైంది.",
        networkErr: "వీడియో లింక్‌ను సేవ్ చేయడంలో నెట్‌వర్క్ లోపం.",
        saving: "సేవ్ అవుతోంది...",
        saveBtn: "వీడియో సేవ్ చేయి",
        cancelBtn: "రద్దు చేయి",
      },
      cancelDialog: {
        message:
          "ఈ బుకింగ్‌ను రద్దు చేయాలా? మీ సీటు విడుదల చేయబడుతుంది మరియు 5–7 పని దినాలలో రిఫండ్ ప్రారంభమవుతుంది.",
        confirmBtn: "అవును, బుకింగ్ రద్దు చేయి",
        keepBtn: "బుకింగ్ ఉంచు",
      },
      rescheduleForm: {
        title: "ఈ బుకింగ్‌ను కొత్త ముహూర్తానికి మార్చండి",
        eventHint:
          "ఇది ప్రత్యేక ఈవెంట్ స్లాట్ — తేదీ మార్చడం ద్వారా మీ సీటు కొత్త తేదీకి మారుతుంది.",
        regularHint:
          "కొత్త తేదీ మరియు సమయాన్ని ఎంచుకోండి — పండితుడు ఆ సమయంలో పూజ నిర్వహిస్తారు.",
        newDate: "కొత్త తేదీ *",
        newTime: "కొత్త సమయం *",
        timePlaceholder: "ఉదా. సాయంత్రం 7:00 IST",
        saveBtn: "కొత్త ముహూర్తం సేవ్ చేయి",
        keepBtn: "ప్రస్తుత తేదీ ఉంచు",
      },
      feedback: {
        cancelledOk:
          "బుకింగ్ రద్దు చేయబడింది. మీ రిఫండ్ 5–7 పని దినాలలో ప్రాసెస్ చేయబడుతుంది.",
        cancelFail: "ఈ బుకింగ్‌ను ఇకపై రద్దు చేయలేము.",
        pickDate: "మీ పూజ కోసం కొత్త తేదీని ఎంచుకోండి.",
        enterTime: "కొత్త ముహూర్తం సమయాన్ని నమోదు చేయండి.",
        reschedOk: "బుకింగ్ తేదీ మార్చబడింది — మీ కొత్త ముహూర్తం నిర్ధారించబడింది.",
        reschedFail: "ఈ బుకింగ్‌ను ఇకపై మార్చలేము.",
      },
    },
    sidebar: {
      myAccountProfile: "నా ఖాతా ప్రొఫైల్",
      viewProfile: "ప్రొఫైల్ చూడండి →",
      devoteeAccount: "భక్తుని ఖాతా",
      profileSuffix: "ప్రొఫైల్ →",
    },
    drafts: {
      title: "మీ బుకింగ్ పూర్తి చేయండి",
      draftSingular: "డ్రాఫ్ట్",
      draftPlural: "డ్రాఫ్ట్‌లు",
      more: "మరిన్ని",
      paymentFailed: "చెల్లింపు విఫలమైంది",
      paymentPending: "చెల్లింపు పెండింగ్‌లో ఉంది",
      step: "దశ",
      payNow: "ఇప్పుడే చెల్లించండి",
      continueBtn: "కొనసాగించు",
      dismissDraft: "డ్రాఫ్ట్ తీసివేయి",
    },
  },
  ta: {
    tabs: {
      bookingsTitle: "எனது பதிவுகள்",
      bookingsSubtitle: "பதிவுகள் & ரசீதுகள்",
      walletTitle: "பக்தி பணப்பை",
      walletSubtitle: "கேஷ்பேக் & பயன்பாடு",
      videosTitle: "பூஜை வீடியோக்கள்",
      videosSubtitle: "பதிவுகள் & மதிப்புரைகள்",
      settingsTitle: "சங்கல்ப சுயவிவரம்",
      settingsSubtitle: "பெயர், வாட்ஸ்அப் & கோத்திரம்",
      editBadge: "திருத்து",
    },
    card: {
      changePhotoLabel: "சுயவிவரப் படம் அல்லது ஐகானை மாற்று",
      editProfile: "திருத்து",
      addWhatsApp: "வாட்ஸ்அப் சேர்",
      gotraLabel: "கோத்திரம்:",
      notSet: "சேர்க்கப்படவில்லை",
      addCity: "நகரம் சேர்",
      walletLabel: "பக்தி பணப்பை",
      cashbackBadge: "5% கேஷ்பேக்",
    },
    gate: {
      title: "உங்கள் சுயவிவரத்தை அணுகவும்",
      subtitle:
        "Google அல்லது கடவுச்சொல் மூலம் உள்நுழையவும், அல்லது 10 இலக்க மொபைல் எண்ணால் முன்பதிவுகளைப் பார்க்கவும்.",
      googleCta: "உள்நுழைக / Google மூலம் தொடரவும்",
      orPhoneLookup: "அல்லது தொலைபேசி எண் மூலம் பார்க்கவும்",
      phonePlaceholder: "10 இலக்க மொபைல் எண்",
      notFound:
        "இந்த எண்ணிற்கு சுயவிவரம் இல்லை. சரிபார்க்கவும் அல்லது உள்நுழையவும்.",
      lookupBtn: "எண்ணால் பதிவுகளைப் பார்",
      exploreLink: "புதியவரா? புனித பூஜைகளைப் பார்க்கவும் →",
    },
    banner: {
      addPhonePrompt:
        "நேரடி பூஜை மற்றும் பிரசாத அறிவிப்புகளுக்கு உங்கள் வாட்ஸ்அப் எண் & கோத்திரத்தைச் சேர்க்கவும்.",
      completeProfile: "சுயவிவரத்தை நிறைவு செய்",
    },
    links: {
      explorePujas: "பூஜைகளைப் பார்",
      helpSupport: "உதவி & ஆதரவு",
      privacyTerms: "தனியுரிமை & விதிமுறைகள்",
      signOut: "வெளியேறு",
    },
    wallet: {
      cashbackBadge: "5% பூஜை கேஷ்பேக்",
      cashbackHistory: "கேஷ்பேக் வரலாறு",
      useOnPuja: "பூஜையில் பயன்படுத்து →",
      balanceHeading: "பக்தி பணப்பை இருப்பு",
      balanceDesc:
        "ஒவ்வொரு பூஜை முன்பதிவிலும் 5% கேஷ்பேக் தானாகவே சேர்க்கப்படும், செக்-அவுட்டில் பயன்படுத்தலாம்.",
      bookUseWallet: "பதிவு செய்து பணப்பை பயன்படுத்து →",
      ledgerHeading: "பணப்பை & கேஷ்பேக் விவரம்",
      emptyLedger:
        "இன்னும் பணப்பை பரிவர்த்தனைகள் இல்லை. 5% கேஷ்பேக் பெற எந்தவொரு பூஜையையும் பதிவு செய்யவும்.",
      defaultTxNote: "பணப்பை இருப்பு சேர்க்கப்பட்டது",
      balPrefix: "இருப்பு:",
    },
    videos: {
      heading: "பூஜை வீடியோ பதிவுகள்",
      subtitle:
        "உங்கள் பதிவு செய்யப்பட்ட பூஜைகளைப் பார்த்து கோயில் பண்டிதருக்கு உங்கள் கருத்தைப் பகிரவும்.",
      empty: "பதிவேற்றப்பட்டவுடன் உங்கள் பூஜை வீடியோ பதிவுகள் இங்கே தோன்றும்.",
      ceremonySession: "பூஜை அமர்வு",
      sacredRecording: "புனித பதிவு",
      watch: "பார்க்கவும்",
      thankYouReview: "உங்கள் மதிப்புரைக்கு நன்றி",
      rateCeremony: "மதிப்பீடு:",
      sharePlaceholder: "உங்கள் அனுபவத்தைப் பகிரவும்...",
      submitting: "சமர்ப்பிக்கிறது...",
      submitReview: "மதிப்புரை அனுப்பு",
      reviewErrorFallback: "மதிப்புரையைச் சமர்ப்பிக்க முடியவில்லை.",
      reviewNetworkError: "மதிப்புரை அனுப்பும்போது பிணையப் பிழை.",
    },
    settings: {
      heading: "தனிப்பட்ட & சங்கல்ப விவரங்கள்",
      subtitle:
        "இங்கே சேமிக்கப்படும் பெயர், கோத்திரம் மற்றும் வாட்ஸ்அப் எண் அடுத்த பூஜை பதிவில் தானாக நிரப்பப்படும்.",
      photoHeading: "சுயவிவரப் படம் அல்லது ஐகான்",
      photoSub: "உங்கள் கணக்கு மற்றும் மேல் பட்டியில் தோன்றும்.",
      uploadPhoto: "படம் பதிவேற்று",
      updatingPhoto: "புதுப்பிக்கிறது...",
      removePhoto: "நீக்கு",
      pickIcon: "அல்லது ஒரு ஐகானைத் தேர்ந்தெடுக்கவும்",
      fullName: "முழு பெயர்",
      fullNamePlaceholder: "உங்கள் முழு பெயர்",
      whatsappMobile: "வாட்ஸ்அப் மொபைல் எண் (10 இலக்கங்கள்)",
      whatsappPlaceholder: "எ.கா. 9876543210",
      gotra: "கோத்திரம் (சங்கல்பத்திற்கு)",
      gotraPlaceholder: "எ.கா. காஷ்யப, பாரத்வாஜ",
      city: "நகரம்",
      cityPlaceholder: "எ.கா. வாரணாசி, சென்னை",
      saveChanges: "மாற்றங்களைச் சேமி",
      saving: "சேமிக்கிறது...",
      photoUpdated: "சுயவிவரப் படம் புதுப்பிக்கப்பட்டது.",
      photoReverted: "எழுத்து ஐகானுக்கு மாற்றப்பட்டது.",
      photoIconSetPrefix: "சுயவிவர ஐகான் அமைக்கப்பட்டது:",
      invalidPhotoType: "சரியான PNG, JPG அல்லது WebP படத்தைத் தேர்ந்தெடுக்கவும்.",
      photoProcessError:
        "தேர்ந்தெடுத்த படத்தைச் செயலாக்க முடியவில்லை. வேறொரு படத்தை முயற்சிக்கவும்.",
      photoUpdateError: "சுயவிவரப் படத்தைப் புதுப்பிக்க முடியவில்லை.",
      profileUpdated: "உங்கள் பக்தர் சுயவிவரம் புதுப்பிக்கப்பட்டது.",
      profileUpdateError: "சுயவிவரத்தைப் புதுப்பிக்க முடியவில்லை.",
      icons: {
        om: "ஓம்",
        diya: "தீபம்",
        lotus: "தாமரை",
        kalash: "கலசம்",
        temple: "கோயில்",
        yantra: "யந்திரம்",
      },
    },
    bookings: {
      emptyTitle: "இன்னும் பூஜை பதிவுகள் இல்லை",
      emptySubtitle:
        "நீங்கள் பூஜை அல்லது கோயில் சேவையைப் பதிவு செய்யும்போது உங்கள் அட்டவணை மற்றும் ரசீதுகள் இங்கே தோன்றும்.",
      browsePujas: "பூஜைகளைப் பார்",
      bookedOn: "பதிவு தேதி:",
      movedFrom: "முந்தைய தேதி:",
      addonSingular: "கூடுதல் சேவை",
      addonPlural: "கூடுதல் சேவைகள்",
      saved: "சேமிப்பு",
      walletUsed: "பணப்பை பயன்பாடு:",
      cashback: "கேஷ்பேக்",
      recordingsHeading: "பூஜை வீடியோ பதிவுகள்",
      watch: "பார்க்கவும்",
      receipt: "ரசீது",
      addVideo: "வீடியோ சேர்",
      reschedule: "தேதி மாற்று",
      cancel: "ரத்து செய்",
      status: {
        confirmed: "உறுதிசெய்யப்பட்டது",
        cancelled: "ரத்து செய்யப்பட்டது",
        rescheduled: "மாற்றியமைக்கப்பட்டது",
      },
      confirmDeleteVideo:
        "இந்த வீடியோ இணைப்பை உங்கள் கணக்கிலிருந்து நிச்சயமாக நீக்க வேண்டுமா?",
      videoModal: {
        notPlaying: "வீடியோ இயங்கவில்லையா?",
        openYoutube: "YouTube இல் திற",
        opensExternal:
          "இந்தப் புனித வீடியோ இணைப்பு உங்கள் உலாவி அல்லது வீடியோ செயலியில் நேரடியாகத் திறக்கும்.",
        watchFullscreen: "முழுத்திரையில் வீடியோ பார்க்கவும்",
        notesHeading: "பண்டிதர் சங்கல்பம் & பூஜை குறிப்புகள்:",
        openDirect: "நேரடி வீடியோ இணைப்பைத் திற",
        closePlayer: "மூடு",
      },
      addVideoModal: {
        heading: "பூஜை வீடியோ இணைப்பைச் சேர்",
        urlLabel: "வீடியோ இணைப்பு URL",
        urlPlaceholder: "எ.கா. https://youtu.be/... அல்லது Google Drive / Zoom இணைப்பு",
        urlHint:
          "YouTube, Google Drive, Vimeo, Zoom அல்லது நேரடி MP4 இணைப்புகள் ஆதரிக்கப்படுகின்றன.",
        titleLabel: "வீடியோ தலைப்பு",
        titleSuffix: "புனித பூஜை வீடியோ & தரிசனம்",
        notesLabel: "சங்கல்பம் & ஆசீர்வாத குறிப்புகள் (விருப்பம்)",
        notesPlaceholder:
          "எ.கா. காசி கோயிலில் முழு வேத முறைப்படி குடும்ப சங்கல்பத்துடன் செய்யப்பட்டது...",
        missingErr: "வீடியோ இணைப்பு URL மற்றும் தலைப்பு இரண்டையும் உள்ளிடவும்.",
        successMsg: "பூஜை வீடியோ இணைப்பு உங்கள் கணக்கில் வெற்றிகரமாக சேர்க்கப்பட்டது!",
        failErr: "வீடியோ இணைப்பைச் சேமிக்க முடியவில்லை.",
        networkErr: "வீடியோ இணைப்பைச் சேமிக்கும்போது பிணையப் பிழை.",
        saving: "சேமிக்கிறது...",
        saveBtn: "வீடியோ சேமி",
        cancelBtn: "ரத்து செய்",
      },
      cancelDialog: {
        message:
          "இந்தப் பதிவை ரத்து செய்யவா? உங்கள் இடம் விடுவிக்கப்பட்டு 5–7 வேலை நாட்களில் பணம் திரும்பத் தொடங்கும்.",
        confirmBtn: "ஆம், பதிவை ரத்து செய்",
        keepBtn: "பதிவை வைத்திரு",
      },
      rescheduleForm: {
        title: "இந்தப் பதிவை புதிய முஹூர்த்தத்திற்கு மாற்றவும்",
        eventHint:
          "இது சிறப்பு நிகழ்வு இடம் — தேதியை மாற்றினால் உங்கள் இடம் புதிய தேதிக்கு மாற்றப்படும்.",
        regularHint:
          "புதிய தேதி மற்றும் நேரத்தைத் தேர்ந்தெடுக்கவும் — பண்டிதர் அப்போது பூஜை செய்வார்.",
        newDate: "புதிய தேதி *",
        newTime: "புதிய நேரம் *",
        timePlaceholder: "எ.கா. மாலை 7:00 IST",
        saveBtn: "புதிய முஹூர்த்தத்தைச் சேமி",
        keepBtn: "தற்போதைய தேதியை வைத்திரு",
      },
      feedback: {
        cancelledOk:
          "பதிவு ரத்து செய்யப்பட்டது. 5–7 வேலை நாட்களில் பணம் திரும்ப வழங்கப்படும்.",
        cancelFail: "இந்தப் பதிவை இனி ரத்து செய்ய முடியாது.",
        pickDate: "உங்கள் பூஜைக்கு புதிய தேதியைத் தேர்ந்தெடுக்கவும்.",
        enterTime: "புதிய முஹூர்த்தத்திற்கான நேரத்தை உள்ளிடவும்.",
        reschedOk: "பதிவு மாற்றியமைக்கப்பட்டது — புதிய முஹூர்த்தம் உறுதிசெய்யப்பட்டது.",
        reschedFail: "இந்தப் பதிவை இனி மாற்றியமைக்க முடியாது.",
      },
    },
    sidebar: {
      myAccountProfile: "எனது கணக்கு சுயவிவரம்",
      viewProfile: "சுயவிவரத்தைப் பார் →",
      devoteeAccount: "பக்தர் கணக்கு",
      profileSuffix: "சுயவிவரம் →",
    },
    drafts: {
      title: "உங்கள் பதிவை நிறைவு செய்யுங்கள்",
      draftSingular: "வரைவு",
      draftPlural: "வரைவுகள்",
      more: "மேலும்",
      paymentFailed: "கட்டணம் தோல்வி",
      paymentPending: "கட்டணம் நிலுவையில்",
      step: "படி",
      payNow: "இப்போது செலுத்து",
      continueBtn: "தொடர்",
      dismissDraft: "வரைவை நீக்கு",
    },
  },
};

export function getProfileCopy(locale: Locale): ProfileCopy {
  return PROFILE_COPY[locale] || PROFILE_COPY.en;
}
