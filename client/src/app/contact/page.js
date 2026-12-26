'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageSquare, Clock, CheckCircle2, Send } from 'lucide-react';

import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';

export default function ContactPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setName('');
        setEmail('');
        setMessage('');
    };

    return (
        <main className="relative min-h-screen flex flex-col text-fg">
            <InteractiveBackground />
            <Navbar />

            <section className="relative z-10 flex-1 max-w-5xl mx-auto w-full px-6 py-12">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="text-center mb-10"
                >
                    <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2">
                        Get In Touch
                    </p>
                    <h1 className="text-4xl font-extrabold tracking-tight">
                        Contact Quizer<span className="text-primary">.</span>
                    </h1>
                    <p className="mt-3 text-fg-muted text-sm sm:text-base max-w-xl mx-auto">
                        Have feedback, feature ideas, or need help setting up assessments for your class or organization? Drop a message below.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-start">
                    <div className="md:col-span-2 space-y-4">
                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <Mail size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-sm">Email Support</h2>
                                <p className="text-sm text-fg-muted mt-0.5">support@quizer.app</p>
                            </div>
                        </div>

                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <Clock size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-sm">Response Time</h2>
                                <p className="text-sm text-fg-muted mt-0.5">Usually within 24 hours</p>
                            </div>
                        </div>

                        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl p-5 shadow-lg flex items-start gap-4">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 text-accent flex items-center justify-center shrink-0">
                                <MessageSquare size={20} />
                            </div>
                            <div>
                                <h2 className="font-bold text-sm">Feedback Welcome</h2>
                                <p className="text-sm text-fg-muted mt-0.5">
                                    Share ideas to make Quizer even better for teachers and students.
                                </p>
                            </div>
                        </div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, delay: 0.08 }}
                        className="md:col-span-3 bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8"
                    >
                        {submitted ? (
                            <div className="text-center py-8 space-y-3">
                                <CheckCircle2 size={46} className="mx-auto text-green-600" />
                                <h2 className="text-xl font-bold">Message Received!</h2>
                                <p className="text-sm text-fg-muted max-w-sm mx-auto">
                                    Thanks for reaching out. We&apos;ll get back to you soon.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setSubmitted(false)}
                                    className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-border text-sm font-semibold text-fg hover:bg-bg transition cursor-pointer"
                                >
                                    Send Another Message
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label htmlFor="contact-name" className="block text-sm font-medium mb-1.5">
                                        Your Name
                                    </label>
                                    <input
                                        id="contact-name"
                                        type="text"
                                        placeholder="Enter your name"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                        className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="contact-email" className="block text-sm font-medium mb-1.5">
                                        Email Address
                                    </label>
                                    <input
                                        id="contact-email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition"
                                    />
                                </div>

                                <div>
                                    <label htmlFor="contact-message" className="block text-sm font-medium mb-1.5">
                                        Message
                                    </label>
                                    <textarea
                                        id="contact-message"
                                        rows={4}
                                        placeholder="Tell us how we can help..."
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        required
                                        className="w-full rounded-lg border border-border bg-bg px-4 py-2.5 text-fg placeholder:text-fg-muted outline-none focus:ring-2 focus:ring-primary/50 transition resize-none"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-[#2b1d12] font-semibold py-3 hover:opacity-90 transition cursor-pointer"
                                >
                                    <Send size={16} />
                                    Send Message
                                </button>
                            </form>
                        )}
                    </motion.div>
                </div>
            </section>
        </main>
    );
}
