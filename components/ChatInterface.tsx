
import React, { useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { LoadingSpinner } from './LoadingSpinner';
import { LightbulbIcon, QuestionIcon, StepIcon, ProblemIcon, NextStepIcon } from './Icons';

interface ChatInterfaceProps {
  chatHistory: ChatMessage[];
  isLoading: boolean;
  onNextStep: () => void;
  onExplain: () => void;
  hasImage: boolean;
  hasLastStep: boolean;
}

const ChatMessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
  const getIcon = () => {
    switch (message.type) {
      case 'problem': return <ProblemIcon />;
      case 'step': return <StepIcon />;
      case 'explanation': return <LightbulbIcon />;
      default: return null;
    }
  };

  const formattedContent = message.content.replace(/```([\s\S]*?)```/g, (match, code) => {
    return `<pre class="bg-slate-900/70 p-3 rounded-md my-2 font-mono text-sm text-slate-200 overflow-x-auto">${code.trim()}</pre>`;
  }).replace(/`([^`]+)`/g, '<code class="bg-slate-900/70 px-1.5 py-0.5 rounded font-mono text-sm text-emerald-400">$1</code>');

  if (message.sender === 'user') {
    return (
      <div className="flex justify-end mb-4">
        <div className="mr-2 py-2 px-4 bg-indigo-600 rounded-bl-3xl rounded-tl-3xl rounded-tr-xl text-white max-w-xs md:max-w-md">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start mb-4">
      <div className="ml-2 py-3 px-4 bg-slate-700 rounded-br-3xl rounded-tr-3xl rounded-tl-xl text-slate-200 w-full">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 pt-1">{getIcon()}</div>
          <div className="prose prose-invert prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: formattedContent }} />
        </div>
      </div>
    </div>
  );
};


export const ChatInterface: React.FC<ChatInterfaceProps> = ({ chatHistory, isLoading, onNextStep, onExplain, hasImage, hasLastStep }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, isLoading]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow p-6 overflow-y-auto">
        {!hasImage && (
          <div className="h-full flex items-center justify-center text-center text-slate-400">
            <p>Upload an image of your math problem to get started!</p>
          </div>
        )}
        {chatHistory.map((msg, index) => (
          <ChatMessageBubble key={index} message={msg} />
        ))}
        {isLoading && chatHistory.length > 0 && (
          <div className="flex justify-start mb-4">
            <div className="ml-2 py-3 px-4 bg-slate-700 rounded-br-3xl rounded-tr-3xl rounded-tl-xl">
              <LoadingSpinner />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      {hasImage && (
        <div className="p-4 bg-slate-900/50 border-t border-slate-700">
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={onExplain}
              disabled={isLoading || !hasLastStep}
              className="flex items-center gap-2 w-full justify-center px-4 py-3 text-sm font-semibold text-white bg-slate-700 rounded-lg hover:bg-slate-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500"
            >
              <QuestionIcon />
              Why did we do that?
            </button>
            <button
              onClick={onNextStep}
              disabled={isLoading || !hasLastStep}
              className="flex items-center gap-2 w-full justify-center px-4 py-3 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 disabled:bg-indigo-800/50 disabled:text-indigo-400/50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500"
            >
              <NextStepIcon />
              Next Step
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
