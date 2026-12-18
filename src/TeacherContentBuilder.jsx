import React, { useState } from 'react';
import { normalizeImageUrl } from '../../utils/mediaUtils';

function ImageUrlField({ label, url, onUrlChange, caption, onCaptionChange, isDark }) {
  const previewSrc = normalizeImageUrl(url);
  return (
    <div
      className={`p-3 rounded-2xl border space-y-2 ${
        isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div className="flex items-center justify-between">
        <label className={`text-xs font-bold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
          🖼️ {label}
        </label>
        <span className="text-[10px] text-indigo-400 font-semibold">
          Supports direct URLs & Google Drive links
        </span>
      </div>
      <input
        type="url"
        value={url}
        onChange={(e) => onUrlChange(e.target.value)}
        placeholder="Paste image URL or Google Drive share link (https://drive.google.com/file/d/...)"
        className={`w-full p-2.5 rounded-xl text-xs outline-none border transition ${
          isDark
            ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500'
            : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500'
        }`}
      />
      {onCaptionChange && (
        <input
          type="text"
          value={caption}
          onChange={(e) => onCaptionChange(e.target.value)}
          placeholder="Optional caption (e.g. Figure 1: CSS Box Model)"
          className={`w-full p-2 rounded-xl text-xs outline-none border transition ${
            isDark
              ? 'bg-slate-900 border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500'
              : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500'
          }`}
        />
      )}
      {previewSrc && (
        <div
          className={`rounded-xl border p-2 flex flex-col items-center ${
            isDark ? 'bg-black/30 border-slate-700' : 'bg-white border-slate-200'
          }`}
        >
          <img
            src={previewSrc}
            alt="Live preview"
            className="max-h-40 rounded-lg object-contain"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <span className="text-[10px] text-emerald-400 font-semibold mt-1">
            ✓ Live Image Preview
          </span>
        </div>
      )}
    </div>
  );
}

export function ExerciseBuilder({ onPublishTask, isSubmitting, isDark }) {
  const [topic, setTopic] = useState('');
  const [type, setType] = useState('Practical');
  const [prompt, setPrompt] = useState('');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 3);
    return d.toISOString().slice(0, 10);
  });
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(15);
  const [image, setImage] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [readingNotes, setReadingNotes] = useState('');
  const [challengesRaw, setChallengesRaw] = useState('');
  const [starterHtml, setStarterHtml] = useState('');
  const [starterCss, setStarterCss] = useState('');
  const [starterJs, setStarterJs] = useState('');

  // Quiz / Exam questions list
  const [questions, setQuestions] = useState([
    { q: '', image: '', imageCaption: '', opts: ['', '', '', ''], ans: 0 },
  ]);

  const isQuizOrExam = type === 'Quiz' || type === 'Exam';
  const isCoding = type === 'CodingLab';

  const updateQuestion = (idx, patch) => {
    setQuestions((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const updateOption = (qIdx, oIdx, val) => {
    setQuestions((prev) =>
      prev.map((item, i) => {
        if (i !== qIdx) return item;
        const nextOpts = [...item.opts];
        nextOpts[oIdx] = val;
        return { ...item, opts: nextOpts };
      })
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { q: '', image: '', imageCaption: '', opts: ['', '', '', ''], ans: 0 },
    ]);
  };

  const removeQuestion = (idx) => {
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!topic.trim() || !prompt.trim()) return;

    const cleanQuestions = isQuizOrExam
      ? questions
          .filter((item) => item.q.trim() && item.opts.some((o) => o.trim()))
          .map((item) => ({
            q: item.q.trim(),
            ...(item.image.trim() ? { image: normalizeImageUrl(item.image) } : {}),
            ...(item.imageCaption.trim() ? { imageCaption: item.imageCaption.trim() } : {}),
            opts: item.opts.map((o) => o.trim()).filter(Boolean),
            ans: item.ans,
          }))
      : [];

    const payload = {
      taskId: `TASK-${Math.floor(100 + Math.random() * 900)}`,
      topic: topic.trim(),
      type,
      isCodingLab: type === 'CodingLab',
      prompt: prompt.trim(),
      deadline: deadline ? new Date(deadline).toISOString() : null,
      timeLimitMinutes: type === 'Exam' ? Number(timeLimitMinutes) || 15 : 0,
      image: normalizeImageUrl(image),
      imageCaption: imageCaption.trim(),
      readingNotes: readingNotes.trim(),
      challenges: challengesRaw
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      starterHtml: isCoding ? starterHtml : '',
      starterCss: isCoding ? starterCss : '',
      starterJs: isCoding ? starterJs : '',
      options: cleanQuestions,
      status: 'PENDING',
    };

    onPublishTask(payload, () => {
      setTopic('');
      setPrompt('');
      setImage('');
      setImageCaption('');
      setReadingNotes('');
      setChallengesRaw('');
      setQuestions([{ q: '', image: '', imageCaption: '', opts: ['', '', '', ''], ans: 0 }]);
    });
  };

  const inputClass = `w-full p-2.5 rounded-xl text-xs outline-none border transition ${
    isDark
      ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500'
      : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        className={`p-4 rounded-3xl border space-y-3 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Exercise Title *</label>
            <input
              type="text"
              required
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Flexbox Navbar Challenge"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Exercise Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              <option value="Practical">💻 Practical Assignment</option>
              <option value="CodingLab">⚡ Coding Lab (Live HTML/CSS/JS)</option>
              <option value="Quiz">📝 Quiz (Auto-Graded)</option>
              <option value="Exam">📄 Timed Exam (Integrity Monitor)</option>
              <option value="ClassWork">📘 ClassWork / Exercise</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Instructions / Prompt *</label>
          <textarea
            required
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe what students should build, solve, or answer..."
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Deadline</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className={inputClass}
            />
          </div>
          {type === 'Exam' && (
            <div>
              <label className="block text-xs font-bold mb-1">Time Limit (Minutes)</label>
              <input
                type="number"
                min={1}
                value={timeLimitMinutes}
                onChange={(e) => setTimeLimitMinutes(e.target.value)}
                className={inputClass}
              />
            </div>
          )}
        </div>

        {/* Picture Attachment for the Exercise */}
        <ImageUrlField
          label="Exercise Picture / Reference Diagram (Optional)"
          url={image}
          onUrlChange={setImage}
          caption={imageCaption}
          onCaptionChange={setImageCaption}
          isDark={isDark}
        />

        {/* Attached Study Notes / Reading Guide */}
        <div>
          <label className="block text-xs font-bold mb-1">
            📖 Study Notes / Reading Guide for This Exercise (Optional)
          </label>
          <textarea
            rows={3}
            value={readingNotes}
            onChange={(e) => setReadingNotes(e.target.value)}
            placeholder="Add helpful reading notes, hints, or formulas that students can expand while working on this exercise..."
            className={inputClass}
          />
        </div>

        {/* Coding Lab Options */}
        {isCoding && (
          <div className="space-y-2 pt-2 border-t border-slate-800/40">
            <label className="block text-xs font-bold">🎯 Checklist Items (comma-separated)</label>
            <input
              type="text"
              value={challengesRaw}
              onChange={(e) => setChallengesRaw(e.target.value)}
              placeholder="Responsive layout, Styled button, Interactive click counter"
              className={inputClass}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <textarea
                rows={3}
                value={starterHtml}
                onChange={(e) => setStarterHtml(e.target.value)}
                placeholder="Starter HTML (optional)"
                className={`${inputClass} font-mono`}
              />
              <textarea
                rows={3}
                value={starterCss}
                onChange={(e) => setStarterCss(e.target.value)}
                placeholder="Starter CSS (optional)"
                className={`${inputClass} font-mono`}
              />
              <textarea
                rows={3}
                value={starterJs}
                onChange={(e) => setStarterJs(e.target.value)}
                placeholder="Starter JS (optional)"
                className={`${inputClass} font-mono`}
              />
            </div>
          </div>
        )}

        {/* Quiz / Exam Questions Builder */}
        {isQuizOrExam && (
          <div className="space-y-3 pt-2 border-t border-slate-800/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold">
                Questions ({questions.length}) — each question can include a picture!
              </span>
              <button
                type="button"
                onClick={addQuestion}
                className="text-xs font-bold px-3 py-1 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 transition"
              >
                + Add Question
              </button>
            </div>

            {questions.map((item, qIdx) => (
              <div
                key={qIdx}
                className={`p-3 rounded-2xl border space-y-2.5 ${
                  isDark ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black text-indigo-400">Question {qIdx + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIdx)}
                      className="text-[11px] text-rose-400 font-bold hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={item.q}
                  onChange={(e) => updateQuestion(qIdx, { q: e.target.value })}
                  placeholder="Enter question text..."
                  className={inputClass}
                />

                <ImageUrlField
                  label={`Question ${qIdx + 1} Picture (Optional)`}
                  url={item.image}
                  onUrlChange={(val) => updateQuestion(qIdx, { image: val })}
                  caption={item.imageCaption}
                  onCaptionChange={(val) => updateQuestion(qIdx, { imageCaption: val })}
                  isDark={isDark}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {item.opts.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center space-x-1.5">
                      <input
                        type="radio"
                        name={`correct-${qIdx}`}
                        checked={item.ans === oIdx}
                        onChange={() => updateQuestion(qIdx, { ans: oIdx })}
                        title="Mark as correct answer"
                        className="accent-emerald-500"
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                        className={inputClass}
                      />
                    </div>
                  ))}
                </div>
                <p className="text-[10px] opacity-60">
                  Tip: Select the radio circle next to the correct option.
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !topic.trim() || !prompt.trim()}
        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold rounded-2xl text-xs shadow-lg shadow-indigo-600/25 active:scale-[0.99] disabled:opacity-40 transition-all"
      >
        {isSubmitting ? 'Publishing Exercise...' : 'Publish Exercise to Class 🚀'}
      </button>
    </form>
  );
}

export function LessonNotesBuilder({ onPublishLesson, isSubmitting, isDark }) {
  const [category, setCategory] = useState('HTML');
  const [title, setTitle] = useState('');
  const [readTime, setReadTime] = useState('5 min read');
  const [summary, setSummary] = useState('');
  const [readingContent, setReadingContent] = useState('');
  const [keyPointsRaw, setKeyPointsRaw] = useState('');
  const [image, setImage] = useState('');
  const [imageCaption, setImageCaption] = useState('');
  const [codeSnippet, setCodeSnippet] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !readingContent.trim()) return;

    const payload = {
      id: `TUT-${Math.floor(100 + Math.random() * 900)}`,
      category: category.trim() || 'Notes',
      title: title.trim(),
      readTime: readTime.trim() || '5 min read',
      summary: summary.trim() || readingContent.trim().slice(0, 120),
      readingContent: readingContent.trim(),
      keyPoints: keyPointsRaw
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      image: normalizeImageUrl(image),
      imageCaption: imageCaption.trim(),
      codeSnippet: codeSnippet.trim(),
    };

    onPublishLesson(payload, () => {
      setTitle('');
      setSummary('');
      setReadingContent('');
      setKeyPointsRaw('');
      setImage('');
      setImageCaption('');
      setCodeSnippet('');
    });
  };

  const inputClass = `w-full p-2.5 rounded-xl text-xs outline-none border transition ${
    isDark
      ? 'bg-slate-800 border-slate-700 text-white placeholder-slate-500 focus:border-indigo-500'
      : 'bg-slate-50 border-slate-200 text-slate-800 placeholder-slate-400 focus:border-indigo-500'
  }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div
        className={`p-4 rounded-3xl border space-y-3 ${
          isDark ? 'bg-slate-900/90 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Topic / Category</label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="HTML, CSS, JavaScript, Theory..."
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Lesson / Note Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Chapter 3: Responsive Web Design Basics"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold mb-1">Estimated Read Time</label>
            <input
              type="text"
              value={readTime}
              onChange={(e) => setReadTime(e.target.value)}
              placeholder="5 min read"
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold mb-1">Short Summary</label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="One-sentence preview shown on the Notes card..."
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Full Reading Content / Study Notes *</label>
          <textarea
            required
            rows={5}
            value={readingContent}
            onChange={(e) => setReadingContent(e.target.value)}
            placeholder="Write the full explanation, definitions, and paragraphs for students to read. Separate paragraphs with a blank line."
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">Key Takeaways (one bullet per line)</label>
          <textarea
            rows={3}
            value={keyPointsRaw}
            onChange={(e) => setKeyPointsRaw(e.target.value)}
            placeholder={"Always close HTML tags properly\nUse Flexbox for 1D alignment"}
            className={inputClass}
          />
        </div>

        <ImageUrlField
          label="Illustration / Diagram Image (Optional)"
          url={image}
          onUrlChange={setImage}
          caption={imageCaption}
          onCaptionChange={setImageCaption}
          isDark={isDark}
        />

        <div>
          <label className="block text-xs font-bold mb-1">Code Example (Optional)</label>
          <textarea
            rows={4}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            placeholder="<div class='box'>Hello!</div>"
            className={`${inputClass} font-mono`}
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting || !title.trim() || !readingContent.trim()}
        className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-2xl text-xs shadow-lg shadow-emerald-900/30 active:scale-[0.99] disabled:opacity-40 transition-all"
      >
        {isSubmitting ? 'Publishing Notes...' : 'Publish Study Note & Reading Content 📖'}
      </button>
    </form>
  );
}
