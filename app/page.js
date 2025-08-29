'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Mic, UploadCloud, X } from 'lucide-react';

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [showModal, setShowModal] = useState(false);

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
      const sliceWidth = canvas.width / bufferLength;
      let x = 0;
      for (let i = 0; i < bufferLength; i++) {
        const v = dataArrayRef.current[i] / 128.0;
        const y = (v * canvas.height) / 2;
        i === 0 ? canvasCtx.moveTo(x, y) : canvasCtx.lineTo(x, y);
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
            setFinalTranscript((prev) => prev + event.results[i][0].transcript);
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
    if (recognitionRef.current) recognitionRef.current.stop();
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedFileName('');
    setImagePreview(null);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const form = e.target;
    const message = form.message.value.trim();
    const imageFile = form.image.files[0];

    if (!message && !imageFile) return;

    let imageUrl = '';
    if (imageFile) {
      imageUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }

    const newUserMessage = {
      text: message,
      sender: 'user',
      image: imageUrl || null,
    };

    setMessages((prev) => [...prev, newUserMessage]);

    form.reset();
    handleRemoveImage();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          image: imageUrl,
          history: messages.map((msg) => ({
            role: msg.sender === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }],
          })),
        }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { text: data.text, sender: 'ai' }]);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleVoiceClick = () => setIsListening(true);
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
      setMessages((prev) => [...prev, { text: messageToSend, sender: 'user' }]);
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
          setMessages((prev) => [...prev, { text: data.text, sender: 'ai' }]);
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
    <div className="flex flex-col min-h-screen">
      {/* Simple Header */}
      <div className="bg-white border-b border-gray-300 p-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center">MedChat AI</h1>
          <p className="text-gray-600 text-center mt-1">Your AI Medical Assistant</p>
        </div>
      </div>

      <main className="flex-1 bg-gray-200 overflow-y-auto">
  <div className="max-w-3xl mx-auto p-4">
    <div className="space-y-4">
      {messages.length === 0 ? (
        <div className="min-h-[60vh] flex items-center justify-center text-gray-600 text-lg">
          No chats yet
        </div>
      ) : (
        messages.map((msg, index) => (
          <div
            key={index}
            className={`p-4 rounded-lg max-w-full whitespace-pre-wrap break-words leading-relaxed shadow-sm ${
              msg.sender === 'user'
                ? 'bg-blue-500 text-white self-end ml-auto'
                : 'bg-white text-gray-800 border border-gray-300 self-start'
            }`}
          >
            {msg.image && (
              <img
                src={msg.image}
                alt="upload"
                className="mb-3 h-24 w-auto object-contain rounded cursor-pointer hover:opacity-90"
                onClick={() => {
                  setImagePreview(msg.image);
                  setShowModal(true);
                }}
              />
            )}
            <div className="space-y-2">
              {msg.text.split('\n').map((line, i) => (
                <p key={i}>
                  {line.startsWith('**') && line.endsWith('**') ? (
                    <strong className="block text-base text-gray-900 font-semibold">
                      {line.replace(/\*\*/g, '')}
                    </strong>
                  ) : line.startsWith('* ') ? (
                    <li className="ml-5 list-disc">{line.replace('* ', '')}</li>
                  ) : (
                    line
                  )}
                </p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  </div>
</main>



      <footer className="p-4 bg-white border-t">
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={handleSendMessage}
            className="flex flex-col gap-4 p-4 bg-white rounded-lg shadow"
          >
            {imagePreview && (
              <div className="relative max-w-xs mx-auto">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="rounded shadow w-full cursor-pointer"
                  onClick={() => setShowModal(true)}
                />
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="absolute top-1 right-1 bg-black bg-opacity-50 text-white p-1 rounded-full hover:bg-opacity-80"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <textarea
                name="message"
                placeholder="Ask a medical question..."
                className="flex-1 p-3 border border-gray-300 rounded-lg resize-none text-black focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="1"
              ></textarea>

              <label className="flex flex-col sm:flex-row items-start gap-1 cursor-pointer text-sm text-gray-700 hover:text-blue-600 transition-colors">
                <input
                  type="file"
                  name="image"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageChange}
                />
                <div className="flex items-center gap-1 px-3 py-2 border border-dashed border-gray-400 rounded-md hover:border-blue-500 transition-all">
                  <UploadCloud className="w-4 h-4 text-gray-600" />
                  <span>Upload Image</span>
                </div>
                {selectedFileName && (
                  <span className="text-xs text-gray-500 mt-1 pl-1 break-all">{selectedFileName}</span>
                )}
              </label>

              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 transition"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </div>
          </form>

          <button
            onClick={handleVoiceClick}
            className="mt-2 w-full px-4 py-2 bg-green-600 text-white rounded-lg flex justify-center items-center gap-2 hover:bg-green-700"
          >
            <Mic className="w-4 h-4" />
            Voice Chat
          </button>
        </div>
      </footer>

      {(isListening || isSpeaking) && (
        <div className="fixed bottom-4 left-4 right-4 bg-black bg-opacity-80 p-4 rounded shadow-lg text-white z-50">
          {isProcessing ? (
            <div className="loader mx-auto"></div>
          ) : (
            <>
              <canvas ref={canvasRef} width="300" height="150" className="mx-auto"></canvas>
              {isListening && (
                <>
                  <textarea
                    value={finalTranscript + transcript}
                    onChange={(e) => setFinalTranscript(e.target.value)}
                    placeholder="Edit your message here..."
                    className="mt-4 p-2 w-full text-black rounded"
                    rows="3"
                  />
                  <p className="mt-2 text-sm text-gray-400">When you are finished speaking, click OK.</p>
                  <div className="flex flex-col sm:flex-row gap-2 mt-4">
                    <button onClick={handleOkClick} className="px-6 py-3 bg-green-600 rounded-lg">
                      OK
                    </button>
                    <button onClick={handleDoneClick} className="px-6 py-3 bg-red-600 rounded-lg">
                      Done
                    </button>
                  </div>
                </>
              )}
              {isSpeaking && (
                <button onClick={handleStopSpeaking} className="mt-4 px-6 py-3 bg-red-600 rounded-lg w-full">
                  Stop Speaking
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Modal Image Viewer */}
      {showModal && imagePreview && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center">
          <div className="relative bg-white rounded-lg max-w-4xl p-2">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-2 text-black hover:text-red-600 text-xl"
            >
              &times;
            </button>
            <img src={imagePreview} alt="Full Preview" className="max-h-[80vh] max-w-[90vw] object-contain" />
          </div>
        </div>
      )}

    </div>
  );
}
