import React, { useEffect, useRef, useState } from 'react';
import { ASSET_PATHS } from '../data/curriculum';
import { ChatMessage, TopicId } from '../types';
import { SakuMascot } from './SakuMascot';
import { ArrowLeft, Info, Send, Trash2 } from 'lucide-react';

function renderInlineFormatting(text: string, keyPrefix: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  const pattern = /\*\*([^\n]+?)\*\*|\*([^\s*](?:[^*\n]*[^\s*])?)\*|`([^`\n]+)`/g;
  let cursor = 0;
  let match: RegExpExecArray | null;
  let tokenIndex = 0;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > cursor) nodes.push(text.slice(cursor, match.index));
    const key = `${keyPrefix}-${tokenIndex++}`;
    if (match[1] !== undefined) nodes.push(<strong key={key} className="font-bold">{match[1]}</strong>);
    else if (match[2] !== undefined) nodes.push(<em key={key}>{match[2]}</em>);
    else nodes.push(<code key={key} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.92em]">{match[3]}</code>);
    cursor = pattern.lastIndex;
  }
  if (cursor < text.length) nodes.push(text.slice(cursor));
  return nodes;
}

const AssistantReply: React.FC<{ text: string }> = ({ text }) => {
  const cleanText = text
    .replace(/^\s*\[Mode Simulasi Demo[^\]]*\]\s*/i, '')
    .replace(/\r\n?/g, '\n')
    .trim();
  const blocks: Array<{ type: 'paragraph' | 'heading' | 'ordered' | 'unordered'; lines: string[]; level?: number }> = [];
  let paragraph: string[] = [];
  let list: { type: 'ordered' | 'unordered'; lines: string[] } | null = null;
  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', lines: paragraph });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };
  const appendListItem = (type: 'ordered' | 'unordered', text: string) => {
    const currentList = list as { type: 'ordered' | 'unordered'; lines: string[] } | null;
    const activeList: { type: 'ordered' | 'unordered'; lines: string[] } =
      currentList && currentList.type === type ? currentList : { type, lines: [] };
    if (activeList !== currentList) {
      flushList();
      list = activeList;
    }
    activeList.lines.push(text);
  };

  for (const rawLine of cleanText.split('\n')) {
    const line = rawLine.trim();
    if (!line) { flushParagraph(); flushList(); continue; }
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      blocks.push({ type: 'heading', lines: [heading[2]], level: heading[1].length });
      continue;
    }
    const ordered = line.match(/^\d+[.)]\s+(.+)$/);
    const unordered = line.match(/^(?:[-•*])\s+(.+)$/);
    const listMatch = ordered ?? unordered;
    if (listMatch) {
      flushParagraph();
      const type = ordered ? 'ordered' : 'unordered';
      appendListItem(type, listMatch[1]);
      continue;
    }
    flushList();
    paragraph.push(line);
  }
  flushParagraph(); flushList();

  return <div className="space-y-2.5">
    {blocks.map((block, index) => {
      if (block.type === 'heading') {
        return <h3 key={index} className={`font-bold text-[#141B38] ${block.level === 1 ? 'text-base' : 'text-sm'}`}>
          {renderInlineFormatting(block.lines[0], `h${index}`)}
        </h3>;
      }
      if (block.type === 'ordered' || block.type === 'unordered') {
        const ListTag = block.type === 'ordered' ? 'ol' : 'ul';
        return <ListTag key={index} className={`space-y-1.5 pl-5 ${block.type === 'ordered' ? 'list-decimal' : 'list-disc'}`}>
          {block.lines.map((line, lineIndex) => <li key={lineIndex} className="pl-0.5">{renderInlineFormatting(line, `l${index}-${lineIndex}`)}</li>)}
        </ListTag>;
      }
      return <p key={index} className="leading-relaxed">{renderInlineFormatting(block.lines.join(' '), `p${index}`)}</p>;
    })}
  </div>;
};

interface AiChatPageProps {
  studentName: string;
  currentTopic: TopicId;
  averageScore: number;
  completedLessons: number;
  messages: ChatMessage[];
  pendingQuestionPrompt?: string | null;
  onClearPendingPrompt?: () => void;
  onUpdateMessages: (msgs: ChatMessage[]) => void;
  onBack: () => void;
}

const QUICK_PROMPTS = [
  'Jelaskan volume kubus.',
  'Apa perbedaan prisma dan limas?',
  'Bantu aku memahami kekongruenan.',
  'Berikan contoh soal.',
];

