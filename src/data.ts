// Content is taken from interactup.in and InteractUp's Unstop listings (checked 23 Dec 2026).
// To update the site, edit this file only.

export const LINKS = {
  whatsapp: 'https://chat.whatsapp.com/HrgxdxPQEn9DAlp4PFH6d0',
  linkedin: 'https://www.linkedin.com/company/interactup/',
  instagram: 'https://www.instagram.com/interactup/',
  enquiries: '918383848516',
  asset: 'https://interactup.in/assets',
  forms: {
    circle: 'https://forms.gle/EJ5njy2RpcLyCZdo7',
    fluency: 'https://forms.gle/SZy3e6jAoV2F4b1NA',
    branding: 'https://lnkd.in/dD9iUi76',
    nutrients: 'https://forms.gle/HPDf9FKAobU9k91t7',
    blueprint: 'https://forms.gle/HYiU5XBBmQqhFTzx6',
    theatre: 'https://forms.gle/PW6s6u4vn4RMKpxs8',
    proCity: 'https://forms.gle/VrsZXdP883nYTSEh6',
    proCorp: 'https://forms.gle/LbWEk6DzjZNLBHP2A',
  },
};

export type Track = 'voice' | 'career' | 'build' | 'people';
export const TRACKS: Record<Track, string> = {
  voice: 'Voice & stage', career: 'Skills & careers', build: 'Projects & startups', people: 'Wellbeing & world',
};

export interface Initiative { id: string; name: string; track: Track; blurb: string; link: string; cta: string }
const wa = LINKS.whatsapp, f = LINKS.forms;
export const INITIATIVES: Initiative[] = [
  { id: 'contests', name: 'Mock Interviews & Contests', track: 'voice', blurb: 'Mock interviews, national speaking competitions and peer practice across every academic stream.', link: wa, cta: 'Join on WhatsApp' },
  { id: 'fluency', name: 'Fluency & Weekend Sessions', track: 'voice', blurb: 'Weekly fluency batches, impromptu debates and interpersonal skill circles to beat stage fear.', link: f.fluency, cta: 'Fluency form' },
  { id: 'theatre', name: 'Theatre Group', track: 'voice', blurb: 'Acting, storytelling and scriptwriting collectives that build projection and presence.', link: f.theatre, cta: 'Theatre form' },
  { id: 'pros', name: 'InteractUp Professionals', track: 'career', blurb: 'Cross-industry meetups where working professionals share openings, referrals and transitions.', link: f.proCity, cta: 'City meetup form' },
  { id: 'nutrients', name: 'Mind Nutrients', track: 'career', blurb: 'Invite-only groups of 6–7 who study a topic (valuation, AI, strategy) and teach it in 10 minutes.', link: f.nutrients, cta: 'Apply for an invite' },
  { id: 'branding', name: 'LinkedIn Personal Branding', track: 'career', blurb: 'Profile optimisation, organic reach, CV reviews and collaborative visibility. Paid lifetime access.', link: f.branding, cta: 'Details' },
  { id: 'live', name: 'Live Projects', track: 'build', blurb: 'Multi-city assignments: stock, mystery and fixed-asset audits, market research, corporate collaborations.', link: wa, cta: 'Join on WhatsApp' },
  { id: 'inspire', name: 'InspireTalk (Leadership)', track: 'career', blurb: 'Speaker sessions where industry leaders, VPs and founders share what actually worked.', link: wa, cta: 'Join on WhatsApp' },
  { id: 'blueprint', name: 'Blueprint Syndicate', track: 'build', blurb: 'Builders design business models, prototype concepts and test new ideas live.', link: f.blueprint, cta: 'Pitch an idea' },
  { id: 'startup', name: 'Start-Up Group', track: 'build', blurb: 'Early-stage founders connected to funding expos, pitch arenas and business exposure.', link: f.blueprint, cta: 'Pitch an idea' },
  { id: 'circle', name: 'Connect Circle', track: 'people', blurb: 'Warm circles of 10–12 where strangers become friends and stress and isolation shrink.', link: f.circle, cta: 'Circle form' },
  { id: 'social', name: 'InteractUp Social', track: 'people', blurb: 'Social welfare drives across schools and communities for education support and civic impact.', link: wa, cta: 'Join on WhatsApp' },
  { id: 'intl', name: 'InteractUp International', track: 'people', blurb: 'Monthly international youth conferences uniting delegates across countries.', link: wa, cta: 'Join on WhatsApp' },
];

