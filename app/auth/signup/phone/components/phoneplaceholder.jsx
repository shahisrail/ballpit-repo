export const getPlaceholder = (countryCode) => {
    switch (countryCode) {
        case "US": // United States
        case "CA": // Canada
            return "(000) 000-0000"; // North American format
        case "GB": // United Kingdom
            return "00000 000000"; // UK format
        case "FR": // France
            return "00 00 00 00 00"; // France format
        case "DE": // Germany
            return "000 0000000"; // Germany format
        case "IN": // India
            return "00000 00000"; // India format
        case "AU": // Australia
            return "0000 000 000"; // Australia format
        case "JP": // Japan
            return "000-0000-0000"; // Japan format
        case "CN": // China
            return "0000-0000000"; // China format
        case "IT": // Italy
            return "000 000 0000"; // Italy format
        case "BR": // Brazil
            return "(00) 00000-0000"; // Brazil format
        case "ZA": // South Africa
            return "000-000-0000"; // South Africa format
        case "RU": // Russia
            return "+7 (000) 000-00-00"; // Russia format
        case "MX": // Mexico
            return "000-000-0000"; // Mexico format
        case "KR": // South Korea
            return "000-0000-0000"; // South Korea format
        case "NG": // Nigeria
            return "000 000 0000"; // Nigeria format
        case "AR": // Argentina
            return "(00) 0000-0000"; // Argentina format
        case "ES": // Spain
            return "000 00 00 00"; // Spain format
        case "PH": // Philippines
            return "0000 000 0000"; // Philippines format
        case "PK": // Pakistan
            return "0000 000000"; // Pakistan format
        case "VN": // Vietnam
            return "000 000 0000"; // Vietnam format
        case "EG": // Egypt
            return "000 000 0000"; // Egypt format
        case "TR": // Turkey
            return "000 000 0000"; // Turkey format
        case "MY": // Malaysia
            return "000-000 0000"; // Malaysia format
        case "TH": // Thailand
            return "000 000 0000"; // Thailand format
        case "SA": // Saudi Arabia
            return "000 000 0000"; // Saudi Arabia format
        case "AE": // United Arab Emirates
            return "00 000 0000"; // UAE format
        case "KE": // Kenya
            return "000 000 000"; // Kenya format
        case "GH": // Ghana
            return "000 000 000"; // Ghana format
        case "SG": // Singapore
            return "0000 0000"; // Singapore format
        case "NZ": // New Zealand
            return "000 000 0000"; // New Zealand format
        case "TW": // Taiwan
            return "0000-000-000"; // Taiwan format
        case "ID": // Indonesia
            return "0000-000-000"; // Indonesia format
        case "CH": // Switzerland
            return "00 000 00 00"; // Switzerland format
        case "SE": // Sweden
            return "000-000 0000"; // Sweden format
        case "FI": // Finland
            return "000 0000000"; // Finland format
        case "NO": // Norway
            return "000 00 000"; // Norway format
        case "DK": // Denmark
            return "00 00 00 00"; // Denmark format
        case "BE": // Belgium
            return "000 00 00 00"; // Belgium format
        case "PL": // Poland
            return "000-000-000"; // Poland format
        case "NL": // Netherlands
            return "00 000 0000"; // Netherlands format
        case "AT": // Austria
            return "000 000 000"; // Austria format
        case "IE": // Ireland
            return "000 000 000"; // Ireland format
        case "HK": // Hong Kong
            return "0000 0000"; // Hong Kong format
        case "BD": // Bangladesh
            return "00000-000000"; // Bangladesh format
        case "LK": // Sri Lanka
            return "000-0000000"; // Sri Lanka format
        case "NP": // Nepal
            return "000-000000"; // Nepal format
        case "MM": // Myanmar
            return "00 000 000"; // Myanmar format
        case "UG": // Uganda
            return "000 000000"; // Uganda format
        case "TZ": // Tanzania
            return "000 000 000"; // Tanzania format
        case "ZM": // Zambia
            return "000 000 000"; // Zambia format
        case "ZW": // Zimbabwe
            return "000 000 000"; // Zimbabwe format
        case "IL": // Israel
            return "000-0000000"; // Israel format
        case "IR": // Iran
            return "0000-000-000"; // Iran format
        case "IQ": // Iraq
            return "000-000-0000"; // Iraq format
        case "OM": // Oman
            return "0000 0000"; // Oman format
        case "QA": // Qatar
            return "0000 0000"; // Qatar format
        case "KW": // Kuwait
            return "0000 0000"; // Kuwait format
        case "BH": // Bahrain
            return "0000 0000"; // Bahrain format
        case "JO": // Jordan
            return "0000 0000"; // Jordan format
        case "LB": // Lebanon
            return "00 000 000"; // Lebanon format
        case "SY": // Syria
            return "000 000 000"; // Syria format
        case "YE": // Yemen
            return "000 000 000"; // Yemen format
        default:
            return "Enter phone number"; // Default placeholder
    }
};