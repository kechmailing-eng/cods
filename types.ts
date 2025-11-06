export type Language = 'en' | 'fr' | 'es' | 'de';
export type Theme = 'light' | 'dark';

export type User = {
    id: number;
    // Fix: Changed name to firstName and added lastName to match component usage.
    firstName: string;
    lastName: string;
    email: string;
    token?: string;
};

export interface PricingOption {
    key: string;
    labelKey: string;
    price: number;
    perPerson: boolean;
}

export interface Experience {
    _id: string;
    id: string;
    titleKey: string;
    descriptionKey: string;
    image: string;
    gallery: string[];
    priceKey: string;
    pricing: {
        options: PricingOption[];
    };
}

export interface Review {
    _id: string;
    id: number;
    name: string;
    rating: number;
    commentKey: string;
    image: string;
}

export interface GalleryItem {
    _id: string;
    id: number;
    src: string;
    alt: string;
    category: 'activities' | 'dining' | 'landscapes';
}

export interface Addon {
    id: 'transport' | 'lunch' | 'dinner';
    labelKey: string;
    price: number;
    perPerson: boolean;
    priceInfoKey: string;
}