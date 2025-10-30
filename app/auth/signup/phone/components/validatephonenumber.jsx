export const validatePhoneNumber = (phone, country) => {
    const digits = phone.replace(/\D/g, ""); // Remove non-numeric characters
    switch (country.code) {
        case "US": // United States
        case "CA": // Canada
            return digits.length === 10; // US/Canada: 10 digits
        case "GB": // United Kingdom
            return digits.length === 10; // UK: 10 digits
        case "FR": // France
            return digits.length === 9; // France: 9 digits
        case "DE": // Germany
            return digits.length >= 7 && digits.length <= 11; // Germany: 7-11 digits
        case "AU": // Australia
            return digits.length === 9; // Australia: 9 digits
        case "IN": // India
            return digits.length === 10; // India: 10 digits
        case "JP": // Japan
            return digits.length === 10; // Japan: 10 digits
        case "CN": // China
            return digits.length === 11; // China: 11 digits
        case "IT": // Italy
            return digits.length === 10; // Italy: 10 digits
        case "BR": // Brazil
            return digits.length === 11; // Brazil: 11 digits
        case "ZA": // South Africa
            return digits.length === 10; // South Africa: 10 digits
        case "MX": // Mexico
            return digits.length === 10; // Mexico: 10 digits
        case "KR": // South Korea
            return digits.length === 10 || digits.length === 11; // South Korea: 10-11 digits
        case "RU": // Russia
            return digits.length === 10; // Russia: 10 digits
        case "NG": // Nigeria
            return digits.length === 10; // Nigeria: 10 digits
        case "ES": // Spain
            return digits.length === 9; // Spain: 9 digits
        case "PH": // Philippines
            return digits.length === 10; // Philippines: 10 digits
        case "PK": // Pakistan
            return digits.length === 10; // Pakistan: 10 digits
        case "VN": // Vietnam
            return digits.length === 9 || digits.length === 10; // Vietnam: 9-10 digits
        case "EG": // Egypt
            return digits.length === 10; // Egypt: 10 digits
        case "TR": // Turkey
            return digits.length === 10; // Turkey: 10 digits
        case "MY": // Malaysia
            return digits.length === 9 || digits.length === 10; // Malaysia: 9-10 digits
        case "TH": // Thailand
            return digits.length === 9 || digits.length === 10; // Thailand: 9-10 digits
        case "SA": // Saudi Arabia
            return digits.length === 9; // Saudi Arabia: 9 digits
        case "AE": // United Arab Emirates
            return digits.length === 9; // UAE: 9 digits
        case "KE": // Kenya
            return digits.length === 9; // Kenya: 9 digits
        case "GH": // Ghana
            return digits.length === 9; // Ghana: 9 digits
        default:
            // Default validation: Allow phone numbers with at least 8 digits
            return digits.length >= 8;
    }
};