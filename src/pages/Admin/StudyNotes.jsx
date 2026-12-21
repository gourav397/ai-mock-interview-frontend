
import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const SUBJECT_TOPICS = {
  "Haryana GK": [
    "History of Haryana",
    "Geography of Haryana",
    "Districts of Haryana",
    "Rivers and Lakes",
    "Climate and Soil",
    "Agriculture",
    "Economy",
    "Art and Culture",
    "Folk Dance and Music",
    "Fairs and Festivals",
    "Famous Personalities",
    "Freedom Fighters",
    "Sports and Awards",
    "Education",
    "Government Schemes",
    "Polity and Administration",
    "Archaeology",
    "Wildlife and National Parks",
    "Historical Places",
    "Miscellaneous Haryana GK",
  ],
  "General Knowledge": [
    "Ancient History",
    "Medieval History",
    "Modern History",
    "Indian National Movement",
    "Indian Geography",
    "World Geography",
    "Indian Polity",
    "Constitution",
    "Indian Economy",
    "Art and Culture",
    "Awards and Honours",
    "Books and Authors",
    "Important Days",
    "Sports",
    "Science and Technology",
    "International Organisations",
    "Miscellaneous GK",
  ],
  "Reasoning": [
    "Analogy",
    "Classification",
    "Number Series",
    "Alphabet Series",
    "Coding and Decoding",
    "Blood Relations",
    "Direction and Distance",
    "Ranking and Order",
    "Alphabet Test",
    "Syllogism",
    "Venn Diagrams",
    "Statement and Conclusion",
    "Seating Arrangement",
    "Puzzle",
    "Calendar",
    "Clock",
    "Non-Verbal Reasoning",
    "Mirror and Water Images",
    "Paper Folding and Cutting",
    "Figure Completion",
  ],
  "Mathematics": [
    "Number System",
    "Simplification",
    "LCM and HCF",
    "Percentage",
    "Ratio and Proportion",
    "Average",
    "Profit and Loss",
    "Discount",
    "Simple Interest",
    "Compound Interest",
    "Time and Work",
    "Pipes and Cisterns",
    "Time Speed and Distance",
    "Train Problems",
    "Boats and Streams",
    "Mensuration",
    "Geometry",
    "Algebra",
    "Data Interpretation",
    "Fractions and Decimals",
  ],
  "General Science": [
    "Units and Measurements",
    "Motion and Force",
    "Work Energy and Power",
    "Heat and Temperature",
    "Light",
    "Sound",
    "Electricity and Magnetism",
    "Atoms and Molecules",
    "Elements and Compounds",
    "Acids Bases and Salts",
    "Metals and Non-Metals",
    "Chemical Reactions",
    "Human Body",
    "Nutrition",
    "Diseases and Prevention",
    "Plant Biology",
    "Animal Biology",
    "Cell Biology",
    "Environment and Ecology",
  ],
  "Current Affairs": [
    "National Current Affairs",
    "International Current Affairs",
    "Haryana Current Affairs",
    "Government Schemes",
    "Appointments",
    "Awards and Honours",
    "Sports Current Affairs",
    "Science and Technology",
    "Defence Exercises",
    "Summits and Conferences",
    "Important Reports and Indexes",
    "Books and Authors",
    "Obituaries",
    "Important Days",
    "Economy and Budget",
  ],
};

const SUBJECTS = Object.keys(SUBJECT_TOPICS);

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

const inputClass =
  "w-full mt-1 p-3 rounded-lg bg-slate-800 border border-slate-600 text-white";