export const AiChatPage: React.FC<AiChatPageProps> = ({
  studentName,
  currentTopic,
  averageScore,
  completedLessons,
  messages,
  pendingQuestionPrompt,
  onClearPendingPrompt,
  onUpdateMessages,
  onBack,
}) => {
  const [input, setInput] = useState('');
  const [difficulty, setDifficulty] = useState<'dasar' | 'standar' | 'tantangan'>('standar');
  const [isThinking, setIsThinking] = useState(false);
  const [aiStatusNote, setAiStatusNote] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  useEffect(() => {
    if (pendingQuestionPrompt) {
      void sendMessage(pendingQuestionPrompt);
      onClearPendingPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingQuestionPrompt]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isThinking) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toISOString(),
    };

    const updatedWithUser = [...messages, userMsg];
    onUpdateMessages(updatedWithUser);
    setInput('');
    setIsThinking(true);
    setAiStatusNote(null);

    try {
      const res = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          difficulty,
          studentName,
          studentContext: {
            currentTopic: currentTopic === 'bangun-ruang' ? 'Bangun Ruang' : 'Kekongruenan',
            averageScore,
            completedLessons,
          },
          history: messages.slice(-8).map((m) => ({
            role: m.role === 'assistant' ? 'model' : 'user',
            text: m.text,
          })),
        }),
      });

      if (!res.ok) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setAiStatusNote(errData.error || 'Gemini gagal menjawab. Silakan coba kembali.');
      } else {
        const data = (await res.json()) as { reply?: string };
        if (!data.reply?.trim()) {
          setAiStatusNote('Gemini mengirim jawaban kosong. Silakan coba kembali.');
          return;
        }
        const botMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply.trim(),
          timestamp: new Date().toISOString(),
          isDemo: false,
        };
        onUpdateMessages([...updatedWithUser, botMsg]);
      }
    } catch (error) {
      setAiStatusNote(
        error instanceof TypeError
          ? 'Server AI tidak dapat dihubungi. Pastikan server aplikasi sedang berjalan.'
          : error instanceof Error
            ? error.message
            : 'Permintaan ke Gemini gagal. Silakan coba kembali.'
      );
    } finally {
      setIsThinking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleResetChat = () => {
    onUpdateMessages([
      {
        id: `chat-reset-${Date.now()}`,
        role: 'assistant',
        text: `Percakapan dimulai ulang. Ada konsep Bangun Ruang atau Kekongruenan yang ingin kita bedah bareng, ${studentName}?`,
        timestamp: new Date().toISOString(),
      },
    ]);
    setAiStatusNote(null);
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-145px)] min-h-[500px] ms-card overflow-hidden animate-fade-slide">
      {/* Chat Header */}
      <div className="px-4 py-3 ms-hero-gradient text-white flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-white/10 text-white cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <img
            src={ASSET_PATHS.sakuAvatar}
            alt="Saku AI"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-xl object-cover bg-white border border-white/20"
          />
          <div>
            <h1 className="font-display font-bold text-sm sm:text-base">
              Saku · AI Personal Siswa
            </h1>
            <p className="text-[11px] text-sky-200">
              Tutor interaktif Bangun Ruang &amp; Kekongruenan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Tingkat penjelasan AI"
            value={difficulty}
            onChange={(e) =>
              setDifficulty(e.target.value as 'dasar' | 'standar' | 'tantangan')
            }
            className="bg-white/10 border border-white/20 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
          >
            <option value="dasar" className="text-[#0F2547]">Sederhana &amp; Singkat</option>
            <option value="standar" className="text-[#0F2547]">Seimbang</option>
            <option value="tantangan" className="text-[#0F2547]">Rinci &amp; Mendalam</option>
          </select>
          <button
            type="button"
            onClick={handleResetChat}
            className="p-2 rounded-lg hover:bg-white/10 text-sky-200 hover:text-white cursor-pointer"
            title="Bersihkan riwayat chat"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Show connection and Gemini API errors without inventing an AI reply. */}
      {aiStatusNote && (
        <div role="alert" className="px-4 py-2 bg-rose-50 border-b border-rose-200 text-rose-900 text-xs flex items-center gap-2">
          <Info className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{aiStatusNote}</span>
        </div>
      )}

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#FAF9F5]">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  isUser
                    ? 'bg-[#0F2547] text-white rounded-br-sm'
                  : 'bg-white border border-slate-200 text-[#0F2547] rounded-bl-sm shadow-xs'
                }`}
              >
                {!isUser && (
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                    <span className="font-semibold text-[#7C3AED]">Saku AI</span>
                    {msg.isDemo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-amber-700">Respons Simulasi Demo</span>
                      </>
                    )}
                  </div>
                )}
                {isUser ? msg.text : <AssistantReply text={msg.text} />}
              </div>
            </div>
          );
        })}

        {isThinking && (
          <div className="flex justify-start">
            <SakuMascot compact expression="thinking" message="AISaku sedang menyusun penjelasan..." />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => void sendMessage(q)}
            className="px-3 py-1.5 rounded-lg bg-purple-50 border border-purple-200/80 text-[#6D28D9] text-xs font-medium hover:bg-purple-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Tanya rumus, konsep, atau minta petunjuk soal..."
          className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF9F5] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#7C3AED]"
        />
        <button
          type="submit"
          disabled={!input.trim() || isThinking}
          className="min-h-[44px] px-4 rounded-xl bg-[#7C3AED] text-white text-sm font-semibold hover:bg-[#6D28D9] disabled:opacity-40 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Kirim</span>
        </button>
      </form>
    </div>
  );
};
