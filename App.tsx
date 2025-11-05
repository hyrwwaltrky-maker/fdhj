
import React, { useState, useCallback, useMemo } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ChatInterface } from './components/ChatInterface';
import { getFirstStep, getNextStep, getExplanation } from './services/geminiService';
import type { ChatMessage } from './types';
import { LogoIcon } from './components/Icons';

// Helper function to convert File to Base64
const fileToBase64 = (file: File): Promise<{mimeType: string, data: string}> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const mimeType = result.split(';')[0].split(':')[1];
      const data = result.split(',')[1];
      resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};


export default function App() {
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [problemStatement, setProblemStatement] = useState<string>('');

  const hasLastStep = useMemo(() => {
    const lastAiMessage = [...chatHistory].reverse().find(m => m.sender === 'ai' && m.type === 'step');
    return !!lastAiMessage;
  }, [chatHistory]);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setChatHistory([]);
    setProblemStatement('');
    try {
      const { mimeType, data } = await fileToBase64(file);
      setImageBase64(data);
      setImageMimeType(mimeType);

      const response = await getFirstStep(data, mimeType);
      
      const [parsedProblem, firstStep] = response.split('---STEP---');

      setProblemStatement(parsedProblem || 'Could not identify the problem.');

      setChatHistory([
        { sender: 'ai', type: 'problem', content: parsedProblem || 'Could not identify the problem.' },
        { sender: 'ai', type: 'step', content: firstStep || 'Sorry, I couldn\'t determine the first step.' }
      ]);
      
    } catch (err) {
      console.error(err);
      setError('Failed to process the image. Please try another one.');
      setImageBase64(null);
    } finally {
      setIsLoading(false);
    }
  }, []);
  
  const handleRequestNextStep = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = { sender: 'user', type: 'request', content: 'Next step, please.' };
    setChatHistory(prev => [...prev, userMessage]);
    
    try {
      const response = await getNextStep(problemStatement, [...chatHistory, userMessage]);
      setChatHistory(prev => [...prev, { sender: 'ai', type: 'step', content: response }]);
    } catch (err) {
      console.error(err);
      const errorMessage = 'Sorry, I encountered an error while generating the next step.';
      setError(errorMessage);
      setChatHistory(prev => [...prev, { sender: 'ai', type: 'error', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, chatHistory, problemStatement]);

  const handleRequestExplanation = useCallback(async () => {
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    const userMessage: ChatMessage = { sender: 'user', type: 'request', content: 'Why did we do that?' };
    setChatHistory(prev => [...prev, userMessage]);

    try {
      const response = await getExplanation(problemStatement, [...chatHistory, userMessage]);
      setChatHistory(prev => [...prev, { sender: 'ai', type: 'explanation', content: response }]);
    } catch (err) {
      console.error(err);
      const errorMessage = 'Sorry, I encountered an error while generating the explanation.';
      setError(errorMessage);
      setChatHistory(prev => [...prev, { sender: 'ai', type: 'error', content: errorMessage }]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, chatHistory, problemStatement]);

  const resetApp = () => {
    setImageBase64(null);
    setImageMimeType(null);
    setChatHistory([]);
    setIsLoading(false);
    setError(null);
    setProblemStatement('');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col p-4 sm:p-6 lg:p-8">
      <header className="flex items-center justify-between pb-4 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <LogoIcon />
          <h1 className="text-xl md:text-2xl font-bold text-white">Socratic Math Tutor AI</h1>
        </div>
        {imageBase64 && (
           <button 
             onClick={resetApp}
             className="px-4 py-2 text-sm font-semibold bg-indigo-600 rounded-md hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500"
           >
             New Problem
           </button>
        )}
      </header>
      
      <main className="flex-grow grid grid-cols-1 lg:grid-cols-2 gap-8 py-8">
        <div className="flex flex-col items-center justify-center p-4 rounded-lg bg-slate-800/50 border border-slate-700 h-full max-h-[80vh]">
          <ImageUploader 
            onImageUpload={handleImageUpload} 
            currentImage={imageBase64} 
            isLoading={isLoading && !imageBase64}
          />
        </div>
        <div className="flex flex-col bg-slate-800/50 border border-slate-700 rounded-lg h-full max-h-[80vh]">
          <ChatInterface
            chatHistory={chatHistory}
            isLoading={isLoading}
            onNextStep={handleRequestNextStep}
            onExplain={handleRequestExplanation}
            hasImage={!!imageBase64}
            hasLastStep={hasLastStep}
          />
        </div>
      </main>
    </div>
  );
}
