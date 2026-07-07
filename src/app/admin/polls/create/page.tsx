'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Vote, Calendar, Plus, Trash2, Save, Sparkles, PlusCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { createPoll } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Card, CardContent } from '@/components/ui/Card';
import { toast } from 'sonner';

export default function CreatePollPage() {
    const strings = useTranslation();
    const router = useRouter();

    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState<string[]>(['', '']);
    const [expiresAt, setExpiresAt] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleOptionChange = (index: number, value: string) => {
        const updatedOptions = [...options];
        updatedOptions[index] = value;
        setOptions(updatedOptions);
    };

    const addOptionField = () => {
        if (options.length >= 6) {
            return toast.error('You can add a maximum of 6 options.');
        }
        setOptions([...options, '']);
    };

    const removeOptionField = (index: number) => {
        if (options.length <= 2) {
            return toast.error('A poll must have at least 2 options.');
        }
        setOptions(options.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        if (!question.trim()) {
            return toast.error(`${strings.QUESTION || 'Question'} ${strings.IS_REQUIRED || 'is required'}`);
        }

        const validOptions = options.map(opt => opt.trim()).filter(Boolean);
        if (validOptions.length < 2) {
            return toast.error('Please provide at least 2 non-empty options.');
        }

        if (!expiresAt) {
            return toast.error(`${strings.SELECT_EXPIRY || 'Select Expiry Date'} ${strings.IS_REQUIRED || 'is required'}`);
        }

        if (new Date(expiresAt) <= new Date()) {
            return toast.error('Expiry date must be in the future.');
        }

        setIsLoading(true);

        try {
            await createPoll({
                question,
                options: validOptions,
                expiresAt
            });
            toast.success('Community poll created successfully');
            router.push('/admin/polls');
        } catch (error: any) {
            toast.error(error?.response?.data?.message || 'Failed to create poll');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Container size="lg" className="py-12 space-y-10">
            <header className="flex items-center gap-6 relative">
                 <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-all h-12 w-12 shrink-0"
                >
                    <ArrowLeft size={20} />
                </Button>
                <div>
                     <h1 className="text-3xl font-black text-foreground tracking-tighter uppercase leading-none">
                        {strings.CREATE_POLL || 'Create Poll'}
                     </h1>
                     <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mt-1 ml-0.5">Admin Management System</p>
                </div>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative"
            >
                <div className="absolute -inset-4 bg-gradient-to-tr from-red-500/5 via-transparent to-red-500/10 rounded-[4.5rem] blur-3xl pointer-events-none" />
                <Card className="bg-card rounded-[4rem] shadow-2xl border-none p-10 md:p-14 relative overflow-hidden">
                    <CardContent className="p-0 space-y-10">
                        {/* Question */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                    <Vote size={10} className="text-red-500" />
                                </div>
                                {strings.QUESTION || 'Question'}
                            </label>
                            <input 
                                value={question}
                                onChange={(e) => setQuestion(e.target.value)}
                                placeholder={strings.ENTER_QUESTION || 'Enter Poll Question'}
                                className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-bold text-foreground placeholder:text-muted-foreground/50 placeholder:font-black placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                            />
                        </div>

                        {/* Options */}
                        <div className="space-y-4">
                            <div className="flex items-center justify-between px-2">
                                <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] flex items-center gap-2">
                                    <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                        <PlusCircle size={10} className="text-red-500" />
                                    </div>
                                    {strings.OPTIONS || 'Options'}
                                </label>
                                <Button 
                                    type="button" 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={addOptionField}
                                    className="font-black text-[10px] uppercase tracking-widest text-red-500 hover:text-red-600 hover:bg-red-50 p-2 px-3 rounded-lg flex items-center gap-1.5"
                                >
                                    <Plus size={12} />
                                    {strings.ADD_OPTION || 'Add Option'}
                                </Button>
                            </div>

                            <div className="space-y-3">
                                <AnimatePresence mode="popLayout">
                                    {options.map((option, idx) => (
                                        <motion.div 
                                            key={idx}
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: 10 }}
                                            className="flex items-center gap-3"
                                        >
                                            <input 
                                                value={option}
                                                onChange={(e) => handleOptionChange(idx, e.target.value)}
                                                placeholder={`${strings.ENTER_OPTION || 'Enter Option'} ${idx + 1}`}
                                                className="flex-1 px-8 py-4.5 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-2xl focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-semibold text-foreground placeholder:text-muted-foreground/50 placeholder:font-bold placeholder:uppercase placeholder:tracking-widest placeholder:text-[9px]"
                                            />
                                            {options.length > 2 && (
                                                <Button 
                                                    type="button" 
                                                    variant="ghost" 
                                                    size="icon"
                                                    onClick={() => removeOptionField(idx)}
                                                    className="h-12 w-12 rounded-xl bg-muted/50 border border-border/50 text-muted-foreground hover:text-red-500 hover:bg-red-50 transition-all shrink-0"
                                                >
                                                    <Trash2 size={16} />
                                                </Button>
                                            )}
                                        </motion.div>
                                    ))}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* Expiry Date */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] ml-2 flex items-center gap-2">
                                <div className="size-5 rounded-md bg-red-500/10 flex items-center justify-center">
                                    <Calendar size={10} className="text-red-500" />
                                </div>
                                {strings.EXPIRES_ON || 'Expires on'}
                            </label>
                            <input 
                                type="datetime-local"
                                value={expiresAt}
                                onChange={(e) => setExpiresAt(e.target.value)}
                                className="w-full px-8 py-5 bg-muted/40 border-2 border-transparent focus:border-red-500/20 rounded-3xl focus:outline-none focus:ring-4 focus:ring-red-500/5 transition-all font-medium text-foreground"
                            />
                        </div>

                        {/* Submit Button */}
                        <div className="pt-6">
                            <Button 
                                onClick={handleSubmit}
                                isLoading={isLoading}
                                className="w-full h-16 rounded-3xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-red-500/20 bg-red-500 hover:bg-red-600 text-white group"
                            >
                                <Sparkles size={18} className="mr-3 group-hover:rotate-12 transition-transform" />
                                {strings.CREATE_POLL || 'Create Poll'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </Container>
    );
}
