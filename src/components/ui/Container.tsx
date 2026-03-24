import React from 'react';
import { cn } from '@/lib/utils';

interface ContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export function Container({ size = 'lg', className, ...props }: ContainerProps) {
    const sizes = {
        sm: 'max-w-screen-sm',
        md: 'max-w-screen-md',
        lg: 'max-w-screen-lg',
        xl: 'max-w-screen-xl',
        full: 'max-w-full',
    };

    return (
        <div
            className={cn(
                'mx-auto w-full px-6 md:px-12',
                sizes[size],
                className
            )}
            {...props}
        />
    );
}
