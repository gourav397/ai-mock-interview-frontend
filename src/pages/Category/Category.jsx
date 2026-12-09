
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

function Category() {
  const navigate = useNavigate();
  const [bankCounts, setBankCounts] = useState([]);

  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const res = await API.get("/question-banks/overview");
        setBankCounts(Array.isArray(res.data) ? res.data : []);
      } catch (error) {
        console.error("Question counts load error:", error);
      }
    };

    fetchCounts();
  }, []);

  const getCounts = (category) => {
    return bankCounts
      .filter(
        (bank) =>
          bank.category?.trim().toLowerCase() ===
          category.trim().toLowerCase()
      )
      .reduce((total, bank) => total + Number(bank.count || 0), 0);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold">Choose Category</h1>

        <p className="text-gray-500 mt-2">
          Har category me Easy • Medium • Hard questions available hain — roz naye add hote hain.
        </p>

        <div className="grid md:grid-cols-4 gap-5 mt-8">
          {categories.map((cat) => {
            const total = getCounts(cat);

            return (
              <div key={cat} className="bg-white p-6 rounded-xl shadow">
                <h2 className="font-bold text-lg">{cat}</h2>

                <p className="text-sm font-semibold text-blue-700 mt-3">
                  Total Questions: {total}
                </p>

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
      </div>
    </div>
  );
}

export default Category;
