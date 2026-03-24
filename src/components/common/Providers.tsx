'use client';

import React from 'react';
import { StoreProvider } from './StoreProvider';
import { ThemeProvider } from './ThemeProvider';
import { Toaster } from 'sonner';
import { useAppDispatch } from '@/hooks/useRedux';
import { setAuthUserData } from '@/store/slices/authSlice';

function HydrationWrapper({ children }: { children: React.ReactNode }) {
    const dispatch = useAppDispatch();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        const data = localStorage.getItem('userData');
        if (data) {
            try {
                const parsed = JSON.parse(data);
                const userData = parsed.user || parsed;
                if (userData) {
                    dispatch(setAuthUserData(userData));
                }
            } catch (e) {
                console.error('Failed to parse userData from localStorage');
            }
        }
        setMounted(true);
    }, [dispatch]);

    return (
        <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem
            disableTransitionOnChange
        >
            {children}
            {mounted && <Toaster position="top-center" richColors />}
        </ThemeProvider>
    );
}

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <StoreProvider>
            <HydrationWrapper>
                {children}
            </HydrationWrapper>
        </StoreProvider>
    );
}
