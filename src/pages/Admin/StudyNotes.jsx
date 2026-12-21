import { useEffect, useState } from "react";
import axios from "axios";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
const BULK_BATCH_SIZE = 100;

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
  Reasoning: [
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
  Mathematics: [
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

const normalizeQuestion = (value = "") =>
  String(value)
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}]/gu, "");

const cleanMarkdown = (value = "") =>
  String(value)
    .trim()
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .trim();

const cleanQuestionText = (value = "") => {
  let text = cleanMarkdown(value);

  // Repeated question numbers remove karo.
  let previous;

  do {
    previous = text;

    text = text
      .replace(
        /^\s*(?:Q(?:uestion)?\s*)?\d+\s*[.)\-:]\s*/i,
        ""
      )
      .trim();
  } while (text !== previous);

  return text;
};

const makeBatches = (items, batchSize = BULK_BATCH_SIZE) => {
  const batches = [];

  for (let index = 0; index < items.length; index += batchSize) {
    batches.push(items.slice(index, index + batchSize));
  }

  return batches;
};

export default function StudyNotes() {
  const [notes, setNotes] = useState([]);
  const [form, setForm] = useState(EMPTY_NOTE);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showNotesPreview, setShowNotesPreview] = useState(false);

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
      importantFacts: prev.importantFacts.filter(
        (_, i) => i !== index
      ),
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

  
  // Parse bulk questions in common formats with robust answer matching.
  const parseBulkQuestions = () => {
    const source = bulkText.replace(/\r/g, "").trim();

    if (!source) {
      setBulkPreview([]);
      setBulkErrors([]);
      setBulkResult("");
      return;
    }

    const questionStart =
      /^\s*(?:\*\*)?\s*(?:(?:Q(?:uestion)?\s*)?\d+)(?:\s*[.)\-:]\s*|\s+)/i;

    const lines = source.split("\n");
    const blocks = [];
    let current = [];

    for (const rawLine of lines) {
      const line = cleanMarkdown(rawLine);
      if (!line) continue;
     

      if (questionStart.test(line)) {
        if (current.length) blocks.push(current);
        current = [line];
      } else if (current.length) {
        current.push(line);
      } else {
        current = [line];
      }
    }

    if (current.length) blocks.push(current);

    const parsed = [];
    const errors = [];

    blocks.forEach((block, blockIndex) => {
     const questionLines = [];
const options = ["", "", "", ""];

let answer = "";
let explanation = "";
let readingExplanation = false;
let questionExam = "";
let questionDate = "";
let questionShift = "";

      for (const rawLine of block) {
        const line = cleanMarkdown(rawLine);
        if (!line) continue;

                // Har question ki exam details extract karo.
        const examMatch = line.match(
          /^\s*\*{0,2}Exam\*{0,2}\s*[:\-]\s*(.+)$/i
        );

        if (examMatch) {
          questionExam = examMatch[1].trim();
          continue;
        }

        const dateMatch = line.match(
          /^\s*\*{0,2}(?:Exam\s*)?Date\*{0,2}\s*[:\-]\s*(.+)$/i
        );

        if (dateMatch) {
          questionDate = dateMatch[1].trim();
          continue;
        }

        const shiftMatch = line.match(
          /^\s*\*{0,2}Shift\*{0,2}\s*[:\-]\s*(.+)$/i
        );

        if (shiftMatch) {
          questionShift = shiftMatch[1].trim();
          continue;
        }

        const optionMatch = line.match(
          /^\s*(?:\*\*)?([A-D])(?:\*\*)?\s*[\).:\-]\s*(.+?)\s*$/i
        );

        if (optionMatch) {
          readingExplanation = false;
          const optionIndex =
            optionMatch[1].toUpperCase().charCodeAt(0) - 65;

          options[optionIndex] = optionMatch[2].trim();
          continue;
        }

        const answerMatch = line.match(
          /^\s*(?:(?:correct\s*)?answer|ans|सही\s*उत्तर|उत्तर)\s*[:\-]\s*(.+)$/i
        );

        if (answerMatch) {
          readingExplanation = false;
          answer = answerMatch[1].trim();
          continue;
        }

        const explanationMatch = line.match(
          /^\s*(?:explanation|व्याख्या)\s*[:\-]\s*(.*)$/i
        );

        if (explanationMatch) {
          readingExplanation = true;
          explanation = explanationMatch[1].trim();
          continue;
        }

        if (readingExplanation) {
          explanation += (explanation ? " " : "") + line;
          continue;
        }

        const numberedMatch = line.match(
          /^\s*(?:(?:Q(?:uestion)?\s*)?\d+)(?:\s*[.)\-:]\s*|\s+)(.*)$/i
        );

        if (numberedMatch) {
  if (numberedMatch[1]?.trim()) {
    questionLines.push(
      cleanQuestionText(numberedMatch[1])
    );
  }
  continue;
}

        if (options.every((option) => !option) && !answer) {
          questionLines.push(line);
        }
      }

