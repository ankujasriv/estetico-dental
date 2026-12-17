// Single source of truth for clinic details and page content.
// Edit text here, then run `npm run build`.

export const clinic = {
  name: 'Estético Dental',
  doctor: 'Dr. Akshat Srivastava',
  doctorShort: 'Dr. Akshat',
  domain: 'https://esteticodental.com',
  phone: '+919936895985',
  phoneDisplay: '+91 99368 95985',
  whatsapp: '919936895985',
  email: 'Infocare@esteticodental.com',
  address: {
    line1: 'AVA Court, UG-15, Chestnut St, Malibu Towne',
    line2: 'Sector 47, Gurugram, Fatehpur, Haryana 122018',
    full: 'Estético Dental, AVA Court, UG-15, Chestnut St, Malibu Towne, Sector 47, Gurugram, Fatehpur, Haryana 122018',
    street: 'AVA Court, UG-15, Chestnut St, Malibu Towne, Sector 47, Fatehpur',
    locality: 'Gurugram',
    region: 'Haryana',
    postalCode: '122018',
  },
  // Google Maps place id (CID) of the clinic's listing, taken from the shared Maps link
  // (ftid 0x390d2377d7c12cb9:0xc67aa76c4ec96848). Pins the exact listing with its rating.
  mapsUrl: 'https://maps.google.com/?cid=14301927650288560200',
  mapsEmbed: 'https://maps.google.com/maps?cid=14301927650288560200&z=16&output=embed',
  parking: 'Free parking is available in the same complex as the clinic, AVA Court.',
  walkIns: 'Walk-ins are welcome. Booking online simply reserves your time with Dr. Akshat so you are seen with minimal waiting time.',
};

export const whatsappLink = (text = 'Hello Estético Dental, I would like to book a consultation.') =>
  `https://wa.me/${clinic.whatsapp}?text=${encodeURIComponent(text)}`;

export const doctor = {
  title: 'Endodontist & Aesthetic Dental Surgeon',
  credentials: [
    ['MDS, Conservative Dentistry & Endodontics', 'Gold Medalist, Rama University'],
    ['BS Kushwaha Merit Award', 'For topping Rama University'],
    ['Fellowship in Laser & Aesthetic Dentistry', 'ILAMED, affiliated with the University of Greifswald, Germany'],
    ['In practice since 2014', 'Over a decade of clinical experience'],
  ],
  bio: [
    'Dr. Akshat Srivastava is a distinguished Endodontist and Aesthetic Dental Surgeon bringing over a decade of clinical excellence and academic distinction to modern patient care. A decorated clinician, Dr. Srivastava earned his MDS in Conservative Dentistry and Endodontics, graduating as a Gold Medalist and receiving the prestigious BS Kushwaha Merit Award for topping Rama University. Practicing since 2014, he has built a reputation for combining meticulous precision with a gentle, patient-first approach designed to make even complex dental treatments seamless and comfortable.',
    'At the core of Dr. Srivastava’s practice is a passion for preserving natural teeth and restoring confident smiles. Beyond his mastery in root canal therapy and conservative restorations, he holds an international Fellowship in Laser and Aesthetic Dentistry from the Institute of Laser and Aesthetic Medicine (ILAMED), affiliated with the renowned University of Greifswald, Germany. This advanced training allows him to integrate cutting-edge laser techniques and modern smile design protocols into everyday care, delivering minimally invasive treatments with incredible artistic detail.',
    'Driven by the belief that dentistry should be as comfortable as it is transformative, Dr. Srivastava focuses on long-term oral health balanced with natural aesthetics. Whether performing precision endodontic procedures or crafting a subtle smile enhancement, he remains dedicated to providing transparent, state-of-the-art care tailored to every individual. Patients trust Dr. Srivastava not only for his outstanding credentials, but for his genuine commitment to protecting what nature gave them.',
  ],
};

