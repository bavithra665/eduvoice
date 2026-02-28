import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import voiceAssistant from '../services/voiceAssistant';
import '../styles/index.css';

const StudentDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Get student data from login
    useEffect(() => {
        console.log('StudentDashboard - location.state:', location.state);
        console.log('StudentDashboard - location.state?.studentData:', location.state?.studentData);
        
        if (location.state?.studentData) {
            setStudentData(prev => ({
                ...prev,
                ...location.state.studentData
            }));
            console.log('Student data loaded:', location.state.studentData);
        } else {
            console.log('No student data found in location.state');
        }
    }, [location.state]);

    const [status, setStatus] = useState('DASHBOARD: ONLINE');
    const [isListening, setIsListening] = useState(false);
    const [studentData, setStudentData] = useState({
        name: '',
        class: '',
        school: '',
        subjects: ['English', 'Science', 'Mathematics', 'Social Science']
    });
    const [notifications, setNotifications] = useState([]);
    const [currentLesson, setCurrentLesson] = useState('');
    const [isTeaching, setIsTeaching] = useState(false);
    const [isIdle, setIsIdle] = useState(false);
    const flowStarted = useRef(false);
    const idleTimer = useRef(null);
    
    // Mock quiz data for assessments
    const mockQuiz = [
        { question: "What is the tool that allows students to learn about the world?", answer: "education" },
        { question: "What does education empower us to do?", answer: "speak out" },
        { question: "What can we realize through education?", answer: "dreams" },
        { question: "How does education help us in life?", answer: "decisions" },
        { question: "Is education important for our future?", answer: "yes" }
    ];
    
    // Dynamic lesson content based on uploaded books
    const [lessons, setLessons] = useState({
        'English': [
            {
                title: 'The Importance of Education',
                content: 'Education is a tool that allows students to learn about the world and themselves. It empowers us to speak out and realize our dreams. Education helps us understand different perspectives and makes us better citizens.',
                topics: ['learning', 'empowerment', 'dreams', 'citizenship']
            },
            {
                title: 'Reading Comprehension',
                content: 'Reading helps us understand new ideas, vocabulary, and perspectives. It improves our communication skills and expands our knowledge about the world around us.',
                topics: ['comprehension', 'vocabulary', 'communication', 'knowledge']
            }
        ],
        'Science': [
            {
                title: 'The Scientific Method',
                content: 'The scientific method is a systematic way of learning about the world through observation and experimentation. It helps us think critically and test our ideas to find the truth.',
                topics: ['observation', 'experimentation', 'critical thinking', 'testing']
            },
            {
                title: 'Cells and Life',
                content: 'All living things are made of cells. Cells are the building blocks of life and work together to keep organisms alive and functioning.',
                topics: ['cells', 'life', 'organisms', 'building blocks']
            }
        ],
        'Mathematics': [
            {
                title: 'Problem Solving',
                content: 'Mathematics teaches us to solve problems step by step. It helps us think logically and find solutions to complex challenges.',
                topics: ['problem solving', 'logic', 'step-by-step', 'solutions']
            },
            {
                title: 'Numbers and Patterns',
                content: 'Numbers help us understand quantity and patterns in the world. Mathematics shows us how things are connected and helps us make predictions.',
                topics: ['numbers', 'patterns', 'connections', 'predictions']
            }
        ]
    });

    useEffect(() => {
        if (!flowStarted.current) {
            startStudentFlow();
            flowStarted.current = true;
        }
    }, []);

    // Idle detection for AI assistant
    useEffect(() => {
        const resetIdleTimer = () => {
            clearTimeout(idleTimer.current);
            idleTimer.current = setTimeout(() => {
                setIsIdle(true);
                startIdleInteraction();
            }, 30000); // 30 seconds of inactivity
        };

        resetIdleTimer();
        return () => clearTimeout(idleTimer.current);
    }, []);

    const startStudentFlow = async () => {
        setStatus('WELCOMING STUDENT...');
        
        // Wait a moment for student data to be fully loaded
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Ensure student data is available before speaking
        if (!studentData.name || !studentData.class) {
            console.log('Student data not ready, retrying...');
            setTimeout(() => startStudentFlow(), 1000);
            return;
        }
        
        const hasNotifications = notifications.length > 0;
        const welcomeText = hasNotifications 
            ? `Welcome ${studentData.name} from class ${studentData.class}. You have ${notifications.length} notifications from your teachers.`
            : `Welcome ${studentData.name} from class ${studentData.class}. Welcome to EduVoice AI. I am here to help you learn today.`;
        
        console.log('Speaking welcome message:', welcomeText);
        
        // Break the message into smaller parts for better speech
        const greeting = `Welcome ${studentData.name} from class ${studentData.class}.`;
        
        voiceAssistant.speak(greeting, async () => {
            console.log('Greeting spoken, continuing with rest of message...');
            
            if (hasNotifications) {
                const notificationMsg = `You have ${notifications.length} notifications from your teachers.`;
                voiceAssistant.speak(notificationMsg, async () => {
                    const notification = notifications[0];
                    voiceAssistant.speak(`You have a notification: ${notification.message} from ${notification.teacher}. Would you like to take this assessment first, or continue with regular study?`, async () => {
                        setIsListening(true);
                        const result = await voiceAssistant.listen(
                            (res) => {
                                setIsListening(false);
                                if (res.includes('assessment') || res.includes('yes') || res.includes('take')) {
                                    handleAssessmentFlow(notification);
                                } else {
                                    continueRegularStudy();
                                }
                            },
                            (err) => {
                                setIsListening(false);
                                voiceAssistant.speak("I didn't hear that. Let's continue with your regular study.", continueRegularStudy);
                            }
                        );
                    });
                });
            } else {
                const welcomeMsg = "Welcome to EduVoice AI. I am here to help you learn today.";
                voiceAssistant.speak(welcomeMsg, async () => {
                    continueRegularStudy();
                });
            }
        });
    };

    const continueRegularStudy = () => {
        const subjectsText = `You are studying ${studentData.class}. Available subjects are: ${studentData.subjects.join(', ')}. Which subject would you like to study today?`;
        
        voiceAssistant.speak(subjectsText, async () => {
            setIsListening(true);
            const subResult = await voiceAssistant.listen(
                (res) => {
                    setIsListening(false);
                    if (res.includes('english')) {
                        handleSubjectSelection('English');
                    } else if (res.includes('maths') || res.includes('mathematics')) {
                        handleSubjectSelection('Mathematics');
                    } else if (res.includes('science')) {
                        handleSubjectSelection('Science');
                    } else if (res.includes('social')) {
                        handleSubjectSelection('Social Science');
                    } else {
                        voiceAssistant.speak(`I heard ${res}. Let's start with English.`, () => handleSubjectSelection('English'));
                    }
                },
                (err) => {
                    setIsListening(false);
                    voiceAssistant.speak("Please say a subject name clearly.", continueRegularStudy);
                }
            );
        });
    };

    const startIdleInteraction = () => {
        voiceAssistant.speak("I'm here to help! Do you have any questions or need assistance with anything?", async () => {
            setIsListening(true);
            const response = await voiceAssistant.listen(
                (res) => {
                    setIsListening(false);
                    setIsIdle(false);
                    handleUserQuery(res);
                },
                (err) => {
                    setIsListening(false);
                    setIsIdle(false);
                }
            );
        });
    };

    const handleUserQuery = (query) => {
        if (query.includes('teach') || query.includes('lesson')) {
            // Extract subject from query
            if (query.includes('english')) {
                handleSubjectSelection('English');
            }
        } else {
            voiceAssistant.speak("I can help you with lessons, doubts, or assessments. What would you like?", continueRegularStudy);
        }
    };

    const handleAssessmentFlow = (notification) => {
        setStatus('ASSESSMENT MODE ACTIVE');
        voiceAssistant.speak(`Starting ${notification.subject} assessment. I will ask you questions based on what you've learned. Are you ready?`, async () => {
            setIsListening(true);
            const result = await voiceAssistant.listen(
                (res) => {
                    setIsListening(false);
                    if (res.includes('yes') || res.includes('ready') || res.includes('start')) {
                        startAssessmentQuiz(0);
                    } else {
                        voiceAssistant.speak("Take your time. Say 'ready' when you want to begin.", () => handleAssessmentFlow(notification));
                    }
                },
                (err) => {
                    setIsListening(false);
                    voiceAssistant.speak("I didn't hear that. Say 'ready' when you're prepared.", () => handleAssessmentFlow(notification));
                }
            );
        });
    };

    const startAssessmentQuiz = (index) => {
        if (index >= mockQuiz.length) {
            voiceAssistant.speak("Excellent work! You've completed the assessment. Your results have been saved. Let's go back to your regular study.", () => {
                continueRegularStudy();
            });
            return;
        }

        setStatus(`ASSESSMENT Q${index + 1}/${mockQuiz.length}`);
        voiceAssistant.speak(mockQuiz[index].question, async () => {
            setIsListening(true);
            await voiceAssistant.listen((ans) => {
                setIsListening(false);
                const correct = ans.includes(mockQuiz[index].answer);
                if (correct) {
                    voiceAssistant.speak("Correct! Well done. Next question.", () => startAssessmentQuiz(index + 1));
                } else {
                    voiceAssistant.speak(`The correct answer was ${mockQuiz[index].answer}. Don't worry, you'll get the next one. Let's continue.`, () => startAssessmentQuiz(index + 1));
                }
            });
        });
    };

    const handleSubjectSelection = (subject) => {
        setStatus(`FETCHING LESSON: ${subject.toUpperCase()}...`);
        setCurrentLesson(`${subject} Lesson 1`);
        voiceAssistant.speak(`Great choice! I'll teach you ${subject} Lesson 1. The topic is 'The Importance of Education'. Shall I start this lesson?`, async () => {
            setIsListening(true);
            const res = await voiceAssistant.listen((ans) => {
                setIsListening(false);
                if (ans.includes('yes') || ans.includes('start') || ans.includes('okay')) {
                    startTeaching(subject);
                } else {
                    voiceAssistant.speak("Ready when you are. Say 'start' when you want to begin.", () => handleSubjectSelection(subject));
                }
            });
        });
    };

    const startTeaching = (subject) => {
        setIsTeaching(true);
        setStatus(`TEACHING: ${subject.toUpperCase()}...`);
        
        // Get current lesson index for this subject
        const subjectLessons = lessons[subject] || [];
        const currentLessonIndex = subjectLessons.findIndex(lesson => lesson.title === currentLesson) + 1;
        const currentLessonData = subjectLessons[currentLessonIndex] || subjectLessons[0];
        
        if (!currentLessonData) {
            voiceAssistant.speak(`No lessons available for ${subject} yet. Please ask your teacher to upload content.`, () => {
                setIsTeaching(false);
                continueRegularStudy();
            });
            return;
        }
        
        const lessonContent = `Welcome to ${subject} Lesson ${currentLessonIndex}. Today, we will study '${currentLessonData.title}'. ${currentLessonData.content}`;
        
        voiceAssistant.speak(lessonContent, () => {
            voiceAssistant.speak("Do you have any doubts about this lesson? Feel free to ask me anything.", async () => {
                setIsListening(true);
                const res = await voiceAssistant.listen((ans) => {
                    setIsListening(false);
                    if (ans.includes('yes') || ans.includes('what') || ans.includes('how') || ans.includes('doubt')) {
                        handleDoubtResolution(subject, currentLessonData);
                    } else {
                        handleSummaryPhase(subject, currentLessonData);
                    }
                });
            });
        });
    };

    const handleDoubtResolution = (subject, currentLessonData) => {
        voiceAssistant.speak("What is your doubt? I'm here to help you understand better.", async () => {
            setIsListening(true);
            const doubt = await voiceAssistant.listen((doubtText) => {
                setIsListening(false);
                voiceAssistant.speak(`That's a great question about ${doubtText}. Let me explain: Education is important because it gives us knowledge to make good decisions in life. It helps us solve problems and achieve our goals. Think of education as a key that opens many doors in your future. Does this explanation help?`, async () => {
                    setIsListening(true);
                    const clarification = await voiceAssistant.listen((res) => {
                        setIsListening(false);
                        if (res.includes('yes') || res.includes('clear') || res.includes('understand')) {
                            voiceAssistant.speak("Excellent! I'm glad I could help clarify. Let's continue with the lesson.", () => handleSummaryPhase(subject));
                        } else {
                            voiceAssistant.speak("Let me explain it differently. Education is like learning the rules of life - it helps you understand how things work and how you can succeed. Is this clearer?", async () => {
                                setIsListening(true);
                                const response = await voiceAssistant.listen((ans) => {
                                    setIsListening(false);
                                    voiceAssistant.speak("I'll always be here to help you understand. Let's move forward with the lesson.", () => handleSummaryPhase(subject));
                                });
                            });
                        }
                    });
                });
            });
        });
    };

    const handleSummaryPhase = (subject) => {
        setStatus('GENERATING SUMMARY...');
        voiceAssistant.speak("Great job learning today! Shall I give you a quick summary of what we studied?", async () => {
            setIsListening(true);
            await voiceAssistant.listen((ans) => {
                setIsListening(false);
                if (ans.includes('yes')) {
                    voiceAssistant.speak("In summary: Education is a powerful tool that helps us learn, grow, and achieve our dreams. It empowers us to make good decisions and become better citizens.", () => handleQuizPhase(subject));
                } else {
                    handleQuizPhase(subject);
                }
            });
        });
    };

    const handleQuizPhase = (subject) => {
        setStatus('QUIZ PREPARATION...');
        voiceAssistant.speak("Excellent work! Shall we move to the quiz now? There are 5 short questions to test your understanding.", async () => {
            setIsListening(true);
            await voiceAssistant.listen((ans) => {
                setIsListening(false);
                if (ans.includes('yes')) {
                    startQuiz(0, subject);
                } else {
                    voiceAssistant.speak("Okay, take your time. Say 'quiz' when you're ready.");
                }
            });
        });
    };

    const startQuiz = (index, subject) => {
        if (index >= mockQuiz.length) {
            completeTeachingSession(subject);
            return;
        }

        setStatus(`ASSESSMENT Q${index + 1}/${mockQuiz.length}`);
        voiceAssistant.speak(`Question ${index + 1}: ${mockQuiz[index].question}`, async () => {
            setIsListening(true);
            await voiceAssistant.listen((ans) => {
                setIsListening(false);
                const correct = ans.includes(mockQuiz[index].answer);
                if (correct) {
                    voiceAssistant.speak("Correct! Well done. Next question.", () => startQuiz(index + 1, subject));
                } else {
                    voiceAssistant.speak(`The correct answer is ${mockQuiz[index].answer}. Don't worry, you'll get the next one. Let's continue.`, () => startQuiz(index + 1, subject));
                }
            });
        });
    };

    const completeTeachingSession = (subject) => {
        setIsTeaching(false);
        setStatus('TEACHING SESSION COMPLETE');
        voiceAssistant.speak("Fantastic performance! You've completed the lesson and quiz successfully. Your dedication to learning is truly inspiring. Education is the key to your bright future, and you're unlocking it every day. Now you can take notes from today's lesson. Redirecting you to the Notes page.", () => {
            navigate('/notes', { 
                state: { 
                    topic: `${subject} Lesson 1 - The Importance of Education`,
                    studentData: studentData
                } 
            });
        });
    };

    return (
        <div className="dashboard-layout fade-in">
            <header className="header">
                <div>
                    <h1 style={{ fontSize: '2.5rem' }}>STUDENT HUB</h1>
                    <div className="status-badge">{status}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ textAlign: 'right', marginRight: '1rem' }}>
                        <p style={{ fontWeight: 800, fontSize: '1rem', color: '#007bff' }}>{studentData.name || 'Student'}</p>
                        <p style={{ fontSize: '0.9rem', opacity: 0.8, fontWeight: 600 }}>{studentData.class || 'Class'}</p>
                        <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>{studentData.school || 'School'}</p>
                    </div>
                    <div className="profile-icon" style={{
                        width: '45px',
                        height: '45px',
                        borderRadius: '50%',
                        background: '#007bff',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.2rem',
                        fontWeight: 800
                    }}>
                        {studentData.name ? studentData.name.charAt(0).toUpperCase() : 'S'}
                    </div>
                    <button 
                        onClick={() => {
                            if (notifications.length > 0) {
                                const notification = notifications[0];
                                voiceAssistant.speak(`You have ${notifications.length} notification(s). Latest: ${notification.message} from ${notification.teacher}. Would you like to take this assessment now?`, async () => {
                                    setIsListening(true);
                                    const result = await voiceAssistant.listen(
                                        (res) => {
                                            setIsListening(false);
                                            if (res.includes('yes') || res.includes('take')) {
                                                handleAssessmentFlow(notification);
                                            } else {
                                                voiceAssistant.speak("Okay, I'll remind you later. You can say 'notifications' anytime to check your messages.");
                                            }
                                        },
                                        (err) => {
                                            setIsListening(false);
                                            voiceAssistant.speak("I didn't hear that. You can say 'notifications' anytime to check your messages.");
                                        }
                                    );
                                });
                            } else {
                                voiceAssistant.speak("You have no new notifications. I'll let you know when teachers send assessments or announcements.");
                            }
                        }}
                        style={{ 
                            background: '#FFD700', 
                            color: 'black', 
                            border: '2px solid black', 
                            borderRadius: '50%', 
                            width: '40px', 
                            height: '40px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                            cursor: 'pointer',
                            position: 'relative'
                        }}
                        title={notifications.length > 0 ? `${notifications.length} notification(s)` : 'No notifications'}
                    >
                        {notifications.length > 0 ? (
                            <span style={{ position: 'relative' }}>
                                🔔
                                <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: 'red',
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '16px',
                                    height: '16px',
                                    fontSize: '0.7rem',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    {notifications.length}
                                </span>
                            </span>
                        ) : (
                            <span>🔔</span>
                        )}
                    </button>
                </div>
            </header>

            <main className="content-area" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div className="card" style={{ width: '100%', maxWidth: '800px', textAlign: 'center', padding: '5rem' }}>
                    <div className="voice-orb-wrapper" style={{ margin: '0 auto 3rem' }}>
                        <div className="orb-ring"></div>
                        <div className={`voice-orb ${isListening ? 'listening' : ''}`}>
                            <div className="pulse-layer"></div>
                            <span style={{ fontSize: '4rem', zIndex: 10 }}>{isListening ? '👂' : '🗣️'}</span>
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <h2 style={{ fontSize: '2rem' }}>EDUVOICE AI READY</h2>
                        <p style={{ fontWeight: 600, fontSize: '1.2rem', color: '#666' }}>
                            DEDICATED CHANNEL FOR VISUALLY IMPAIRED LEARNERS
                        </p>
                        {notifications.length > 0 && (
                            <div style={{
                                marginTop: '2rem',
                                padding: '1rem',
                                background: 'var(--accent-yellow)',
                                border: '2px solid black',
                                borderRadius: '8px'
                            }}>
                                <p style={{ fontWeight: 800, fontSize: '0.9rem' }}>
                                    📢 {notifications[0].message}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default StudentDashboard;