export interface Opportunity { title: string; kind: string; deadline: string; label: string; url: string; note: string }
const u = 'https://unstop.com/';
export const OPPORTUNITIES: Opportunity[] = [
  { title: 'Nexus National Hackathon — Website Reimagination', kind: 'Hackathon', deadline: '2026-12-24T23:59:00+05:30', label: 'Round 1 closes', url: u + 'hackathons/interactup-nexus-national-hackathon-interactup-1828645', note: '₹50,000 prize pool' },
  { title: 'Be a Co-Founder: India’s next social experiences brand', kind: 'Founder search', deadline: '2026-12-26T23:59:00+05:30', label: '2-minute video due', url: u + 'competitions/be-a-co-founder-strangers-meet-and-event-hosting-interactup-1825465', note: 'Followed by a screening round' },
  { title: 'Valuation Vanguard 2026 — live mentorship in financial modelling', kind: 'Mentorship', deadline: '2027-01-31T06:48:00+05:30', label: 'Registration closes', url: u + 'competitions/valuation-vanguard-2026-live-mentorship-financial-modelling-and-valuation-from-basics-to-advanced-interactu-1839496', note: 'Basics to advanced' },
  { title: 'The Great Debate: Delimitation and political representation', kind: 'Debate', deadline: '2026-12-13T13:00:00+05:30', label: 'Held', url: u + 'competitions/the-great-debate-delimitation-and-the-future-of-political-representation-interactup-1839490', note: '13 December' },
];

export const AUDIENCES = [
  { id: 'student', tab: 'Student', head: 'Walk into interviews already warmed up.', points: ['Free clubs, debates and mock interviews in every stream', 'Live projects, internships and freelancing pathways', 'CV building, interview prep and AI updates'], cta: 'Take the mic test', href: '#booth' },
  { id: 'professional', tab: 'Professional', head: 'A network that practises with you, not just adds you.', points: ['Online and offline city meetups', 'Domain circles: engineering, medicine, law, management, finance, tech', 'Referrals, projects and a saving & investment community'], cta: 'Find your circle', href: '#circles' },
  { id: 'founder', tab: 'Founder', head: 'Say your pitch out loud before an investor hears it.', points: ['Funding expos, startup summits and pitching competitions', 'Blueprint Syndicate to prototype and test ideas', 'Peers who will play the hard-nosed judge'], cta: 'Rehearse a pitch', href: '#booth' },
  { id: 'college', tab: 'College', head: 'A campus chapter your students actually turn up to.', points: ['Structured campus competitions and live projects', 'Internship pathways aligned to your calendar', 'R&D collaboration and international delegations'], cta: 'Draft a chapter proposal', href: '#colleges' },
  { id: 'brand', tab: 'Brand', head: 'Student teams on the ground in 45+ campuses.', points: ['Mystery, stock and fixed-asset audits', 'Primary market and youth research', 'Campus activations and managed case leagues'], cta: 'Build a project brief', href: '#brands' },
];

export const LADDER = [
  { id: 'booth', name: '30 seconds alone', how: 'Do one run in the mic booth on this page. Nobody is listening.' },
  { id: 'circle', name: 'One circle', how: 'Sit in a Connect Circle and say your name and one true thing.' },
  { id: 'debate', name: 'Weekend debate', how: 'Join a weekend table. Make one point, once.' },
  { id: 'jam', name: 'Just A Minute', how: 'Sixty seconds, no hesitation, no repetition.' },
  { id: 'fluency', name: 'Fluency batch', how: 'Four people and a coach, capped so you get feedback.' },
  { id: 'turncoat', name: 'Turncoat', how: 'Argue for. Then, on the bell, argue against.' },
  { id: 'press', name: 'Mock press', how: 'Take rapid questions from a room, in character.' },
  { id: 'world', name: 'International meet', how: 'Speak to delegates from other countries.' },
];

