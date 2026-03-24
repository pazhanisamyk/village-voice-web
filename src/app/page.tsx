'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/hooks/useTranslation';
import { motion } from 'framer-motion';
import { Container } from '@/components/ui/Container';
import { ArrowRight, UserPlus, LogIn } from 'lucide-react';

export default function WelcomePage() {
    const strings = useTranslation();
    const router = useRouter();

    const onPressNewUser = () => router.push('/signup');
    const onPressOldUser = () => router.push('/login');

    return (
        <main className="relative min-h-screen flex flex-col justify-center bg-background overflow-hidden">
            {/* Background elements */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[120px] rounded-full animate-pulse" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[60%] h-[60%] bg-blue-400/10 blur-[150px] rounded-full" />
                <div className="absolute inset-0 bg-[url('/images/Img/grid-pattern.png')] opacity-[0.03]" />
            </div>

            <Container size="md" className="relative z-10 py-20 flex flex-col items-center">
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full flex flex-col items-center text-center space-y-12"
                >
                    {/* Hero Image / Brand Logo */}
                    <div className="relative w-40 h-40 group">
                        <motion.div 
                            animate={{ rotate: 360 }}
                            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-primary/20 via-transparent to-primary/20 p-[1px]"
                        />
                        <div className="relative w-full h-full p-6 bg-white dark:bg-card rounded-full shadow-2xl border border-white/50 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                             <Image 
                                src="/images/Img/welcome.png" 
                                alt="Welcome" 
                                fill 
                                className="object-contain p-8"
                            />
                        </div>
                    </div>

                    {/* Branding */}
                    <div className="space-y-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            <h1 className="text-6xl md:text-8xl font-black text-primary tracking-tight mb-2 select-none drop-shadow-sm">
                                VCB
                            </h1>
                            <div className="h-1.5 w-24 bg-primary mx-auto rounded-full mb-6" />
                        </motion.div>
                        <p className="text-sm md:text-base font-bold text-muted-foreground uppercase tracking-[0.4em]">
                            {strings.VILLAGE_COMPLAINT_BOX}
                        </p>
                    </div>

                    {/* Content Section */}
                    <div className="bg-card/50 backdrop-blur-xl border border-white/20 dark:border-white/5 p-8 md:p-12 rounded-[2.5rem] shadow-2xl shadow-primary/5 max-w-lg w-full">
                        <div className="space-y-2 mb-10">
                            <h2 className="text-2xl font-bold italic text-foreground leading-snug">
                                {strings.WELCOME_MSG}
                            </h2>
                            <p className="text-xs font-black text-primary uppercase tracking-[0.2em] opacity-80">
                                Empowering Your Village
                            </p>
                        </div>

                        <div className="grid gap-4">
                            <Button
                                onClick={onPressNewUser}
                                size="lg"
                                className="w-full text-lg rounded-2xl h-16 shadow-xl hover:shadow-primary/30 group"
                            >
                                <UserPlus className="mr-2 h-5 w-5 opacity-80 group-hover:scale-110 transition-transform" />
                                {strings.GET_STARTED}
                                <ArrowRight className="ml-2 h-5 w-5 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                            </Button>

                            <Button
                                onClick={onPressOldUser}
                                variant="outline"
                                size="lg"
                                className="w-full text-lg rounded-2xl h-16 border-2 hover:bg-secondary/50 group"
                            >
                                <LogIn className="mr-2 h-5 w-5 opacity-80 group-hover:scale-110 transition-transform" />
                                {strings.I_HAVE_AN_ACCOUNT}
                            </Button>
                        </div>
                    </div>

                    <footer className="pt-8">
                        <p className="text-xs font-medium text-muted-foreground/60 select-none">
                            © 2024 Village Voice. Dedicated to Rural Progress.
                        </p>
                    </footer>
                </motion.div>
            </Container>
        </main>
    );
}