// Verbatim Google reviews. Where a review mentioned another clinic or another
// clinician, only the portion about Dr. Akshat is quoted, with "…" marking the cut.
export const reviews = [
  {
    name: 'Tanmay Singh',
    text: 'Had my root canal done from Dr Akshat...he explained me the whole procedure and did a painless treatment. He was always ready to answer my all the questions and cleared my all inhibitions for the procedure. I will recommend … Dr Akshat to everyone.',
    tag: 'Root canal',
  },
  {
    name: 'geeta yadav',
    text: 'I am very happy that I consulted Dr Akshat. He listened to my problems patiently. Never pushed me into taking any medicines or surgical process done. He was extremely cooperative and humble over the consultation. I would recommend him for any dental issues. I tip my hat to you, Sir.',
    tag: 'Consultation',
  },
  {
    name: 'Aditi mukherjee',
    text: 'Had my root canal done from Dr Akshat and it was totally painless. He explained me the whole procedure and always ready to answer my all the questions and cleared all my doubts related with the procedure. …',
    tag: 'Root canal',
  },
  {
    name: 'SUNIL RAWAT',
    text: 'Had a treatment with Dr. Akshat. He is very cooperative and excellent in work. Heard about the most paining situation by friends but Dr. Akshat gives very comfortable treatment.',
    tag: 'Treatment',
  },
  {
    name: 'Angita Gupta',
    text: 'Akshat Srivastava He is awesome doctor . Always available for the patient and he is very particular about his appointment and patient too . Best part is the man who make my teeth and up& running. He is safe my money with offering good deal about teeth and 10k I have done RCT , extraction , polishing , cleaning . Now I m healthy with teeth and there is no pain in my teeth now . Thank u Doctor Akshat keep up good work and keep rocking . Best wishes',
    tag: 'RCT, extraction, cleaning',
  },
  {
    name: 'Abhishek Sharma',
    text: 'Great place. Been personally visiting regularly and Dr. Akshat has been a splendid person working on my teeth.',
    tag: 'Regular care',
  },
  {
    name: 'Analytics Madhawks',
    text: 'Very good experience got my RCT done will strongly recommend Dr Akshat.',
    tag: 'Root canal',
  },
];

