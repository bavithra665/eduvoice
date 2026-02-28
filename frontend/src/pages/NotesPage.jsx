import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import voiceAssistant from '../services/voiceAssistant';
import '../styles/index.css';

const NotesPage = () => {
    const location = useLocation();
    const [topic, setTopic] = useState(location.state?.topic || 'GENERAL LEARNING');
    const [notes, setNotes] = useState([]);
    const [isListening, setIsListening] = useState(false);
    const [currentNote, setCurrentNote] = useState('');
    const flowStarted = useRef(false);

    useEffect(() => {
        if (!flowStarted.current) {
            startNotesFlow();
            flowStarted.current = true;
        }
    }, []);

    const startNotesFlow = async () => {
        const introText = `Welcome to your study notes for ${topic}. Let's capture what you learned today. Please tell me what you remember from the lesson.`;

        voiceAssistant.speak(introText, async () => {
            setIsListening(true);
            await voiceAssistant.listen(
                (res) => {
                    setIsListening(false);
                    const timestamp = new Date().toLocaleTimeString();
                    const newNote = `${timestamp}: ${res}`;
                    setNotes(prev => [...prev, newNote]);
                    setCurrentNote(res);
                    
                    voiceAssistant.speak(`I've noted: ${res}. Would you like to add anything else about this topic?`, async () => {
                        setIsListening(true);
                        await voiceAssistant.listen((ans) => {
                            setIsListening(false);
                            if (ans.includes('yes') || ans.includes('add') || ans.includes('more')) {
                                continueTakingNotes();
                            } else {
                                finalizeNotes();
                            }
                        });
                    });
                },
                (err) => {
                    setIsListening(false);
                    voiceAssistant.speak("I didn't hear that clearly. What was the main point you remember from the lesson?", startNotesFlow);
                }
            );
        });
    };

    const continueTakingNotes = () => {
        voiceAssistant.speak("Please continue with your next point.", async () => {
            setIsListening(true);
            await voiceAssistant.listen(
                (res) => {
                    setIsListening(false);
                    const timestamp = new Date().toLocaleTimeString();
                    const newNote = `${timestamp}: ${res}`;
                    setNotes(prev => [...prev, newNote]);
                    setCurrentNote(res);
                    
                    voiceAssistant.speak(`Added: ${res}. Any other points you'd like to remember?`, async () => {
                        setIsListening(true);
                        await voiceAssistant.listen((ans) => {
                            setIsListening(false);
                            if (ans.includes('yes') || ans.includes('add') || ans.includes('more')) {
                                continueTakingNotes();
                            } else {
                                finalizeNotes();
                            }
                        });
                    });
                },
                (err) => {
                    setIsListening(false);
                    voiceAssistant.speak("Let's try again. What else would you like to note down?", continueTakingNotes);
                }
            );
        });
    };

    const finalizeNotes = () => {
        const summaryText = `Perfect! I've saved your notes for ${topic}. You have ${notes.length} points recorded. These notes are automatically saved and you can review them anytime. Great job today!`;
        voiceAssistant.speak(summaryText);
    };

    return (
        <div className="dashboard-layout fade-in">
            <header className="header" style={{ marginBottom: '3rem' }}>
                <div>
                    <h1 style={{ fontSize: '3rem' }}>STUDY NOTES</h1>
                    <div className="status-badge" style={{ marginTop: '0.5rem' }}>AI SESSION ACTIVE</div>
                </div>
                <div className="profile-icon">N</div>
            </header>

            <main className="content-area" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className="voice-orb-wrapper" style={{ margin: '0 auto 3rem' }}>
                    <div className="orb-ring"></div>
                    <div className={`voice-orb ${isListening ? 'listening' : ''}`}>
                        <div className="pulse-layer"></div>
                        <span style={{ fontSize: '4rem', zIndex: 10 }}>{isListening ? '📝' : '👂'}</span>
                    </div>
                </div>

                <div className="card" style={{ width: '100%', maxWidth: '900px', padding: '3rem' }}>
                    <h2 style={{ borderBottom: '4px solid black', display: 'inline-block', marginBottom: '2rem', fontSize: '2.2rem' }}>
                        {topic.toUpperCase()}
                    </h2>
                    
                    {notes.length > 0 ? (
                        <div style={{ textAlign: 'left' }}>
                            <h3 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', fontWeight: 800 }}>YOUR VOICE NOTES:</h3>
                            {notes.map((note, index) => (
                                <div key={index} style={{
                                    marginBottom: '1rem',
                                    padding: '1rem',
                                    background: '#F9F9F9',
                                    border: '2px solid black',
                                    borderRadius: '4px'
                                }}>
                                    <p style={{ fontWeight: 600, fontSize: '1rem' }}>{note}</p>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem' }}>
                            <p style={{ fontSize: '1.5rem', fontWeight: 600, color: '#666' }}>
                                READY TO CAPTURE VOICE NOTES...
                            </p>
                            <p style={{ fontSize: '1.1rem', marginTop: '1rem', opacity: 0.8 }}>
                                Speak naturally and I'll record your learning points
                            </p>
                        </div>
                    )}
                    
                    {currentNote && (
                        <div style={{
                            marginTop: '2rem',
                            padding: '1.5rem',
                            background: 'var(--accent-yellow)',
                            border: '3px solid black',
                            textAlign: 'center'
                        }}>
                            <p style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                                LATEST: {currentNote}
                            </p>
                        </div>
                    )}
                </div>

                <div style={{ marginTop: '2rem' }}>
                    <p style={{ fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px' }}>
                        {isListening ? '🎤 LISTENING...' : '💭 AI READY'}
                    </p>
                    <p style={{ fontSize: '0.9rem', opacity: 0.7, marginTop: '0.5rem' }}>
                        Notes captured: {notes.length} points
                    </p>
                </div>
            </main>
        </div>
    );
};

export default NotesPage;
