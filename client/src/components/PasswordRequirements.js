'use client';

import { Check, Circle } from 'lucide-react';

export const PASSWORD_RULES = [
    { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
    { label: 'One lowercase letter (a–z)', test: (pw) => /[a-z]/.test(pw) },
    { label: 'One uppercase letter (A–Z)', test: (pw) => /[A-Z]/.test(pw) },
    { label: 'One number (0–9)', test: (pw) => /[0-9]/.test(pw) },
    { label: 'One special character (!@#$...)', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export const isStrongPassword = (password) =>
    typeof password === 'string' && PASSWORD_RULES.every((rule) => rule.test(password));

const PasswordRequirements = ({ password = '' }) => {
    return (
        <ul className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
            {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password);
                return (
                    <li
                        key={rule.label}
                        className={`flex items-center gap-1.5 transition-colors ${
                            passed
                                ? 'text-green-700 dark:text-green-400 font-medium'
                                : 'text-fg-muted'
                        }`}
                    >
                        {passed ? (
                            <Check size={13} className="shrink-0" />
                        ) : (
                            <Circle size={10} className="shrink-0 opacity-60" />
                        )}
                        <span>{rule.label}</span>
                    </li>
                );
            })}
        </ul>
    );
};

export default PasswordRequirements;
