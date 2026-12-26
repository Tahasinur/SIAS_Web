// Collected in December 2026 from the posts on https://www.facebook.com/uiusias, back to the first ones
// in September 2020. "npm run db:seed" copies them to the database; after that, edit them on /admin.
// `key` must never change, because it is how a post that was already added is recognised.
const dhaka = (day, time = '00:00') => `${day}T${time}:00+06:00`;
const reel = (id) => `https://www.facebook.com/reel/${id}`;

/** `time` is "14:15", "14:15-16:30", or null when the posts give no time. */
function event(key, day, time, title, { venue = null, speaker = null, url = null, summary }) {
  const [start, end] = time ? time.split('-') : [];
  return {
    key, category: 'event', title, summary, venue, speaker, url,
    startsAt: dhaka(day, start), endsAt: end ? dhaka(day, end) : null, allDay: !time, publishedAt: dhaka(day),
  };
}

/** `day` is null when the posts do not say when it happened. */
const post = (category) => (key, day, title, summary, url = null) =>
  ({ key, category, title, summary, url, publishedAt: day && dhaka(day) });
const announcement = post('announcement');
const achievement = post('achievement');
const video = post('video');
const guide = post('guide');
const recruitment = post('recruitment');
const specialDay = post('special_day');

const events = [
  event('tbta-sweden', '2026-12-21', '20:00', 'Think Broad, Think Abroad: Sweden', {
    venue: 'Online, Zoom', speaker: 'Sabrina Hossain Tonny, Uppsala University', url: reel('1143982681956662'),
    summary: "How to plan a Master's in Sweden: choosing a university, scholarships and teaching assistant posts, and working there afterwards. Held with CIAC.",
  }),
  event('career-fair-2026', '2026-11-25', '09:30-16:30', 'UIU National Career Fair 2026', {
    venue: 'UIU Playground',
    summary: 'More than 100 employers met students and graduates on campus. SIAS helped to spread the word at other universities.',
  }),
  event('ielts-matrix', '2026-09-29', '14:15-16:30', 'IELTS Matrix: From Beginner to PRO', {
    venue: 'Smart Auditorium, Innovation Hub (10th floor), UIU', speaker: 'Dr. Tanjeem Jannat, IELTS instructor',
    url: reel('1600664531459959'),
    summary: 'How examiners score each part of the test, the mistakes that hold a band score back, and how to prepare. Held with CIAC.',
  }),
  event('erasmus-marie-curie', '2026-09-16', '14:15-16:30', 'Road to Erasmus Mundus and Marie Curie Scholarships', {
    venue: 'UIU Multipurpose Hall', speaker: 'Md. Imran Hossain, doctoral fellow at Karolinska Institute and UIU alumnus',
    url: reel('1122553153670355'),
    summary: 'More than 500 students came to hear how to build a profile, write a statement of purpose and find full funding in Europe. Held with CIAC.',
  }),
  event('germany-roadmap', '2026-06-16', '20:00-21:30', 'Germany Higher Study Roadmap', {
    venue: 'Online, Google Meet', speaker: 'Sharik Ahamed, co-founder of 1buddy and DAAD Fellow',
    summary: 'University applications, visas, DAAD scholarships and student life in Germany. A webinar with 1buddy.',
  }),
  event('tbta-south-korea', '2026-05-19', '14:00-16:30', 'Think Broad, Think Abroad: South Korea', {
    venue: 'Room 628, UIU', speaker: 'Martin Kwon, Vice President of K-Village', url: reel('1053306167197079'),
    summary: 'The K-Star visa programme: who can apply, what it offers, and the study and career routes it opens.',
  }),
  event('green-computing', '2026-01-10', '14:30-16:00', 'Global Research Dimensions in Green Computing', {
    venue: 'Seminar Room 628, UIU', speaker: 'Dr. Md. Motaharul Islam, Professor of CSE, UIU', url: reel('846420728166532'),
    summary: 'Energy-efficient technology, sustainability, and where research in the field is heading.',
  }),
  event('tbta-canada-ubc', '2026-01-07', '14:00', 'Think Broad, Think Abroad: Canada. From UIU to UBC', {
    venue: 'Smart Auditorium (10th floor), UIU', speaker: 'Sadia Ahmmed, graduate student at the University of British Columbia',
    url: reel('2923024364558812'),
    summary: 'A UIU graduate on turning undergraduate years into a strong graduate school profile: research, statements and recommendation letters.',
  }),
  event('hci-research', '2025-10-21', '14:30', 'Designing for Futures: A Global Pathway through HCI Research', {
    venue: 'Room 126, UIU', speaker: 'Dr. Novia Nurain, BUET and University of Michigan',
    summary: 'What human-computer interaction is, and how students can find research opportunities in it around the world.',
  }),
  event('pathway-australia', '2025-08-06', '14:30', "Pathway to Australia: Master's Opportunities and Student Life", {
    venue: 'Room 126, UIU', speaker: "Sumaiya Tasnim Autry, Master's student at the University of Newcastle",
    summary: 'Applying to Australian universities, scholarships and visas, and settling into student life there.',
  }),
  event('education-summit-2025', '2025-01-14', '14:15-16:30', 'International Education Summit 2025', {
    venue: 'Auditorium, Innovation Hub (10th floor), UIU', speaker: 'Don Sumdany, Don Sumdany Facilitation & Consultancy',
    summary: 'A keynote, a panel of exchange students and professionals, and stalls from university representatives. Held with CIAC.',
  }),
  event('pte-seminar', '2024-07-09', '15:00-16:30', 'Seminar on PTE', {
    venue: 'Room 126, UIU', speaker: 'Ibrahim M. Nayeemul Karim, ACE PTE Bangladesh',
    summary: 'An introduction to the Pearson Test of English. Held with CIAC and the UIU English Language Forum.',
  }),
  event('idp-roadshow', '2024-07-07', '11:00-14:00', 'IDP Education Roadshow: Canada, USA, UK and Australia', {
    venue: 'UIU Lobby',
    summary: "University representatives advised students on Master's and PhD programmes, scholarships and fee waivers.",
  }),
  event('usa-masters-phd', '2024-06-08', '15:30', "Unlock Your Future with a Master's or PhD in the USA", {
    venue: 'Room 126, UIU', speaker: 'Intiser Rajoan Parash, Software Engineer at Microsoft',
    summary: 'Why study in the USA, how to apply step by step, scholarships, and what daily life is like.',
  }),
  event('ema-symposium-2024', '2024-06-01', '20:00', 'A Road to Erasmus Mundus Joint Masters', {
    venue: 'Online, Zoom', speaker: 'Md. Imran Hossain and Tahmida Shamsuddin',
    summary: 'Part of the Erasmus Mundus Association Bangladesh symposium series: what the scholarship covers and how to win one.',
  }),
  event('ramadaneyat-2024', '2024-03-23', null, 'SIAS Ramadaneyat', {
    venue: 'UIU Canteen', summary: 'Members and the CIAC director broke their fast together.',
  }),
  event('uiu-to-adelaide', '2024-02-07', '15:00-16:30', "Successor's Story: From UIU to the University of Adelaide", {
    venue: 'Room 628, UIU', speaker: 'Afia Mukarrama Mohona and Masrur Moontamim',
    summary: 'An in-house session on studying in Australia: requirements, scholarships and the move itself.',
  }),
  event('iamremarkable', '2023-10-29', '20:00-21:30', '#IamRemarkable workshop', {
    venue: 'Online, Google Meet', speaker: 'Md Shahriar Azad Evan',
    summary: 'How to talk about your own achievements with confidence, at work and beyond. Held with Awareness 360.',
  }),
  event('erasmus-webinar-2023', '2023-06-24', '20:00', "A Road to Erasmus Mundus Master's Degree and Erasmus+ Scholarship", {
    venue: 'Online, Zoom', speaker: 'Rakib Raihan and Md. Imran Hossain, Erasmus Mundus Association',
    summary: 'Two Erasmus scholars on the programme, the Erasmus Mundus Association and how to apply.',
  }),
  event('iftar-2023', '2023-04-11', null, 'SIAS Iftar 2023', { summary: 'An iftar for current members and alumni of SIAS.' }),
  event('tbta-4-1', '2023-04-01', '10:30', 'Think Broad, Think Abroad 4.1: Dream Japan', {
    venue: 'Room 126, UIU', speaker: 'Muhammad Ilias Amin, Export Japan Inc. and UIU alumnus',
    summary: 'Winning the MEXT scholarship, settling into Japanese culture, and finding work in Japan.',
  }),
  event('dream-usa-workshop', '2022-12-14', '14:00-16:30', 'Dream USA: A Study Abroad Workshop', {
    venue: 'Room 203, UIU', speaker: 'Sabiul Islam, UIU alumnus',
    summary: 'Getting into a highly ranked US university, and finding a scholarship with a low CGPA.',
  }),
  event('step-to-internationalization', '2022-11-16', '15:30-18:30', 'Step to Internationalization', {
    venue: 'UIU Multipurpose Hall', speaker: 'Sadman Sadik, trainer and content creator',
    summary: "International Students' Day with a career talk, stand-up comedy, and awards for the trimester's best members and team.",
  }),
  event('financial-planning', '2022-08-23', '14:00-16:00', 'Financial Planning for Overseas Education', {
    venue: 'Room 126, UIU', speaker: 'Standard Chartered Bank', url: 'https://fb.me/e/2HD4yImog',
    summary: 'Bankers explained how to plan and pay for a degree abroad.',
  }),
  event('erasmus-journey', '2022-08-21', '14:00', 'Erasmus Mundus Scholarship: A Journey of Achieving', {
    venue: 'UIU Multipurpose Hall', speaker: 'Md. Imran Hossain, Erasmus scholar and UIU alumnus',
    summary: 'A former SIAS vice president on winning a European scholarship. Held with CIAC.',
  }),
  event('toefl-gre', '2022-06-21', '15:00-16:00', 'Awareness session on TOEFL and GRE', {
    venue: 'Room 124, UIU', speaker: 'Anwar Naser, DP Cube Learning',
    summary: 'What the two tests ask for and how to choose a course.',
  }),
  event('tbta-6', '2022-05-22', '19:30', 'Think Broad, Think Abroad 6: Road to China', {
    venue: 'Online, Zoom', speaker: 'SM Atoar Rahman, PhD researcher in China and UIU alumnus', url: 'https://fb.me/e/2jL8a5kh0',
    summary: 'Studying and doing research in China, from a graduate who took that road.',
  }),
  event('crookston', '2022-05-10', '20:00', 'Credit transfer to the University of Minnesota Crookston', {
    venue: 'Online, Zoom',
    summary: 'An information session for CSE students: two years at UIU, then two in the USA. Organised by CIAC.',
  }),
  event('tbta-5', '2022-01-08', '15:00-16:30', 'Think Broad, Think Abroad 5: UIU to LiU Sweden', {
    venue: 'Room 126, UIU', summary: 'Study opportunities at Linköping University and the way there from UIU.',
  }),
  event('ielts-grooming', '2021-12-21', '15:00-16:30', 'IELTS Grooming Session', {
    venue: 'Room 126, UIU', speaker: 'Tamanna Maqsood, IELTS instructor',
    summary: 'Preparation advice from an instructor with a band score of 9.',
  }),
  event('foreign-education-fair', '2021-12-04', '10:00-18:00', 'UIU Foreign Education Fair 2021', {
    venue: 'UIU Campus',
    summary: 'The first in-person event SIAS and CIAC held together, with delegates from universities in several countries. Presented by Future Track Bangladesh.',
  }),
  event('students-day-2021', '2021-11-17', '20:00', "International Students' Day 2021", {
    venue: 'Online, Zoom', summary: 'An evening of performances from many cultures, organised by SIAS.',
  }),
  event('tbta-4', '2021-09-09', '19:00-21:00', 'Think Broad, Think Abroad 4: Dream Japan', {
    venue: 'Online, Zoom', summary: 'Higher study, scholarships and careers in Japan, with UIU alumni and faculty.',
  }),
  event('admission-fair-2021', '2021-09-02', '18:00-21:00', 'UIU International Admission Fair 2021', {
    venue: 'Online, Zoom', summary: 'An introduction to UIU for students from other countries. Presented by CIAC.',
  }),
  event('fpt-internship', '2021-06-04', '15:30-16:30', 'FPT University remote internship workshop', {
    venue: 'Online, Zoom', summary: 'How UIU students can intern remotely with FPT Education Global in Vietnam.',
  }),
  event('global-mobility', '2021-04-15', '15:00-16:15', 'Global Mobility: Cross-border Learning beyond the Pandemic', {
    venue: 'Online', summary: 'Internships, semesters abroad and study tours offered by FPT University, Vietnam.',
  }),
  event('tbta-3', '2021-03-14', '19:00-21:00', 'Think Broad, Think Abroad 3: Dream USA', {
    venue: 'Online, Zoom', speaker: 'Rubaba Hasan, PhD student at Pennsylvania State University',
    summary: 'A former UIU lecturer on graduate study and funding in the USA.',
  }),
  event('tbta-2', '2021-02-27', '18:00-20:00', 'Think Broad, Think Abroad 2: Dream Germany', {
    venue: 'Online, Zoom', summary: 'Higher study in Germany, with UIU alumni.',
  }),
  event('ump-mobility', '2020-12-24', '15:00', 'Mobility Program at Universiti Malaysia Pahang 2021', {
    venue: 'Online, Zoom', summary: 'How to spend an exchange semester at UMP, with memories from students who went.',
  }),
  event('self-motivation', '2020-12-14', '18:00', 'Self-motivation and the Impact of Extracurricular Activities', {
    venue: 'Online', summary: 'What clubs and activities add to a CV, and how employers see them. Held with CIAC.',
  }),
  event('business-negotiation', '2020-11-23', null, 'Communication Skills in Business Negotiation', {
    venue: 'Online', speaker: 'Kashfi Binte Ahmed, CraftCon Ltd.',
    summary: 'A webinar open to students from any university. Held with CIAC.',
  }),
  event('students-day-2020', '2020-11-17', '17:00', "International Students' Day 2020", {
    venue: 'Online, Zoom', url: 'https://fb.me/e/80PcS1mGD',
    summary: 'International students performed and shared their experiences at UIU.',
  }),
  event('stress-management', '2020-10-29', '15:30-17:00', 'Stress Management', {
    venue: 'Online', speaker: 'Tanzila Huq, counsellor',
    summary: 'A webinar on looking after your mental health during the pandemic.',
  }),
  event('english-ielts', '2020-09-24', '19:00-20:30', 'Effective English Communication and IELTS', {
    venue: 'Online, Zoom', speaker: 'Hazzaz Ahmed, CodersTrust Bangladesh',
    summary: 'Everyday communication in English and how it helps in the IELTS test.',
  }),
  event('tbta-1', '2020-09-12', null, 'Think Broad, Think Abroad 1: Journey from UIU to Toronto', {
    venue: 'Online', url: 'https://www.facebook.com/events/334687764401912/',
    summary: 'The first episode of the series, on studying in Canada.',
  }),
];

