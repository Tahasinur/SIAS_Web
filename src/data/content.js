// Text and pictures that are edited by hand. Everything else comes from the API.
const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=70`;

export const CIAC = 'https://ciac.uiu.ac.bd';
export const ALUMNI_PORTAL = 'https://alumni.uiu.ac.bd';
export const FACEBOOK = 'https://www.facebook.com/uiusias';

export const scholarships = [
  {
    slug: 'erasmus-mundus',
    title: 'Erasmus Mundus Joint Masters',
    description: "Funded Master's in Europe covering tuition, travel, and living costs.",
    fullDetails:
      'The Erasmus Mundus Joint Masters is a prestigious program that offers full funding for students to study in top universities across Europe. It covers tuition, travel, and living costs, and is open to students worldwide.',
    location: 'Europe',
    level: "Master's",
    image: photo('1503917988258-f87a78e3c995'),
  },
  {
    slug: 'fulbright',
    title: 'Fulbright Scholarship',
    description: "Fully funded Master's and PhD programs in the USA.",
    fullDetails:
      "The Fulbright Scholarship program provides full funding for international students to pursue Master's and PhD programs in the USA. It promotes mutual understanding and cultural exchange between countries.",
    location: 'USA',
    level: "Master's & PhD",
    image: photo('1496442226666-8d4d0e62e6e9'),
  },
  {
    slug: 'daad',
    title: 'DAAD Scholarships',
    description: "German government scholarships for Master's and PhD programs.",
    fullDetails:
      "The DAAD Scholarship program is a German government initiative to support international students pursuing Master's and PhD programs in Germany. It includes funding for tuition, travel, and living expenses.",
    location: 'Germany',
    level: "Master's & PhD",
    image: photo('1560969184-10fe8719e047'),
  },
  {
    slug: 'chevening',
    title: 'Chevening Scholarship',
    description: "UK Government scholarships for Master's programs.",
    fullDetails:
      "Chevening Scholarships offer full funding to international students for one-year Master's programs at UK universities. They are awarded based on leadership potential and academic excellence.",
    location: 'UK',
    level: "Master's",
    image: photo('1486299267070-83823f5448dd'),
  },
  {
    slug: 'rhodes',
    title: 'Rhodes Scholarship',
    description: 'Full funding for graduate studies at Oxford University.',
    fullDetails:
      'The Rhodes Scholarship is one of the most prestigious international awards, providing full funding for graduate studies at Oxford University. It is awarded to exceptional students based on academic excellence, leadership, and character.',
    location: 'UK',
    level: 'Graduate',
    image: photo('1513635269975-59663e0ac1ad'),
  },
];

export const programmes = [
  {
    title: 'Exchange programme',
    description: 'Spend one or two semesters at a partner university abroad and bring the credits back to UIU.',
    url: `${CIAC}/go-abroad/exchange`,
    image: photo('1596422846543-75c6fc197f07'),
  },
  {
    title: '2 + 2 programme',
    description: 'Study two years at UIU and two at a partner university, and graduate with a foreign degree.',
    url: `${CIAC}/go-abroad/2-plus-2`,
    image: photo('1541339907198-e08756dedf3f'),
  },
];

// Figures published by CIAC at https://ciac.uiu.ac.bd/partners
export const reach = [
  { value: '37', label: 'Partner universities' },
  { value: '15', label: 'Countries' },
  { value: '21', label: 'Partner organisations' },
];

// Add a `link` (route path) to an entry once its page exists; until then it shows "Coming soon".
export const resources = [
  {
    title: 'Scholarship Application Guide',
    description: 'Step-by-step instructions for applying to global scholarships.',
  },
  {
    title: 'Resume & Cover Letter Templates',
    description: 'Professional templates to boost your job and scholarship applications.',
  },
  {
    title: 'Interview Preparation Kit',
    description: 'Get ready for scholarship and job interviews with expert tips and sample questions.',
  },
];

export const universityTools = [
  {
    title: 'CGPA Calculator',
    description: 'Access your courses, results, and academic services.',
    url: 'https://studentportal.uiu.ac.bd',
  },
  {
    title: 'Question Bank',
    description: 'Explore thousands of books, journals, and online research materials.',
    url: 'https://library.uiu.ac.bd',
  },
  {
    title: 'Career Services',
    description: 'Get career counseling, job postings, and internship support.',
    url: 'https://career.uiu.ac.bd',
  },
];

// Photos are in public/people, named after the person: "Md. Imran Hossain" -> md-imran-hossain.webp
const person = (name, role) => ({
  name,
  role,
  image: `/people/${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.webp`,
});

const department = (title, head, deputy, ...executives) => ({
  title,
  people: [
    { ...head, role: 'Head' },
    { ...deputy, role: 'Deputy Head' },
    ...executives.map((executive) => ({ ...executive, role: 'Executive' })),
  ],
});

export const advisors = [
  person('Shadarjan Muna'),
  person('Md. Imran Hossain'),
  person('S.M. Aufi Islam'),
  person('Afia Mukarrama Mohona'),
  person('Tahsin Jahid'),
  person('Md Junaed'),
  person('Asma Binte Islam Arfi'),
  person('Wasimul Karim Tayeb'),
];

// The moderator is not listed here: the About page shows whoever CIAC names as its director.
export const committee = {
  term: 'Spring 2026 to Fall 2026',
  panels: [
    {
      title: 'President and vice president',
      people: [person('Md Rohan', 'President'), person('Junayed Jawad Ahmad', 'Vice President')],
    },
    {
      title: 'Secretaries and treasurer',
      people: [
        person('Md. Hasan Hafizur Rahman Sadik', 'General Secretary'),
        person('Himel Akon', 'Assistant General Secretary'),
        person('Md. Tahasinur Rahman', 'Joint Secretary'),
        person('Md. Shahriar Morshed', 'Organizing Secretary'),
        person('HM Sadia', 'Organizational Secretary'),
        person('Md. Mehedi Hasan Nahid', 'Treasurer'),
      ],
    },
    department(
      'Human Resources',
      person('Mumtahina Rahman Tushi'),
      person('Shamsiya Nasrin Chyti'),
      person('Faria Ahmed Efty'),
      person('Rahul Sarker'),
      person('Mahmuda Jahan Salma'),
    ),
    department(
      'Marketing',
      person('Md Arman'),
      person('Mariya Jahan'),
      person('Shadman Zarif Tasin'),
      person('Tashi Tsheyang'),
      person('Md. Rejuyanul Islam'),
    ),
    department(
      'Public Relations',
      person('Md. Muiz-Al-Jami'),
      person('Sumaiya Sadika'),
      person('Fariha Mubassira Rifa'),
      person('SM. Ridwan'),
      person('Tasfiah Jahid'),
    ),
    department(
      'Event Management',
      person('Md Shanto Molla'),
      person('Md. Takhlid Anjum Anuvab'),
      person('Adnan Al Sami'),
      person('Jaynabunnesa Rumi'),
      person('Ahasanul Karim Abir'),
    ),
    department(
      'Global Wing',
      { name: 'Onika Tahmim Subha' }, // no photo yet
      person('K.M. Redwan Sakib'),
      person('Nahiyan Afroz'),
      person('Akik Salim'),
      person('Rayta Binta Zia'),
    ),
  ],
};

export const founders = [person('S.M. Aufi Islam'), person('Shadarjan Muna'), person('Md. Jawwadul Islam')];

export const notableAlumni = [
  { name: 'Shamsul Huda', role: 'Former President' },
  { name: 'Niaj Ahmed', role: 'Former Secretary' },
  { name: 'Nusrat Jahan', role: 'Former Secretary' },
];

export const featuredEvents = [
  {
    title: 'Global Education Fair',
    description: 'An event that connects students with top universities around the world for study opportunities.',
  },
  {
    title: 'International Networking Night',
    description: 'A networking event for students to meet global academic and industry leaders.',
  },
  {
    title: 'Cultural Exchange Program',
    description: 'Promotes cultural understanding and builds global friendships through student exchange initiatives.',
  },
];
