'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface CustomButtonProps {
    title: string;
    onPress: () => void;
    isLoading?: boolean;
    gradientColors?: string[];
    textColor?: string;
    className?: string;
    disabled?: boolean;
    children?: React.ReactNode;
}

const CustomButton: React.FC<CustomButtonProps> = ({
    onPress,
    title,
    gradientColors = ['#1E88E5', '#1E88E5'],
    textColor = '#FFFFFF',
    className = '',
    isLoading = false,
    disabled = false,
    children,
}) => {
    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onPress}
            disabled={isLoading}
            className={cn(
                "w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all shadow-lg active:shadow-sm",
                className
            )}
            style={{
                background: `linear-gradient(to right, ${gradientColors[0]}, ${gradientColors[1]})`,
                color: textColor
            }}
        >
            {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <div className="flex items-center justify-center gap-2">
                    {children}
                    <span style={{ color: textColor }}>{title}</span>
                </div>
            )}
        </motion.button>
    );
};

export default CustomButton;
