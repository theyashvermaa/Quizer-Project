'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { motion } from 'framer-motion';
import { Camera, Mic, AlertTriangle, RefreshCw, GripHorizontal } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

const SOCKET_URL = (
    process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
).replace(/\/api\/?$/, '');

const RTC_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

const StudentProctor = ({ quizId, attemptId }) => {
    const [status, setStatus] = useState('requesting'); // requesting | active | error
    const [errorMessage, setErrorMessage] = useState('');

    const videoRef = useRef(null);
    const constraintsRef = useRef(null);
    const streamRef = useRef(null);
    const socketRef = useRef(null);
    const peersRef = useRef(new Map());
    const runIdRef = useRef(0);

    const cleanupMediaAndConnections = useCallback(() => {
        if (socketRef.current) {
            socketRef.current.emit('proctor:student-leave');
            socketRef.current.disconnect();
            socketRef.current = null;
        }

        peersRef.current.forEach((pc) => pc.close());
        peersRef.current.clear();

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => {
                track.onended = null;
                track.stop();
            });
            streamRef.current = null;
        }
    }, []);

    const startProctoring = useCallback(async () => {
        const currentRunId = ++runIdRef.current;
        cleanupMediaAndConnections();
        setStatus('requesting');
        setErrorMessage('');

        if (
            typeof navigator === 'undefined' ||
            !navigator.mediaDevices ||
            !navigator.mediaDevices.getUserMedia
        ) {
            setStatus('error');
            setErrorMessage(
                'Your browser does not support camera and microphone access. Please use a modern browser over HTTPS or localhost.'
            );
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 320 }, height: { ideal: 240 } },
                audio: true,
            });

            // Guard against React Strict Mode double-mount or unmount while awaiting permission
            if (currentRunId !== runIdRef.current) {
                stream.getTracks().forEach((track) => track.stop());
                return;
            }

            streamRef.current = stream;

            // Detect if camera or mic gets turned off/revoked mid-quiz
            stream.getTracks().forEach((track) => {
                track.onended = () => {
                    if (currentRunId !== runIdRef.current) return;
                    setStatus('error');
                    setErrorMessage(
                        `Your ${track.kind === 'video' ? 'camera' : 'microphone'} was disconnected or turned off. Please re-enable it to continue.`
                    );
                };
            });

            const token =
                typeof window !== 'undefined' ? localStorage.getItem('token') : null;
            if (!token) {
                setStatus('error');
                setErrorMessage('Authentication token missing. Please sign in again.');
                return;
            }

            const socket = io(SOCKET_URL, { auth: { token } });
            socketRef.current = socket;

            const createPeerForAdmin = (adminSocketId) => {
                const existing = peersRef.current.get(adminSocketId);
                if (existing) {
                    existing.close();
                }

                const pc = new RTCPeerConnection(RTC_CONFIG);

                // Share student's live camera & mic tracks with the admin
                if (streamRef.current) {
                    streamRef.current.getTracks().forEach((track) => {
                        pc.addTrack(track, streamRef.current);
                    });
                }

                // Forward network path candidates to the admin via Socket.io
                pc.onicecandidate = (event) => {
                    if (event.candidate && socketRef.current) {
                        socketRef.current.emit('proctor:ice-candidate', {
                            targetSocketId: adminSocketId,
                            candidate: event.candidate,
                        });
                    }
                };

                pc.onconnectionstatechange = () => {
                    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
                        peersRef.current.delete(adminSocketId);
                    }
                };

                peersRef.current.set(adminSocketId, pc);
                return pc;
            };

            socket.on('connect', () => {
                socket.emit('proctor:student-ready', { quizId, attemptId });
            });

            socket.on('proctor:offer', async ({ fromSocketId, offer }) => {
                try {
                    const pc = createPeerForAdmin(fromSocketId);
                    await pc.setRemoteDescription(new RTCSessionDescription(offer));
                    const answer = await pc.createAnswer();
                    await pc.setLocalDescription(answer);

                    socket.emit('proctor:answer', {
                        targetSocketId: fromSocketId,
                        answer,
                    });
                } catch (err) {
                    console.error('Failed to handle proctor offer:', err);
                }
            });

            socket.on('proctor:ice-candidate', async ({ fromSocketId, candidate }) => {
                try {
                    const pc = peersRef.current.get(fromSocketId);
                    if (pc && candidate) {
                        await pc.addIceCandidate(new RTCIceCandidate(candidate));
                    }
                } catch (err) {
                    console.error('Failed to add ICE candidate:', err);
                }
            });

            setStatus('active');
        } catch (err) {
            if (currentRunId !== runIdRef.current) return;
            setStatus('error');
            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                setErrorMessage(
                    'Camera and microphone permissions were denied. Allow both in your browser address bar and try again.'
                );
            } else {
                setErrorMessage(
                    err.message || 'Could not access your camera and microphone.'
                );
            }
        }
    }, [quizId, attemptId, cleanupMediaAndConnections]);

    useEffect(() => {
        if (!quizId || !attemptId) return;
        startProctoring();
        return () => {
            // Invalidate any in-flight getUserMedia promise from this mount
            runIdRef.current += 1;
            cleanupMediaAndConnections();
        };
    }, [quizId, attemptId, startProctoring, cleanupMediaAndConnections]);

    // Attach local stream to the muted preview video element once active
    useEffect(() => {
        if (status === 'active' && videoRef.current && streamRef.current) {
            videoRef.current.srcObject = streamRef.current;
        }
    }, [status]);

    // Blocking gate when camera & mic are not yet active
    if (status !== 'active') {
        return (
            <div className="fixed inset-0 z-40 flex items-center justify-center bg-bg/95 backdrop-blur-md px-4">
                <div className="absolute top-5 right-6">
                    <ThemeToggle />
                </div>
                <div className="w-full max-w-md bg-surface border border-border rounded-2xl shadow-2xl p-8 text-center space-y-5">
                    <div className="flex items-center justify-center gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-primary/20 text-accent flex items-center justify-center">
                            <Camera size={24} />
                        </div>
                        <div className="w-12 h-12 rounded-2xl bg-primary/20 text-accent flex items-center justify-center">
                            <Mic size={24} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h2 className="text-xl font-bold text-fg">
                            {status === 'requesting'
                                ? 'Enabling Camera & Microphone...'
                                : 'Camera & Microphone Required'}
                        </h2>
                        <p className="text-sm text-fg-muted leading-relaxed">
                            {status === 'requesting'
                                ? 'Please allow camera and microphone access in your browser prompt to continue the proctored quiz.'
                                : errorMessage}
                        </p>
                    </div>

                    {status === 'error' && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-center gap-2 text-xs text-red-600 font-medium">
                                <AlertTriangle size={14} />
                                Quiz is paused until both devices are active
                            </div>
                            <button
                                type="button"
                                onClick={startProctoring}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-[#2b1d12] py-2.5 text-sm font-semibold hover:opacity-90 transition cursor-pointer"
                            >
                                <RefreshCw size={15} />
                                Retry Camera &amp; Mic
                            </button>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    // Compact muted draggable floating self-preview (PiP)
    return (
        <div
            ref={constraintsRef}
            className="fixed inset-2 z-30 pointer-events-none"
        >
            <motion.div
                drag
                dragMomentum={false}
                dragElastic={0}
                dragConstraints={constraintsRef}
                whileDrag={{ scale: 1.04 }}
                className="pointer-events-auto absolute bottom-2 left-2 w-44 rounded-xl overflow-hidden border-2 border-primary/70 bg-black shadow-2xl cursor-grab active:cursor-grabbing select-none touch-none"
            >
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    draggable={false}
                    className="w-full h-28 object-cover -scale-x-100 pointer-events-none"
                />
                <div className="absolute top-1.5 left-1.5 flex items-center gap-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold text-white">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    PROCTORING
                </div>
                <div
                    title="Drag to move"
                    className="absolute top-1.5 right-1.5 rounded-full bg-black/65 p-1 text-white/80"
                >
                    <GripHorizontal size={12} />
                </div>
            </motion.div>
        </div>
    );
};

export default StudentProctor;
