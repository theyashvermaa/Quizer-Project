'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
    ArrowLeft,
    Video,
    Volume2,
    VolumeX,
    Users,
    Radio,
} from 'lucide-react';

import api from '@/lib/api';
import { useNotifications } from '@/context/NotificationContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import InteractiveBackground from '@/components/InteractiveBackground';
import Navbar from '@/components/Navbar';
import { PageSkeleton } from '@/components/Skeleton';

const ADMIN_ROLES = ['admin'];

const RTC_CONFIG = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
    ],
};

function StudentVideoTile({ student, stream }) {
    const videoRef = useRef(null);
    const [muted, setMuted] = useState(true);

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);

    return (
        <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl overflow-hidden flex flex-col">
            <div className="relative aspect-video bg-black flex items-center justify-center">
                {stream ? (
                    <video
                        ref={videoRef}
                        autoPlay
                        muted={muted}
                        playsInline
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="text-center text-white/70 text-xs space-y-2">
                        <div className="w-8 h-8 border-2 border-primary/40 border-t-primary rounded-full animate-spin mx-auto" />
                        <p>Connecting video...</p>
                    </div>
                )}

                <span
                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white ${
                        stream ? 'bg-red-600/90' : 'bg-black/70'
                    }`}
                >
                    <span
                        className={`w-1.5 h-1.5 rounded-full bg-white ${
                            stream ? 'animate-pulse' : 'opacity-60'
                        }`}
                    />
                    {stream ? 'LIVE' : 'SYNCING'}
                </span>

                <button
                    type="button"
                    onClick={() => setMuted((prev) => !prev)}
                    aria-label={muted ? `Unmute ${student.studentName}` : `Mute ${student.studentName}`}
                    className="absolute bottom-2.5 right-2.5 p-2 rounded-full bg-black/70 text-white hover:bg-black/90 transition cursor-pointer"
                >
                    {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </button>
            </div>

            <div className="px-4 py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="font-bold text-sm text-fg truncate">
                        {student.studentName}
                    </p>
                    <p className="text-xs text-fg-muted truncate">
                        {student.studentEmail}
                    </p>
                </div>

                <span className="shrink-0 text-[11px] font-semibold text-accent">
                    {muted ? 'Muted' : 'Audio On'}
                </span>
            </div>
        </div>
    );
}

function LiveProctorContent() {
    const { id: quizId } = useParams();
    const { socket } = useNotifications();

    const [quizTitle, setQuizTitle] = useState('Quiz Proctoring');
    const [students, setStudents] = useState([]); // [{ socketId, studentId, studentName, studentEmail, attemptId }]
    const [streams, setStreams] = useState({}); // { [socketId]: MediaStream }
    const [error, setError] = useState('');

    const peersRef = useRef(new Map());

    useEffect(() => {
        if (!quizId) return;

        const fetchQuiz = async () => {
            try {
                const res = await api.get(`/quizzes/${quizId}`);
                setQuizTitle(res.data.quiz?.title || 'Quiz Proctoring');
            } catch (err) {
                setError(err.response?.data?.message || 'Could not load quiz info.');
            }
        };

        fetchQuiz();
    }, [quizId]);

    useEffect(() => {
        if (!socket || !quizId) return;

        const peers = peersRef.current;

        const closePeer = (studentSocketId) => {
            const pc = peers.get(studentSocketId);
            if (pc) {
                pc.close();
                peers.delete(studentSocketId);
            }
            setStreams((prev) => {
                if (!prev[studentSocketId]) return prev;
                const next = { ...prev };
                delete next[studentSocketId];
                return next;
            });
        };

        const initiateConnection = async (studentInfo) => {
            const targetSocketId = studentInfo.socketId;
            if (!targetSocketId) return;

            closePeer(targetSocketId);

            const pc = new RTCPeerConnection(RTC_CONFIG);
            peers.set(targetSocketId, pc);

            pc.ontrack = (event) => {
                const remoteStream = event.streams?.[0];
                if (remoteStream) {
                    setStreams((prev) => ({
                        ...prev,
                        [targetSocketId]: remoteStream,
                    }));
                }
            };

            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    socket.emit('proctor:ice-candidate', {
                        targetSocketId,
                        candidate: event.candidate,
                    });
                }
            };

            pc.onconnectionstatechange = () => {
                if (pc.connectionState === 'failed' || pc.connectionState === 'closed') {
                    closePeer(targetSocketId);
                }
            };

            try {
                const offer = await pc.createOffer({
                    offerToReceiveAudio: true,
                    offerToReceiveVideo: true,
                });
                await pc.setLocalDescription(offer);

                socket.emit('proctor:offer', {
                    targetSocketId,
                    offer,
                    quizId,
                });
            } catch (err) {
                console.error('Failed to create proctor offer:', err);
            }
        };

        const handleActiveStudents = ({ students: activeList = [] }) => {
            setStudents(activeList);
            activeList.forEach((studentInfo) => {
                initiateConnection(studentInfo);
            });
        };

        const handleStudentJoined = ({ student }) => {
            if (!student?.socketId) return;
            setStudents((prev) => {
                // Close any stale peer belonging to the same studentId before replacing
                prev.forEach((s) => {
                    if (s.studentId === student.studentId && s.socketId !== student.socketId) {
                        closePeer(s.socketId);
                    }
                });
                const filtered = prev.filter(
                    (s) => s.socketId !== student.socketId && s.studentId !== student.studentId
                );
                return [...filtered, student];
            });
            initiateConnection(student);
        };

        const handleStudentLeft = ({ socketId: leftSocketId }) => {
            closePeer(leftSocketId);
            setStudents((prev) => prev.filter((s) => s.socketId !== leftSocketId));
        };

        const handleAnswer = async ({ fromSocketId, answer }) => {
            const pc = peers.get(fromSocketId);
            if (!pc || !answer) return;

            try {
                await pc.setRemoteDescription(new RTCSessionDescription(answer));
            } catch (err) {
                console.error('Failed to set remote answer:', err);
            }
        };

        const handleIceCandidate = async ({ fromSocketId, candidate }) => {
            const pc = peers.get(fromSocketId);
            if (!pc || !candidate) return;

            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (err) {
                console.error('Failed to add ICE candidate:', err);
            }
        };

        const joinProctorRoom = () => {
            socket.emit('proctor:join-admin', { quizId });
        };

        socket.on('proctor:active-students', handleActiveStudents);
        socket.on('proctor:student-joined', handleStudentJoined);
        socket.on('proctor:student-left', handleStudentLeft);
        socket.on('proctor:answer', handleAnswer);
        socket.on('proctor:ice-candidate', handleIceCandidate);
        socket.on('connect', joinProctorRoom);

        if (socket.connected) {
            joinProctorRoom();
        }

        return () => {
            socket.emit('proctor:leave-admin', { quizId });
            socket.off('proctor:active-students', handleActiveStudents);
            socket.off('proctor:student-joined', handleStudentJoined);
            socket.off('proctor:student-left', handleStudentLeft);
            socket.off('proctor:answer', handleAnswer);
            socket.off('proctor:ice-candidate', handleIceCandidate);
            socket.off('connect', joinProctorRoom);

            peers.forEach((pc) => pc.close());
            peers.clear();
            setStreams({});
            setStudents([]);
        };
    }, [socket, quizId]);

    return (
        <ProtectedRoute allowedRoles={ADMIN_ROLES}>
            <main className="relative min-h-screen text-fg">
                <InteractiveBackground />
                <Navbar />

                <section className="relative z-10 w-full px-6 sm:px-10 py-10 space-y-6">
                    <Link
                        href={`/admin/quizzes/${quizId}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-accent hover:underline"
                    >
                        <ArrowLeft size={16} />
                        Back to Quiz Dashboard
                    </Link>

                    <div className="bg-surface/90 backdrop-blur-md border border-border rounded-2xl shadow-xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-wider text-accent uppercase mb-2 flex items-center gap-1.5">
                                <Radio size={14} className="text-red-600 animate-pulse" />
                                Live Proctoring
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                                {quizTitle}
                            </h1>
                            <p className="text-sm text-fg-muted mt-1">
                                Feeds Start Muted To Prevent Echo. Click The Speaker Icon On Any Tile To Listen In.
                            </p>
                        </div>

                        <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2.5 text-sm font-bold shrink-0 self-start">
                            <Users size={16} className="text-accent" />
                            <span>
                                {students.length} Active {students.length === 1 ? 'Student' : 'Students'}
                            </span>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {students.length === 0 ? (
                        <div className="bg-surface/80 backdrop-blur-md border border-border rounded-2xl p-14 text-center space-y-3">
                            <Video size={42} className="mx-auto text-accent opacity-80" />
                            <h2 className="text-lg font-bold">Waiting For Students To Join...</h2>
                            <p className="text-sm text-fg-muted max-w-md mx-auto">
                                Live Camera And Microphone Feeds Will Appear Here Automatically The Moment Students Start This Quiz And Grant Camera Permission.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {students.map((student) => (
                                <StudentVideoTile
                                    key={student.socketId}
                                    student={student}
                                    stream={streams[student.socketId]}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </ProtectedRoute>
    );
}

export default function LiveProctorPage() {
    return (
        <Suspense fallback={<PageSkeleton />}>
            <LiveProctorContent />
        </Suspense>
    );
}
