
import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SUBJECTS = [
  "Haryana GK",
  "General Knowledge",
  "Reasoning",
  "Mathematics",
  "General Science",
  "Current Affairs",
];

const EMPTY_NOTE = {
  subject: "Haryana GK",
  topic: "",
  title: "",
  description: "",
  language: "Bilingual",
  sections: [{ heading: "", content: "", order: 0 }],
  importantFacts: [],
  formulas: [],
  pyqs: [],
  revisionNotes: "",
  estimatedReadingMinutes: 10,
};

export default function StudyNotes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_NOTE);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getToken = () =>
    localStorage.getItem("token") ||
    sessionStorage.getItem("token") ||
    "";

  const headers = () => ({
    Authorization: `Bearer ${getToken()}`,
  });

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API}/api/study-notes/admin/all`,
        { headers: headers() }
      );

      setNotes(response.data.notes || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Notes load nahi ho sake."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updateSection = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      ),
    }));
  };

  const addSection = () => {
    setForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          heading: "",
          content: "",
          order: prev.sections.length,
        },
      ],
    }));
  };

  const removeSection = (index) => {
    setForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }));
  };

  const resetForm = () => {
    setForm({ ...EMPTY_NOTE, sections: [{ heading: "", content: "", order: 0 }] });
    setEditingId(null);
  };

  const saveNote = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!form.topic.trim() || !form.title.trim()) {
      setError("Topic aur title dono bharna zaroori hai.");
      return;
    }

    if (!form.sections.some(
      (section) => section.heading.trim() && section.content.trim()
    )) {
      setError("Kam se kam ek complete section add karo.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        sections: form.sections.filter(
          (section) => section.heading.trim() && section.content.trim()
        ),
        formulas: form.formulas.filter((item) => item.trim()),
        importantFacts: form.importantFacts.filter(
          (item) => item.title.trim() && item.detail.trim()
        ),
        pyqs: form.pyqs.filter(
          (item) => item.question.trim() && item.correctAnswer.trim()
        ),
      };

      if (editingId) {
        await axios.patch(
          `${API}/api/study-notes/${editingId}`,
          payload,
          { headers: headers() }
        );
        setMessage("Notes successfully update ho gaye.");
      } else {
        await axios.post(
          `${API}/api/study-notes`,
          payload,
          { headers: headers() }
        );
        setMessage("Notes successfully create ho gaye.");
      }

      resetForm();
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Notes save nahi ho sake."
      );
    } finally {
      setSaving(false);
    }
  };

  const editNote = (note) => {
    setEditingId(note._id);
    setForm({
      subject: note.subject || "Haryana GK",
      topic: note.topic || "",
      title: note.title || "",
      description: note.description || "",
      language: note.language || "Bilingual",
      sections: note.sections?.length
        ? note.sections.map((section) => ({
            heading: section.heading || "",
            content: section.content || "",
            order: section.order || 0,
          }))
        : [{ heading: "", content: "", order: 0 }],
      importantFacts: note.importantFacts || [],
      formulas: note.formulas || [],
      pyqs: note.pyqs || [],
      revisionNotes: note.revisionNotes || "",
      estimatedReadingMinutes: note.estimatedReadingMinutes || 10,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const togglePublish = async (note) => {
    try {
      setError("");
      await axios.patch(
        `${API}/api/study-notes/${note._id}/publish`,
        { isPublished: !note.isPublished },
        { headers: headers() }
      );
      setMessage(
        note.isPublished
          ? "Notes unpublished."
          : "Notes students ke liye publish ho gaye."
      );
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Publish status update nahi hua."
      );
    }
  };

  const deleteNote = async (note) => {
    if (!window.confirm(`"${note.title}" delete karna hai?`)) return;

    try {
      setError("");
      await axios.delete(
        `${API}/api/study-notes/${note._id}`,
        { headers: headers() }
      );
      setMessage("Notes delete ho gaye.");
      if (editingId === note._id) resetForm();
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Notes delete nahi ho sake."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Group D Study Notes</h1>
          <p className="text-slate-400 mt-2">
            Notes create, edit aur publish karne ka Admin Panel.
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500 text-red-300 p-3 rounded-lg">
            {error}
          </div>
        )}

        {message && (
          <div className="bg-green-500/10 border border-green-500 text-green-300 p-3 rounded-lg">
            {message}
          </div>
        )}

        <form
          onSubmit={saveNote}
          className="bg-slate-900 border border-slate-700 rounded-2xl p-5 md:p-7 space-y-5"
        >
          <h2 className="text-xl font-bold">
            {editingId ? "Edit Study Notes" : "Create New Study Notes"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm text-slate-300">Subject</span>
              <select
                value={form.subject}
                onChange={(e) => updateField("subject", e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
              >
                {SUBJECTS.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Topic</span>
              <input
                value={form.topic}
                onChange={(e) => updateField("topic", e.target.value)}
                placeholder="Example: Motion and Force"
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
                required
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">Notes Title</span>
              <input
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Chapter title"
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
                required
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">Description</span>
              <textarea
                value={form.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={2}
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Language</span>
              <select
                value={form.language}
                onChange={(e) => updateField("language", e.target.value)}
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
              >
                <option>Bilingual</option>
                <option>Hindi</option>
                <option>English</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Reading Time (minutes)</span>
              <input
                type="number"
                min="1"
                value={form.estimatedReadingMinutes}
                onChange={(e) =>
                  updateField("estimatedReadingMinutes", Number(e.target.value))
                }
                className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
              />
            </label>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Chapter Sections</h3>
              <button
                type="button"
                onClick={addSection}
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                + Add Section
              </button>
            </div>

            {form.sections.map((section, index) => (
              <div
                key={index}
                className="border border-slate-700 rounded-xl p-4 space-y-3"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Section {index + 1}</span>
                  {form.sections.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSection(index)}
                      className="text-red-400 text-sm"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <input
                  value={section.heading}
                  onChange={(e) =>
                    updateSection(index, "heading", e.target.value)
                  }
                  placeholder="Section heading"
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-600"
                />

                <textarea
                  value={section.content}
                  onChange={(e) =>
                    updateSection(index, "content", e.target.value)
                  }
                  rows={6}
                  placeholder="Detailed notes content..."
                  className="w-full p-3 rounded-lg bg-slate-800 border border-slate-600"
                />
              </div>
            ))}
          </div>

          <label className="block">
            <span className="text-sm text-slate-300">Revision Notes</span>
            <textarea
              value={form.revisionNotes}
              onChange={(e) => updateField("revisionNotes", e.target.value)}
              rows={4}
              className="w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600"
              placeholder="Quick revision points..."
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-6 py-3 rounded-lg font-bold"
            >
              {saving ? "Saving..." : editingId ? "Update Notes" : "Save Notes"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-slate-700 px-6 py-3 rounded-lg"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        <section className="space-y-4">
          <h2 className="text-xl font-bold">
            All Study Notes ({notes.length})
          </h2>

          {loading && <p className="text-slate-400">Loading notes...</p>}

          {!loading && notes.length === 0 && (
            <p className="text-slate-400">Abhi koi notes create nahi hue.</p>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {notes.map((note) => (
              <div
                key={note._id}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-3"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="text-sm text-blue-400">{note.subject}</p>
                    <h3 className="font-bold text-lg">{note.title}</h3>
                    <p className="text-sm text-slate-400">{note.topic}</p>
                  </div>

                  <span
                    className={`text-xs h-fit px-3 py-1 rounded-full ${
                      note.isPublished
                        ? "bg-green-500/20 text-green-300"
                        : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {note.isPublished ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="text-sm text-slate-400">
                  {note.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => editNote(note)}
                    className="bg-blue-600 px-3 py-2 rounded-lg text-sm"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => togglePublish(note)}
                    className="bg-emerald-700 px-3 py-2 rounded-lg text-sm"
                  >
                    {note.isPublished ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    onClick={() => deleteNote(note)}
                    className="bg-red-700 px-3 py-2 rounded-lg text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
