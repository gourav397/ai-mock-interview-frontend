
import { useState } from "react";
import API from "../services/api";

function UploadResume() {
  const [file, setFile] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const uploadResume = async () => {
    if (!file) {
      alert("Choose Resume");
      return;
    }

    setLoading(true);

    try {
      const res = await API.uploadResume(file);

      alert("Resume Uploaded");

      if (Array.isArray(res.data.questions) && res.data.questions.length) {
        setQuestions(res.data.questions);
        console.log(
          "FRONTEND RECEIVED:",
          res.data.questions.length,
          "questions"
        );
      } else {
        setQuestions([]);
        alert(
          res.data.message ||
            "Questions generate nahi hue — thodi der baad try karo"
        );
      }
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Upload Error");
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (qIndex, option) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIndex]: option,
    }));
  };

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-3xl font-bold">AI Interview</h1>

      {/* 3D Resume Upload Box */}
      <div className="mt-8 max-w-xl">
        <input
          id="resume-file"
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => setFile(e.target.files[0] || null)}
          className="hidden"
          disabled={loading}
        />

        <label
          htmlFor="resume-file"
          className={`group flex min-h-56 flex-col items-center justify-center
          rounded-2xl border-2 border-dashed border-blue-400
          bg-gradient-to-br from-blue-50 via-white to-indigo-100
          p-8 text-center cursor-pointer
          shadow-[0_9px_0_#2563eb,0_15px_25px_rgba(37,99,235,0.20)]
          transition-all duration-200
          hover:-translate-y-1 hover:shadow-[0_13px_0_#2563eb,0_22px_30px_rgba(37,99,235,0.25)]
          active:translate-y-2 active:shadow-[0_2px_0_#2563eb,0_5px_10px_rgba(37,99,235,0.20)]
          ${loading ? "opacity-60 cursor-not-allowed" : ""}`}
        >
          <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl
            bg-gradient-to-br from-blue-500 to-indigo-700 text-4xl text-white
            shadow-[0_6px_0_#1e3a8a,0_10px_18px_rgba(30,58,138,0.30)]
            transition-transform duration-200 group-hover:scale-110">
            📄
          </div>

          <h2 className="text-xl font-extrabold text-gray-800">
            {file ? "Resume Selected!" : "Upload Your Resume"}
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            {file
              ? file.name
              : "Click here to choose your resume file"}
          </p>

          <span className="mt-4 rounded-lg bg-blue-600 px-5 py-2
            font-semibold text-white shadow-[0_4px_0_#1e40af]
            transition-all group-hover:bg-blue-700">
            {file ? "Choose Another File" : "Choose File"}
          </span>

          <p className="mt-4 text-xs text-gray-500">
            Supported formats: PDF, DOCX, TXT
          </p>
        </label>
      </div>

      <button
        onClick={uploadResume}
        disabled={loading}
        className="mt-8 rounded-xl bg-blue-600 px-6 py-3
          font-semibold text-white shadow-[0_5px_0_#1e40af]
          transition-all hover:-translate-y-1 hover:bg-blue-700
          active:translate-y-1 active:shadow-none
          disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? "Analyzing Resume..." : "Upload Resume"}
      </button>

      <div className="mt-8 space-y-8">
        {questions.map((q, index) => (
          <div key={index} className="rounded-xl border p-6 shadow">
            <h2 className="text-xl font-bold">
              Q{index + 1}. {q.question}
            </h2>

            <p className="mt-2 text-gray-500">Type: {q.type}</p>

            <div className="mt-5 space-y-3">
              {q.options?.map((option, i) => (
                <button
                  key={i}
                  onClick={() => selectAnswer(index, option.text)}
                  className={`block w-full rounded-lg border p-4 text-left ${
                    selectedAnswers[index] === option.text
                      ? "border-blue-600 bg-blue-100"
                      : ""
                  }`}
                >
                  <b>{String.fromCharCode(65 + i)}.</b> {option.text}
                </button>
              ))}
            </div>

            {selectedAnswers[index] && (
              <div className="mt-5">
                <h3 className="font-bold">Result:</h3>

                {selectedAnswers[index] === q.correctAnswer ? (
                  <p className="text-green-600">Correct Answer</p>
                ) : (
                  <p className="text-red-600">Wrong Answer</p>
                )}

                <h3 className="mt-3 font-bold">Correct Answer:</h3>
                <p className="font-semibold text-green-700">
                  {q.correctAnswer}
                </p>

                <h3 className="mt-3 font-bold">Explanation:</h3>

                {q.options?.map((option, i) => (
                  <div
                    key={i}
                    className={`mt-2 rounded p-3 ${
                      option.text === q.correctAnswer
                        ? "border border-green-500 bg-green-100"
                        : "bg-gray-100"
                    }`}
                  >
                    <b>
                      {String.fromCharCode(65 + i)}. {option.text}
                    </b>
                    <p className="mt-1 text-sm">
                      {option.explanation || "No explanation"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default UploadResume;