export default function StudyNotes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_NOTE);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
    // Bulk PYQ Import States
  const [bulkText, setBulkText] = useState("");
  const [bulkPreview, setBulkPreview] = useState([]);
  const [bulkErrors, setBulkErrors] = useState([]);
  const [bulkExam, setBulkExam] = useState("RRB Group D");
  const [bulkYear, setBulkYear] = useState("");
  const [bulkSource, setBulkSource] = useState("");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkResult, setBulkResult] = useState("");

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
        err.response?.data?.message || "Notes load nahi ho sake."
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

  const addFact = () => {
    setForm((prev) => ({
      ...prev,
      importantFacts: [
        ...prev.importantFacts,
        { title: "", detail: "" },
      ],
    }));
  };

  const updateFact = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      importantFacts: prev.importantFacts.map((fact, i) =>
        i === index ? { ...fact, [field]: value } : fact
      ),
    }));
  };

  const removeFact = (index) => {
    setForm((prev) => ({
      ...prev,
      importantFacts: prev.importantFacts.filter((_, i) => i !== index),
    }));
  };

  const addFormula = () => {
    setForm((prev) => ({
      ...prev,
      formulas: [...prev.formulas, ""],
    }));
  };

  const updateFormula = (index, value) => {
    setForm((prev) => ({
      ...prev,
      formulas: prev.formulas.map((item, i) =>
        i === index ? value : item
      ),
    }));
  };

  const removeFormula = (index) => {
    setForm((prev) => ({
      ...prev,
      formulas: prev.formulas.filter((_, i) => i !== index),
    }));
  };

  const addPyq = () => {
    setForm((prev) => ({
      ...prev,
      pyqs: [
        ...prev.pyqs,
        {
          question: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          explanation: "",
          exam: "Group D",
          year: null,
          source: "",
          verified: false,
        },
      ],
    }));
  };

  const updatePyq = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      pyqs: prev.pyqs.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const updatePyqOption = (index, optionIndex, value) => {
    setForm((prev) => ({
      ...prev,
      pyqs: prev.pyqs.map((item, i) =>
        i === index
          ? {
              ...item,
              options: item.options.map((option, j) =>
                j === optionIndex ? value : option
              ),
            }
          : item
      ),
    }));
  };

  const removePyq = (index) => {
    setForm((prev) => ({
      ...prev,
      pyqs: prev.pyqs.filter((_, i) => i !== index),
    }));
  };

  // Normalize question text for duplicate checking
  const normalizeQuestion = (value = "") =>
    String(value)
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");

  // Parse bulk pasted questions
  const parseBulkQuestions = () => {
    const blocks = bulkText
      .split(/(?=^\s*(?:Q(?:uestion)?\s*)?\d+\s*[.)\:-])/gim)
      .map((item) => item.trim())
      .filter(Boolean);

    const parsed = [];
    const errors = [];

    blocks.forEach((block, index) => {
      const lines = block
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const questionLines = [];
      const options = ["", "", "", ""];
      let answer = "";
      let explanation = "";

      lines.forEach((line) => {
        const optionMatch = line.match(/^([A-D])\s*[\).:\-]\s*(.+)$/i);

        if (optionMatch) {
          const optionIndex =
            optionMatch[1].toUpperCase().charCodeAt(0) - 65;
          options[optionIndex] = optionMatch[2].trim();
          return;
        }

        const answerMatch = line.match(
          /^(?:correct\s*)?answer\s*[:\-]\s*(.+)$/i
        );

        if (answerMatch) {
          answer = answerMatch[1].trim();
          return;
        }

        const explanationMatch = line.match(
          /^(?:explanation|व्याख्या)\s*[:\-]\s*(.*)$/i
        );

        if (explanationMatch) {
          explanation = explanationMatch[1].trim();
          return;
        }

        const questionMatch = line.match(
          /^(?:Q(?:uestion)?\s*)?\d+\s*[.)\:-]\s*(.*)$/i
        );

        if (questionMatch) {
          questionLines.push(questionMatch[1].trim());
          return;
        }

        if (options.every((option) => !option) && !answer) {
          questionLines.push(line);
        }
      });

      const question = questionLines.join(" ").trim();

      if (
        !question ||
        options.some((option) => !option) ||
        !answer
      ) {
        errors.push(
          `Question ${index + 1}: Question, four options ya answer missing hai.`
        );
        return;
      }

      const answerIndex = answer.match(/^[A-D]$/i)
        ? answer.toUpperCase().charCodeAt(0) - 65
        : -1;

      const correctAnswer =
        answerIndex >= 0
          ? options[answerIndex]
          : options.find(
              (option) =>
                normalizeQuestion(option) === normalizeQuestion(answer)
            );

      if (!correctAnswer) {
        errors.push(
          `Question ${index + 1}: Correct answer options se match nahi karta.`
        );
        return;
      }

      parsed.push({
        question,
        options,
        correctAnswer,
        explanation,
        exam: bulkExam.trim() || "Group D",
        year: bulkYear ? Number(bulkYear) : null,
        source: bulkSource.trim(),
        verified: false,
      });
    });

    // Remove duplicate questions within pasted content
    const uniqueQuestions = [];
    const seen = new Set();

    parsed.forEach((item) => {
      const key = normalizeQuestion(item.question);

      if (seen.has(key)) {
        errors.push(`Duplicate question skipped: ${item.question}`);
        return;
      }

      seen.add(key);
      uniqueQuestions.push(item);
    });

    setBulkPreview(uniqueQuestions);
    setBulkErrors(errors);
    setBulkResult("");
  };


    // Save all parsed questions
  const saveBulkQuestions = async () => {
    if (bulkPreview.length === 0) {
      setError("Pehle questions paste karke Parse & Preview karo.");
      return;
    }

    setError("");
    setMessage("");
    setBulkResult("");

    // New note: questions ko form mein add karo.
    if (!editingId) {
      const existing = new Set(
        form.pyqs.map((item) => normalizeQuestion(item.question))
      );

      const newQuestions = bulkPreview.filter(
        (item) => !existing.has(normalizeQuestion(item.question))
      );

      const duplicateCount = bulkPreview.length - newQuestions.length;

      if (newQuestions.length === 0) {
        setBulkResult("Saare questions pehle se form mein available hain.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        pyqs: [...prev.pyqs, ...newQuestions],
      }));

      setBulkResult(
        `${newQuestions.length} questions form mein add hue. ${duplicateCount} duplicates skip hue. Ab Save Notes click karo.`
      );

      setBulkPreview([]);
      setBulkText("");
      return;
    }

    // Existing note: backend endpoint se append karo.
    try {
      setBulkLoading(true);

      const response = await axios.post(
        `${API}/api/study-notes/${editingId}/pyqs/bulk`,
        { pyqs: bulkPreview },
        { headers: headers() }
      );

      const result = response.data;

      setBulkResult(
        `Added: ${result.addedCount}, Duplicates: ${result.duplicateCount}, Invalid: ${result.invalidCount}`
      );

      setBulkPreview([]);
      setBulkText("");

      await loadNotes();

      // Updated note ko form mein bhi refresh karo.
      const updatedNote = await axios.get(
        `${API}/api/study-notes/admin/all`,
        { headers: headers() }
      );

      const refreshedNote = (updatedNote.data.notes || []).find(
        (note) => note._id === editingId
      );

      if (refreshedNote) {
        editNote(refreshedNote);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Bulk questions save nahi ho sake."
      );
    } finally {
      setBulkLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      ...EMPTY_NOTE,
      sections: [{ heading: "", content: "", order: 0 }],
    });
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

   if (
  !form.sections.some(
    (section) => section.heading.trim() && section.content.trim()
  ) &&
  !form.pyqs.some(
    (item) => item.question.trim() && item.correctAnswer.trim()
  ) &&
  !form.importantFacts.some(
    (item) => item.title.trim() && item.detail.trim()
  ) &&
  !form.formulas.some((item) => item.trim()) &&
  !form.revisionNotes.trim()
) {
  setError(
    "Kam se kam ek section, PYQ, important fact, formula ya revision note add karo."
  );
  return;
}
    try {
      setSaving(true);

      const payload = {
        ...form,
        sections: form.sections
          .filter(
            (section) =>
              section.heading.trim() && section.content.trim()
          )
          .map((section, index) => ({
            ...section,
            order: index,
          })),
        formulas: form.formulas.filter((item) => item.trim()),
        importantFacts: form.importantFacts.filter(
          (item) => item.title.trim() && item.detail.trim()
        ),
        pyqs: form.pyqs.filter(
          (item) =>
            item.question.trim() && item.correctAnswer.trim()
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
        err.response?.data?.message || "Notes save nahi ho sake."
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
      importantFacts: (note.importantFacts || []).map((fact) => ({
        title: fact.title || "",
        detail: fact.detail || "",
      })),
      formulas: [...(note.formulas || [])],
      pyqs: (note.pyqs || []).map((item) => ({
        question: item.question || "",
        options: item.options?.length
          ? [...item.options]
          : ["", "", "", ""],
        correctAnswer: item.correctAnswer || "",
        explanation: item.explanation || "",
        exam: item.exam || "Group D",
        year: item.year || null,
        source: item.source || "",
        verified: Boolean(item.verified),
      })),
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
        err.response?.data?.message || "Notes delete nahi ho sake."
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold">Group D Study Notes</h1>
          <p className="text-slate-400 mt-2">
            6 subjects ke topic-wise notes create, edit aur publish karo.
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
          className="bg-slate-900 border border-slate-700 rounded-2xl p-5 md:p-7 space-y-6"
        >
          <h2 className="text-xl font-bold">
            {editingId ? "Edit Study Notes" : "Create New Study Notes"}
          </h2>

          <div className="grid md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm text-slate-300">Subject</span>
              <select
                value={form.subject}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    subject: e.target.value,
                    topic: "",
                  }))
                }
                className={inputClass}
              >
                {SUBJECTS.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Topic</span>
              <select
                value={
                  SUBJECT_TOPICS[form.subject]?.includes(form.topic)
                    ? form.topic
                    : form.topic
                      ? "CUSTOM_TOPIC"
                      : ""
                }
                onChange={(e) =>
                  updateField(
                    "topic",
                    e.target.value === "CUSTOM_TOPIC"
                      ? ""
                      : e.target.value
                  )
                }
                className={inputClass}
                required
              >
                <option value="">Select Topic</option>
                {SUBJECT_TOPICS[form.subject]?.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
                <option value="CUSTOM_TOPIC">+ Add Custom Topic</option>
              </select>

              {!SUBJECT_TOPICS[form.subject]?.includes(form.topic) && (
                <input
                  value={form.topic}
                  onChange={(e) => updateField("topic", e.target.value)}
                  placeholder="Enter custom topic"
                  className={inputClass}
                  required
                />
              )}
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">Notes Title</span>
              <input
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                placeholder="Chapter title"
                className={inputClass}
                required
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">Description</span>
              <textarea
                value={form.description}
                onChange={(e) =>
                  updateField("description", e.target.value)
                }
                rows={2}
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">Language</span>
              <select
                value={form.language}
                onChange={(e) => updateField("language", e.target.value)}
                className={inputClass}
              >
                <option>Bilingual</option>
                <option>Hindi</option>
                <option>English</option>
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-slate-300">
                Reading Time (minutes)
              </span>
              <input
                type="number"
                min="1"
                value={form.estimatedReadingMinutes}
                onChange={(e) =>
                  updateField(
                    "estimatedReadingMinutes",
                    Number(e.target.value)
                  )
                }
                className={inputClass}
              />
            </label>
          </div>

          <section className="space-y-4">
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
                  <span className="font-semibold">
                    Section {index + 1}
                  </span>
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
                  className={inputClass}
                />

                <textarea
                  value={section.content}
                  onChange={(e) =>
                    updateSection(index, "content", e.target.value)
                  }
                  rows={6}
                  placeholder="Detailed notes content..."
                  className={inputClass}
                />
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Important Facts</h3>
              <button
                type="button"
                onClick={addFact}
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                + Add Fact
              </button>
            </div>

            {form.importantFacts.map((fact, index) => (
              <div
                key={index}
                className="border border-slate-700 rounded-xl p-4 space-y-2"
              >
                <input
                  value={fact.title}
                  onChange={(e) =>
                    updateFact(index, "title", e.target.value)
                  }
                  placeholder="Fact title"
                  className={inputClass}
                />
                <textarea
                  value={fact.detail}
                  onChange={(e) =>
                    updateFact(index, "detail", e.target.value)
                  }
                  placeholder="Fact details"
                  rows={2}
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeFact(index)}
                  className="text-red-400 text-sm"
                >
                  Remove Fact
                </button>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">Formulas / Tricks</h3>
              <button
                type="button"
                onClick={addFormula}
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                + Add Formula
              </button>
            </div>

            {form.formulas.map((formula, index) => (
              <div key={index} className="flex gap-2">
                <input
                  value={formula}
                  onChange={(e) => updateFormula(index, e.target.value)}
                  placeholder="Enter formula or shortcut"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => removeFormula(index)}
                  className="text-red-400 px-3"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>


          {/* BULK PASTE QUESTIONS */}
          <section className="rounded-xl border border-blue-500/40 bg-slate-800 p-5 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-blue-300">
                Bulk Paste Questions
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Ek saath 100–1000 questions paste karo. Questions ka format
                neeche diye example jaisa hona chahiye.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              <input
                value={bulkExam}
                onChange={(e) => setBulkExam(e.target.value)}
                placeholder="Exam name"
                className={inputClass}
              />

              <input
                type="number"
                min="1900"
                max="2100"
                value={bulkYear}
                onChange={(e) => setBulkYear(e.target.value)}
                placeholder="Exam year (optional)"
                className={inputClass}
              />

              <input
                value={bulkSource}
                onChange={(e) => setBulkSource(e.target.value)}
                placeholder="Source (optional)"
                className={inputClass}
              />
            </div>

            <textarea
              rows={14}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              placeholder={`Q1. What is 2 + 2?
A) 2
B) 3
C) 4
D) 5
Answer: C
Explanation: 2 + 2 = 4.

Q2. What is 5 x 5?
A) 10
B) 20
C) 25
D) 30
Answer: C
Explanation: 5 multiplied by 5 is 25.`}
              className="w-full rounded-lg border border-slate-600 bg-slate-950 p-3 text-white"
            />

            <button
              type="button"
              onClick={parseBulkQuestions}
              disabled={!bulkText.trim()}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              Parse & Preview
            </button>

            {bulkPreview.length > 0 && (
              <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">
                <p className="font-bold text-green-300">
                  {bulkPreview.length} valid questions ready
                </p>

                <div className="mt-3 max-h-80 space-y-3 overflow-y-auto">
                  {bulkPreview.slice(0, 10).map((item, index) => (
                    <div
                      key={index}
                      className="border-b border-slate-700 pb-3"
                    >
                      <p className="font-semibold">
                        {index + 1}. {item.question}
                      </p>

                      {item.options.map((option, optionIndex) => (
                        <p
                          key={optionIndex}
                          className="text-sm text-slate-300"
                        >
                          {String.fromCharCode(65 + optionIndex)}) {option}
                        </p>
                      ))}

                      <p className="text-sm text-green-300">
                        Answer: {item.correctAnswer}
                      </p>
                    </div>
                  ))}
                </div>

                {bulkPreview.length > 10 && (
                  <p className="mt-2 text-xs text-slate-400">
                    Pehle 10 questions preview mein dikh rahe hain.
                  </p>
                )}

                <button
                  type="button"
                  onClick={saveBulkQuestions}
                  disabled={bulkLoading}
                  className="mt-4 rounded-lg bg-emerald-600 px-5 py-3 font-bold hover:bg-emerald-500 disabled:opacity-50"
                >
                  {bulkLoading
                    ? "Saving Questions..."
                    : "Save All Questions"}
                </button>
              </div>
            )}

            {bulkErrors.length > 0 && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <p className="font-bold text-red-300">
                  {bulkErrors.length} questions mein errors:
                </p>

                {bulkErrors.slice(0, 20).map((item, index) => (
                  <p key={index} className="mt-1 text-sm text-red-300">
                    {item}
                  </p>
                ))}
              </div>
            )}

            {bulkResult && (
              <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-300">
                {bulkResult}
              </p>
            )}
          </section>


          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-lg">
                PYQs / Practice Questions
              </h3>
              <button
                type="button"
                onClick={addPyq}
                className="bg-blue-600 px-4 py-2 rounded-lg"
              >
                + Add Question
              </button>
            </div>

            <p className="text-xs text-amber-300">
              Verified sirf tab select karo jab exam/year ka reliable source
              available ho. Bina verification ke ise practice question rakho.
            </p>

            {form.pyqs.map((item, index) => (
              <div
                key={index}
                className="border border-slate-700 rounded-xl p-4 space-y-3"
              >
                <div className="flex justify-between">
                  <h4 className="font-semibold">Question {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removePyq(index)}
                    className="text-red-400 text-sm"
                  >
                    Remove
                  </button>
                </div>

                <textarea
                  value={item.question}
                  onChange={(e) =>
                    updatePyq(index, "question", e.target.value)
                  }
                  placeholder="Question"
                  rows={2}
                  className={inputClass}
                />

                {item.options.map((option, optionIndex) => (
                  <input
                    key={optionIndex}
                    value={option}
                    onChange={(e) =>
                      updatePyqOption(index, optionIndex, e.target.value)
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    className={inputClass}
                  />
                ))}

                <input
                  value={item.correctAnswer}
                  onChange={(e) =>
                    updatePyq(index, "correctAnswer", e.target.value)
                  }
                  placeholder="Correct answer (exact option text)"
                  className={inputClass}
                />

                <textarea
                  value={item.explanation}
                  onChange={(e) =>
                    updatePyq(index, "explanation", e.target.value)
                  }
                  placeholder="Answer explanation"
                  rows={2}
                  className={inputClass}
                />

                <div className="grid md:grid-cols-2 gap-3">
                  <input
                    value={item.exam}
                    onChange={(e) =>
                      updatePyq(index, "exam", e.target.value)
                    }
                    placeholder="Exam name"
                    className={inputClass}
                  />
                  <input
                    type="number"
                    min="1900"
                    max="2100"
                    value={item.year ?? ""}
                    onChange={(e) =>
                      updatePyq(
                        index,
                        "year",
                        e.target.value ? Number(e.target.value) : null
                      )
                    }
                    placeholder="Exam year (optional)"
                    className={inputClass}
                  />
                </div>

                <input
                  value={item.source}
                  onChange={(e) =>
                    updatePyq(index, "source", e.target.value)
                  }
                  placeholder="Reliable source URL/reference"
                  className={inputClass}
                />

                <label className="flex gap-2 items-center text-sm">
                  <input
                    type="checkbox"
                    checked={item.verified}
                    onChange={(e) =>
                      updatePyq(index, "verified", e.target.checked)
                    }
                  />
                  Source verified — mark as actual PYQ
                </label>
              </div>
            ))}
          </section>

          <label className="block">
            <span className="text-sm text-slate-300">Revision Notes</span>
            <textarea
              value={form.revisionNotes}
              onChange={(e) =>
                updateField("revisionNotes", e.target.value)
              }
              rows={4}
              className={inputClass}
              placeholder="Quick revision points..."
            />
          </label>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-6 py-3 rounded-lg font-bold"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Notes"
                  : "Save Notes"}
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

          {loading && (
            <p className="text-slate-400">Loading notes...</p>
          )}

          {!loading && notes.length === 0 && (
            <p className="text-slate-400">
              Abhi koi notes create nahi hue.
            </p>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {notes.map((note) => (
              <div
                key={note._id}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-3"
              >
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="text-sm text-blue-400">
                      {note.subject}
                    </p>
                    <h3 className="font-bold text-lg">
                      {note.title}
                    </h3>
                    <p className="text-sm text-slate-400">
                      {note.topic}
                    </p>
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
                    type="button"
                    onClick={() => editNote(note)}
                    className="bg-blue-600 px-3 py-2 rounded-lg text-sm"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => togglePublish(note)}
                    className="bg-emerald-700 px-3 py-2 rounded-lg text-sm"
                  >
                    {note.isPublished ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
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