export const treatments = [
  {
    slug: 'root-canal-treatment',
    name: 'Root Canal Treatment',
    short: 'Single-sitting and laser-assisted root canals, performed by a specialist endodontist.',
    image: 'operatory',
    lead: 'Root canal treatment is Dr. Akshat’s speciality. As an MDS endodontist, he focuses on removing infection while saving as much of your natural tooth as possible, under effective local anaesthesia so the procedure feels comparable to a routine filling.',
    when: [
      'Lingering sensitivity to hot or cold',
      'Throbbing or spontaneous toothache, especially at night',
      'Swelling or a pimple-like bump on the gum',
      'A deep cavity, crack or old filling that has reached the nerve',
    ],
    steps: [
      ['Diagnosis', 'Clinical examination and X-rays to understand the tooth’s anatomy and the extent of infection.'],
      ['Comfortable numbing', 'Local anaesthesia, given slowly, so you stay comfortable throughout.'],
      ['Cleaning & disinfection', 'The infected pulp is removed and the canals are shaped and disinfected; laser disinfection is used where it adds benefit.'],
      ['Sealing & restoring', 'Canals are sealed, and the tooth is rebuilt, often followed by a crown to protect it long term.'],
    ],
    notes: 'Many root canals can be completed in a single sitting. Teeth with severe infection or complex anatomy may need a second visit; Dr. Akshat will tell you upfront.',
  },
  {
    slug: 'smile-design-veneers',
    name: 'Smile Design & Veneers',
    short: 'Planned smile makeovers with veneers and bonding, designed around your face.',
    image: 'detail',
    lead: 'A good smile makeover should look like you on your best day, not like someone else’s teeth. Smile design starts with your facial proportions, lip line and expectations, and plans changes that are subtle, balanced and conservative.',
    when: [
      'Chipped, worn or uneven teeth',
      'Gaps between front teeth',
      'Discolouration that whitening cannot fix',
      'Teeth that look too small, short or irregular',
    ],
    steps: [
      ['Smile analysis', 'Photographs and a detailed discussion of what you would like to change and what you would like to keep.'],
      ['Digital plan & preview', 'A plan for shape, length and shade, with a preview where possible before any tooth is touched.'],
      ['Minimal preparation', 'Veneers or composite bonding, with as little enamel removal as the plan allows.'],
      ['Finishing', 'Fine adjustments to bite, contour and polish so the result feels natural.'],
    ],
    notes: 'Not every smile needs veneers. Often whitening, bonding or aligners achieve the goal with less treatment, and you will be told so.',
  },
  {
    slug: 'laser-dentistry',
    name: 'Laser Dentistry',
    short: 'Minimally invasive laser care for gums, canals and sensitivity.',
    image: 'laser',
    lead: 'Dr. Akshat holds an international Fellowship in Laser and Aesthetic Dentistry from ILAMED, affiliated with the University of Greifswald, Germany. Dental lasers allow precise, gentle treatment of soft tissue, often with less bleeding and quicker healing.',
    when: [
      'Gum contouring for a “gummy” or uneven smile',
      'Disinfection during root canal treatment',
      'Treating sensitive teeth',
      'Minor soft-tissue procedures and ulcers',
    ],
    steps: [
      ['Assessment', 'Confirming that a laser is the right tool for your situation; sometimes conventional methods are better.'],
      ['Preparation', 'Protective eyewear and, where needed, local anaesthesia.'],
      ['Laser treatment', 'Precise, controlled treatment of the target tissue.'],
      ['Aftercare', 'Simple instructions; most patients return to normal routine the same day.'],
    ],
    notes: 'Lasers are an addition to good dentistry, not a replacement for it. They are used where they genuinely improve comfort or outcome.',
  },
  {
    slug: 'teeth-whitening',
    name: 'Teeth Whitening',
    short: 'Professional in-clinic whitening, with sensitivity kept in check.',
    image: 'reception',
    lead: 'Professional whitening safely lifts stains from coffee, tea, smoking and age. Unlike over-the-counter products, it is supervised, protects your gums, and is planned around any existing fillings or crowns.',
    when: [
      'Yellowing or dullness from food, drinks or tobacco',
      'Before an event or a smile makeover',
      'Uneven shade after orthodontic treatment',
    ],
    steps: [
      ['Check-up & cleaning', 'Whitening works best on healthy, clean teeth; cavities and gum issues are addressed first.'],
      ['Shade record', 'Your starting shade is recorded so you can see the change.'],
      ['Whitening session', 'Gums are protected and a professional whitening gel is applied in the chair.'],
      ['Maintenance plan', 'Advice and, if suitable, take-home trays to maintain the result.'],
    ],
    notes: 'Whitening does not change the colour of crowns, veneers or fillings. Temporary sensitivity is common and settles within a day or two.',
  },
  {
    slug: 'crowns-bridges',
    name: 'Crowns & Bridges',
    short: 'Metal-free ceramic crowns and bridges that protect and replace teeth.',
    image: 'operatory',
    lead: 'A crown protects a weakened tooth, such as one that has had a root canal or a large filling, while a bridge replaces a missing tooth by anchoring to the teeth on either side. Modern ceramics match the colour and translucency of natural enamel.',
    when: [
      'After root canal treatment on back teeth',
      'Cracked, broken or heavily filled teeth',
      'One or two missing teeth with healthy neighbours',
    ],
    steps: [
      ['Preparation', 'The tooth is shaped conservatively under local anaesthesia.'],
      ['Impressions', 'Accurate impressions or scans are taken and a shade is selected.'],
      ['Temporary', 'A temporary crown protects the tooth while yours is made.'],
      ['Fitting', 'The final crown or bridge is checked for fit, bite and appearance, then cemented.'],
    ],
    notes: 'Options include zirconia, E-max and porcelain-fused-to-metal. You will get a clear explanation of the trade-offs and costs before choosing.',
  },
  {
    slug: 'tooth-coloured-fillings',
    name: 'Tooth-Coloured Fillings',
    short: 'Conservative composite restorations that blend in.',
    image: 'detail',
    lead: 'Conservative dentistry is about repairing decay while keeping as much healthy tooth as possible. Tooth-coloured composite fillings bond to the tooth, need less drilling than older metal fillings, and are matched to your natural shade.',
    when: [
      'Cavities found at a check-up',
      'Food catching between teeth',
      'Small chips or worn edges',
      'Replacing old silver fillings',
    ],
    steps: [
      ['Diagnosis', 'Examination and X-rays to find decay early, when fillings are smallest.'],
      ['Gentle removal', 'Decay is removed with minimal loss of healthy tooth.'],
      ['Layered restoration', 'Composite is built up in layers and hardened with light.'],
      ['Polish', 'Shaped and polished to match your bite and shine.'],
    ],
    notes: 'Deep cavities close to the nerve may need protective lining or, in some cases, root canal treatment. You will always be told before any change in plan.',
  },
  {
    slug: 'dental-implants',
    name: 'Dental Implants',
    short: 'Fixed, natural-feeling replacements for missing teeth.',
    image: 'operatory',
    lead: 'An implant replaces the root of a missing tooth with a biocompatible titanium post, topped with a crown that looks and functions like a natural tooth, without cutting down neighbouring teeth.',
    when: [
      'A single missing tooth',
      'Several missing teeth or loose dentures',
      'A tooth that cannot be saved',
    ],
    steps: [
      ['Planning', 'Examination and 3D imaging to assess bone and plan placement.'],
      ['Placement', 'The implant is placed under local anaesthesia.'],
      ['Healing', 'Usually two to four months for the implant to bond with bone.'],
      ['Crown', 'A custom crown is attached to complete the tooth.'],
    ],
    notes: 'Saving your natural tooth always comes first. Where a tooth genuinely cannot be saved, an implant is often the most natural replacement.',
  },
  {
    slug: 'clear-aligners',
    name: 'Clear Aligners',
    short: 'Nearly invisible, removable straightening for crowding and gaps.',
    image: 'reception',
    lead: 'Clear aligners are a series of transparent, removable trays that move teeth gradually. They suit many adults and teenagers who want straighter teeth without visible braces.',
    when: [
      'Crowded or overlapping teeth',
      'Gaps between teeth',
      'Mild to moderate bite issues',
      'Relapse after previous braces',
    ],
    steps: [
      ['Consultation & scan', 'Assessment of suitability, photos and a digital scan.'],
      ['Treatment preview', 'A digital simulation of how your teeth are planned to move.'],
      ['Wearing aligners', 'Worn 20–22 hours a day, switching trays as directed, with periodic reviews.'],
      ['Retention', 'Retainers keep your new smile stable.'],
    ],
    notes: 'Some complex bites are better treated with fixed braces; you will get an honest recommendation.',
  },
  {
    slug: 'cleaning-scaling',
    name: 'Cleaning & Scaling',
    short: 'Professional cleaning and polishing for healthy gums.',
    image: 'reception',
    lead: 'Even with good brushing, tartar builds up where a brush cannot reach. Professional scaling and polishing removes it, helps prevent gum disease and bad breath, and is the foundation of every other treatment.',
    when: [
      'Bleeding gums when brushing',
      'Visible tartar or stains',
      'Bad breath',
      'Routinely every six months',
    ],
    steps: [
      ['Gum check', 'Assessment of gum health and any pockets around teeth.'],
      ['Scaling', 'Ultrasonic and hand instruments remove tartar above and below the gumline.'],
      ['Polishing', 'Surface stains are polished away.'],
      ['Home-care advice', 'Brushing, flossing and product recommendations suited to you.'],
    ],
    notes: 'Mild sensitivity after scaling is normal and settles quickly.',
  },
  {
    slug: 'tooth-extractions',
    name: 'Extractions & Wisdom Teeth',
    short: 'Gentle extractions, including surgical wisdom tooth removal.',
    image: 'operatory',
    lead: 'Saving teeth comes first, but sometimes removal is the healthiest option: for impacted wisdom teeth, teeth broken beyond repair, or ahead of orthodontic treatment. Extractions are planned carefully and performed gently under local anaesthesia.',
    when: [
      'Painful or impacted wisdom teeth',
      'Teeth that are severely broken or infected beyond repair',
      'Orthodontic space requirements',
    ],
    steps: [
      ['Assessment', 'X-rays to see root shape and nearby structures.'],
      ['Anaesthesia', 'Thorough numbing so you feel pressure, not pain.'],
      ['Removal', 'Simple or surgical removal, as gently as possible.'],
      ['Recovery', 'Clear aftercare instructions and follow-up if needed.'],
    ],
    notes: 'If you are anxious, tell us when booking. Time is set aside to explain each step before starting.',
  },
  {
    slug: 'kids-dentistry',
    name: 'Kids’ Dentistry',
    short: 'Calm, unhurried dental care for children.',
    image: 'reception',
    lead: 'Good early experiences shape a lifetime of dental health. Children’s visits are kept calm and unhurried, with treatment explained in words they understand.',
    when: [
      'First dental visit, ideally by age one',
      'Cavities in milk teeth',
      'Preventive sealants and fluoride',
      'Thumb-sucking or early bite concerns',
    ],
    steps: [
      ['Getting comfortable', 'A gentle introduction to the chair and instruments.'],
      ['Check-up', 'Examining teeth, gums and development.'],
      ['Prevention', 'Cleaning, fluoride and sealants where useful.'],
      ['Treatment', 'Fillings or pulp therapy for milk teeth if needed, done gently.'],
    ],
    notes: 'Milk teeth matter: they hold space for adult teeth, so cavities in them should be treated, not ignored.',
  },
];

export const faqs = [
  ['What should I expect at my first visit?', 'A conversation about your concerns, a careful examination and any X-rays needed, followed by a clear explanation of your options, timelines and costs. Nothing is started without your agreement.'],
  ['How does the online consultation fee work?', 'To confirm an online booking, the consultation fee is paid online. If you go ahead with any treatment suggested during the consultation, this fee is adjusted against your treatment cost.'],
  ['Do you accept walk-ins?', 'Yes, walk-ins are welcome. Booking online simply reserves a time with Dr. Akshat so you are seen with minimal waiting time.'],
  ['Is root canal treatment painful?', 'With modern anaesthesia and technique, most patients find a root canal similar to having a filling. Many of our patients describe their treatment as painless.'],
  ['Where can I park?', 'Free parking is available in the same complex as the clinic, AVA Court.'],
  ['What if I need to reschedule or cancel?', 'Call or WhatsApp us as early as you can and we will find a new time; your paid consultation fee carries over. If you cancel at least 24 hours before your appointment, you receive a full refund.'],
  ['How far ahead can I book online?', 'Online booking is open for the next 7 days. For an appointment further ahead, call or WhatsApp us on +91 99368 95985.'],
];
