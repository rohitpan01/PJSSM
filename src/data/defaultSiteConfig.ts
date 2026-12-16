import { SiteConfig } from '../types/site';

export const THEME_PRESETS = [
  {
    id: 'pjssm-classic',
    name: 'Saffron & Royal Indigo (Default)',
    primaryColor: '#1E1B4B',
    accentColor: '#D97706',
    creamColor: '#FFFBF2',
  },
  {
    id: 'heritage-crimson',
    name: 'Heritage Terracotta & Parchment',
    primaryColor: '#292524',
    accentColor: '#B45309',
    creamColor: '#FBF9F5',
  },
  {
    id: 'forest-ivory',
    name: 'Vidya Forest & Ivory',
    primaryColor: '#14332B',
    accentColor: '#C27803',
    creamColor: '#FAF9F5',
  },
  {
    id: 'slate-gold',
    name: 'Scholar Slate & Amber',
    primaryColor: '#0F172A',
    accentColor: '#CA8A04',
    creamColor: '#FEFDFB',
  },
];

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  version: 1,
  theme: {
    presetId: 'pjssm-classic',
    primaryColor: '#1E1B4B',
    accentColor: '#D97706',
    creamColor: '#FFFBF2',
  },
  visibility: {
    about: true,
    academics: true,
    magazine: true,
    events: true,
    gallery: true,
    notices: true,
  },
  identity: {
    schoolName: 'PADMAWATI JAIN SARASWATI SHISHU MANDIR (PJSSM)',
    shortName: 'PJSSM Noamundi',
    address: 'No. 248, Mahudi Bazar, Noamundi, Jharkhand – 833218',
    udiseBadge: 'Since 2000 | UDISE 20171700707 | Noamundi 833218',
    classesLabel: 'Classes 1–10',
    establishedYear: '2000',
    udiseCode: '20171700707',
    phone: '+91 94311 00248',
    email: 'office@pjssmnoamundi.edu.in',
    officeHours: 'Monday – Saturday · 7:30 AM – 1:30 PM',
    principalMessageAttribution: 'Acharya & Management Committee · Mahudi Bazar, Noamundi',
    logo: {
      source: 'default',
      value: '',
      alt: 'Padmawati Jain Saraswati Shishu Mandir Emblem',
      caption: 'PJSSM School Crest',
      fit: 'contain',
    },
  },
  hero: {
    kicker: 'Since 2000 · UDISE 20171700707 · Noamundi 833218',
    headline: 'Where Culture Meets Academic Excellence',
    intro:
      'Rooted in the educational heritage of Mahudi Bazar, Noamundi, Padmawati Jain Saraswati Shishu Mandir nurtures curious minds across Classes 1–10 with disciplined scholarship, moral values, and community warmth.',
    featuredCardTitle: 'School Life at PJSSM',
    featuredCardSubtitle: 'Interactive classrooms, guided mentorship, and daily morning sanskar in Noamundi.',
    featuredImage: {
      source: 'default',
      value: '/src/assets/images/about_campus_1797365107479.jpg',
      alt: 'Students and teacher in a sunlit PJSSM classroom',
      caption: 'Focused classroom mentorship and library reading at PJSSM Noamundi',
      fit: 'cover',
    },
  },
  about: {
    sectionKicker: 'Our Heritage & Mission',
    heading: 'Shaping Thoughtful Citizens Since 2000',
    missionParagraphOne:
      'Established in the year 2000 at No. 248, Mahudi Bazar, Noamundi, Padmawati Jain Saraswati Shishu Mandir (PJSSM) was founded with a clear conviction: strong foundational academics and Indian cultural rootedness strengthen one another.',
    missionParagraphTwo:
      'Across Classes 1 to 10, our acharyas cultivate bilingual fluency, mathematical clarity, scientific inquiry, and everyday humility—preparing students of West Singhbhum to excel in board examinations and contribute meaningfully to society.',
    pullQuote:
      '“True vidya awakens both the intellect to question and the character to serve with grace.”',
    campusImage: {
      source: 'default',
      value: '/src/assets/images/event_science_fair_1797365107169.jpg',
      alt: 'PJSSM students demonstrating a solar water purification science project',
      caption: 'Hands-on scientific curiosity during the annual PJSSM academic exhibition',
      fit: 'cover',
    },
  },
  academics: {
    sectionKicker: 'Academic Curriculum · Classes 1–10',
    heading: 'Structured Progression From Foundation to Board Mastery',
    subtitle:
      'Every stage balances conceptual depth, laboratory practice, language arts, and cultural assemblies.',
    wings: [
      {
        id: 'wing-primary',
        indexLabel: '01.',
        title: 'Primary Wing',
        classesRange: 'Classes 1 – 5',
        description:
          'Activity-led literacy in Hindi and English, foundational numeracy, environmental awareness, handwriting discipline, and storytelling rooted in local heritage.',
        subjectsHighlight: 'Languages · Mathematics · EVS · Art & Sanskar',
      },
      {
        id: 'wing-middle',
        indexLabel: '02.',
        title: 'Middle Wing',
        classesRange: 'Classes 6 – 8',
        description:
          'Analytical reasoning across mathematics and integrated sciences, Sanskrit & social history, computer literacy, and guided science project workshops.',
        subjectsHighlight: 'Science · Mathematics · Social Studies · Computer Basics',
      },
      {
        id: 'wing-secondary',
        indexLabel: '03.',
        title: 'Secondary Wing',
        classesRange: 'Classes 9 – 10',
        description:
          'Focused JAC/Board readiness with regular mock evaluations, practical laboratory records, doubt-clearing tutorials, and career orientation.',
        subjectsHighlight: 'Physics · Chemistry · Biology · Mathematics · Humanities',
      },
    ],
  },
  magazine: {
    kicker: "Scholar's Voice · Annual Literary & Academic Journal",
    title: 'Jyoti & Pragya — Volume XXVI',
    issueLabel: 'Annual Edition · Academic Session 2026',
    editorNote: 'Compiled by the PJSSM Editorial Board & Student Literary Council',
    summary:
      'Featuring student essays on sustainable mining-town ecology in Noamundi, bilingual poetry, mathematical puzzles, and reflections from alumni and acharyas.',
    fullEditorial:
      "Every spring at Padmawati Jain Saraswati Shishu Mandir, Scholar's Voice gathers the clearest questions, stories, and artwork from our classrooms in Mahudi Bazar. Across Classes 1 through 10, students write not to repeat textbooks, but to observe the hills of West Singhbhum, the rhythm of morning prayers, and the quiet persistence of teachers who stay past the final bell.\n\nIn this twenty-sixth volume, middle-school contributors examine rainwater harvesting and solar purification for local households, while secondary scholars share personal essays on balancing board preparation with music, sports, and community service.\n\nWe invite parents, alumni, and well-wishers to read through these pages and celebrate the thoughtful young voices growing within our campus.",
    coverImage: {
      source: 'default',
      value: '/src/assets/images/magazine_cover_1797365103964.jpg',
      alt: "Scholar's Voice magazine cover illustration featuring an illuminated book and brass diya",
      caption: 'Volume XXVI Cover Illustration — Vidya & Deep',
      fit: 'cover',
    },
    attachments: [],
  },
  eventsSection: {
    sectionKicker: 'Life at PJSSM',
    heading: 'Programs, Celebrations & Campus Moments',
    subtitle:
      'Beyond daily lessons, sports grounds, cultural festivals, and exhibitions build confidence and camaraderie.',
    items: [
      {
        id: 'event-sports-day',
        title: 'Victory Laughs at Sports Day',
        dateLabel: 'Annual Athletic Meet · Winter Term',
        category: 'Athletics & House Spirit',
        summary:
          'Track relays, kho-kho, kabaddi, and shared laughter across all four student houses on the PJSSM grounds.',
        fullStory:
          'Our Annual Athletic Meet brought together students from Classes 1 to 10 in a vibrant celebration of sportsmanship and teamwork. Following brisk morning march-past drills, relay teams raced across marked grass lanes while classmates cheered from every corner of the ground.\n\nTrue to PJSSM spirit, the brightest highlight was not merely the medal podium, but the camaraderie shared after the final whistle—captured in spontaneous Victory Laughs among house captains and runners alike.',
        image: {
          source: 'default',
          value: '/src/assets/images/event_sports_day_1797365105672.jpg',
          alt: 'Students laughing together in sports house jerseys on Sports Day',
          caption: 'Post-relay camaraderie during the PJSSM Annual Sports Day',
          fit: 'cover',
        },
        attachments: [],
      },
      {
        id: 'event-science-fair',
        title: 'Noamundi Young Innovators Science Fair',
        dateLabel: 'Academic Exhibition · Autumn Term',
        category: 'Science & Inquiry',
        summary:
          'Student-built solar water purifiers, geometric demonstrations, and interactive charts presented to visiting parents.',
        fullStory:
          'Students from Classes 6 to 10 transformed the assembly hall into an interactive science gallery, demonstrating working models of solar-powered water filtration, soil conservation in plateau regions, and foundational physics principles.\n\nParents and visiting educators engaged directly with young presenters as they explained their hypotheses, circuit diagrams, and practical community applications.',
        image: {
          source: 'default',
          value: '/src/assets/images/event_science_fair_1797365107169.jpg',
          alt: 'Students presenting a solar-powered water purifier model',
          caption: 'Middle and secondary teams presenting clean-energy prototypes',
          fit: 'cover',
        },
        attachments: [],
      },
      {
        id: 'event-classroom-mentor',
        title: 'Saraswati Vandana & Reading Circles',
        dateLabel: 'Weekly Cultural & Library Program',
        category: 'Culture & Literacy',
        summary:
          'Guided library reading circles, Sanskrit shloka recitation, and peer storytelling sessions for Classes 1–10.',
        fullStory:
          'Every week, dedicated reading circles pair faculty mentors with small student cohorts to explore biographies, Hindi and English literature, and foundational moral tales.\n\nPaired with morning Saraswati Vandana and cultural assemblies, these sessions foster poised public speaking and thoughtful listening across all age groups.',
        image: {
          source: 'default',
          value: '/src/assets/images/about_campus_1797365107479.jpg',
          alt: 'Teacher guiding students inside the PJSSM classroom library',
          caption: 'Guided reading and classroom mentorship',
          fit: 'cover',
        },
        attachments: [],
      },
    ],
  },
  gallerySection: {
    sectionKicker: 'Campus Photo Archive',
    heading: 'Glimpses of Everyday Learning',
    subtitle:
      'Curated moments from classrooms, laboratories, and playgrounds across Noamundi.',
    items: [
      {
        id: 'gal-1',
        title: 'Classroom Mentorship & Library',
        dateLabel: 'Academic Block · Mahudi Bazar',
        image: {
          source: 'default',
          value: '/src/assets/images/about_campus_1797365107479.jpg',
          alt: 'Teacher guiding students at wooden desks with bookshelves behind',
          caption: 'Interactive guidance in the senior classroom',
          fit: 'cover',
        },
      },
      {
        id: 'gal-2',
        title: 'Victory Laughs at Sports Day',
        dateLabel: 'Annual Athletics · PJSSM Ground',
        image: {
          source: 'default',
          value: '/src/assets/images/event_sports_day_1797365105672.jpg',
          alt: 'House teams smiling together after relay race',
          caption: 'House camaraderie on the sports field',
          fit: 'cover',
        },
      },
      {
        id: 'gal-3',
        title: 'Solar Water Purification Showcase',
        dateLabel: 'Science Exhibition Hall',
        image: {
          source: 'default',
          value: '/src/assets/images/event_science_fair_1797365107169.jpg',
          alt: 'Students presenting science fair model',
          caption: 'Student-led scientific demonstration',
          fit: 'cover',
        },
      },
    ],
  },
  noticesSection: {
    sectionKicker: 'Official Notice Board & Downloads',
    heading: 'Circulars, Schedules & School Documents',
    subtitle:
      'Stay updated on admissions, examination timetables, holiday calendars, and official school circulars.',
    items: [
      {
        id: 'notice-1',
        title: 'Admissions Open for Classes 1–9 (New Academic Session)',
        category: 'Admissions',
        date: '10 Dec 2026',
        pinned: true,
        description:
          'Registration forms for Classes 1 through 9 are available at the Mahudi Bazar school office between 8:00 AM and 1:00 PM. Parents are requested to bring birth certificate, previous progress card, and two passport photographs.',
        attachments: [],
      },
      {
        id: 'notice-2',
        title: 'Pre-Board & Annual Examination Timetable Released',
        category: 'Exams',
        date: '04 Dec 2026',
        pinned: false,
        description:
          'Practical assessments for Class 10 and written evaluation schedules for Classes 1–9 have been finalized. Students must report 20 minutes prior to the morning bell in neat school uniform.',
        attachments: [],
      },
      {
        id: 'notice-3',
        title: 'Winter Timing & Morning Assembly Circular',
        category: 'Circulars',
        date: '25 Nov 2026',
        pinned: false,
        description:
          'In view of morning mist in Noamundi, school assembly begins at 8:00 AM sharp until February. Full navy winter sweaters and blazers are mandatory for all classes.',
        attachments: [],
      },
      {
        id: 'notice-4',
        title: 'Winter Vacation & Republic Day Rehearsal Schedule',
        category: 'Holidays',
        date: '18 Nov 2026',
        pinned: false,
        description:
          'Winter recess dates and voluntary cultural/march-past rehearsal dates for house captains have been published on the campus notice board.',
        attachments: [],
      },
    ],
  },
  footer: {
    tagline:
      'Dedicated to value-based scholarship, cultural rootedness, and holistic growth in Noamundi since 2000.',
    copyrightText:
      '© 2026 Padmawati Jain Saraswati Shishu Mandir (PJSSM), Noamundi. All rights reserved.',
  },
};
