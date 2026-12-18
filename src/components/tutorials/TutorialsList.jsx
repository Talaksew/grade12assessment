import React, { useState, useMemo, useEffect } from 'react';
import ProgressBar from '../common/ProgressBar';
import ImageLightbox from '../common/ImageLightbox';
import { normalizeImageUrl } from '../../utils/mediaUtils';

export default function TutorialsList({
  tutorials = [],
  studentName = '',
  onOpenInPlayground,
  isDark = true,
}) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [readFilter, setReadFilter] = useState('ALL'); // 'ALL', 'UNREAD', 'READ'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState(tutorials[0]?.id || null);
  const [copiedId, setCopiedId] = useState(null);
  const [enlargedImage, setEnlargedImage] = useState(null);

  const storageKey = `skillstudio_read_notes_${studentName || 'guest'}`;
  const [readIds, setReadIds] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(readIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [readIds, storageKey]);

  const toggleRead = (id, e) => {
    if (e) e.stopPropagation();
    setReadIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const categories = useMemo(() => {
    const set = new Set(tutorials.map((t) => t.category).filter(Boolean));
    return ['ALL', ...Array.from(set)];
  }, [tutorials]);

  const completedCount = useMemo(
    () => tutorials.filter((t) => !!readIds[t.id]).length,
    [tutorials, readIds]
  );

  const filteredTutorials = useMemo(() => {
    return tutorials.filter((t) => {
      const matchCat = selectedCategory === 'ALL' || t.category === selectedCategory;
      const isRead = !!readIds[t.id];
      const matchRead =
        readFilter === 'ALL' ||
        (readFilter === 'READ' && isRead) ||
        (readFilter === 'UNREAD' && !isRead);
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        t.title?.toLowerCase().includes(q) ||
        t.summary?.toLowerCase().includes(q) ||
        t.readingContent?.toLowerCase().includes(q) ||
        t.category?.toLowerCase().includes(q);
      return matchCat && matchRead && matchSearch;
    });
  }, [tutorials, selectedCategory, readFilter, searchQuery, readIds]);

  const handleCopyCode = (id, code) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-4 font-sans">
      {/* Header Banner with Reading Progress */}
      <div
        className={`p-4 sm:p-5 rounded-3xl border ${
          isDark
            ? 'bg-gradient-to-br from-indigo-950/80 to-slate-900 border-slate-800 text-white'
            : 'bg-gradient-to-br from-indigo-50 to-white border-indigo-100 text-slate-800 shadow-sm'
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-xl">📖</span>
              <h2 className="text-sm sm:text-base font-black tracking-tight">
                Study Notes & Reading Hub
              </h2>
            </div>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Read lesson notes, inspect diagrams, and launch interactive examples directly in Code Lab.
            </p>
          </div>
          <span
            className={`text-[11px] font-extrabold px-3 py-1 rounded-full shrink-0 border ${
              completedCount === tutorials.length && tutorials.length > 0
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                : isDark
                ? 'bg-slate-800 text-indigo-300 border-slate-700'
                : 'bg-white text-indigo-700 border-indigo-200'
            }`}
          >
            {completedCount}/{tutorials.length} Read
          </span>
        </div>

        {tutorials.length > 0 && (
          <ProgressBar
            value={completedCount}
            max={tutorials.length}
            color={completedCount === tutorials.length ? 'emerald' : 'indigo'}
            size="sm"
            showPercent={false}
          />
        )}
      </div>

      {/* Category, Read Status Filter & Search Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex space-x-1.5 overflow-x-auto pb-1 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                    : isDark
                    ? 'bg-slate-900/80 text-slate-400 border-slate-800 hover:text-white'
                    : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'
                }`}
              >
                {cat === 'ALL' ? '🌟 All Topics' : cat}
              </button>
            ))}
          </div>

          <div className="flex space-x-1">
            {[
              { key: 'ALL', label: 'All' },
              { key: 'UNREAD', label: 'Unread' },
              { key: 'READ', label: '✓ Read' },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setReadFilter(f.key)}
                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition ${
                  readFilter === f.key
                    ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                    : isDark
                    ? 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                    : 'bg-white text-slate-500 border-slate-200 hover:text-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <input
          type="text"
          placeholder="Search notes & reading guides (e.g. Flexbox, Semantic, DOM)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={`w-full px-3.5 py-2.5 rounded-2xl text-xs outline-none border transition-all ${
            isDark
              ? 'bg-slate-900/90 border-slate-800 text-white placeholder-slate-500 focus:border-indigo-500'
              : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500 shadow-sm'
          }`}
        />
      </div>

      {/* Notes & Lessons List */}
      <div className="space-y-3">
        {filteredTutorials.length === 0 ? (
          <div
            className={`p-8 rounded-3xl border text-center ${
              isDark ? 'bg-slate-900/80 border-slate-800 text-slate-400' : 'bg-white border-slate-200 text-slate-500'
            }`}
          >
            <span className="text-2xl block mb-2">🔍</span>
            <p className="text-xs font-bold">No reading notes match your filter.</p>
          </div>
        ) : (
          filteredTutorials.map((tut) => {
            const isExpanded = expandedId === tut.id;
            const isRead = !!readIds[tut.id];
            const imgSrc = normalizeImageUrl(tut.image);
            const paragraphs = tut.readingContent
              ? String(tut.readingContent)
                  .split(/\n+/)
                  .map((p) => p.trim())
                  .filter(Boolean)
              : [];

            return (
              <div
                key={tut.id}
                className={`rounded-2xl border transition-all overflow-hidden ${
                  isRead
                    ? isDark
                      ? 'bg-slate-900/60 border-emerald-500/30'
                      : 'bg-emerald-50/20 border-emerald-200 shadow-sm'
                    : isDark
                    ? 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
                    : 'bg-white border-slate-200 hover:border-indigo-200 shadow-sm'
                }`}
              >
                {/* Collapsed Header */}
                <div
                  onClick={() => setExpandedId(isExpanded ? null : tut.id)}
                  className="p-4 cursor-pointer flex justify-between items-start space-x-3"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-1.5 mb-1">
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
                        {tut.category}
                      </span>
                      <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                        ⏱️ {tut.readTime}
                      </span>
                      {imgSrc && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 border border-sky-500/30">
                          🖼️ Diagram
                        </span>
                      )}
                      {isRead && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                          ✓ Read
                        </span>
                      )}
                    </div>
                    <h3 className={`text-sm font-bold leading-snug ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {tut.title}
                    </h3>
                    <p
                      className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                        isDark ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {tut.summary}
                    </p>
                  </div>

                  <span
                    className={`text-xs font-bold p-1.5 rounded-lg ${
                      isDark ? 'text-indigo-400 bg-slate-800/70' : 'text-indigo-600 bg-indigo-50'
                    }`}
                  >
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>

                {/* Expanded Reading View */}
                {isExpanded && (
                  <div
                    className={`p-4 pt-3 border-t space-y-4 animate-fade-in ${
                      isDark ? 'border-slate-800' : 'border-slate-100'
                    }`}
                  >
                    {/* Full Reading Content / Notes */}
                    {paragraphs.length > 0 && (
                      <div
                        className={`p-4 rounded-2xl border space-y-2.5 text-xs sm:text-[13px] leading-relaxed ${
                          isDark
                            ? 'bg-slate-950/60 border-slate-800 text-slate-200'
                            : 'bg-slate-50/80 border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="text-[10px] font-black uppercase tracking-wider text-indigo-400 block">
                          📝 Reading Content
                        </span>
                        {paragraphs.map((para, idx) => (
                          <p key={idx}>{para}</p>
                        ))}
                      </div>
                    )}

                    {/* Optional Reference Image / Diagram */}
                    {imgSrc && (
                      <div className="space-y-1">
                        <div
                          onClick={() => setEnlargedImage({ src: imgSrc, caption: tut.imageCaption })}
                          className={`rounded-2xl border overflow-hidden max-h-64 flex items-center justify-center p-2 cursor-zoom-in ${
                            isDark ? 'bg-black/30 border-slate-800' : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={tut.imageCaption || tut.title}
                            className="max-h-60 w-auto object-contain rounded-xl"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex justify-between text-[10px] opacity-70 px-1">
                          <span>🔍 Tap diagram to zoom</span>
                          {tut.imageCaption && <span className="italic">{tut.imageCaption}</span>}
                        </div>
                      </div>
                    )}

                    {/* Key Takeaways */}
                    {tut.keyPoints && tut.keyPoints.length > 0 && (
                      <div
                        className={`p-3.5 rounded-2xl border ${
                          isDark
                            ? 'bg-indigo-950/25 border-indigo-500/25 text-slate-200'
                            : 'bg-indigo-50/70 border-indigo-100 text-slate-700'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-1.5">
                          💡 Key Takeaways
                        </span>
                        <ul className="text-xs space-y-1.5 list-disc list-inside">
                          {tut.keyPoints.map((point, idx) => (
                            <li key={idx}>{point}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Code Example */}
                    {tut.codeSnippet && (
                      <div className="space-y-1.5">
                        <div className="flex justify-between items-center text-[11px] font-bold">
                          <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                            Syntax Example:
                          </span>
                          <div className="flex items-center space-x-3">
                            <button
                              type="button"
                              onClick={() => handleCopyCode(tut.id, tut.codeSnippet)}
                              className="text-slate-400 hover:text-indigo-400"
                            >
                              {copiedId === tut.id ? '✓ Copied!' : '📋 Copy'}
                            </button>
                            {onOpenInPlayground && (
                              <button
                                type="button"
                                onClick={() => onOpenInPlayground(tut)}
                                className="text-emerald-400 hover:underline font-bold"
                              >
                                🚀 Try in Code Lab
                              </button>
                            )}
                          </div>
                        </div>

                        <pre className="p-3.5 rounded-2xl font-mono text-[11px] overflow-x-auto border bg-slate-950 border-slate-800 text-indigo-200">
                          <code>{tut.codeSnippet}</code>
                        </pre>
                      </div>
                    )}

                    {/* Interactive Action Footer */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/40 gap-2">
                      <button
                        type="button"
                        onClick={(e) => toggleRead(tut.id, e)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition active:scale-95 ${
                          isRead
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                            : isDark
                            ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                        }`}
                      >
                        {isRead ? '✓ Completed Reading' : 'Mark as Read'}
                      </button>

                      {onOpenInPlayground && tut.codeSnippet && (
                        <button
                          type="button"
                          onClick={() => onOpenInPlayground(tut)}
                          className="px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md transition active:scale-95"
                        >
                          Practice in Code Lab →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      <ImageLightbox
        src={enlargedImage?.src}
        caption={enlargedImage?.caption}
        onClose={() => setEnlargedImage(null)}
      />
    </div>
  );
}
