'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Send, BookOpen } from 'lucide-react'
import ReactMarkdown from 'react-markdown'

interface Message {
  id: string
  type: 'user' | 'agent'
  content: string
  timestamp: Date
}

const EXAMPLE_QUESTIONS = [
  'What caused the fall of the Roman Empire?',
  'Tell me about the French Revolution',
  'Who was Cleopatra and what was her impact?',
]

const AGENT_ID = '692ec42e55706e828790d567'

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasStarted, setHasStarted] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async (messageText: string) => {
    if (!messageText.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setHasStarted(true)
    setLoading(true)

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: messageText,
          agent_id: AGENT_ID,
        }),
      })

      const data = await response.json()

      if (data.success) {
        const agentResponse =
          data.response?.result ??
          data.response?.answer ??
          (typeof data.response === 'string' ? data.response : null) ??
          'I apologize, but I could not generate a response. Please try again.'

        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          content: agentResponse,
          timestamp: new Date(),
        }

        setMessages((prev) => [...prev, agentMessage])
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          type: 'agent',
          content:
            'Sorry, I encountered an error processing your question. Please try again.',
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, errorMessage])
      }
    } catch (error) {
      console.error('Error:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'agent',
        content:
          'An error occurred while processing your question. Please try again.',
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleExampleQuestion = (question: string) => {
    handleSendMessage(question)
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#f5f1ed' }}>
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <div
            className="p-2 rounded-lg"
            style={{ backgroundColor: '#8b3a3a' }}
          >
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: '#8b3a3a' }}>
              History Agent
            </h1>
            <p className="text-sm text-gray-600">
              Explore historical events, figures, and civilizations
            </p>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto max-w-4xl mx-auto w-full px-4 py-8">
        {!hasStarted ? (
          <div className="flex items-center justify-center h-full">
            <Card className="w-full max-w-md p-8 bg-white border-gray-200 shadow-md">
              <div className="text-center mb-6">
                <div
                  className="inline-flex p-4 rounded-lg mb-4"
                  style={{ backgroundColor: '#f5e6e3' }}
                >
                  <BookOpen
                    className="w-8 h-8"
                    style={{ color: '#8b3a3a' }}
                  />
                </div>
                <h2 className="text-2xl font-bold mb-2 text-gray-900">
                  Welcome to History Agent
                </h2>
                <p className="text-gray-600 mb-6">
                  Ask any question about historical events, figures, periods,
                  and civilizations. I'll search the web for accurate and
                  comprehensive information.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-700 mb-4">
                  Try asking about:
                </p>
                {EXAMPLE_QUESTIONS.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => handleExampleQuestion(question)}
                    className="w-full p-4 text-left rounded-lg border border-gray-200 hover:border-gray-400 hover:bg-gray-50 transition-colors text-sm text-gray-700 font-medium"
                    style={{
                      borderColor: '#d4af6f',
                      color: '#3d3d3d',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#faf7f5'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </Card>
          </div>
        ) : (
          <div className="space-y-6">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xl rounded-lg px-4 py-3 ${
                    message.type === 'user'
                      ? 'text-white'
                      : 'text-gray-900 bg-white border border-gray-200'
                  }`}
                  style={{
                    backgroundColor:
                      message.type === 'user' ? '#8b3a3a' : undefined,
                  }}
                >
                  {message.type === 'agent' ? (
                    <div className="prose prose-sm max-w-none text-gray-900">
                      <ReactMarkdown
                        components={{
                          p: ({ node, ...props }) => (
                            <p className="mb-3 last:mb-0 leading-relaxed" {...props} />
                          ),
                          ul: ({ node, ...props }) => (
                            <ul className="list-disc list-inside mb-3 space-y-1" {...props} />
                          ),
                          ol: ({ node, ...props }) => (
                            <ol className="list-decimal list-inside mb-3 space-y-1" {...props} />
                          ),
                          li: ({ node, ...props }) => <li className="text-sm" {...props} />,
                          h1: ({ node, ...props }) => (
                            <h1 className="text-lg font-bold mt-4 mb-2" {...props} />
                          ),
                          h2: ({ node, ...props }) => (
                            <h2 className="text-base font-bold mt-3 mb-2" {...props} />
                          ),
                          h3: ({ node, ...props }) => (
                            <h3 className="text-sm font-bold mt-2 mb-1" {...props} />
                          ),
                          strong: ({ node, ...props }) => (
                            <strong className="font-bold" style={{ color: '#8b3a3a' }} {...props} />
                          ),
                        }}
                      >
                        {message.content}
                      </ReactMarkdown>
                    </div>
                  ) : (
                    <p className="leading-relaxed">{message.content}</p>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-xl rounded-lg px-4 py-3 bg-white border border-gray-200 flex items-center gap-3">
                  <Spinner className="w-4 h-4" style={{ color: '#8b3a3a' }} />
                  <p className="text-sm text-gray-600">
                    Searching historical information...
                  </p>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 sticky bottom-0">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage(input)
            }}
            className="flex gap-3"
          >
            <Input
              type="text"
              placeholder="Ask any history question..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 rounded-lg border-gray-300 focus:border-gray-400"
              style={{
                borderColor: '#d4af6f',
              }}
            />
            <Button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-6 py-2 rounded-lg font-medium flex items-center gap-2"
              style={{
                backgroundColor: '#8b3a3a',
                color: 'white',
              }}
              onMouseEnter={(e) => {
                if (!loading && input.trim()) {
                  e.currentTarget.style.backgroundColor = '#6b2a2a'
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#8b3a3a'
              }}
            >
              <span>Ask</span>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
