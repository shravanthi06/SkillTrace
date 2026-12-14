
require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Question = require("./models/Question");

const questions = [
  {
    skillName: "Java",
    topic: "Java Basics",
    difficulty: "Beginner",
    questionText: "Which keyword is used to create a class in Java?",
    options: ["function", "class", "define", "struct"],
    correctAnswer: "class",
    explanation: "The class keyword is used to declare a class in Java.",
  },
  {
    skillName: "Java",
    topic: "Java Basics",
    difficulty: "Beginner",
    questionText: "Which method is the entry point of a Java application?",
    options: ["start()", "run()", "main()", "init()"],
    correctAnswer: "main()",
    explanation: "The main method is the standard entry point of a Java application.",
  },
  {
    skillName: "Java",
    topic: "Data Types",
    difficulty: "Beginner",
    questionText: "Which data type stores true or false values?",
    options: ["int", "char", "boolean", "float"],
    correctAnswer: "boolean",
    explanation: "The boolean data type stores either true or false.",
  },
  {
    skillName: "Java",
    topic: "Data Types",
    difficulty: "Beginner",
    questionText: "Which data type is used to store a single character?",
    options: ["String", "char", "int", "double"],
    correctAnswer: "char",
    explanation: "The char data type stores a single character.",
  },
  {
    skillName: "Java",
    topic: "OOP",
    difficulty: "Beginner",
    questionText: "Which concept allows a class to acquire properties of another class?",
    options: ["Encapsulation", "Inheritance", "Abstraction", "Polymorphism"],
    correctAnswer: "Inheritance",
    explanation: "Inheritance allows one class to reuse properties and methods of another class.",
  },
  {
    skillName: "Java",
    topic: "OOP",
    difficulty: "Beginner",
    questionText: "Which keyword is used to inherit a class in Java?",
    options: ["implements", "extends", "inherits", "super"],
    correctAnswer: "extends",
    explanation: "The extends keyword is used when a class inherits another class.",
  },
  {
    skillName: "Java",
    topic: "Strings",
    difficulty: "Beginner",
    questionText: "Which method returns the length of a String?",
    options: ["size()", "count()", "length()", "getLength()"],
    correctAnswer: "length()",
    explanation: "The length() method returns the number of characters in a String.",
  },
  {
    skillName: "Java",
    topic: "Loops",
    difficulty: "Beginner",
    questionText: "Which loop executes its body at least once?",
    options: ["for", "while", "do-while", "foreach"],
    correctAnswer: "do-while",
    explanation: "A do-while loop checks its condition after executing the body.",
  },
  {
    skillName: "Java",
    topic: "Arrays",
    difficulty: "Beginner",
    questionText: "What is the index of the first element in a Java array?",
    options: ["0", "1", "-1", "2"],
    correctAnswer: "0",
    explanation: "Java arrays use zero-based indexing.",
  },
  {
    skillName: "Java",
    topic: "Exception Handling",
    difficulty: "Beginner",
    questionText: "Which block is used to handle an exception?",
    options: ["try", "catch", "final", "throw"],
    correctAnswer: "catch",
    explanation: "The catch block handles exceptions thrown from a try block.",
  },
];

const seedQuestions = async () => {
  try {
    await connectDB();

    let insertedCount = 0;

    for (const question of questions) {
      const result = await Question.updateOne(
        {
          skillName: question.skillName,
          difficulty: question.difficulty,
          questionText: question.questionText,
        },
        {
          $setOnInsert: question,
        },
        {
          upsert: true,
        }
      );

      if (result.upsertedCount > 0) {
        insertedCount++;
      }
    }

    console.log(`${insertedCount} new Java questions added.`);
    console.log("Question bank setup completed.");
  } catch (error) {
    console.error("Question Seeding Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedQuestions();
