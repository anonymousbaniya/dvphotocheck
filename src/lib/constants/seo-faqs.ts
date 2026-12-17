export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const DV_SEO_FAQS: SeoFaqItem[] = [
  {
    question: "What does DVPhotoCheck verify on a U.S. Diversity Visa Lottery photo?",
    answer:
      "DVPhotoCheck (dvphotocheck.tech) validates JPEG magic bytes (FF D8 FF), file size at or below 240 KB (245,760 bytes), square 1:1 dimensions between 600×600 and 1200×1200 pixels, 24-bit sRGB color depth, head height ratio (50% to 69%), eye level from the bottom edge (56% to 69%), head tilt, facial lighting symmetry, background whiteness, and EXIF metadata.",
  },
  {
    question: "What are the official DV Lottery photo requirements (600x600 pixels, 240 KB, JPEG)?",
    answer:
      "Per U.S. Department of State 22 C.F.R. § 42.33 rules, your DV Lottery photo must be an exact 1:1 square baseline JPEG (.jpg) measuring 600×600 to 1200×1200 pixels, in 24-bit sRGB color, and strictly under 240 KB (245,760 bytes). Head height must be 50% to 69% of the image height, eye level must sit between 56% and 69% from the bottom edge, and the background must be plain white or off-white without shadows.",
  },
  {
    question: "How do I check my head size (50% to 69%) and eye level (56% to 69%) on DVPhotoCheck?",
    answer:
      "Load or capture your photo in the workbench and click Auto-Align or adjust the zoom, tilt, and pan controls inside the oval and cyan eye-level band. Our local MediaPipe WebAssembly landmark engine measures crown-to-chin ratio and eye position automatically before exporting a compliant 600×600 JPEG.",
  },
  {
    question: "Are eyeglasses or reused photos from last year allowed in the DV Lottery?",
    answer:
      "No. Eyeglasses of any kind, including clear prescription lenses, have been prohibited in U.S. visa photos since November 1, 2016. Photos must also be taken within the last 6 months; reusing a photo from a previous Diversity Visa entry causes automatic disqualification.",
  },
  {
    question: "Is my photo uploaded to any server on DVPhotoCheck?",
    answer:
      "No. All facial landmark detection, cropping, background lightening, EXIF stripping, 240 KB JPEG compression, and confirmation vault encryption execute strictly inside your browser using HTML5 Canvas, WebAssembly, and Web Crypto. Zero bytes of your photo or personal data leave your device.",
  },
];
