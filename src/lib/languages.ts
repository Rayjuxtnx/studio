
export type Language = {
  name: string;
  countries: string[];
};

export type LanguageRegion = {
  name: string;
  languages: Language[];
};

export const languages: LanguageRegion[] = [
  {
    name: 'East Africa',
    languages: [
      { name: 'Swahili', countries: ['Kenya', 'Tanzania', 'Uganda', 'DRC', 'Rwanda'] },
      { name: 'English', countries: ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'South Sudan'] },
      { name: 'Amharic', countries: ['Ethiopia'] },
      { name: 'Somali', countries: ['Somalia', 'Ethiopia', 'Djibouti'] },
      { name: 'Oromo', countries: ['Ethiopia'] },
      { name: 'Kinyarwanda', countries: ['Rwanda'] },
    ],
  },
  {
    name: 'West Africa',
    languages: [
      { name: 'English', countries: ['Nigeria', 'Ghana', 'Liberia', 'Sierra Leone'] },
      { name: 'French', countries: ["Senegal", "Côte d'Ivoire", 'Mali', 'Togo', 'Benin'] },
      { name: 'Hausa', countries: ['Nigeria', 'Niger'] },
      { name: 'Yoruba', countries: ['Nigeria', 'Benin'] },
      { name: 'Igbo', countries: ['Nigeria'] },
      { name: 'Wolof', countries: ['Senegal'] },
      { name: 'Twi/Akan', countries: ['Ghana'] },
      { name: 'Fula', countries: ['Mali', 'Senegal', 'Guinea', 'Cameroon'] },
    ],
  },
  {
    name: 'Central Africa',
    languages: [
      { name: 'French', countries: ['Cameroon', 'DRC', 'Central African Republic'] },
      { name: 'Lingala', countries: ['DRC', 'Congo'] },
      { name: 'English', countries: ['Cameroon'] },
    ],
  },
  {
    name: 'Southern Africa',
    languages: [
      { name: 'English', countries: ['South Africa', 'Zimbabwe', 'Zambia', 'Namibia'] },
      { name: 'Zulu', countries: ['South Africa'] },
      { name: 'Xhosa', countries: ['South Africa'] },
      { name: 'Shona', countries: ['Zimbabwe'] },
      { name: 'Afrikaans', countries: ['South Africa', 'Namibia'] },
      { name: 'Chewa', countries: ['Malawi', 'Zambia'] },
    ],
  },
  {
    name: 'North Africa',
    languages: [
      { name: 'Arabic', countries: ['Egypt', 'Sudan', 'Algeria', 'Morocco', 'Tunisia'] },
      { name: 'French', countries: ['Algeria', 'Tunisia', 'Morocco'] },
      { name: 'Tamazight/Berber', countries: ['Morocco', 'Algeria'] },
    ],
  },
];


export const mvpLanguages = [
    { name: 'English', why: 'Widely used in most African countries' },
    { name: 'Swahili', why: 'Most spoken African language in East Africa' },
    { name: 'French', why: 'Widely spoken in West, Central, and North Africa' },
    { name: 'Arabic', why: 'Key for North Africa and parts of East Sudan' },
    { name: 'Hausa', why: 'West Africa (Nigeria, Niger)' },
    { name: 'Zulu', why: 'High usage in South Africa' },
    { name: 'Xhosa', why: 'High usage in South Africa' },
    { name: 'Amharic', why: 'Important for Ethiopia' },
]
