import React, { useState, useRef, useEffect } from 'react';
import { Camera, Send, Mic, X, Activity, CheckCircle, ArrowRight, Video, MessageCircle } from 'lucide-react';

const ConversationalPhysioApp = () => {
  const [messages, setMessages] = useState([
    {
      type: 'ai',
      text: "Hi! I'm your AI physiotherapy assistant. Tell me about your pain or discomfort - where does it hurt and when did it start?",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [currentAssessment, setCurrentAssessment] = useState(null);
  const [assessmentData, setAssessmentData] = useState({});
  const [showExercises, setShowExercises] = useState(false);
  const [diagnosis, setDiagnosis] = useState(null);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const messagesEndRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Knowledge base with diagnostic questions and tests
  const diagnosticFlows = {
    knee: {
      initialQuestions: [
        "Where exactly on your knee does it hurt? (front, side, back, or all around)",
        "Does it hurt more going up stairs, down stairs, or both?",
        "Is the pain worse after sitting for a long time?",
        "When did this pain start? Was it sudden or gradual?"
      ],
      conditions: {
        runnersKnee: {
          name: "Patellofemoral Pain Syndrome (Runner's Knee)",
          keywords: ['front', 'anterior', 'kneecap', 'stairs', 'sitting', 'running'],
          tests: ['single_leg_squat', 'knee_bend'],
          exercises: [
            {
              name: 'Quadriceps Strengthening - Straight Leg Raises',
              description: 'Lie on your back with one leg bent. Keep the other leg straight and lift it to the height of the bent knee. Hold for 2 seconds, then lower slowly.',
              sets: '3 sets of 15 repetitions, twice daily',
              gif: 'leg-raise',
              evidence: 'Powers CM, et al. Patellofemoral pain: proximal, distal, and local factors. J Orthop Sports Phys Ther. 2012'
            },
            {
              name: 'Clamshell Exercise',
              description: 'Lie on your side with knees bent. Keep feet together and lift your top knee while keeping hips stable. Focus on feeling it in your hip.',
              sets: '3 sets of 15 repetitions each side, daily',
              gif: 'clamshell',
              evidence: 'Boling MC, et al. A prospective investigation of biomechanical risk factors. Br J Sports Med. 2010'
            },
            {
              name: 'Wall Sits',
              description: 'Stand with your back against a wall. Slide down until knees are at 90 degrees. Hold this position.',
              sets: 'Hold for 30-60 seconds, 3 times, twice daily',
              gif: 'wall-sit',
              evidence: 'Witvrouw E, et al. Patellofemoral pain syndrome. Sports Med. 2000'
            }
          ]
        },
        meniscus: {
          name: 'Meniscus Injury',
          keywords: ['clicking', 'locking', 'popping', 'twisted', 'sudden'],
          tests: ['knee_rotation', 'deep_squat'],
          exercises: [
            {
              name: 'Gentle Range of Motion',
              description: 'Sit and slowly bend and straighten your knee within comfortable range.',
              sets: '10-15 repetitions, 3 times daily',
              gif: 'knee-flex',
              evidence: 'Monk AP, et al. Surgical versus conservative interventions for meniscal tears. Cochrane Database. 2016'
            }
          ]
        }
      }
    },
    shoulder: {
      initialQuestions: [
        "Where on your shoulder does it hurt? (front, top, side, or back)",
        "Can you lift your arm above your head? Does it hurt at a certain angle?",
        "Does it hurt when you reach behind your back?",
        "Is the pain worse at night when lying on that shoulder?"
      ],
      conditions: {
        impingement: {
          name: 'Shoulder Impingement Syndrome',
          keywords: ['overhead', 'lifting', 'night pain', 'side', 'top'],
          tests: ['arm_raise', 'external_rotation'],
          exercises: [
            {
              name: 'Pendulum Exercise',
              description: 'Bend forward and let your arm hang. Gently swing it in small circles, then side to side.',
              sets: '2-3 minutes, 2-3 times daily',
              gif: 'pendulum',
              evidence: 'Michener LA, et al. Subacromial impingement syndrome. J Orthop Sports Phys Ther. 2003'
            },
            {
              name: 'Scapular Squeeze',
              description: 'Sit or stand with good posture. Squeeze your shoulder blades together, hold for 5 seconds.',
              sets: '3 sets of 15 repetitions, twice daily',
              gif: 'scapular-squeeze',
              evidence: 'Kibler WB, et al. The role of the scapula in athletic shoulder function. Am J Sports Med. 2012'
            },
            {
              name: 'External Rotation with Band',
              description: 'Hold elastic band with elbow at side bent 90°. Rotate forearm outward against resistance.',
              sets: '3 sets of 12 repetitions, daily',
              gif: 'external-rotation',
              evidence: 'Reinold MM, et al. Electromyographic analysis of the rotator cuff. Am J Sports Med. 2004'
            }
          ]
        }
      }
    },
    back: {
      initialQuestions: [
        "Where exactly in your back does it hurt? (lower, middle, or upper)",
        "Does the pain go down your leg?",
        "Is it worse when bending forward or backward?",
        "How long have you had this pain?"
      ],
      conditions: {
        lowerBackPain: {
          name: 'Mechanical Lower Back Pain',
          keywords: ['lower', 'lumbar', 'bending', 'stiff'],
          tests: ['forward_bend', 'back_extension'],
          exercises: [
            {
              name: 'Cat-Cow Stretch',
              description: 'On hands and knees, alternate between arching your back up (cat) and letting it sag down (cow).',
              sets: '10-15 repetitions, 2-3 times daily',
              gif: 'cat-cow',
              evidence: 'McGill SM. Low back stability. Exerc Sport Sci Rev. 2001'
            },
            {
              name: 'Bird Dog',
              description: 'On hands and knees, extend opposite arm and leg while keeping core stable. Hold 5-10 seconds.',
              sets: '3 sets of 10 repetitions each side, daily',
              gif: 'bird-dog',
              evidence: 'Kavcic N, et al. Determining the stabilizing role of muscles. Eur Spine J. 2004'
            },
            {
              name: 'Pelvic Tilt',
              description: 'Lie on back with knees bent. Flatten your lower back against the floor by tilting pelvis.',
              sets: '3 sets of 10 repetitions, twice daily',
              gif: 'pelvic-tilt',
              evidence: 'Delitto A, et al. Low back pain clinical practice guidelines. J Orthop Sports Phys Ther. 2012'
            }
          ]
        }
      }
    }
  };

  // Vision assessment tests with visual guides
  const visionTests = {
    single_leg_squat: {
      name: 'Single Leg Squat Test',
      instruction: "Stand on your affected leg. I'll guide you to squat down slowly. Watch for the green line - try to keep your knee tracking over your toes.",
      duration: 10,
      guides: [
        { type: 'line', color: 'green', from: 'hip', to: 'knee', label: 'Keep aligned' },
        { type: 'line', color: 'green', from: 'knee', to: 'ankle', label: 'Track over toes' },
        { type: 'circle', color: 'red', at: 'knee', label: 'Watch for inward collapse' }
      ]
    },
    knee_bend: {
      name: 'Knee Flexion Test',
      instruction: "Slowly bend your knee as far as comfortable. The green line shows good alignment.",
      duration: 8,
      guides: [
        { type: 'line', color: 'green', from: 'hip', to: 'knee', label: 'Smooth movement' },
        { type: 'arc', color: 'blue', at: 'knee', label: 'Range of motion' }
      ]
    },
    arm_raise: {
      name: 'Shoulder Elevation Test',
      instruction: "Slowly raise your arm straight up. Tell me if and where you feel pain. Green line shows the path.",
      duration: 10,
      guides: [
        { type: 'line', color: 'green', from: 'shoulder', to: 'hand', label: 'Smooth arc' },
        { type: 'circle', color: 'yellow', at: 'shoulder', label: 'Watch for pain here' }
      ]
    },
    forward_bend: {
      name: 'Forward Flexion Test',
      instruction: "Slowly bend forward as if touching your toes. The green line shows smooth spinal curve.",
      duration: 10,
      guides: [
        { type: 'curve', color: 'green', along: 'spine', label: 'Smooth curve' },
        { type: 'circle', color: 'red', at: 'lumbar', label: 'Note any pain' }
      ]
    }
  };

  // AI response logic
  const analyzeUserInput = (text) => {
    const lowerText = text.toLowerCase();
    
    // Identify pain area
    let area = null;
    if (lowerText.includes('knee') || lowerText.includes('leg')) area = 'knee';
    else if (lowerText.includes('shoulder') || lowerText.includes('arm')) area = 'shoulder';
    else if (lowerText.includes('back') || lowerText.includes('spine')) area = 'back';

    return { area, text: lowerText };
  };

  const generateAIResponse = (userInput) => {
    const analysis = analyzeUserInput(userInput);
    
    // Initial pain area identification
    if (!assessmentData.area && analysis.area) {
      setAssessmentData({ ...assessmentData, area: analysis.area, responses: [] });
      return {
        text: `I understand you're having ${analysis.area} pain. Let me ask you a few questions to better understand your condition. ${diagnosticFlows[analysis.area].initialQuestions[0]}`,
        needsInput: true
      };
    }

    // Follow-up questions
    if (assessmentData.area && !assessmentData.readyForAssessment) {
      const currentQ = assessmentData.responses?.length || 0;
      const questions = diagnosticFlows[assessmentData.area].initialQuestions;
      
      // Store response
      const newResponses = [...(assessmentData.responses || []), userInput];
      
      if (currentQ < questions.length - 1) {
        setAssessmentData({ ...assessmentData, responses: newResponses });
        return {
          text: questions[currentQ + 1],
          needsInput: true
        };
      } else {
        // Ready for physical assessment
        setAssessmentData({ ...assessmentData, responses: newResponses, readyForAssessment: true });
        return {
          text: "Thank you for those details. Based on what you've told me, I'd like to do a quick movement assessment using your camera. This will help me confirm the diagnosis. Can I access your camera to guide you through some movements?",
          needsCamera: true
        };
      }
    }

    // Default response
    return {
      text: "I'd like to help you. Could you tell me more about where you're experiencing pain?",
      needsInput: true
    };
  };

  // Send message
  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage = {
      type: 'user',
      text: inputText,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);

    // Generate AI response
    setTimeout(() => {
      const aiResponse = generateAIResponse(inputText);
      const aiMessage = {
        type: 'ai',
        text: aiResponse.text,
        needsCamera: aiResponse.needsCamera,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMessage]);
    }, 800);

    setInputText('');
  };

  // Start camera with visual guides
  const startCameraAssessment = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: 1280, height: 720 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setCameraActive(true);
        
        // Determine which test to run
        const area = assessmentData.area;
        const responses = assessmentData.responses.join(' ').toLowerCase();
        
        let testToRun = null;
        if (area === 'knee') {
          testToRun = 'single_leg_squat';
        } else if (area === 'shoulder') {
          testToRun = 'arm_raise';
        } else if (area === 'back') {
          testToRun = 'forward_bend';
        }
        
        setCurrentAssessment(testToRun);
        drawVisualGuides(testToRun);
      }
    } catch (err) {
      alert('Camera access denied. Please enable camera permissions to continue with the movement assessment.');
    }
  };

  // Draw visual guides on video
  const drawVisualGuides = (testType) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;

    const test = visionTests[testType];
    if (!test) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw guide overlays based on test type
      if (testType === 'single_leg_squat') {
        // Draw vertical alignment line (green)
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.5, canvas.height * 0.3);
        ctx.lineTo(canvas.width * 0.5, canvas.height * 0.8);
        ctx.stroke();
        
        // Draw knee tracking circle (red)
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(canvas.width * 0.5, canvas.height * 0.6, 30, 0, Math.PI * 2);
        ctx.stroke();
        
        // Add labels
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('Keep knee aligned', canvas.width * 0.52, canvas.height * 0.35);
        
        ctx.fillStyle = '#EF4444';
        ctx.fillText('Avoid inward collapse', canvas.width * 0.52, canvas.height * 0.58);
      } else if (testType === 'arm_raise') {
        // Draw arm path arc (green)
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.arc(canvas.width * 0.5, canvas.height * 0.6, 150, Math.PI, Math.PI * 1.5);
        ctx.stroke();
        
        // Pain zone marker (yellow)
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(canvas.width * 0.35, canvas.height * 0.4, 25, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('Follow this path', canvas.width * 0.55, canvas.height * 0.45);
        
        ctx.fillStyle = '#F59E0B';
        ctx.fillText('Note pain here?', canvas.width * 0.15, canvas.height * 0.38);
      } else if (testType === 'forward_bend') {
        // Draw spinal curve guide (green)
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 5]);
        ctx.beginPath();
        ctx.moveTo(canvas.width * 0.5, canvas.height * 0.2);
        ctx.quadraticCurveTo(canvas.width * 0.6, canvas.height * 0.5, canvas.width * 0.5, canvas.height * 0.8);
        ctx.stroke();
        
        // Lower back marker (red)
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3;
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(canvas.width * 0.55, canvas.height * 0.5, 25, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = '#10B981';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('Smooth curve', canvas.width * 0.62, canvas.height * 0.3);
        
        ctx.fillStyle = '#EF4444';
        ctx.fillText('Watch for pain', canvas.width * 0.58, canvas.height * 0.48);
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    animate();
  };

  // Complete assessment
  const completeAssessment = () => {
    stopCamera();
    
    // Generate diagnosis based on area and responses
    const area = assessmentData.area;
    const conditions = diagnosticFlows[area].conditions;
    
    // Simple keyword matching for demo
    let matchedCondition = null;
    const responseText = assessmentData.responses.join(' ').toLowerCase();
    
    for (const [key, condition] of Object.entries(conditions)) {
      const matches = condition.keywords.filter(kw => responseText.includes(kw)).length;
      if (matches > 0) {
        matchedCondition = condition;
        break;
      }
    }
    
    // Default to first condition if no match
    if (!matchedCondition) {
      matchedCondition = Object.values(conditions)[0];
    }
    
    setDiagnosis(matchedCondition);
    
    const diagnosisMessage = {
      type: 'ai',
      text: `Based on your symptoms and movement assessment, this appears consistent with **${matchedCondition.name}**. The good news is that this condition typically responds well to targeted exercises and activity modification. Let me show you a rehabilitation program.`,
      showExerciseButton: true,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, diagnosisMessage]);
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      setCameraActive(false);
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  // Exercise GIF component (animated)
  const ExerciseGIF = ({ type }) => {
    const [frame, setFrame] = useState(0);
    
    useEffect(() => {
      const interval = setInterval(() => {
        setFrame(f => (f + 1) % 60);
      }, 50);
      return () => clearInterval(interval);
    }, []);

    const animations = {
      'leg-raise': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <defs>
            <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4A90E2" />
              <stop offset="100%" stopColor="#357ABD" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          <rect x="50" y="220" width="200" height="15" fill="#8B7355" rx="3" />
          
          {/* Body */}
          <circle cx="150" cy="120" r="20" fill="#FFD6A5" />
          <rect x="140" y="140" width="20" height="60" fill="url(#bodyGrad)" rx="5" />
          
          {/* Static leg */}
          <rect x="155" y="200" width="15" height="40" fill="url(#bodyGrad)" rx="5" />
          
          {/* Animated leg */}
          <g transform={`rotate(${-45 * Math.sin(frame * 0.1)} 145 200)`} transformOrigin="145 200">
            <rect x="135" y="200" width="15" height="50" fill="#E74C3C" rx="5" />
            <line 
              x1="142" 
              y1="200" 
              x2="142" 
              y2={165 - 25 * Math.sin(frame * 0.1)} 
              stroke="#FFA500" 
              strokeWidth="3" 
              strokeDasharray="5,5"
            />
          </g>
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Straight Leg Raise
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Lift slowly and hold
          </text>
        </svg>
      ),
      'clamshell': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          <rect x="50" y="180" width="200" height="15" fill="#8B7355" rx="3" />
          
          {/* Body lying on side */}
          <circle cx="100" cy="140" r="18" fill="#FFD6A5" />
          <ellipse cx="140" cy="150" rx="35" ry="20" fill="#4A90E2" />
          
          {/* Static lower leg */}
          <rect x="165" y="155" width="45" height="12" fill="#4A90E2" rx="4" />
          
          {/* Animated upper leg (clamshell motion) */}
          <g transform={`rotate(${25 * Math.sin(frame * 0.08)} 165 165)`} transformOrigin="165 165">
            <rect x="165" y="140" width="45" height="12" fill="#E74C3C" rx="4" />
          </g>
          
          {/* Motion arc */}
          <path 
            d="M 175 145 Q 195 120, 220 135" 
            stroke="#FFA500" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="5,5"
            opacity={0.5 + 0.5 * Math.sin(frame * 0.08)}
          />
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Clamshell Exercise
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Keep feet together, lift knee
          </text>
        </svg>
      ),
      'wall-sit': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          <rect x="200" y="0" width="100" height="300" fill="#D1D5DB" />
          
          {/* Person in wall sit position */}
          <circle cx="150" cy="100" r="20" fill="#FFD6A5" />
          <rect x="140" y="120" width="20" height="40" fill="#4A90E2" rx="5" />
          
          {/* Thighs (horizontal) */}
          <rect x="100" y="155" width="50" height="18" fill="#4A90E2" rx="5" />
          <rect x="150" y="155" width="50" height="18" fill="#4A90E2" rx="5" />
          
          {/* Shins (vertical) */}
          <rect x="100" y="173" width="18" height="55" fill="#4A90E2" rx="5" />
          <rect x="182" y="173" width="18" height="55" fill="#4A90E2" rx="5" />
          
          {/* 90 degree angle indicator */}
          <line x1="150" y1="160" x2="120" y2="160" stroke="#10B981" strokeWidth="3" />
          <line x1="109" y1="160" x2="109" y2="190" stroke="#10B981" strokeWidth="3" />
          <text x="115" y="175" fill="#10B981" fontSize="14" fontWeight="bold">90°</text>
          
          {/* Timer animation */}
          <circle cx="150" cy="260" r="20" stroke="#E74C3C" strokeWidth="3" fill="none" 
            strokeDasharray={`${2 * Math.PI * 20 * (frame % 60) / 60} ${2 * Math.PI * 20}`}
            transform="rotate(-90 150 260)"
          />
          <text x="150" y="265" textAnchor="middle" fill="#E74C3C" fontSize="12" fontWeight="bold">
            {Math.floor((frame % 60) / 2)}s
          </text>
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Wall Sit Hold
          </text>
        </svg>
      ),
      'pendulum': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Person bent over */}
          <circle cx="150" cy="100" r="18" fill="#FFD6A5" />
          <rect x="140" y="118" width="20" height="50" fill="#4A90E2" rx="5" transform="rotate(80 150 118)" />
          
          {/* Support arm */}
          <line x1="145" y1="130" x2="100" y2="180" stroke="#4A90E2" strokeWidth="12" />
          <circle cx="100" cy="180" r="8" fill="#4A90E2" />
          
          {/* Swinging arm (pendulum) */}
          <g transform={`rotate(${30 * Math.sin(frame * 0.1)} 155 130)`} transformOrigin="155 130">
            <line x1="155" y1="130" x2="155" y2="200" stroke="#E74C3C" strokeWidth="10" />
            <circle cx="155" cy="200" r="10" fill="#E74C3C" />
          </g>
          
          {/* Motion arc */}
          <path 
            d="M 125 200 Q 155 210, 185 200" 
            stroke="#FFA500" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="5,5"
            opacity="0.6"
          />
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Pendulum Exercise
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Let arm swing gently
          </text>
        </svg>
      ),
      'scapular-squeeze': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Head */}
          <circle cx="150" cy="80" r="20" fill="#FFD6A5" />
          
          {/* Body */}
          <rect x="140" y="100" width="20" height="70" fill="#4A90E2" rx="5" />
          
          {/* Shoulder blades */}
          <g transform={`translate(${-15 * Math.sin(frame * 0.08)}, 0)`}>
            <ellipse cx="125" cy="120" rx="15" ry="25" fill="#E74C3C" opacity="0.8" />
          </g>
          <g transform={`translate(${15 * Math.sin(frame * 0.08)}, 0)`}>
            <ellipse cx="175" cy="120" rx="15" ry="25" fill="#E74C3C" opacity="0.8" />
          </g>
          
          {/* Squeeze arrows */}
          <g opacity={0.3 + 0.7 * Math.sin(frame * 0.08)}>
            <path d="M 110 120 L 120 120 L 115 115 M 120 120 L 115 125" 
              stroke="#FFA500" strokeWidth="3" fill="none" />
            <path d="M 190 120 L 180 120 L 185 115 M 180 120 L 185 125" 
              stroke="#FFA500" strokeWidth="3" fill="none" />
          </g>
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Scapular Squeeze
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Squeeze shoulder blades together
          </text>
        </svg>
      ),
      'external-rotation': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Head */}
          <circle cx="150" cy="80" r="18" fill="#FFD6A5" />
          
          {/* Body */}
          <rect x="142" y="98" width="16" height="60" fill="#4A90E2" rx="5" />
          
          {/* Upper arm (static) */}
          <rect x="160" y="110" width="12" height="40" fill="#4A90E2" rx="4" />
          
          {/* Forearm (rotating) */}
          <g transform={`rotate(${50 * Math.sin(frame * 0.08)} 166 150)`} transformOrigin="166 150">
            <rect x="166" y="150" width="40" height="10" fill="#E74C3C" rx="4" />
            <circle cx="206" cy="155" r="6" fill="#E74C3C" />
          </g>
          
          {/* Resistance band */}
          <line x1="240" y1="155" x2="206 + ${10 * Math.sin(frame * 0.08)}" y2="155" 
            stroke="#666" strokeWidth="2" strokeDasharray="3,3" />
          
          {/* Rotation arc */}
          <path 
            d="M 175 175 Q 195 160, 210 175" 
            stroke="#FFA500" 
            strokeWidth="3" 
            fill="none" 
            strokeDasharray="5,5"
            opacity="0.6"
          />
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            External Rotation
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Rotate arm outward against band
          </text>
        </svg>
      ),
      'cat-cow': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Head */}
          <circle cx="80" cy={130 - 15 * Math.sin(frame * 0.08)} r="16" fill="#FFD6A5" />
          
          {/* Spine (animated curve) */}
          <path 
            d={`M 95 ${135 - 12 * Math.sin(frame * 0.08)} 
                Q 150 ${115 + 20 * Math.sin(frame * 0.08)}, 
                  205 ${135 - 12 * Math.sin(frame * 0.08)}`}
            stroke="#4A90E2" 
            strokeWidth="18" 
            fill="none"
            strokeLinecap="round"
          />
          
          {/* Legs */}
          <rect x="110" y="150" width="12" height="50" fill="#4A90E2" rx="4" />
          <rect x="178" y="150" width="12" height="50" fill="#4A90E2" rx="4" />
          
          {/* Ground */}
          <rect x="50" y="200" width="200" height="10" fill="#8B7355" rx="3" />
          
          {/* Direction arrows */}
          <g opacity={Math.sin(frame * 0.08) > 0 ? 0.8 : 0.3}>
            <path d="M 150 90 L 150 80 L 145 85 M 150 80 L 155 85" 
              stroke="#E74C3C" strokeWidth="3" fill="none" />
            <text x="150" y="75" textAnchor="middle" fill="#E74C3C" fontSize="12" fontWeight="bold">
              CAT
            </text>
          </g>
          <g opacity={Math.sin(frame * 0.08) < 0 ? 0.8 : 0.3}>
            <path d="M 150 170 L 150 180 L 145 175 M 150 180 L 155 175" 
              stroke="#10B981" strokeWidth="3" fill="none" />
            <text x="150" y="235" textAnchor="middle" fill="#10B981" fontSize="12" fontWeight="bold">
              COW
            </text>
          </g>
          
          <text x="150" y="30" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Cat-Cow Stretch
          </text>
        </svg>
      ),
      'bird-dog': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Ground */}
          <rect x="50" y="200" width="200" height="10" fill="#8B7355" rx="3" />
          
          {/* Head */}
          <circle cx="100" cy="140" r="16" fill="#FFD6A5" />
          
          {/* Body */}
          <rect x="115" y="145" width="60" height="16" fill="#4A90E2" rx="5" />
          
          {/* Support arm and leg */}
          <rect x="130" y="161" width="12" height="40" fill="#4A90E2" rx="4" />
          <rect x="160" y="161" width="12" height="40" fill="#4A90E2" rx="4" />
          
          {/* Extended arm (animated) */}
          <g transform={`translate(${-10 * Math.sin(frame * 0.08)}, ${5 * Math.sin(frame * 0.08)})`}>
            <rect x="60" y="140" width="45" height="10" fill="#E74C3C" rx="4" />
            <circle cx="55" cy="145" r="6" fill="#E74C3C" />
          </g>
          
          {/* Extended leg (animated) */}
          <g transform={`translate(${10 * Math.sin(frame * 0.08)}, ${5 * Math.sin(frame * 0.08)})`}>
            <rect x="185" y="150" width="50" height="10" fill="#E74C3C" rx="4" />
            <circle cx="240" cy="155" r="6" fill="#E74C3C" />
          </g>
          
          {/* Balance lines */}
          <line x1="55" y1="145" x2="240" y2="155" 
            stroke="#FFA500" strokeWidth="2" strokeDasharray="5,5" opacity="0.5" />
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Bird Dog Exercise
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Extend opposite arm and leg
          </text>
        </svg>
      ),
      'pelvic-tilt': (
        <svg viewBox="0 0 300 300" className="w-full h-64">
          <rect x="0" y="0" width="300" height="300" fill="#F0F4F8" />
          
          {/* Ground/mat */}
          <rect x="50" y="210" width="200" height="15" fill="#8B7355" rx="3" />
          
          {/* Head */}
          <circle cx="100" cy="130" r="16" fill="#FFD6A5" />
          
          {/* Body */}
          <rect x="116" y="135" width="18" height="50" fill="#4A90E2" rx="5" />
          
          {/* Pelvis (animated tilt) */}
          <g transform={`rotate(${10 * Math.sin(frame * 0.1)} 125 185)`} transformOrigin="125 185">
            <ellipse cx="125" cy="185" rx="30" ry="18" fill="#4A90E2" stroke="#2C3E50" strokeWidth="2" />
          </g>
          
          {/* Legs */}
          <rect x="110" y="195" width="14" height="30" fill="#4A90E2" rx="4" 
            transform="rotate(-60 117 195)" />
          <rect x="130" y="195" width="14" height="30" fill="#4A90E2" rx="4" 
            transform="rotate(-120 137 195)" />
          
          {/* Tilt indicator */}
          <g opacity={0.5 + 0.5 * Math.sin(frame * 0.1)}>
            <path d="M 125 200 Q 125 205, 125 210" 
              stroke="#E74C3C" strokeWidth="3" fill="none" />
            <path d="M 125 210 L 120 205 M 125 210 L 130 205" 
              stroke="#E74C3C" strokeWidth="3" fill="none" />
            <text x="140" y="208" fill="#E74C3C" fontSize="11" fontWeight="bold">Tilt</text>
          </g>
          
          <text x="150" y="40" textAnchor="middle" fill="#2C3E50" fontSize="16" fontWeight="bold">
            Pelvic Tilt
          </text>
          <text x="150" y="280" textAnchor="middle" fill="#666" fontSize="12">
            Flatten lower back to floor
          </text>
        </svg>
      )
    };
    
    return animations[type] || animations['leg-raise'];
  };

  // Render exercise cards
  const renderExercises = () => {
    if (!diagnosis) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
        <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Your Rehabilitation Program</h2>
                <p className="text-blue-100 mt-1">{diagnosis.name}</p>
              </div>
              <button onClick={() => setShowExercises(false)} className="text-white hover:bg-blue-800 p-2 rounded-full">
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="p-6 space-y-8">
            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
              <p className="text-sm text-blue-900">
                <strong>Instructions:</strong> Perform these exercises daily. Start gently and progress gradually. Stop if you experience sharp pain. Mild discomfort is normal as you build strength.
              </p>
            </div>

            {diagnosis.exercises.map((exercise, idx) => (
              <div key={idx} className="bg-white border-2 border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition">
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-4 border-b-2 border-gray-200">
                  <h3 className="text-xl font-bold text-gray-900 flex items-center">
                    <span className="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center mr-3 text-sm">
                      {idx + 1}
                    </span>
                    {exercise.name}
                  </h3>
                </div>

                <div className="p-6 space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200">
                    <ExerciseGIF type={exercise.gif} />
                  </div>

                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">How to perform:</h4>
                    <p className="text-gray-700">{exercise.description}</p>
                  </div>

                  <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 mb-1 flex items-center">
                      <Activity size={18} className="mr-2" />
                      Prescription:
                    </h4>
                    <p className="text-green-800 font-medium">{exercise.sets}</p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <h4 className="font-semibold text-gray-700 text-sm mb-1 flex items-center">
                      <FileText size={14} className="mr-1" />
                      Evidence-Based Reference:
                    </h4>
                    <p className="text-xs text-gray-600 italic">{exercise.evidence}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded">
              <h4 className="font-semibold text-yellow-900 mb-2">⚠️ When to Seek Professional Help:</h4>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• Pain worsens or doesn't improve within 2-3 weeks</li>
                <li>• You experience numbness, tingling, or weakness</li>
                <li>• Pain interferes with daily activities or sleep</li>
                <li>• You have questions about proper exercise technique</li>
              </ul>
            </div>

            <button
              onClick={() => {
                setShowExercises(false);
                // Reset for new assessment
                setMessages([{
                  type: 'ai',
                  text: "Would you like to assess another area, or do you have questions about your exercises?",
                  timestamp: new Date()
                }]);
                setAssessmentData({});
                setDiagnosis(null);
              }}
              className="w-full bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition"
            >
              Start New Assessment
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-blue-50 to-gray-100">
      {/* Header */}
      <div className="bg-white shadow-md px-6 py-4 border-b-2 border-blue-600">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-2 rounded-full">
              <Activity className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">PhysioAI Assistant</h1>
              <p className="text-sm text-gray-600">Evidence-based physiotherapy guidance</p>
            </div>
          </div>
          <MessageCircle className="text-blue-600" size={28} />
        </div>
      </div>

      {/* Camera assessment overlay */}
      {cameraActive && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold text-gray-900">
                {currentAssessment && visionTests[currentAssessment]?.name}
              </h3>
              <button onClick={stopCamera} className="text-gray-600 hover:text-gray-900">
                <X size={24} />
              </button>
            </div>

            {currentAssessment && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-gray-800">{visionTests[currentAssessment]?.instruction}</p>
              </div>
            )}

            <div className="relative bg-black rounded-lg overflow-hidden" style={{ height: '500px' }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
                style={{ mixBlendMode: 'screen' }}
              />
              <div className="absolute top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-full text-sm flex items-center space-x-2 animate-pulse">
                <div className="w-3 h-3 bg-white rounded-full"></div>
                <span>Analyzing Movement</span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={stopCamera}
                className="flex-1 bg-gray-600 text-white py-3 rounded-lg font-semibold hover:bg-gray-700 transition"
              >
                Cancel
              </button>
              <button
                onClick={completeAssessment}
                className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center justify-center space-x-2"
              >
                <CheckCircle size={20} />
                <span>Complete Assessment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((msg, idx) => (
            <div key={idx} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] ${msg.type === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-gray-900'} rounded-2xl px-5 py-3 shadow-md`}>
                <p className="whitespace-pre-wrap">{msg.text}</p>
                
                {msg.needsCamera && (
                  <button
                    onClick={startCameraAssessment}
                    className="mt-3 bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition flex items-center space-x-2 w-full justify-center"
                  >
                    <Camera size={18} />
                    <span>Start Camera Assessment</span>
                  </button>
                )}

                {msg.showExerciseButton && (
                  <button
                    onClick={() => setShowExercises(true)}
                    className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center space-x-2 w-full justify-center"
                  >
                    <Video size={18} />
                    <span>View Exercise Program</span>
                  </button>
                )}

                <p className="text-xs mt-2 opacity-70">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="bg-white border-t-2 border-gray-200 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center space-x-3">
          <button className="p-3 text-gray-600 hover:bg-gray-100 rounded-full transition">
            <Mic size={24} />
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Describe your pain or answer the question..."
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-full focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputText.trim()}
            className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={24} />
          </button>
        </div>
      </div>

      {/* Exercise viewer */}
      {showExercises && renderExercises()}
    </div>
  );
};

export default ConversationalPhysioApp;