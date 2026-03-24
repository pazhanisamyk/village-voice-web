'use client';

import React, { useRef, useEffect } from 'react';

interface OTPInputProps {
    length?: number;
    value: string[];
    onChange: (value: string[]) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({ length = 6, value, onChange }) => {
    const inputs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (inputs.current[0]) {
            inputs.current[0].focus();
        }
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
        const val = e.target.value;
        if (isNaN(Number(val))) return;

        const newValue = [...value];
        newValue[index] = val.substring(val.length - 1);
        onChange(newValue);

        if (val && index < length - 1) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === 'Backspace' && !value[index] && index > 0) {
            inputs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const data = e.clipboardData.getData('text').substring(0, length).split('');
        const newValue = [...value];
        data.forEach((char, i) => {
            if (!isNaN(Number(char))) {
                newValue[i] = char;
            }
        });
        onChange(newValue);
    };

    return (
        <div className="flex gap-2 justify-between w-full max-w-sm mx-auto" onPaste={handlePaste}>
            {Array.from({ length }).map((_, i) => (
                <input
                    key={i}
                    ref={(el) => { inputs.current[i] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={value[i] || ''}
                    onChange={(e) => handleChange(e, i)}
                    onKeyDown={(e) => handleKeyDown(e, i)}
                    className="w-12 h-14 text-center text-2xl font-black bg-gray-100/50 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#1E88E5] focus:border-[#1E88E5] focus:bg-white transition-all text-gray-800 placeholder-gray-300 shadow-sm"
                    placeholder="-"
                />
            ))}
        </div>
    );
};

export default OTPInput;
