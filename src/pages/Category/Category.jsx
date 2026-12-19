
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../services/api";

const categories = [
  "Haryana GK", "General Knowledge", "Reasoning", "Current Affairs",
  "Indian History", "Indian Polity", "Geography", "Science",
  "Computer", "Python", "Cyber Security", "AI & Machine Learning",
  "SSC", "UPSC", "Railway", "Banking", "Defence",
  "General Hindi", "General Science", "Mathematics", "Haryana History", "Haryana Geography",
  "Haryana Polity", "Haryana Economy", "Haryana Culture & Heritage",
  "Haryana Environment", "Haryana Literature", "English",
  "HPSC", "HPPSC", "UPPSC", "BPSC", "RPSC", "MPPSC", "PPSC",
  "UKPSC", "JPSC", "CGPSC", "HTET", "UPTET", "REET", "KVS",
  "NVS", "DSSSB", "Super TET", "Army Public School (AWES)",
  "Haryana Police", "Delhi Police", "UP Police", "Rajasthan Police",
  "Punjab Police", "Bihar Police", "CRPF", "BSF", "CISF", "ITBP",
  "SSB", "LIC AAO", "LIC ADO", "NIACL AO", "EPFO", "ESIC",
  "FCI", "India Post GDS", "ISRO", "DRDO", "BARC", "RRB ALP",
  "CUET", "CSIR NET", "UGC NET", "SET", "NIELIT", "AAI",
  "FSSAI", "IB ACIO", "Delhi Subordinate Services", "State Cooperative Exams"
];

const normalizeCategory = (value) =>
  String(value || "").trim().replace(/\s+/g, " ").toLowerCase();
const groupDSubjects = [
  "Haryana GK",
  "General Knowledge",
  "Current Affairs",
  "Reasoning",
  "Mathematics",
  "General Science",
];

const otherCategories = categories.filter(
  (cat) => !groupDSubjects.includes(cat)
);

function Category() {
const navigate = useNavigate();

const [isOwner] = useState(() => {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return ["owner", "admin"].includes(
      String(user.role || "").toLowerCase()
    );
  } catch {
    return false;
  }
});
  const [bankCounts, setBankCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

const matchesSearch = (category) => {
  const words = normalizeCategory(searchQuery)
    .split(" ")
    .filter(Boolean);

  const name = normalizeCategory(category);

  return words.every((word) => name.includes(word));
};

const filteredGroupDSubjects = groupDSubjects.filter(matchesSearch);
const filteredOtherCategories = otherCategories.filter(matchesSearch);

  useEffect(() => {
    let active = true;

    const fetchCounts = async () => {
      try {
       const res = await API.get("/api/question-banks/overview", {
  timeout: 40000,
});
        const data = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.data)
            ? res.data.data
            : [];

        if (!data.length) {
          throw new Error("No question bank data received");
        }

        if (active) {
          setBankCounts(data);
          setLoading(false);
          setLoadError(false);
        }

        console.log("Question counts loaded:", data);
      } catch (error) {
        console.error("Question counts error:", error);

        if (active) {
          setLoadError(true);
          setLoading(false);
        }
      }
    };

    fetchCounts();

    return () => {
      active = false;
    };
  }, []);

  const getCounts = (category) => {
    const normalized = normalizeCategory(category);

    return bankCounts.reduce((total, bank) => {
      if (normalizeCategory(bank.category) === normalized) {
        return total + Math.max(0, Number(bank.count) || 0);
      }
      return total;
    }, 0);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold">Choose Category</h1>

        <p className="text-gray-500 mt-2">
          Har category me Easy • Medium • Hard questions available hain — roz naye add hote hain.
        </p>

        <div className="mt-6 mb-6">
  <input
    type="text"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
    placeholder="Search exam or subject... (e.g. eng, hary, math)"
    className="w-full max-w-xl px-5 py-3 bg-white border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  />
</div>

        {loadError && (
          <p className="text-red-600 mt-4">
            Questions count load nahi ho paya. Please refresh.
          </p>
        )}

        <>
  <section className="mt-8">
    <h2 className="text-2xl font-bold text-gray-900 mb-2">
      Group D — Subjects
    </h2>

    <p className="text-gray-500 mb-5">
      Group D ke sabhi subjects ek jagah practice karein.
    </p>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
{filteredGroupDSubjects.map((cat) => {
          const total = getCounts(cat);

        return (
          <div key={cat} className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-bold text-lg">{cat}</h3>

           {isOwner && (
  <p className="text-sm font-semibold text-blue-700 mt-3">
    Total Questions: {loading ? "Loading..." : total}
  </p>
)}
            <button
              onClick={() => navigate(`/test/${encodeURIComponent(cat)}`)}
              className="mt-4 bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 transition"
            >
              Start Test
            </button>
          </div>
        );
      })}
    </div>
  </section>

  <section className="mt-12">
    <h2 className="text-2xl font-bold text-gray-900 mb-5">
      Other Categories
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
{filteredOtherCategories.map((cat) => {
          const total = getCounts(cat);

        return (
          <div key={cat} className="bg-white p-6 rounded-xl shadow">
            <h3 className="font-bold text-lg">{cat}</h3>

           {isOwner && (
  <p className="text-sm font-semibold text-blue-700 mt-3">
    Total Questions: {loading ? "Loading..." : total}
  </p>
)}
            <button
              onClick={() => navigate(`/test/${encodeURIComponent(cat)}`)}
              className="mt-4 bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700 transition"
            >
              Start Test
            </button>
          </div>
        );
      })}
    </div>
  </section>
</>
      </div>
    </div>
  );
}

export default Category;
