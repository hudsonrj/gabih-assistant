import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { MessageSquare } from 'lucide-react';
import type { Message as MessageType } from '../../types';

interface MessageProps {
  message: MessageType;
}

export function Message({ message }: MessageProps) {
  return (
    <div className={`flex gap-4 p-6 ${message.role === 'assistant' ? 'bg-gray-50 dark:bg-gray-800/50' : 'dark:bg-gray-800'}`}>
      <div className="flex-shrink-0">
        {message.role === 'user' ? (
          <div className="w-8 h-8 rounded-full bg-blue-600 dark:bg-blue-500 flex items-center justify-center">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full overflow-hidden">
            <img
              src="https://raw.githubusercontent.com/hudsonrj/imagens/main/gabi2.jpg"
              alt="Gabi"
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
      
      <div className="flex-1 space-y-4">
        <ReactMarkdown
          className="prose prose-slate dark:prose-invert max-w-none"
          components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <SyntaxHighlighter
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {message.content}
        </ReactMarkdown>

        {message.sources && message.sources.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Fontes:</h4>
            <div className="space-y-2">
              {message.sources.map((source, index) => (
                <div key={index} className="text-sm bg-white dark:bg-gray-700 p-3 rounded-lg border border-gray-200 dark:border-gray-600">
                  <a href={source.url} className="text-blue-600 dark:text-blue-400 hover:underline font-medium">
                    {source.title}
                  </a>
                  {source.page && <span className="text-gray-500 dark:text-gray-400 ml-2">Página {source.page}</span>}
                  {source.highlight && (
                    <blockquote className="mt-2 text-gray-600 dark:text-gray-300 border-l-4 border-gray-200 dark:border-gray-600 pl-3">
                      {source.highlight}
                    </blockquote>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}