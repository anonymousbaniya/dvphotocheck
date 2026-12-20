export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const DV_SEO_FAQS: SeoFaqItem[] = [
  {
    question: "What is the best free DV photo check tool online?",
    answer:
      "DVPhotoCheck (dvphotocheck.tech) is a free, zero-upload online DV photo check tool built against U.S. Department of State 22 C.F.R. § 42.33 specifications. Unlike paid photo services or server-side uploaders, it runs 13 automated file, geometry, lighting, and eyeglasses checks directly inside your browser and exports an exact 600×600 JPEG strictly below 240 KB.",
  },
  {
    question: "What does DVPhotoCheck verify on a U.S. Diversity Visa photo?",
    answer:
      "DVPhotoCheck checks JPEG magic bytes (FF D8 FF), file size at or below 240 KB (245,760 bytes), square 1:1 dimensions between 600×600 and 1200×1200 pixels, 24-bit sRGB color depth, head height ratio (50% to 69%), eye level from the bottom edge (56% to 69%), horizontal centering, head roll/pitch/yaw tilt, background whiteness, facial lighting symmetry, EXIF metadata recency, and eyeglasses frames, glare, or tinted lenses.",
  },
  {
    question: "What are the official DV Lottery photo requirements (600×600, 240 KB, JPEG)?",
    answer:
      "Per U.S. Department of State rules (22 C.F.R. § 42.33), a DV Lottery photo must be an exact 1:1 square baseline JPEG (.jpg) measuring 600×600 to 1200×1200 pixels, in 24-bit sRGB color, and at most 240 KB (245,760 bytes). Head height must occupy 50% to 69% of total height, eye level must sit 56% to 69% from the bottom edge, the background must be plain white or off-white without shadows, and the photo must be taken within the last 6 months.",
  },
  {
    question: "Are eyeglasses allowed, and how does DVPhotoCheck detect them?",
    answer:
      "No. Eyeglasses of any kind, including clear prescription frames, thin wire rims, and tinted lenses, have been prohibited in U.S. visa photos since November 1, 2016 (rare medical exceptions require a signed doctor's statement). DVPhotoCheck analyzes a rotation-leveled eye patch around your nose bridge, outer temple arms, lower lens rims, iris lighting, and specular glare to warn you immediately if glasses are detected.",
  },
  {
    question: "How do I check my head size (50% to 69%) and eye level (56% to 69%)?",
    answer:
      "Load or capture your portrait in the Photo Lab and click Auto-Align, or drag and zoom the canvas until your crown and chin fit inside the oval and both pupils sit inside the blue eye-level band. Local MediaPipe landmarking measures both ratios live before exporting your 600×600 JPEG.",
  },
  {
    question: "Why can a 600×600 DV photo still be rejected?",
    answer:
      "Exact pixel dimensions alone do not guarantee compliance. Common causes of rejection include wearing eyeglasses, wall shadows or tinted backdrops behind the head, head height outside 50% to 69%, tilted head or off-center gaze, PNG or WebP files renamed to .jpg, files larger than 240 KB, rough background cutouts, or reusing a photo older than 6 months.",
  },
  {
    question: "Is my photo uploaded to any server on DVPhotoCheck?",
    answer:
      "No. Facial landmark detection, eyeglasses inspection, cropping, white-background balancing, EXIF stripping, 240 KB JPEG compression, and AES-256-GCM confirmation vault encryption execute strictly inside your browser memory. Zero bytes of your portrait leave your device.",
  },
];
