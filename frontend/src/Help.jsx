
import { useState } from "react";
import {
  CircleHelp,
  Search,
  ChevronDown,
  BookOpen,

  
  Lightbulb,
  ShieldCheck,
  GraduationCap,
} from "lucide-react";
import "./Help.css";

const faqData = [
  {
    category: "Getting Started",
    question: "What is SkillTrace?",
    answer:
      "SkillTrace is an AI-powered skill assessment and personalized learning platform. It helps students assess their skills, identify weaker areas, explore learning paths, and track their progress.",
  },
  {
    category: "Getting Started",
    question: "How do I get started with SkillTrace?",
    answer:
      "Start by exploring the Dashboard. Then visit Skill Assessment, choose a skill, and complete the assessment. You can review your results and explore recommended learning paths.",
  },
  {
    category: "Assessments",
    question: "How do I take a skill assessment?",
    answer:
      "Open the Skill Assessment page, select a skill such as Java, Python, DSA, or React, and answer the questions. Complete the assessment to see your score and skill level.",
  },
  {
    category: "Assessments",
    question: "Can I take an assessment more than once?",
    answer:
      "Yes. You can take assessments again to practise and compare your performance over time. Your assessment history helps you track your progress.",
  },
  {
    category: "Assessments",
    question: "How is my skill level calculated?",
    answer:
      "Your current level is estimated from your assessment performance. It is intended as a learning guide, not a complete measurement of your practical coding ability.",
  },
  {
    category: "Learning Paths",
    question: "What are personalized learning paths?",
    answer:
      "Learning paths organize topics into a structured sequence. You can follow the topics, mark completed lessons, and monitor your learning progress.",
  },
  {
    category: "Learning Paths",
    question: "Can I track completed topics?",
    answer:
      "Yes. Open Learning Paths, choose a course, and mark topics as completed. Your progress is saved in your browser.",
  },
  {
    category: "Account & Privacy",
    question: "Where can I update my profile?",
    answer:
      "Open your Profile page to view and update your profile information. In this current frontend version, profile details are saved locally in your browser.",
  },
  {
    category: "Account & Privacy",
    question: "Is my progress saved?",
    answer:
      "The current frontend demo stores assessment results, learning progress, and preferences in your browser's local storage. Clearing browser data may remove this information. Backend account synchronization will be added later.",
  },
];

const categories = [
  "All Questions",
  "Getting Started",
  "Assessments",
  "Learning Paths",
  "Account & Privacy",
];

export default function Help() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Questions");
  const [openQuestion, setOpenQuestion] = useState(0);

  const filteredFaqs = faqData.filter((faq) => {
    const matchesCategory =
      activeCategory === "All Questions" ||
      faq.category === activeCategory;

    const matchesSearch =
      faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const handleCategoryChange = (category) => {
    setActiveCategory(category);
    setOpenQuestion(0);
  };

  return (
    <div className="help-page">
      <section className="help-hero">
        <div className="help-hero-content">
          <span className="help-eyebrow">
            <CircleHelp size={15} />
            HELP CENTRE
          </span>

          <h1>How can we help you?</h1>

          <p>
            Find answers to common questions and learn how to make the most of
            your SkillTrace learning journey.
          </p>

          <div className="help-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search for questions..."
              value={searchTerm}
              onChange={(event) => {
                setSearchTerm(event.target.value);
                setOpenQuestion(0);
              }}
            />
          </div>
        </div>

        <div className="help-hero-decoration">
          <div className="help-decoration-circle">
            <CircleHelp size={65} />
          </div>
          <div className="help-decoration-small">
            <Lightbulb size={24} />
          </div>
        </div>
      </section>

      <section className="help-quick-cards">
        <div className="help-quick-card">
          <div className="help-quick-icon">
            <GraduationCap size={23} />
          </div>
          <h3>Getting Started</h3>
          <p>Learn how to use SkillTrace.</p>
          <span>Explore the FAQs below</span>
        </div>

        <div className="help-quick-card">
          <div className="help-quick-icon">
            <BookOpen size={23} />
          </div>
          <h3>Learning Support</h3>
          <p>Understand assessments and learning paths.</p>
          <span>Explore the FAQs below</span>
        </div>

        <div className="help-quick-card">
          <div className="help-quick-icon">
            <ShieldCheck size={23} />
          </div>
          <h3>Account & Privacy</h3>
          <p>Learn about your profile and saved progress.</p>
          <span>Explore the FAQs below</span>
        </div>
      </section>

      <section className="help-faq-section">
        <div className="help-section-heading">
          <div>
            <span className="help-section-label">SUPPORT RESOURCES</span>
            <h2>Frequently Asked Questions</h2>
            <p>Choose a category or search for a specific question.</p>
          </div>
          <span className="help-question-count">
            {filteredFaqs.length} questions
          </span>
        </div>

        <div className="help-category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category ? "active" : ""
              }
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="help-faq-list">
          {filteredFaqs.length > 0 ? (
            filteredFaqs.map((faq, index) => (
              <div
                className={`help-faq-item ${
                  openQuestion === index ? "open" : ""
                }`}
                key={faq.question}
              >
                <button
                  className="help-faq-question"
                  onClick={() =>
                    setOpenQuestion(
                      openQuestion === index ? -1 : index
                    )
                  }
                  aria-expanded={openQuestion === index}
                >
                  <span>{faq.question}</span>
                  <ChevronDown size={19} />
                </button>

                {openQuestion === index && (
                  <div className="help-faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="help-no-results">
              <Search size={30} />
              <h3>No matching questions found</h3>
              <p>Try another keyword or select a different category.</p>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All Questions");
                  setOpenQuestion(0);
                }}
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      </section>

    
    </div>
  );
}