export const TOPICS = [
  'Should college attendance be optional?', 'The best advice you ignored.', 'Introduce yourself without your degree or job title.',
  'Convince me to visit your home town.', 'Is AI making us worse at thinking?', 'A failure that turned out useful.',
  'Pitch a product that removes one daily annoyance.', 'Should exams be open-book?', 'What would you fix on your campus first?',
  'Work from home or office: pick one and defend it.', 'Teach me something in thirty seconds.', 'The most overrated skill.',
  'Why should we hire you? Answer honestly.', 'If you had to delete one app for everyone.', 'Are group projects fair?', 'Describe a person who changed your mind.',
];

export const PROJECT_TYPES = [
  { id: 'mystery', name: 'Mystery audit', what: 'customer-experience and service-quality checks by trained student observers' },
  { id: 'asset', name: 'Fixed asset audit', what: 'physical asset verification, tagging and location reconciliation' },
  { id: 'stock', name: 'Stock audit', what: 'warehouse and retail physical inventory verification' },
  { id: 'research', name: 'Market & youth research', what: 'primary field surveys, retail checks and youth consumer insight' },
  { id: 'campus', name: 'Campus activation', what: 'campus outreach, product launches and brand awareness drives' },
  { id: 'league', name: 'Competition or case league', what: 'a custom corporate competition managed end to end' },
];
export const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Kolkata', 'Tier-2 / Tier-3 hubs'];
export const CHAPTER_GOALS = ['Public speaking & debate', 'Campus competitions', 'Live industry projects', 'Internship pathways', 'International delegations', 'R&D on student support'];

export const TALKS = [
  ['inspire_agam', 'Agam Agarwal', 'Inspire Talk · scaling operations'], ['inspire_rajeev', 'Rajeev Tiwari', 'Inspire Talk · leading teams'],
  ['bain_talk', 'VP, Bain & Company', 'Case interview frameworks'], ['paytm_talk', 'VP, Paytm', 'Scaling customer products'],
  ['volvo_talk', 'HR Lead, Volvo India', 'Recruitment psychology'], ['darpan_talk', 'Darpan Vashishtha', 'Careers and imposter syndrome'],
  ['cfa_talk', 'CA & CFA panel', 'Structured problem-solving'], ['orators_arena', 'The Orator’s Arena', 'Speaking tournament'],
  ['turncoat', 'Turncoat challenge', 'Switch sides mid-speech'], ['meetup_bangalore', 'Bangalore meetup', 'Professionals offline'],
] as const;

export const PEOPLE: [string, string, string | null][] = [
  ['Megha', 'President', 'megha'], ['Nayna', 'General Secretary', 'nayna'], ['Farahan', 'Core Member', 'farahan'], ['Nishita', 'Core Member', 'nishita'],
  ['Indhuja', 'Core Member', 'indhuja'], ['Deven', 'Core Member', 'deven'], ['Sai', 'Core Member', 'sai'], ['Ananya', 'Core Member', 'ananya'],
  ['Somyaditya', 'Core Member', 'somyaditya'], ['Vedika', 'Core Member', 'vedika'], ['Ankur', 'Core Member', null], ['Tauheed', 'Core Member', null],
  ['Dhruv', 'Core Member', null], ['Shreenithi', 'Core Member', null], ['Kritika', 'Founder’s Office', null], ['Nikhil', 'Core Member', 'nikhil'],
];

export const FAQ = [
  ['Is it really free?', 'Core clubs, debates and circles are free for members. Some programmes, such as LinkedIn Personal Branding, are paid; they are marked.'],
  ['I freeze when people look at me. Where do I start?', 'Start alone: one 30-second run in the mic booth on this page. Then a Connect Circle, where the group is small and nobody is scoring you.'],
  ['Can people outside India join?', 'Yes. InteractUp International hosts monthly online global meets and open speaking cohorts.'],
  ['How do colleges and companies partner?', 'Colleges can launch an official chapter. Companies can commission live projects, research and competitions. Both have a builder on this page.'],
  ['What happens to my voice recording?', 'Recordings stay in your browser’s memory and vanish when you close the page. If you switch live transcription on, your browser’s own speech service processes the audio.'],
];
