'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import ComplaintDetails from '@/components/common/ComplaintDetails';

export default function UserComplaintPage() {
    const params = useParams();
    const id = params.id as string;

    return <ComplaintDetails id={id} isAdmin={false} />;
}
