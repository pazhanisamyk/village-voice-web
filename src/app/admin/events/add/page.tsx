'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, FileText, Clock, Type, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { createEvent } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';

const EVENT_TIMES = [
    '8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM',
    '11:00 AM', '11:30 AM', '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM',
    '5:00 PM', '5:30 PM', '6:00 PM', '6:30 PM', '7:00 PM', '7:30 PM',
    '8:00 PM', '8:30 PM'
];

function AddEventContent() {
    const strings = useTranslation();
    const router = useRouter();
    const searchParams = useSearchParams();
    
    const initialDateStr = searchParams.get('date');
    const initialDate = initialDateStr ? new Date(initialDateStr) : new Date();
    const formattedInitialDate = `${initialDate.getDate().toString().padStart(2, '0')}-${(initialDate.getMonth() + 1).toString().padStart(2, '0')}-${initialDate.getFullYear()}`;

    const [eventName, setEventName] = useState('');
    const [eventDescription, setEventDescription] = useState('');
    const [eventTime, setEventTime] = useState(EVENT_TIMES[0]);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        if (!eventName.trim()) return toast.error(`${strings.EVENT_NAME} ${strings.IS_REQUIRED}`);
        if (!eventDescription.trim()) return toast.error(`${strings.EVENT_DESCRIPTION} ${strings.IS_REQUIRED}`);

        setIsLoading(true);
        try {
            await createEvent({
                date: formattedInitialDate,
                event: eventName,
                eventDescription: eventDescription,
                time: eventTime
            });
            toast.success('Event scheduled successfully');
            router.push('/admin/events');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to schedule event');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container size="lg" className="py-12 space-y-10">
            <header className="flex items-center gap-6 relative group">
                <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all h-12 w-12 shrink-0"
                >
                    <ArrowLeft size={20} />
                </Button>
                <div>
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">{strings.CREATE_EVENT}</h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Scheduling community activities</p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-primary/5 via-transparent to-primary/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-10 md:p-14 relative overflow-hidden">
                    <div className="space-y-10">
                        <div className="flex items-center gap-5 p-6 bg-primary/5 rounded-[2.5rem] border border-primary/10">
                            <div className="size-14 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 shrink-0">
                                <Calendar size={24} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-primary/60 uppercase tracking-widest leading-none">Target Date</p>
                                <p className="text-2xl font-black text-foreground mt-1 tracking-tight">{formattedInitialDate}</p>
                            </div>
                        </div>

                        <div className="space-y-8">
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Type size={10} className="text-primary" />
                                    </div>
                                    {strings.EVENT_NAME}
                                </label>
                                <input 
                                    value={eventName}
                                    onChange={(e) => setEventName(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.EVENT_NAME}`}
                                    className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <FileText size={10} className="text-primary" />
                                    </div>
                                    {strings.EVENT_DESCRIPTION}
                                </label>
                                <textarea 
                                    value={eventDescription}
                                    onChange={(e) => setEventDescription(e.target.value)}
                                    placeholder={`${strings.ENTER} ${strings.EVENT_DESCRIPTION}`}
                                    rows={4}
                                    className="w-full px-8 py-6 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-medium text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px] resize-none"
                                />
                            </div>

                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-primary/10 flex items-center justify-center">
                                        <Clock size={10} className="text-primary" />
                                    </div>
                                    {strings.EVENT_TIME}
                                </label>
                                <div className="relative group">
                                    <select 
                                        value={eventTime}
                                        onChange={(e) => setEventTime(e.target.value)}
                                        className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-primary/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all font-bold text-foreground appearance-none cursor-pointer"
                                    >
                                        {EVENT_TIMES.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-8 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground/30 group-hover:text-primary transition-colors">
                                        <Clock size={20} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button 
                                onClick={handleSubmit}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-primary/20 group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {strings.ADD_EVENT}
                            </Button>
                        </div>
                    </div>
                </Card>
            </motion.div>
        </Container>
    );
}

export default function AddEventPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-screen"><div className="size-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>}>
            <AddEventContent />
        </Suspense>
    );
}
