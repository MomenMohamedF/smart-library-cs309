const path = require("path");
const mongoose = require("mongoose");
const Book = require("../models/Book");

const PUBLIC_COVERS_DIR = path.resolve(__dirname, "../../public/covers");

const DEMO_BOOKS = [
  {
    slug: "clean-architecture",
    title: "Designing Software Systems",
    author: "Dr. Karim Mansour",
    isbn: "978-0-13-449416-6",
    category: "Computer Science",
    description:
      "A practical university guide to modular software architecture, separation of concerns, REST APIs, and maintainable full-stack engineering.",
    publisher: "Academic Press",
    publishedYear: 2024,
    shelfLocation: "CS-A12",
    resourceType: "both",
    totalCopies: 6,
    availableCopies: 5,
    digitalExcerpt:
      "Chapter 1: Software systems stay resilient when business rules remain independent of UI frameworks and database drivers. Start by isolating domain entities, then connect adapters at the boundary.",
  },
  {
    slug: "algorithms-handbook",
    title: "Data Structures & Algorithms",
    author: "Prof. Nadia El-Sayed",
    isbn: "978-0-262-04630-5",
    category: "Computer Science",
    description:
      "Core algorithmic paradigms including graph traversal, dynamic programming, greedy optimization, and asymptotic complexity analysis for CS undergraduates.",
    publisher: "Cairo Tech Publications",
    publishedYear: 2023,
    shelfLocation: "CS-B04",
    resourceType: "physical",
    totalCopies: 5,
    availableCopies: 4,
    digitalExcerpt: "",
  },
  {
    slug: "linear-algebra-today",
    title: "Applied Linear Algebra",
    author: "Dr. Tarek Hassan",
    isbn: "978-1-4920-5190-9",
    category: "Mathematics",
    description:
      "Vector spaces, eigenvalues, singular value decomposition, and matrix methods applied to data science, graphics, and engineering models.",
    publisher: "Nile Science Press",
    publishedYear: 2022,
    shelfLocation: "MATH-C08",
    resourceType: "both",
    totalCopies: 4,
    availableCopies: 4,
    digitalExcerpt:
      "Section 2.4: Any real matrix A admits a singular value decomposition UΣVᵀ, revealing its principal directions and effective numerical rank.",
  },
  {
    slug: "digital-circuits",
    title: "Digital Logic & Embedded Systems",
    author: "Eng. Salma Nabil",
    isbn: "978-0-12-820064-3",
    category: "Engineering",
    description:
      "From Boolean minimization and combinational circuits to microcontrollers, timing analysis, and hardware-software interfacing.",
    publisher: "Engineering Guild",
    publishedYear: 2023,
    shelfLocation: "ENG-D11",
    resourceType: "physical",
    totalCopies: 3,
    availableCopies: 2,
    digitalExcerpt: "",
  },
  {
    slug: "academic-writing",
    title: "Academic Research & Technical Writing",
    author: "Dr. Huda El-Masry",
    isbn: "978-0-19-884210-1",
    category: "Research & Journals",
    description:
      "Approved digital handbook on structuring literature reviews, IEEE/APA citations, reproducible methodology, and clear technical prose.",
    publisher: "University Open Library",
    publishedYear: 2025,
    shelfLocation: "E-LIB-01",
    resourceType: "digital",
    totalCopies: 0,
    availableCopies: 0,
    digitalExcerpt:
      "Unit 3: Strong technical writing states the problem, evidence, and limitation upfront. Every figure and table should answer one explicit research question.",
  },
  {
    slug: "modern-world-history",
    title: "History of Scientific Discovery",
    author: "Dr. Youssef Abdelrahman",
    isbn: "978-0-300-24112-9",
    category: "History",
    description:
      "A cultural and historical survey of libraries, scholarly networks, and scientific breakthroughs from Alexandria to the digital era.",
    publisher: "Mediterranean Heritage",
    publishedYear: 2021,
    shelfLocation: "HIS-E03",
    resourceType: "both",
    totalCopies: 4,
    availableCopies: 3,
    digitalExcerpt:
      "Prologue: From papyrus scrolls cataloged by Callimachus to searchable university e-libraries, classification has always transformed how knowledge survives.",
  },
  {
    slug: "database-internals",
    title: "Modern Database Internals",
    author: "Dr. Omar El-Sharif",
    isbn: "978-1-4920-4034-7",
    category: "Computer Science",
    description:
      "Deep dive into B-Trees, LSM-Trees, write-ahead logging, indexing, distributed consensus, and replication strategies in NoSQL and relational engines.",
    publisher: "Systems Press",
    publishedYear: 2025,
    shelfLocation: "CS-A19",
    resourceType: "both",
    totalCopies: 5,
    availableCopies: 5,
    digitalExcerpt:
      "Chapter 4: Write-ahead logging guarantees durability before dirty memory pages are flushed to disk, enabling crash recovery without scanning entire collections.",
  },
  {
    slug: "quantum-photonics",
    title: "Quantum Mechanics & Photonics",
    author: "Prof. Laila Mahmoud",
    isbn: "978-0-521-88941-4",
    category: "Natural Sciences",
    description:
      "Wave-particle duality, optical cavities, laser physics, and modern quantum optics experiments explained for physics and engineering students.",
    publisher: "Alexandria Science House",
    publishedYear: 2024,
    shelfLocation: "SCI-F07",
    resourceType: "physical",
    totalCopies: 4,
    availableCopies: 3,
    digitalExcerpt: "",
  },
  {
    slug: "world-literature",
    title: "Classical Arabic & World Literature",
    author: "Dr. Mariam Zaki",
    isbn: "978-0-14-312755-0",
    category: "Literature",
    description:
      "Comparative anthology examining classical Arabic prose, Andalusian poetry, and cross-cultural storytelling traditions across world literature.",
    publisher: "Al-Diwan Academic",
    publishedYear: 2022,
    shelfLocation: "LIT-G02",
    resourceType: "both",
    totalCopies: 6,
    availableCopies: 6,
    digitalExcerpt:
      "Introduction: Literary translation bridges centuries of scholarship, carrying philosophical metaphors from Baghdad and Córdoba into modern university seminars.",
  },
  {
    slug: "digital-markets",
    title: "Macroeconomics & Digital Markets",
    author: "Prof. Hesham Farag",
    isbn: "978-0-691-19822-4",
    category: "Business & Economics",
    description:
      "Monetary policy, platform economics, fintech infrastructure, and quantitative forecasting for modern university business programs.",
    publisher: "Commerce & Policy Press",
    publishedYear: 2024,
    shelfLocation: "BUS-H05",
    resourceType: "digital",
    totalCopies: 0,
    availableCopies: 0,
    digitalExcerpt:
      "Chapter 2: Two-sided digital platforms reduce matching friction across buyers and providers while creating measurable network effects.",
  },
  {
    slug: "probability-inference",
    title: "Probability & Statistical Inference",
    author: "Dr. Dina Soliman",
    isbn: "978-0-387-98957-0",
    category: "Mathematics",
    description:
      "Bayesian estimation, hypothesis testing, stochastic processes, and regression diagnostics with real-world university datasets.",
    publisher: "Nile Science Press",
    publishedYear: 2023,
    shelfLocation: "MATH-C14",
    resourceType: "both",
    totalCopies: 5,
    availableCopies: 4,
    digitalExcerpt:
      "Section 3.1: The posterior distribution updates prior beliefs proportionally to the likelihood of observed sample evidence.",
  },
];

async function seedDemoBooks() {
  if (mongoose.connection.readyState !== 1) return;

  for (const entry of DEMO_BOOKS) {
    const { slug, ...bookData } = entry;
    const coverImage = `/covers/${slug}.jpg`;

    const matches = await Book.find({ isbn: bookData.isbn }).sort({ createdAt: 1 });
    if (matches.length > 1) {
      const duplicateIds = matches.slice(1).map((doc) => doc._id);
      await Book.deleteMany({ _id: { $in: duplicateIds } });
    }

    if (matches.length === 0) {
      await Book.updateOne(
        { isbn: bookData.isbn },
        { $setOnInsert: { ...bookData, coverImage } },
        { upsert: true }
      );
    } else if (!matches[0].coverImage || matches[0].coverImage.endsWith(".svg")) {
      matches[0].coverImage = coverImage;
      await matches[0].save();
    }
  }
}

module.exports = {
  seedDemoBooks,
  PUBLIC_COVERS_DIR,
};
