'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const PasswordInput = ({
    id,
    value,
    onChange,
    placeholder = 'Enter your password',
    required = true,
    minLength,
    autoComplete = 'current-password',
    className = '',
}) => {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="relative">
            <input
                id={id}
                type={showPassword ? 'text' : 'password'}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                minLength={minLength}
                autoComplete={autoComplete}
                className={`w-full rounded-lg border border-border bg-bg pl-4 pr-11 py-3 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition ${className}`}
            />

            <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md text-fg-muted hover:text-accent transition cursor-pointer"
            >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
};

export default PasswordInput;