const question = cleanQuestionText(
  questionLines.join(" ")
);
      if (
        !question ||
        options.some((option) => !option.trim()) ||
        !answer
      ) {
        errors.push(
          `Question ${blockIndex + 1}: Question, four options ya answer missing hai.`
        );
        return;
      }

      const cleanAnswer = answer
        .replace(/^\s*(?:option|विकल्प)\s*/i, "")
        .trim();

      // First try to identify an answer label such as B, (B), B), B. or B) Haryana.
     const labelMatch = cleanAnswer.match(
  /^\s*[\(\[]?([A-D])[\)\].:\-\s]*(.*)$/i
);

let correctAnswer = "";

if (labelMatch) {
  const answerIndex =
    labelMatch[1].toUpperCase().charCodeAt(0) - 65;

  // Explicit A/B/C/D label ko priority do.
  correctAnswer = options[answerIndex];
}
      // If no valid label was found, match the complete answer text.
      if (!correctAnswer) {
        const normalizedAnswer = normalizeQuestion(cleanAnswer);

        correctAnswer = options.find(
          (option) =>
            normalizeQuestion(option) === normalizedAnswer
        ) || "";
      }

      // Also support answer text containing an option label and its text.
      if (!correctAnswer) {
        const normalizedAnswer = normalizeQuestion(cleanAnswer);

        correctAnswer = options.find((option) => {
          const normalizedOption = normalizeQuestion(option);
          return (
            normalizedOption &&
            normalizedAnswer === normalizedOption
          );
        }) || "";
      }

      if (!correctAnswer) {
        errors.push(
          `Question ${blockIndex + 1}: Answer "${answer}" options se match nahi karta.`
        );
        return;
      }

     const dateYearMatch = questionDate.match(/\b(?:19|20|21)\d{2}\b/);

