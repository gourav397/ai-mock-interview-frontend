
import { useEffect, useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";

const SUBJECTS = [
  "Haryana GK",
  "General Knowledge",
  "Reasoning",
  "Mathematics",
  "General Science",
  "Current Affairs",
];

export default function StudyNotes() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [subject, setSubject] = useState("Haryana GK");
  const [topic, setTopic] = useState("All");
  const [language, setLanguage] = useState("Bilingual");
  const [selectedNote, setSelectedNote] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadNotes();
  }, [subject, language]);

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/api/study-notes", {
        params: { subject, language },
      });

      setNotes(res.data.notes || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Study notes load nahi ho sake."
      );
    } finally {
      setLoading(false);
    }
  };

  const topics = [
    "All",
    ...new Set(notes.map((note) => note.topic).filter(Boolean)),
  ];

  const filteredNotes =
    topic === "All"
      ? notes
      : notes.filter((note) => note.topic === topic);

  const openNote = async (note) => {
    try {
      setError("");
      const res = await API.get(`/api/study-notes/${note._id}`);
      setSelectedNote(res.data.note || res.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Notes open nahi ho sake."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">

        <button
          onClick={() => navigate("/dashboard")}
          className="mb-6 text-blue-400 hover:text-blue-300"
        >
          ← Back to Dashboard
        </button>

        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold">
            📚 Group D Digital Notes
          </h1>
          <p className="text-slate-400 mt-2">
            Subject-wise aur topic-wise preparation notes.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-300 p-4 rounded-xl mb-5">
            {error}
          </div>
        )}

        {!selectedNote ? (
          <>
            <div className="flex gap-3 overflow-x-auto pb-3 mb-6">
              {SUBJECTS.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setSubject(item);
                    setTopic("All");
                  }}
                  className={`shrink-0 px-5 py-3 rounded-xl font-bold ${
                    subject === item
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-2 gap-4 mb-7">
              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Select Topic
                </label>
                <select
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                >
                  {topics.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-2">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3"
                >
                  <option>Bilingual</option>
                  <option>Hindi</option>
                  <option>English</option>
                </select>
              </div>
            </div>

            <div className="flex justify-between items-center mb-5">
              <h2 className="text-xl font-bold">{subject} Notes</h2>
              <span className="text-sm text-slate-400">
                {filteredNotes.length} Notes
              </span>
            </div>

            {loading ? (
              <p className="text-center py-12 text-slate-400">
                Notes load ho rahe hain...
              </p>
            ) : filteredNotes.length === 0 ? (
              <div className="text-center py-16 bg-slate-900 rounded-2xl border border-slate-800">
                <div className="text-5xl mb-4">📖</div>
                <h3 className="text-xl font-bold">
                  Notes abhi available nahi hain
                </h3>
                <p className="text-slate-400 mt-2">
                  Is subject/topic ke notes Admin dwara publish hone par yahan dikhenge.
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNotes.map((note) => (
                  <div
                    key={note._id}
                    className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-indigo-500 transition"
                  >
                    <span className="text-xs text-indigo-400 font-bold">
                      {note.subject}
                    </span>

                    <h3 className="text-lg font-bold mt-2">
                      {note.title}
                    </h3>

                    <p className="text-sm text-slate-400 mt-2">
                      {note.description || note.topic}
                    </p>

                    <div className="flex gap-3 text-xs text-slate-500 mt-4">
                      <span>📖 {note.topic}</span>
                      <span>⏱️ {note.estimatedReadingMinutes || 10} min</span>
                    </div>

                    <button
                      onClick={() => openNote(note)}
                      className="w-full mt-5 bg-indigo-600 hover:bg-indigo-500 py-3 rounded-xl font-bold"
                    >
                      Read Notes →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <article className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-8">
            <button
              onClick={() => setSelectedNote(null)}
              className="text-indigo-400 mb-6"
            >
              ← Back to Notes
            </button>

            <p className="text-indigo-400 font-bold text-sm">
              {selectedNote.subject} / {selectedNote.topic}
            </p>

            <h1 className="text-3xl font-extrabold mt-3">
              {selectedNote.title}
            </h1>

            <p className="text-slate-400 mt-3">
              {selectedNote.description}
            </p>

            <div className="mt-8 space-y-8">
              {(selectedNote.sections || [])
                .slice()
                .sort((a, b) => a.order - b.order)
                .map((section, index) => (
                  <section key={section._id || index}>
                    <h2 className="text-xl font-bold text-indigo-300 mb-3">
                      {section.heading}
                    </h2>
                    <div className="text-slate-300 whitespace-pre-wrap leading-8">
                      {section.content}
                    </div>
                  </section>
                ))}
            </div>

            {selectedNote.importantFacts?.length > 0 && (
              <section className="mt-10">
                <h2 className="text-2xl font-bold mb-4">
                  ⭐ Important Facts
                </h2>
                <div className="space-y-3">
                  {selectedNote.importantFacts.map((fact, index) => (
                    <div
                      key={fact._id || index}
                      className="bg-slate-800 p-4 rounded-xl"
                    >
                      <h3 className="font-bold">{fact.title}</h3>
                      <p className="text-slate-300 mt-1">{fact.detail}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {selectedNote.formulas?.length > 0 && (
              <section className="mt-10">
                <h2 className="text-2xl font-bold mb-4">🧮 Formulas</h2>
                <div className="space-y-2">
                  {selectedNote.formulas.map((formula, index) => (
                    <div
                      key={index}
                      className="bg-slate-800 p-4 rounded-lg text-indigo-200"
                    >
                      {formula}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {selectedNote.pyqs?.length > 0 && (
              <section className="mt-10">
                <h2 className="text-2xl font-bold mb-4">
                  📝 Previous Year Questions / Practice
                </h2>

                <div className="space-y-5">
                  {selectedNote.pyqs.map((pyq, index) => (
                    <div
                      key={pyq._id || index}
                      className="bg-slate-800 p-5 rounded-xl"
                    >
                      <p className="font-bold">
                        Q{index + 1}. {pyq.question}
                      </p>

                      {pyq.options?.map((option, i) => (
                        <p key={i} className="text-slate-300 mt-2">
                          {String.fromCharCode(65 + i)}. {option}
                        </p>
                      ))}

                      <p className="text-green-400 mt-3 font-semibold">
                        Answer: {pyq.correctAnswer}
                      </p>

                      {pyq.explanation && (
                        <p className="text-slate-400 mt-2">
                          Explanation: {pyq.explanation}
                        </p>
                      )}

                      <div className="text-xs text-slate-400 mt-3 space-y-1">
  {pyq.exam && <p>Exam: {pyq.exam}</p>}

  {pyq.date && <p>Date: {pyq.date}</p>}

  {pyq.shift && <p>Shift: {pyq.shift}</p>}

  {pyq.verified
    ? <p className="text-green-400">
        Verified PYQ {pyq.year ? `· ${pyq.year}` : ""}
      </p>
    : <p className="text-yellow-400">Practice Question</p>}
</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {selectedNote.revisionNotes && (
              <section className="mt-10 bg-indigo-500/10 border border-indigo-500/30 rounded-xl p-5">
                <h2 className="text-xl font-bold text-indigo-300 mb-3">
                  ⚡ Quick Revision
                </h2>
                <div className="whitespace-pre-wrap text-slate-300 leading-7">
                  {selectedNote.revisionNotes}
                </div>
              </section>
            )}
          </article>
        )}
      </div>
    </div>
  );
}