const news = [
  announcement('ciac-director-2026', null, 'Dr. Md. Kaium Hossain becomes director of CIAC',
    'SIAS welcomed the Associate Professor from the School of Business and Economics to the centre it works under.'),
  announcement('orientation-summer-2026', null, "Freshers' Orientation, Summer 2026",
    'The new general members met the committee and heard from the CIAC director.', reel('2200390114151330')),
  announcement('orientation-spring-2026', null, 'Orientation and Committee Launch, Spring 2026',
    'The new committee took office and new members were welcomed with an evening of performances.', reel('1686211502413099')),

  achievement('the-interdisciplinary-2027', null, 'UIU ranks first among private universities for interdisciplinary science',
    'Second in Bangladesh and 251 to 300 in the world, in the Times Higher Education Interdisciplinary Science Rankings 2027.'),
  achievement('qs-sustainability-2027', null, 'UIU is fifth among private universities for sustainability',
    'It is tenth in the whole country in the QS World University Rankings: Sustainability 2027.'),
  achievement('suas-2026', null, 'UART finishes fourth in the world at SUAS 2026',
    'SIAS congratulated the UIU team on its result.'),
  achievement('exchange-spring-2025', null, 'Three UIU students complete an exchange semester in Malaysia',
    'They spent Spring 2025 at Universiti Malaysia Pahang Al-Sultan Abdullah.'),
  achievement('urc-2024', null, 'UIU Mars Rover Team takes fifth place at URC 2024',
    'The University Rover Challenge finals were held in Hanksville, USA.'),
  achievement('hult-prize-2021', null, 'Team SIAS Alpha qualifies for the Hult Prize regionals',
    'Members of SIAS took part in the Dhaka Impact Summit 2021.'),

  video('beyond-campus-germany', null, 'Beyond Campus: From UIU to Germany',
    'The SIAS podcast talks to Sahid Hossain Mustakim (Ratul), a UIU graduate and blockchain olympiad gold medallist now at TU Dortmund, about grades, clubs and moving abroad.',
    reel('1715140493461280')),
  video('video-ielts-matrix', null, 'Moments from IELTS Matrix', 'Highlights of the September 2026 session.', reel('1024842657272946')),
  video('video-erasmus', null, 'Road to Erasmus Mundus and Marie Curie, highlights',
    'Scenes from the full hall in September 2026.', reel('1398218629149223')),
  video('video-football', null, 'Brazil against Argentina on the UIU Playground',
    'SIAS brought the football rivalry to campus. Brazil won.', reel('909036714999469')),
  video('video-ice-breaking', null, 'Ice-breaking session with the new members',
    'Games and introductions for the Summer 2026 recruits.', reel('1047153214392332')),
  video('video-interactive-session', null, 'Inside the Summer 2026 interactive session',
    'What the second step of recruitment looks like.', reel('1761779358150220')),
  video('video-green-computing', null, 'Global Research Dimensions in Green Computing, highlights',
    'A look back at the January 2026 session.', reel('792742740493332')),

  guide('guide-erasmus', null, 'Erasmus Mundus Scholarship: the basics',
    "A two-year Master's taught in several European countries. The scholarship covers some or all of the tuition and usually €1,000 to €1,400 a month. Benefits differ, so check the programme's own page."),
  guide('guide-daad', null, "DAAD Scholarship: a Master's in Germany",
    'Offers a monthly stipend, travel money and health insurance. Apply to the German university first, then on the DAAD portal.'),
  guide('guide-mext', null, 'MEXT Scholarship: study in Japan',
    'The Japanese government pays tuition, a stipend, airfare and housing. Applicants go through the Ministry of Education in Bangladesh and then the Embassy of Japan in Dhaka. The 2026 round has closed.'),

  recruitment('recruitment-summer-2026', '2026-07-11', 'Member recruitment, Summer 2026',
    'Applications were taken at the UIU Gallery from 11 to 15 July. Interactive sessions followed on 18 and 19 July.',
    reel('1552876999612326')),
  recruitment('recruitment-fall-2025', '2025-11-18', 'Member recruitment, Fall 2025',
    'At the UIU Gallery on 18, 19 and 23 November, and online in between.'),
  recruitment('recruitment-spring-2025', '2025-03-02', 'Member recruitment, Spring 2025', 'At the UIU Gallery from 2 to 5 March.'),
  recruitment('recruitment-summer-2024', '2024-06-04', 'Member recruitment, Summer 2024', 'At the UIU Gallery from 4 to 8 June.'),
  recruitment('recruitment-summer-2021', '2021-07-10', 'Virtual recruitment booth, Summer 2021',
    'During the pandemic SIAS met applicants on Zoom, from 10 to 13 July.'),

  specialDay('victory-day-2026', '2026-12-16', 'Victory Day', 'SIAS remembered those who won the independence of Bangladesh in 1971.'),
  specialDay('july-2026', '2026-08-05', '36 July', 'SIAS marked the anniversary of the 2024 July uprising.'),
  specialDay('mothers-day-2026', '2026-05-10', "Mother's Day", 'A thank-you to mothers everywhere.'),
  specialDay('labour-day-2026', '2026-05-01', 'Labour Day', 'SIAS honoured the work of people around the world.'),
  specialDay('independence-day-2026', '2026-03-26', 'Independence Day', 'A tribute to the freedom fighters and martyrs of 1971.'),
  specialDay('womens-day-2026', '2026-03-08', "International Women's Day", 'SIAS celebrated the women who lead its work and its community.'),
  specialDay('language-day-2026', '2026-02-21', 'International Mother Language Day', 'SIAS remembered the martyrs of the Language Movement.'),
];

export const siasPosts = [...events, ...news];
