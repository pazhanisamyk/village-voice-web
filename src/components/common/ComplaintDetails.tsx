'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle, XCircle, Trash2, MapPin, Tag, Calendar } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { getSingleComplaint, updateComplaintStatus, deleteComplaint } from '@/lib/api';
import { useAppSelector } from '@/hooks/useRedux';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Container } from '@/components/ui/Container';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import ConfirmationModal from './ConfirmationModal';

interface ComplaintDetailsProps {
    id: string;
    isAdmin?: boolean;
}

export default function ComplaintDetails({ id, isAdmin }: ComplaintDetailsProps) {
    const strings = useTranslation();
    const router = useRouter();
    const userData = useAppSelector(state => state.auth.userData);

    const [complaint, setComplaint] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [pendingStatus, setPendingStatus] = useState<string | null>(null);

    useEffect(() => {
        const fetchDetail = async () => {
            try {
                const res = await getSingleComplaint(id);
                setComplaint(res?.complaint);
            } catch (error) {
                toast.error('Failed to load complaint details');
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetail();
    }, [id]);

    const handleUpdateStatus = async () => {
        if (!pendingStatus) return;
        setIsActionLoading(true);
        try {
            let nextStatus = '';
            let reason = '';

            if (pendingStatus === 'unresolved') {
                nextStatus = 'inprogress';
                reason = "Your complaint is now in progress";
            } else if (pendingStatus === 'inprogress') {
                nextStatus = 'resolved';
                reason = "Your complaint was resolved";
            } else if (pendingStatus === 'reject') {
                nextStatus = 'rejected';
                reason = "Your complaint was rejected";
            }

            await updateComplaintStatus({
                complaintId: id,
                status: nextStatus,
                reason
            });
            toast.success('Status updated successfully');
            router.back();
        } catch (error) {
            toast.error('Failed to update status');
        } finally {
            setIsActionLoading(false);
            setShowStatusModal(false);
            setPendingStatus(null);
        }
    };

    const handleDelete = async () => {
        setIsActionLoading(true);
        try {
            await deleteComplaint(id);
            toast.success('Complaint deleted');
            router.back();
        } catch (error) {
            toast.error('Failed to delete complaint');
        } finally {
            setIsActionLoading(false);
        }
    };

    if (isLoading) return (
        <Container className="py-20 flex justify-center items-center">
            <div className="flex flex-col items-center gap-4">
                <div className="h-12 w-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                <p className="font-bold text-muted-foreground animate-pulse">Loading Details...</p>
            </div>
        </Container>
    );

    if (!complaint) return (
        <Container className="py-20 text-center">
            <Card className="p-12 border-destructive/20 bg-destructive/5 max-w-lg mx-auto">
                <XCircle className="mx-auto h-16 w-16 text-destructive mb-6 opacity-80" />
                <h2 className="text-2xl font-bold text-destructive mb-2">Complaint Not Found</h2>
                <p className="text-muted-foreground mb-8">The complaint you are looking for might have been removed.</p>
                <Button onClick={() => router.back()} variant="outline">Go Back</Button>
            </Card>
        </Container>
    );

    const statusConfig: any = {
        unresolved: { icon: Clock, variant: 'warning', label: strings.UNRESOLVED },
        inprogress: { icon: Clock, variant: 'info', label: strings.INPROGRESS },
        resolved: { icon: CheckCircle, variant: 'success', label: strings.RESOLVED },
        rejected: { icon: XCircle, variant: 'destructive', label: strings.REJECTED },
    };

    const status = statusConfig[complaint.status] || statusConfig.unresolved;

    return (
        <Container size="lg" className="py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="rounded-xl border border-input bg-background/50 backdrop-blur-sm"
                    >
                        <ArrowLeft size={20} />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <Tag size={12} className="text-primary" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{complaint.category}</span>
                        </div>
                        <h1 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">{complaint.title}</h1>
                    </div>
                </div>
                <Badge variant={status.variant} className="py-1.5 px-4 text-sm w-fit border-2">
                    <status.icon size={14} className="mr-2" />
                    {status.label}
                </Badge>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-12 space-y-8">
                    <Card className="overflow-hidden border-none shadow-2xl shadow-primary/5 rounded-[2.5rem]">
                        <div className="relative aspect-video sm:aspect-[21/9] w-full bg-muted overflow-hidden group">
                            {complaint.imageUrl ? (
                                <Image 
                                    src={complaint.imageUrl} 
                                    alt={complaint.title} 
                                    fill 
                                    className="object-cover transition-transform duration-700 group-hover:scale-105" 
                                />
                            ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-secondary/30">
                                     <Image 
                                        src="/images/Img/transparent_logo.png" 
                                        alt="Logo" 
                                        width={160} 
                                        height={160} 
                                        className="opacity-10 grayscale" 
                                    />
                                </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
                        </div>
                        
                        <CardContent className="p-8 md:p-10">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 pb-10 border-b">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                        <Tag size={12} /> {strings.ID}
                                    </p>
                                    <p className="font-bold font-mono">#{complaint.complaintId || id.slice(-8).toUpperCase()}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                        <Calendar size={12} /> Posted On
                                    </p>
                                    <p className="font-bold">{complaint.createdAt ? new Date(complaint.createdAt).toLocaleDateString() : 'Recent'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                                        <MapPin size={12} /> Location
                                    </p>
                                    <p className="font-bold">{complaint.location || 'Community Wide'}</p>
                                </div>
                            </div>

                            <section className="space-y-4">
                                <h3 className="text-xs font-black text-primary uppercase tracking-widest">{strings.DESCRIPTION}</h3>
                                <div className="text-lg text-foreground/80 leading-relaxed font-medium">
                                    {complaint.description}
                                </div>
                            </section>

                            {!isAdmin && complaint.reason && (
                                <section className="mt-10 p-6 rounded-2xl bg-primary/5 border border-primary/10">
                                    <h3 className="text-[10px] font-black text-primary uppercase tracking-widest mb-3">{strings.MESSAGE} FROM ADMIN</h3>
                                    <div className="text-primary font-bold italic">
                                        "{complaint.reason}"
                                    </div>
                                </section>
                            )}

                            <div className="mt-12 flex flex-col sm:flex-row gap-4 pt-10 border-t">
                                {isAdmin ? (
                                    <>
                                        {complaint.status !== 'resolved' && complaint.status !== 'rejected' && (
                                            <Button
                                                onClick={() => {
                                                    setPendingStatus(complaint.status);
                                                    setShowStatusModal(true);
                                                }}
                                                size="lg"
                                                className="flex-1 rounded-2xl h-14"
                                                isLoading={isActionLoading}
                                            >
                                                {complaint.status === 'unresolved' ? strings.INPROGRESS_BTN_NAME : strings.RESOLVE_BTN_NAME}
                                            </Button>
                                        )}
                                        {complaint.status !== 'rejected' && (
                                            <Button
                                                variant="secondary"
                                                onClick={() => {
                                                    setPendingStatus('reject');
                                                    setShowStatusModal(true);
                                                }}
                                                size="lg"
                                                className="flex-1 rounded-2xl h-14"
                                                isLoading={isActionLoading}
                                            >
                                                {strings.REJECT_COMPLAINT_BTN_NAME}
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <Button
                                        variant="danger"
                                        onClick={() => setShowDeleteModal(true)}
                                        size="lg"
                                        className="flex-1 rounded-2xl h-14"
                                        isLoading={isActionLoading}
                                    >
                                        <Trash2 size={18} className="mr-2" />
                                        {strings.DELETE_COMPLAINT_BTN_NAME}
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <ConfirmationModal
                isOpen={showStatusModal}
                onClose={() => {
                    setShowStatusModal(false);
                    setPendingStatus(null);
                }}
                onConfirm={handleUpdateStatus}
                title={pendingStatus === 'reject' ? strings.REJECT_COMPLAINT_BTN_NAME : (pendingStatus === 'unresolved' ? strings.INPROGRESS_BTN_NAME : strings.RESOLVE_BTN_NAME)}
                message={pendingStatus === 'reject' ? strings.REJECT_MSG : (pendingStatus === 'unresolved' ? strings.UNRESOLVE_MSG : strings.INPROGRESS_MSG)}
                confirmText={strings.SUBMIT}
                cancelText={strings.CANCEL}
                type={pendingStatus === 'reject' ? 'danger' : 'info'}
            />

            <ConfirmationModal
                isOpen={showDeleteModal}
                onClose={() => setShowDeleteModal(false)}
                onConfirm={handleDelete}
                title={strings.REMOVE_USER_COMPLAINT}
                message={strings.COMPLAINT_DELETE_MGS}
                confirmText={strings.REMOVE_USER_COMPLAINT}
                cancelText={strings.CANCEL}
                type="danger"
            />
        </Container>
    );
}
