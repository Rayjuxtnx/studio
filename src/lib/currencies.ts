
export type Currency = {
    name: string;
    code: string;
    symbol: string;
};

export type CurrencyRegion = {
    name: string;
    currencies: (Currency & { country: string })[];
};

export const currencies: CurrencyRegion[] = [
    {
        name: 'East Africa',
        currencies: [
            { country: 'Kenya', name: 'Kenyan Shilling', code: 'KES', symbol: 'KSh' },
            { country: 'Tanzania', name: 'Tanzanian Shilling', code: 'TZS', symbol: 'TSh' },
            { country: 'Uganda', name: 'Ugandan Shilling', code: 'UGX', symbol: 'USh' },
            { country: 'Rwanda', name: 'Rwandan Franc', code: 'RWF', symbol: 'RF' },
            { country: 'Burundi', name: 'Burundian Franc', code: 'BIF', symbol: 'FBu' },
            { country: 'Ethiopia', name: 'Ethiopian Birr', code: 'ETB', symbol: 'Br' },
            { country: 'Somalia', name: 'Somali Shilling', code: 'SOS', symbol: 'Sh.So.' },
            { country: 'South Sudan', name: 'South Sudanese Pound', code: 'SSP', symbol: '£ or SSP' },
        ],
    },
    {
        name: 'West Africa',
        currencies: [
            { country: 'Nigeria', name: 'Nigerian Naira', code: 'NGN', symbol: '₦' },
            { country: 'Ghana', name: 'Ghanaian Cedi', code: 'GHS', symbol: '₵' },
            { country: 'Senegal', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Côte d\'Ivoire', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Mali', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Burkina Faso', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Togo', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Benin', name: 'West African CFA Franc', code: 'XOF', symbol: 'CFA' },
            { country: 'Guinea', name: 'Guinean Franc', code: 'GNF', symbol: 'FG' },
            { country: 'Sierra Leone', name: 'Leone', code: 'SLE', symbol: 'Le' },
            { country: 'Liberia', name: 'Liberian Dollar', code: 'LRD', symbol: 'L$' },
            { country: 'Gambia', name: 'Gambian Dalasi', code: 'GMD', symbol: 'D' },
            { country: 'Cape Verde', name: 'Cape Verdean Escudo', code: 'CVE', symbol: '$ or Esc' },
        ],
    },
    {
        name: 'Central Africa',
        currencies: [
            { country: 'Cameroon', name: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'Chad', name: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'Congo-Brazzaville', name: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'Central African Republic', name: 'CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'Gabon', name: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'Equatorial Guinea', name: 'Central African CFA Franc', code: 'XAF', symbol: 'FCFA' },
            { country: 'DR Congo (Congo-Kinshasa)', name: 'Congolese Franc', code: 'CDF', symbol: 'FC' },
        ],
    },
    {
        name: 'Southern Africa',
        currencies: [
            { country: 'South Africa', name: 'South African Rand', code: 'ZAR', symbol: 'R' },
            { country: 'Zambia', name: 'Zambian Kwacha', code: 'ZMW', symbol: 'ZK' },
            { country: 'Zimbabwe', name: 'Zimbabwean Dollar (ZWL)', code: 'ZWL', symbol: 'Z$' },
            { country: 'Malawi', name: 'Malawian Kwacha', code: 'MWK', symbol: 'MK' },
            { country: 'Botswana', name: 'Botswana Pula', code: 'BWP', symbol: 'P' },
            { country: 'Namibia', name: 'Namibian Dollar', code: 'NAD', symbol: '$ or N$' },
            { country: 'Lesotho', name: 'Loti (plural: Maloti)', code: 'LSL', symbol: 'M' },
            { country: 'Eswatini', name: 'Swazi Lilangeni', code: 'SZL', symbol: 'E' },
            { country: 'Angola', name: 'Angolan Kwanza', code: 'AOA', symbol: 'Kz' },
            { country: 'Mozambique', name: 'Mozambican Metical', code: 'MZN', symbol: 'MT' },
        ],
    },
    {
        name: 'North Africa',
        currencies: [
            { country: 'Egypt', name: 'Egyptian Pound', code: 'EGP', symbol: 'E£' },
            { country: 'Morocco', name: 'Moroccan Dirham', code: 'MAD', symbol: 'DH' },
            { country: 'Algeria', name: 'Algerian Dinar', code: 'DZD', symbol: 'DA' },
            { country: 'Tunisia', name: 'Tunisian Dinar', code: 'TND', symbol: 'DT' },
            { country: 'Libya', name: 'Libyan Dinar', code: 'LYD', symbol: 'LD' },
            { country: 'Sudan', name: 'Sudanese Pound', code: 'SDG', symbol: '£ or SDG' },
        ],
    },
];