parsed.push({
  question,
  options,
  correctAnswer,
  explanation,
  exam: questionExam || bulkExam.trim() || "Group D",
  year: dateYearMatch
    ? Number(dateYearMatch[0])
    : bulkYear
      ? Number(bulkYear)
      : null,
  date: questionDate,
  shift: questionShift,
  source: bulkSource.trim(),
  verified: false,
});
    });

    const uniqueQuestions = [];
    const seen = new Set();
    let pastedDuplicateCount = 0;

    parsed.forEach((item) => {
      const key = normalizeQuestion(item.question);

      if (!key || seen.has(key)) {
        pastedDuplicateCount++;
        return;
      }

      seen.add(key);
      uniqueQuestions.push(item);
    });

    if (pastedDuplicateCount > 0) {
      errors.push(
        `${pastedDuplicateCount} duplicate questions pasted content ke andar mile aur skip hue.`
      );
    }

    setBulkPreview(uniqueQuestions);
    setBulkErrors(errors);
    setBulkResult("");
    setError("");
  };

  // Create note metadata without replacing existing PYQs.
  const createNoteWithoutQuestions = async () => {
    if (!form.topic.trim() || !form.title.trim()) {
      throw new Error("Bulk questions save karne se pehle Topic aur Title bharo.");
    }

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
      pyqs: [],
    };

    const response = await axios.post(
      `${API}/api/study-notes`,
      payload,
      { headers: headers() }
    );

    const createdNote = response.data.note || response.data;

    const noteId =
      createdNote._id ||
      createdNote.note?._id ||
      response.data.noteId;

    if (!noteId) {
      throw new Error(
        "Note create ho gaya, lekin response mein note ID nahi mili."
      );
    }

    setEditingId(noteId);

    return noteId;
  };

  // Send questions in batches of 100.
  const appendQuestionsInBatches = async (noteId, questions) => {
    let addedCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;
    let completedCount = 0;

    const batches = makeBatches(questions, BULK_BATCH_SIZE);

    for (let index = 0; index < batches.length; index++) {
      const batch = batches[index];

      setBulkResult(
        `Saving batch ${index + 1}/${batches.length}... ${completedCount}/${questions.length} questions processed.`
      );

      const response = await axios.post(
        `${API}/api/study-notes/${noteId}/pyqs/bulk`,
        { pyqs: batch },
        { headers: headers() }
      );

      const result = response.data || {};

      addedCount += Number(result.addedCount || 0);
      duplicateCount += Number(result.duplicateCount || 0);
      invalidCount += Number(result.invalidCount || 0);

      completedCount += batch.length;

      setBulkResult(
        `Saving... ${completedCount}/${questions.length} processed | Added: ${addedCount} | Duplicates: ${duplicateCount} | Invalid: ${invalidCount}`
      );
    }

    return {
      addedCount,
      duplicateCount,
      invalidCount,
      completedCount,
    };
  };

  // Save bulk pasted questions.
  const saveBulkQuestions = async () => {
    if (bulkPreview.length === 0) {
      setError("Pehle questions paste karke Parse & Preview karo.");
      return;
    }

    setError("");
    setMessage("");
    setBulkLoading(true);

    try {
      let noteId = editingId;

      if (!noteId) {
        noteId = await createNoteWithoutQuestions();
      }

      const result = await appendQuestionsInBatches(
        noteId,
        bulkPreview
      );

      setBulkResult(
        `Import complete! Added: ${result.addedCount} | Duplicates: ${result.duplicateCount} | Invalid: ${result.invalidCount} | Total processed: ${result.completedCount}`
      );

      setBulkPreview([]);
      setBulkText("");

      await loadNotes();

      const refreshedResponse = await axios.get(
        `${API}/api/study-notes/admin/all`,
        { headers: headers() }
      );

      const refreshedNote = (
        refreshedResponse.data.notes || []
      ).find((note) => String(note._id) === String(noteId));

      if (refreshedNote) {
        editNote(refreshedNote);
      }

      setMessage("Bulk questions successfully save ho gaye.");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Bulk questions save nahi ho sake. Jo batches save ho chuke hain, woh database mein safe hain. Dobara import karne par duplicates skip hone chahiye."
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
    setShowNotesPreview(false);
    setBulkText("");
    setBulkPreview([]);
    setBulkErrors([]);
    setBulkResult("");
  };

  // Save note metadata and append PYQs separately.

// ADMIN: Delete all Group D PYQs
const deleteAllPyqs = async () => {
  const confirmed = window.confirm(
    "Group D ke SAARE saved PYQs delete ho jayenge. Study Notes aur topics safe rahenge. Ye action undo nahi hoga. Kya aap sure hain?"
  );

  if (!confirmed) return;

  try {
    setSaving(true);
    setError("");
    setMessage("");

    const response = await axios.delete(
      `${API}/api/study-notes/admin/pyqs/all`,
      { headers: headers() }
    );

    setMessage(
      response.data.message || "All Group D PYQs delete ho gaye."
    );

    resetForm();
    await loadNotes();
  } catch (error) {
    setError(
      error.response?.data?.message ||
      "PYQs delete nahi ho paye."
    );
  } finally {
    setSaving(false);
  }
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
        (section) =>
          section.heading.trim() && section.content.trim()
      ) &&
      !form.pyqs.some(
        (item) =>
          item.question.trim() && item.correctAnswer.trim()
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
        pyqs: [],
      };

      let noteId = editingId;

      if (noteId) {
        await axios.patch(
          `${API}/api/study-notes/${noteId}`,
          payload,
          { headers: headers() }
        );
      } else {
        const response = await axios.post(
          `${API}/api/study-notes`,
          payload,
          { headers: headers() }
        );

        const createdNote = response.data.note || response.data;

        noteId =
          createdNote._id ||
          createdNote.note?._id ||
          response.data.noteId;

        if (!noteId) {
          throw new Error(
            "Note create ho gaya, lekin note ID nahi mili."
          );
        }
      }

      const manualQuestions = form.pyqs.filter(
        (item) =>
          item.question?.trim() &&
          item.correctAnswer?.trim() &&
          Array.isArray(item.options) &&
          item.options.length === 4 &&
          item.options.every((option) => String(option).trim())
      );

      if (manualQuestions.length > 0) {
        await appendQuestionsInBatches(noteId, manualQuestions);
      }

      setMessage("Notes successfully save ho gaye.");
      resetForm();
      await loadNotes();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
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
    if (!window.confirm(`"${note.title}" delete karna hai?`)) {
      return;
    }

    try {
      setError("");

      await axios.delete(
        `${API}/api/study-notes/${note._id}`,
        { headers: headers() }
      );

      setMessage("Notes delete ho gaye.");

      if (editingId === note._id) {
        resetForm();
      }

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
          <h1 className="text-3xl font-bold">
            Group D Study Notes
          </h1>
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
              <span className="text-sm text-slate-300">
                Subject
              </span>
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
              <span className="text-sm text-slate-300">
                Topic
              </span>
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

                <option value="CUSTOM_TOPIC">
                  + Add Custom Topic
                </option>
              </select>

              {!SUBJECT_TOPICS[form.subject]?.includes(form.topic) && (
                <input
                  value={form.topic}
                  onChange={(e) =>
                    updateField("topic", e.target.value)
                  }
                  placeholder="Enter custom topic"
                  className={inputClass}
                  required
                />
              )}
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">
                Notes Title
              </span>
              <input
                value={form.title}
                onChange={(e) =>
                  updateField("title", e.target.value)
                }
                placeholder="Chapter title"
                className={inputClass}
                required
              />
            </label>

            <label className="block md:col-span-2">
              <span className="text-sm text-slate-300">
                Description
              </span>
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
              <span className="text-sm text-slate-300">
                Language
              </span>
              <select
                value={form.language}
                onChange={(e) =>
                  updateField("language", e.target.value)
                }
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
              <h3 className="font-bold text-lg">
                Chapter Sections
              </h3>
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
                    updateSection(
                      index,
                      "heading",
                      e.target.value
                    )
                  }
                  placeholder="Section heading"
                  className={inputClass}
                />

                <textarea
                  value={section.content}
                  onChange={(e) =>
                    updateSection(
                      index,
                      "content",
                      e.target.value
                    )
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
              <h3 className="font-bold text-lg">
                Important Facts
              </h3>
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
              <h3 className="font-bold text-lg">
                Formulas / Tricks
              </h3>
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
                  onChange={(e) =>
                    updateFormula(index, e.target.value)
                  }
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

          <section className="rounded-xl border border-blue-500/40 bg-slate-800 p-5 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-blue-300">
                Bulk Paste Questions
              </h3>
              <p className="mt-1 text-sm text-slate-400">
                Ek saath 100–1000 ya usse zyada questions paste karo.
                Questions automatically 100-100 ke batches mein save honge.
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
              disabled={!bulkText.trim() || bulkLoading}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              Parse & Preview
            </button>

            {bulkPreview.length > 0 && (
              <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4">
                <p className="font-bold text-green-300">
                  {bulkPreview.length} valid unique questions ready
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

                      {(item.exam || item.date || item.shift) && (
  <p className="mt-1 text-xs text-blue-300">
    {item.exam && `Exam: ${item.exam}`}
    {item.date && ` | Date: ${item.date}`}
    {item.shift && ` | Shift: ${item.shift}`}
  </p>
)}

                      {item.explanation && (
                        <p className="text-xs text-slate-400 mt-1">
                          Explanation: {item.explanation}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                {bulkPreview.length > 10 && (
                  <p className="mt-2 text-xs text-slate-400">
                    Pehle 10 questions preview mein dikh rahe hain.
                    Total: {bulkPreview.length}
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
                    : `Save All ${bulkPreview.length} Questions`}
                </button>
              </div>
            )}

            {bulkErrors.length > 0 && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4">
                <p className="font-bold text-red-300">
                  {bulkErrors.length} parser warnings/errors:
                </p>

                {bulkErrors.slice(0, 20).map((item, index) => (
                  <p
                    key={index}
                    className="mt-1 text-sm text-red-300"
                  >
                    {item}
                  </p>
                ))}

                {bulkErrors.length > 20 && (
                  <p className="mt-2 text-xs text-red-200">
                    Baaki errors display nahi kiye gaye hain.
                  </p>
                )}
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
              Verified sirf tab select karo jab exam/year ka reliable
              source available ho. Bina verification ke ise practice
              question rakho.
            </p>

            {form.pyqs.map((item, index) => (
              <div
                key={index}
                className="border border-slate-700 rounded-xl p-4 space-y-3"
              >
                <div className="flex justify-between">
                  <h4 className="font-semibold">
                    Question {index + 1}
                  </h4>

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
                      updatePyqOption(
                        index,
                        optionIndex,
                        e.target.value
                      )
                    }
                    placeholder={`Option ${optionIndex + 1}`}
                    className={inputClass}
                  />
                ))}

                <input
                  value={item.correctAnswer}
                  onChange={(e) =>
                    updatePyq(
                      index,
                      "correctAnswer",
                      e.target.value
                    )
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
                      updatePyq(
                        index,
                        "verified",
                        e.target.checked
                      )
                    }
                  />
                  Source verified — mark as actual PYQ
                </label>
              </div>
            ))}
          </section>

          <label className="block">
            <span className="text-sm text-slate-300">
              Revision Notes
            </span>
{/* NOTES PREVIEW */}
<section className="space-y-3">
  <button
    type="button"
    onClick={() => setShowNotesPreview((prev) => !prev)}
    className="bg-purple-600 hover:bg-purple-500 px-5 py-3 rounded-lg font-bold"
  >
    {showNotesPreview ? "Hide Preview" : "Preview Notes"}
  </button>

  {showNotesPreview && (
    <div className="bg-white text-slate-900 rounded-xl p-5 md:p-8 space-y-6">
      <div>
        <p className="text-sm text-blue-700 font-semibold">
          {form.subject} / {form.topic}
        </p>
        <h2 className="text-2xl font-bold mt-2">
          {form.title || "Notes Title"}
        </h2>
        <p className="text-slate-600 mt-2">
          {form.description}
        </p>
      </div>

      {form.sections.map((section, index) => (
        <div key={index} className="space-y-2">
          <h3 className="text-xl font-bold border-b pb-2">
            {section.heading || `Section ${index + 1}`}
          </h3>
          <div className="whitespace-pre-wrap leading-7">
            {section.content}
          </div>
        </div>
      ))}

      {form.importantFacts.some(
        (fact) => fact.title.trim() || fact.detail.trim()
      ) && (
        <div>
          <h3 className="text-xl font-bold mb-3">
            Important Facts
          </h3>
          {form.importantFacts.map((fact, index) => (
            <div key={index} className="mb-3">
              <p className="font-bold">{fact.title}</p>
              <p className="whitespace-pre-wrap">{fact.detail}</p>
            </div>
          ))}
        </div>
      )}

      {form.formulas.some((item) => item.trim()) && (
        <div>
          <h3 className="text-xl font-bold mb-3">
            Formulas / Tricks
          </h3>
          <ul className="list-disc pl-6 space-y-2">
            {form.formulas.filter((item) => item.trim()).map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {form.revisionNotes.trim() && (
        <div>
          <h3 className="text-xl font-bold mb-2">
            Quick Revision
          </h3>
          <p className="whitespace-pre-wrap leading-7">
            {form.revisionNotes}
          </p>
        </div>
      )}
    </div>
  )}
</section>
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
    type="button"
    onClick={deleteAllPyqs}
    disabled={saving || bulkLoading}
    className="bg-red-700 hover:bg-red-600 disabled:opacity-50 px-6 py-3 rounded-lg font-bold"
  >
    Delete All PYQs
  </button>

  <button
    type="submit"
    disabled={saving || bulkLoading}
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

                    <p className="text-xs text-slate-500 mt-1">
                      {note.pyqs?.length || 0} questions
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