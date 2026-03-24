'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppSelector } from '@/hooks/useRedux';

export default function SettingsRedirect() {
    const router = useRouter();
    const userData = useAppSelector(state => state.auth.userData);

    useEffect(() => {
        if (!userData) {
            router.replace('/login');
            return;
        }

        if (userData.role === 'admin') {
            router.replace('/admin/settings');
        } else {
            router.replace('/user/settings');
        }
    }, [userData, router]);

    return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="size-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        </div>
    );
}
