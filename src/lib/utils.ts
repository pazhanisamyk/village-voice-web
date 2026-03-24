import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const setUserData = (data: any) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('userData', JSON.stringify(data));
    }
}

export const updateStoredUser = (user: any) => {
    if (typeof window !== 'undefined') {
        const existingData = getUserData();
        if (existingData) {
            const newData = { ...existingData, user: user };
            localStorage.setItem('userData', JSON.stringify(newData));
        }
    }
}

export const getUserData = () => {
    if (typeof window !== 'undefined') {
        const data = localStorage.getItem('userData');
        return data ? JSON.parse(data) : null;
    }
    return null;
}

export const clearUserData = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('userData');
        localStorage.removeItem('theme');
        localStorage.removeItem('language');
    }
}
