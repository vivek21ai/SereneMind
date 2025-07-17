'use client';

import { useState, useRef, useEffect } from 'react';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    if (isListening) {
      startListening();
      startVisualization();
    } else {
      stopListening();
      stopVisualization();
    }
    if (isSpeaking) {
      startVisualization();
    } else {
      stopVisualization();
    }
    return () => {
      stopListening();
      stopVisualization();
    };
  }, [isListening, isSpeaking]);

  const startVisualization = () => {
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      analyserRef.current = audioContextRef.current.createAnalyser();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      source.connect(analyserRef.current);
      analyserRef.current.fftSize = 2048;
      const bufferLength = analyserRef.current.frequencyBinCount;
      dataArrayRef.current = new Uint8Array(bufferLength);
      drawWave();
    }).catch((error) => {
      console.error('Microphone access denied:', error);
    });
  };

  const stopVisualization = () => {
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  };

  const drawWave = () => {
    animationFrameRef.current = requestAnimationFrame(drawWave);
    if (analyserRef.current && dataArrayRef.current && canvasRef.current) {
      analyserRef.current.getByteTimeDomainData(dataArrayRef.current);
      const canvas = canvasRef.current;
      const canvasCtx = canvas.getContext('2d');
      const bufferLength = analyserRef.current.frequencyBinCount;
      canvasCtx.clearRect(0, 0, canvas.width, canvas.height);
      canvasCtx.lineWidth = 2;
      canvasCtx.strokeStyle = 'rgb(255, 255, 255)';
      canvasCtx.beginPath();
      const sliceWidth = (canvas.width * 1.0) / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArrayRef.current[i] / 128.0;
        const y = (v * canvas.height) / 2;
        if (i === 0) {
          canvasCtx.moveTo(x, y);
        } else {
          canvasCtx.lineTo(x, y);
        }
        x += sliceWidth;
      }
      canvasCtx.lineTo(canvas.width, canvas.height / 2);
      canvasCtx.stroke();
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            setFinalTranscript(
              (prev) => prev + event.results[i][0].transcript
            );
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        setTranscript(interimTranscript);
      };
      recognitionRef.current.start();
    } else {
      alert('Speech Recognition is not supported in this browser.');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const message = e.target.message.value;
    const image = e.target.image.files[0];
    if (!message && !image) return;

    let imageUrl = '';
    if (image) {
      const reader = new FileReader();
      reader.readAsDataURL(image);
      await new Promise((resolve) => {
        reader.onload = () => {
          imageUrl = reader.result;
          resolve();
        };
      });
    }

    setMessages([...messages, { text: message, sender: 'user', image: imageUrl }]);
    e.target.message.value = '';
    e.target.image.value = '';

    fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        image: imageUrl,
        history: messages.map((msg) => ({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        })),
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setMessages((prevMessages) => [
          ...prevMessages,
          { text: data.text, sender: 'ai' },
        ]);
      });
  };

  const handleVoiceClick = () => {
    setIsListening(true);
  };

  const handleDoneClick = () => {
    setIsListening(false);
    setIsProcessing(false);
    setTranscript('');
    setFinalTranscript('');
  };

  const handleOkClick = () => {
    const messageToSend = (finalTranscript + transcript).trim();
    if (messageToSend) {
      setIsProcessing(true);
      setIsListening(false);
      setMessages((prevMessages) => [
        ...prevMessages,
        { text: messageToSend, sender: 'user' },
      ]);
      fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
          history: messages.map((msg) => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }],
          })),
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          setMessages((prevMessages) => [
            ...prevMessages,
            { text: data.text, sender: 'ai' },
          ]);
          const utterance = new SpeechSynthesisUtterance(data.text);
          utterance.onstart = () => {
            setIsProcessing(false);
            setIsSpeaking(true);
          };
          utterance.onend = () => {
            setIsSpeaking(false);
            setTranscript('');
            setFinalTranscript('');
          };
          speechSynthesis.speak(utterance);
        });
    }
  };

  const handleStopSpeaking = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-200">
      <header className="bg-blue-700 text-white p-4 text-center shadow-md">
        <h1 className="text-3xl font-bold">Intelligent Medical Consultation</h1>
      </header>
      <main className="flex-1 p-4 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`p-3 rounded-lg max-w-lg ${
                  msg.sender === 'user'
                    ? 'bg-blue-500 text-white self-end ml-auto'
                    : 'bg-gray-300 text-black self-start'
                }`}
              >
                {msg.image && <img src={msg.image} alt="upload" className="mb-2" />}
                {msg.text}
              </div>
            ))}
          </div>
        </div>
      </main>
      <footer className="p-4 bg-white border-t">
        <div className="max-w-3xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex items-center">
            <textarea
              name="message"
              placeholder="Ask a medical question..."
              className="flex-1 p-2 border rounded-lg"
              rows="1"
            ></textarea>
            <input type="file" name="image" className="ml-2 text-gray-700" accept="image/*" />
            <button type="submit" className="ml-2 px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800">
              Send
            </button>
          </form>
          <button
            onClick={handleVoiceClick}
            className="mt-2 w-full px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            Voice Chat
          </button>
        </div>
      </footer>

      {(isListening || isSpeaking) && (
        <div className="fixed bottom-4 right-4 bg-black bg-opacity-80 p-4 rounded shadow-lg text-white w-96 z-50">
          {isProcessing ? (
            <div className="loader"></div>
          ) : (
            <>
              <canvas ref={canvasRef} width="300" height="150"></canvas>

              {isListening && (
                <>
                  <textarea
                    value={finalTranscript + transcript}
                    onChange={(e) => setFinalTranscript(e.target.value)}
                    placeholder="Edit your message here..."
                    className="mt-4 p-2 w-full text-black rounded"
                    rows="3"
                  />
                  <p className="mt-2 text-sm text-gray-400">
                    When you are finished speaking, click OK.
                  </p>
                  <div className="flex gap-4 mt-4">
                    <button
                      onClick={handleOkClick}
                      className="px-6 py-3 bg-green-600 rounded-lg"
                    >
                      OK
                    </button>
                    <button
                      onClick={handleDoneClick}
                      className="px-6 py-3 bg-red-600 rounded-lg"
                    >
                      Done
                    </button>
                  </div>
                </>
              )}

              {isSpeaking && (
                <button
                  onClick={handleStopSpeaking}
                  className="mt-4 px-6 py-3 bg-red-600 rounded-lg"
                >
                  Stop Speaking
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}