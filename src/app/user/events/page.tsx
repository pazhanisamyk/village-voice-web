'use client';

import React from 'react';
import EventsView from '@/components/common/EventsView';
import { Container } from '@/components/ui/Container';

export default function UserEventsPage() {
    return (
        <Container size="xl" className="py-12">
            <EventsView isAdmin={false} />
        </Container>
    );
}
