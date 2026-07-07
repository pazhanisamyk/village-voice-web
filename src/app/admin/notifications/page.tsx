'use client';

import React from 'react';
import NotificationsView from '@/components/common/NotificationsView';
import { Container } from '@/components/ui/Container';

export default function AdminNotificationsPage() {
    return (
        <Container size="xl" className="py-12">
            <NotificationsView isAdmin={true} />
        </Container>
    );
}
