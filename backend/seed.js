const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User     = require('./src/models/User');
const Resource = require('./src/models/Resource');
const Question = require('./src/models/Question');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/unilearn');
  console.log('✅ Connected to MongoDB');

  await Promise.all([User.deleteMany(), Resource.deleteMany(), Question.deleteMany()]);
  console.log('🗑️  Cleared existing data');

  // ── Users ────────────────────────────────────────────────────────────────
  const admin = await User.create({
    name: 'Admin User', email: 'admin@unilearn.com', password: 'admin123',
    role: 'admin', faculty: 'Computing', year: 4, points: 1200,
    badges: [
      { name: 'Top Contributor', icon: '🏆' },
      { name: 'Verified Uploader', icon: '✅' },
      { name: 'Answer Expert', icon: '💡' },
    ],
  });

  const students = await User.insertMany([
    { name: 'Alice Johnson',   email: 'alice@student.com',  password: 'pass1234', faculty: 'Computing',   year: 2, points: 520, badges: [{ name: 'Helpful', icon: '👍' }, { name: 'First Upload', icon: '📁' }] },
    { name: 'Bob Smith',       email: 'bob@student.com',    password: 'pass1234', faculty: 'Engineering', year: 3, points: 310 },
    { name: 'Carol White',     email: 'carol@student.com',  password: 'pass1234', faculty: 'Science',     year: 1, points: 175 },
    { name: 'David Perera',    email: 'david@student.com',  password: 'pass1234', faculty: 'Business',    year: 2, points: 240, badges: [{ name: 'Helpful', icon: '👍' }] },
    { name: 'Emma Fernando',   email: 'emma@student.com',   password: 'pass1234', faculty: 'Medicine',    year: 3, points: 390 },
    { name: 'Frank Silva',     email: 'frank@student.com',  password: 'pass1234', faculty: 'Law',         year: 1, points: 120 },
    { name: 'Grace Mendis',    email: 'grace@student.com',  password: 'pass1234', faculty: 'Computing',   year: 4, points: 680, badges: [{ name: 'Top Contributor', icon: '🏆' }] },
    { name: 'Henry Rajapaksa', email: 'henry@student.com',  password: 'pass1234', faculty: 'Engineering', year: 2, points: 195 },
  ]);

  const [alice, bob, carol, david, emma, frank, grace, henry] = students;

  const v1 = (url) => [{ version: 1, fileUrl: url, note: 'Initial upload' }];
  const FILE = '/uploads/sample.pdf';

  // ── Resources ─────────────────────────────────────────────────────────────

  const resourceDocs = [

    // ══════════════════════════════════════════════════
    //  COMPUTING  —  Lecture Notes
    // ══════════════════════════════════════════════════
    {
      title: 'CS3012 Data Structures & Algorithms — Complete Lecture Notes',
      description: 'Comprehensive notes covering arrays, linked lists, stacks, queues, trees, graphs and all major sorting & searching algorithms with worked examples.',
      type: 'lecture_note', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS3012', moduleTags: ['algorithms', 'data-structures', 'programming', 'sorting'],
      fileUrl: FILE, fileName: 'cs3012-lecture-notes.pdf', fileSize: 3145728,
      uploader: alice._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 91, downloads: 284, avgRating: 4.7,
      ratings: [
        { user: admin._id,  rating: 5, comment: 'Covers every topic on the syllabus.' },
        { user: bob._id,    rating: 4, comment: 'Very clear explanations.' },
        { user: carol._id,  rating: 5, comment: 'Helped me ace the final exam!' },
      ],
      versions: v1(FILE),
    },
    {
      title: 'CS2201 Database Management Systems — Full Lecture Notes',
      description: 'Detailed notes on ER modelling, relational algebra, SQL DDL & DML, normalisation (1NF–BCNF), transactions and concurrency control.',
      type: 'lecture_note', faculty: 'Computing', year: 2, semester: 2,
      module: 'CS2201', moduleTags: ['database', 'sql', 'normalisation', 'transactions'],
      fileUrl: FILE, fileName: 'cs2201-notes.pdf', fileSize: 2621440,
      uploader: grace._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 88, downloads: 197, avgRating: 4.6,
      ratings: [{ user: alice._id, rating: 5, comment: 'Best DBMS notes I have found.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS4102 Introduction to Machine Learning — Comprehensive Guide',
      description: 'Covers supervised & unsupervised learning, regression, classification, clustering, neural networks, model evaluation and scikit-learn examples.',
      type: 'lecture_note', faculty: 'Computing', year: 3, semester: 1,
      module: 'CS4102', moduleTags: ['ml', 'ai', 'python', 'neural-networks'],
      fileUrl: FILE, fileName: 'cs4102-ml-notes.pdf', fileSize: 4194304,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 750,
      trustScore: 95, downloads: 341, avgRating: 4.9,
      ratings: [
        { user: grace._id, rating: 5, comment: 'The neural-network section alone is worth it.' },
        { user: alice._id, rating: 5, comment: 'Extremely thorough.' },
      ],
      versions: v1(FILE),
    },
    {
      title: 'CS3301 Operating Systems — Lecture Notes',
      description: 'Process management, CPU scheduling, memory management, virtual memory, file systems, I/O systems and deadlock handling.',
      type: 'lecture_note', faculty: 'Computing', year: 3, semester: 1,
      module: 'CS3301', moduleTags: ['os', 'systems', 'processes', 'memory'],
      fileUrl: FILE, fileName: 'cs3301-os-notes.pdf', fileSize: 2097152,
      uploader: grace._id, status: 'approved', trustScore: 79, downloads: 134,
      versions: v1(FILE),
    },
    {
      title: 'CS2105 Computer Networks — Study Notes',
      description: 'OSI & TCP/IP models, Ethernet, IP addressing, subnetting, routing protocols (RIP, OSPF, BGP), TCP/UDP, DNS, HTTP and network security basics.',
      type: 'lecture_note', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS2105', moduleTags: ['networking', 'protocols', 'tcp-ip', 'subnetting'],
      fileUrl: FILE, fileName: 'cs2105-networks-notes.pdf', fileSize: 1835008,
      uploader: alice._id, status: 'approved', trustScore: 82, downloads: 158, avgRating: 4.3,
      ratings: [{ user: david._id, rating: 4, comment: 'Subnetting section is very clear.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS4201 Cybersecurity Fundamentals — Complete Notes',
      description: 'Cryptography, symmetric & asymmetric encryption, PKI, network security, web vulnerabilities (OWASP Top 10), ethical hacking intro and security policies.',
      type: 'lecture_note', faculty: 'Computing', year: 4, semester: 1,
      module: 'CS4201', moduleTags: ['cybersecurity', 'cryptography', 'networking', 'security'],
      fileUrl: FILE, fileName: 'cs4201-security-notes.pdf', fileSize: 2359296,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 600,
      trustScore: 90, downloads: 217, avgRating: 4.8,
      ratings: [{ user: grace._id, rating: 5, comment: 'Thorough and up to date.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS1101 Programming Fundamentals — Python Notes',
      description: 'Variables, data types, control flow, functions, lists, dictionaries, file I/O, OOP basics and exception handling — ideal for beginners.',
      type: 'lecture_note', faculty: 'Computing', year: 1, semester: 1,
      module: 'CS1101', moduleTags: ['python', 'programming', 'oop', 'beginner'],
      fileUrl: FILE, fileName: 'cs1101-python-notes.pdf', fileSize: 1572864,
      uploader: alice._id, status: 'approved', trustScore: 74, downloads: 312,
      versions: v1(FILE),
    },
    {
      title: 'CS3405 Software Engineering — Notes & UML Diagrams',
      description: 'SDLC models, Agile & Scrum, requirements engineering, UML diagrams (use case, class, sequence, activity), testing strategies and DevOps basics.',
      type: 'lecture_note', faculty: 'Computing', year: 3, semester: 2,
      module: 'CS3405', moduleTags: ['software-engineering', 'uml', 'agile', 'testing'],
      fileUrl: FILE, fileName: 'cs3405-se-notes.pdf', fileSize: 2883584,
      uploader: grace._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 86, downloads: 179, avgRating: 4.5,
      ratings: [{ user: alice._id, rating: 5, comment: 'UML diagrams are exceptionally well drawn.' }],
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  COMPUTING  —  Past Papers
    // ══════════════════════════════════════════════════
    {
      title: 'CS3012 Algorithm Design — Past Papers 2018–2023',
      description: 'Six years of past exam papers with marking schemes. Covers divide-and-conquer, dynamic programming, graph algorithms and complexity analysis.',
      type: 'past_paper', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS3012', moduleTags: ['exam-prep', 'past-papers', 'algorithms'],
      fileUrl: FILE, fileName: 'cs3012-past-papers.pdf', fileSize: 6291456,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 500,
      trustScore: 93, downloads: 189, avgRating: 4.9,
      ratings: [
        { user: alice._id, rating: 5, comment: 'Marking schemes are incredibly detailed.' },
        { user: henry._id, rating: 5, comment: 'Essential revision resource.' },
      ],
      versions: v1(FILE),
    },
    {
      title: 'CS2201 DBMS — Past Papers 2019–2023 with Model Answers',
      description: 'Five years of DBMS exam papers. SQL query questions, normalisation problems and ER diagram exercises with full model answers.',
      type: 'past_paper', faculty: 'Computing', year: 2, semester: 2,
      module: 'CS2201', moduleTags: ['exam-prep', 'past-papers', 'database', 'sql'],
      fileUrl: FILE, fileName: 'cs2201-past-papers.pdf', fileSize: 5242880,
      uploader: grace._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 450,
      trustScore: 89, downloads: 143, avgRating: 4.7,
      ratings: [{ user: carol._id, rating: 5, comment: 'SQL questions match the exam style perfectly.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS3301 Operating Systems — Past Exam Papers 2020–2023',
      description: 'Four years of OS exam papers covering scheduling algorithms, page replacement, deadlock detection and file system questions.',
      type: 'past_paper', faculty: 'Computing', year: 3, semester: 1,
      module: 'CS3301', moduleTags: ['exam-prep', 'past-papers', 'os', 'scheduling'],
      fileUrl: FILE, fileName: 'cs3301-past-papers.pdf', fileSize: 4718592,
      uploader: admin._id, status: 'approved', trustScore: 80, downloads: 98,
      versions: v1(FILE),
    },
    {
      title: 'CS1101 Programming Fundamentals — Mid-term & Final Papers 2021–2023',
      description: 'Six past papers (mid-term and final) for the Year 1 programming module. Python questions with sample outputs and marking criteria.',
      type: 'past_paper', faculty: 'Computing', year: 1, semester: 1,
      module: 'CS1101', moduleTags: ['exam-prep', 'past-papers', 'python', 'programming'],
      fileUrl: FILE, fileName: 'cs1101-past-papers.pdf', fileSize: 3145728,
      uploader: alice._id, status: 'approved', trustScore: 77, downloads: 267,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  COMPUTING  —  Slides
    // ══════════════════════════════════════════════════
    {
      title: 'CS2201 DBMS — Full Lecture Slide Deck (14 Weeks)',
      description: '14 weekly slide decks covering the entire DBMS syllabus: ER diagrams, relational model, SQL, transactions, indexing and query optimisation.',
      type: 'slide', faculty: 'Computing', year: 2, semester: 2,
      module: 'CS2201', moduleTags: ['database', 'sql', 'normalisation', 'indexing'],
      fileUrl: FILE, fileName: 'cs2201-slides.pdf', fileSize: 8388608,
      uploader: bob._id, status: 'approved', trustScore: 84, downloads: 221, avgRating: 4.4,
      ratings: [{ user: alice._id, rating: 4, comment: 'Great visual explanations of joins.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS4102 Machine Learning — Slide Deck with Worked Examples',
      description: 'Slides for all 12 ML lectures including algorithm visualisations, decision boundary plots and embedded Python code snippets.',
      type: 'slide', faculty: 'Computing', year: 3, semester: 1,
      module: 'CS4102', moduleTags: ['ml', 'ai', 'python', 'visualisation'],
      fileUrl: FILE, fileName: 'cs4102-ml-slides.pdf', fileSize: 10485760,
      uploader: grace._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 350,
      trustScore: 87, downloads: 156, avgRating: 4.6,
      ratings: [{ user: bob._id, rating: 5, comment: 'The visualisations alone are worth it.' }],
      versions: v1(FILE),
    },
    {
      title: 'CS3012 Algorithms — Annotated Slides (Weeks 1–12)',
      description: 'Lecturer-annotated slides for the algorithms module. Includes handwritten notes on Big-O derivations and algorithm trace examples.',
      type: 'slide', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS3012', moduleTags: ['algorithms', 'data-structures', 'complexity'],
      fileUrl: FILE, fileName: 'cs3012-annotated-slides.pdf', fileSize: 7340032,
      uploader: alice._id, status: 'approved', trustScore: 81, downloads: 174,
      versions: v1(FILE),
    },
    {
      title: 'CS3405 Software Engineering — Agile & Scrum Slides',
      description: 'Focused slide pack on Agile methodology: Scrum ceremonies, sprint planning, user stories, backlog management and retrospectives.',
      type: 'slide', faculty: 'Computing', year: 3, semester: 2,
      module: 'CS3405', moduleTags: ['software-engineering', 'agile', 'scrum'],
      fileUrl: FILE, fileName: 'cs3405-agile-slides.pdf', fileSize: 5242880,
      uploader: grace._id, status: 'approved', trustScore: 75, downloads: 112,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  ENGINEERING  —  Lecture Notes
    // ══════════════════════════════════════════════════
    {
      title: 'ME2101 Engineering Thermodynamics — Complete Year 2 Notes',
      description: 'Laws of thermodynamics, entropy, enthalpy, heat engines, refrigeration cycles, Carnot efficiency and steam power plant analysis.',
      type: 'lecture_note', faculty: 'Engineering', year: 2, semester: 1,
      module: 'ME2101', moduleTags: ['thermodynamics', 'physics', 'engineering', 'heat-engines'],
      fileUrl: FILE, fileName: 'me2101-thermo-notes.pdf', fileSize: 2621440,
      uploader: bob._id, status: 'approved', trustScore: 78, downloads: 93, avgRating: 4.2,
      ratings: [{ user: henry._id, rating: 4, comment: 'Good derivations for all the main cycles.' }],
      versions: v1(FILE),
    },
    {
      title: 'CE2203 Structural Analysis — Lecture Notes',
      description: 'Statics, stress & strain, beam bending, shear force & bending moment diagrams, truss analysis, deflection methods and column buckling.',
      type: 'lecture_note', faculty: 'Engineering', year: 2, semester: 2,
      module: 'CE2203', moduleTags: ['structural-analysis', 'mechanics', 'beams', 'engineering'],
      fileUrl: FILE, fileName: 'ce2203-structural-notes.pdf', fileSize: 3145728,
      uploader: henry._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 83, downloads: 107, avgRating: 4.5,
      ratings: [{ user: bob._id, rating: 5, comment: 'SFD/BMD worked examples are crystal clear.' }],
      versions: v1(FILE),
    },
    {
      title: 'EE2301 Circuit Theory — Complete Lecture Notes',
      description: "Ohm's law, Kirchhoff's laws, mesh & nodal analysis, Thevenin/Norton theorems, AC analysis, phasors, resonance and filters.",
      type: 'lecture_note', faculty: 'Engineering', year: 2, semester: 1,
      module: 'EE2301', moduleTags: ['electronics', 'circuits', 'electrical-engineering', 'ac-dc'],
      fileUrl: FILE, fileName: 'ee2301-circuit-notes.pdf', fileSize: 2359296,
      uploader: bob._id, status: 'approved', trustScore: 80, downloads: 141,
      versions: v1(FILE),
    },
    {
      title: 'EE3401 Digital Electronics & Logic Design — Notes',
      description: 'Boolean algebra, logic gates, combinational circuits, flip-flops, sequential circuits, FSMs, counters and FPGA design basics.',
      type: 'lecture_note', faculty: 'Engineering', year: 3, semester: 1,
      module: 'EE3401', moduleTags: ['electronics', 'digital-logic', 'circuits', 'fpga'],
      fileUrl: FILE, fileName: 'ee3401-digital-notes.pdf', fileSize: 2097152,
      uploader: henry._id, status: 'approved', trustScore: 76, downloads: 88,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  ENGINEERING  —  Past Papers
    // ══════════════════════════════════════════════════
    {
      title: 'ME2101 Thermodynamics — Past Exam Papers 2019–2023',
      description: 'Five years of thermodynamics exam papers with full worked solutions covering all cycle calculations and energy balance problems.',
      type: 'past_paper', faculty: 'Engineering', year: 2, semester: 1,
      module: 'ME2101', moduleTags: ['exam-prep', 'past-papers', 'thermodynamics'],
      fileUrl: FILE, fileName: 'me2101-past-papers.pdf', fileSize: 4194304,
      uploader: bob._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 400,
      trustScore: 85, downloads: 76, avgRating: 4.6,
      ratings: [{ user: henry._id, rating: 5, comment: 'Worked solutions save so much revision time.' }],
      versions: v1(FILE),
    },
    {
      title: 'CE2203 Structural Analysis — Past Papers & Worked Solutions 2020–2023',
      description: 'Beam and truss problems from four years of exams with step-by-step worked solutions. Includes marking scheme breakdowns.',
      type: 'past_paper', faculty: 'Engineering', year: 2, semester: 2,
      module: 'CE2203', moduleTags: ['exam-prep', 'past-papers', 'structural-analysis'],
      fileUrl: FILE, fileName: 'ce2203-past-papers.pdf', fileSize: 5767168,
      uploader: henry._id, status: 'approved', trustScore: 79, downloads: 62,
      versions: v1(FILE),
    },
    {
      title: 'EE2301 Circuit Theory — Past Papers 2018–2023',
      description: 'Six years of circuit theory exam papers covering both DC and AC analysis with phasor diagrams and frequency response questions.',
      type: 'past_paper', faculty: 'Engineering', year: 2, semester: 1,
      module: 'EE2301', moduleTags: ['exam-prep', 'past-papers', 'circuits', 'electronics'],
      fileUrl: FILE, fileName: 'ee2301-past-papers.pdf', fileSize: 4718592,
      uploader: bob._id, status: 'approved', trustScore: 77, downloads: 95,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  ENGINEERING  —  Slides
    // ══════════════════════════════════════════════════
    {
      title: 'CE2203 Structural Analysis — Complete Slide Set',
      description: 'Full 13-week slide pack. Colour-coded SFD/BMD diagrams, animated truss resolutions and lab photo references.',
      type: 'slide', faculty: 'Engineering', year: 2, semester: 2,
      module: 'CE2203', moduleTags: ['structural-analysis', 'mechanics', 'beams'],
      fileUrl: FILE, fileName: 'ce2203-slides.pdf', fileSize: 9437184,
      uploader: henry._id, status: 'approved', trustScore: 73, downloads: 68,
      versions: v1(FILE),
    },
    {
      title: 'EE3401 Digital Electronics — Lecture Slides & Logic Diagrams',
      description: 'Slides with embedded Logisim circuit diagrams, truth tables, Karnaugh maps and FSM state transition diagrams.',
      type: 'slide', faculty: 'Engineering', year: 3, semester: 1,
      module: 'EE3401', moduleTags: ['electronics', 'digital-logic', 'circuits'],
      fileUrl: FILE, fileName: 'ee3401-slides.pdf', fileSize: 6291456,
      uploader: bob._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 82, downloads: 101, avgRating: 4.3,
      ratings: [{ user: henry._id, rating: 4, comment: 'Karnaugh map slides are very well done.' }],
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  SCIENCE  —  Lecture Notes
    // ══════════════════════════════════════════════════
    {
      title: 'PH1101 General Physics — Mechanics & Waves Notes',
      description: "Newton's laws, kinematics, momentum, energy, circular motion, simple harmonic motion, wave properties, sound and interference.",
      type: 'lecture_note', faculty: 'Science', year: 1, semester: 1,
      module: 'PH1101', moduleTags: ['physics', 'mechanics', 'waves', 'science'],
      fileUrl: FILE, fileName: 'ph1101-physics-notes.pdf', fileSize: 2097152,
      uploader: carol._id, status: 'approved', trustScore: 72, downloads: 198,
      versions: v1(FILE),
    },
    {
      title: 'MA2201 Calculus & Differential Equations — Lecture Notes',
      description: 'Limits, differentiation, integration techniques, sequences & series, ordinary differential equations (1st and 2nd order) with engineering applications.',
      type: 'lecture_note', faculty: 'Science', year: 2, semester: 1,
      module: 'MA2201', moduleTags: ['mathematics', 'calculus', 'differential-equations'],
      fileUrl: FILE, fileName: 'ma2201-calculus-notes.pdf', fileSize: 2883584,
      uploader: carol._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 350,
      trustScore: 88, downloads: 231, avgRating: 4.8,
      ratings: [
        { user: alice._id, rating: 5, comment: 'ODEs section finally made sense to me.' },
        { user: bob._id,   rating: 5, comment: 'Best calculus notes in the faculty.' },
      ],
      versions: v1(FILE),
    },
    {
      title: 'ST2101 Statistics & Probability — Complete Notes',
      description: 'Descriptive statistics, probability distributions (Binomial, Poisson, Normal), hypothesis testing, confidence intervals, regression and ANOVA.',
      type: 'lecture_note', faculty: 'Science', year: 2, semester: 2,
      module: 'ST2101', moduleTags: ['statistics', 'probability', 'mathematics', 'data-analysis'],
      fileUrl: FILE, fileName: 'st2101-stats-notes.pdf', fileSize: 2359296,
      uploader: carol._id, status: 'approved', trustScore: 80, downloads: 163, avgRating: 4.4,
      ratings: [{ user: david._id, rating: 4, comment: 'Hypothesis testing part is very well explained.' }],
      versions: v1(FILE),
    },
    {
      title: 'CH1102 Chemistry — Atomic Structure & Chemical Bonding Notes',
      description: 'Quantum numbers, electron configuration, periodic trends, ionic/covalent/metallic bonding, molecular geometry (VSEPR) and intermolecular forces.',
      type: 'lecture_note', faculty: 'Science', year: 1, semester: 2,
      module: 'CH1102', moduleTags: ['chemistry', 'atomic-structure', 'bonding', 'science'],
      fileUrl: FILE, fileName: 'ch1102-chemistry-notes.pdf', fileSize: 1835008,
      uploader: carol._id, status: 'approved', trustScore: 70, downloads: 147,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  SCIENCE  —  Past Papers
    // ══════════════════════════════════════════════════
    {
      title: 'MA2201 Calculus — Past Papers 2019–2023 with Full Solutions',
      description: 'Five years of calculus exam papers. Each question answered step-by-step, ideal for self-assessment and exam preparation.',
      type: 'past_paper', faculty: 'Science', year: 2, semester: 1,
      module: 'MA2201', moduleTags: ['exam-prep', 'past-papers', 'mathematics', 'calculus'],
      fileUrl: FILE, fileName: 'ma2201-past-papers.pdf', fileSize: 4718592,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 400,
      trustScore: 91, downloads: 188, avgRating: 4.9,
      ratings: [{ user: carol._id, rating: 5, comment: 'Step-by-step solutions are invaluable.' }],
      versions: v1(FILE),
    },
    {
      title: 'ST2101 Statistics — Past Exam Papers 2020–2023',
      description: 'Four years of statistics exam papers covering distributions, hypothesis tests and regression with marking schemes.',
      type: 'past_paper', faculty: 'Science', year: 2, semester: 2,
      module: 'ST2101', moduleTags: ['exam-prep', 'past-papers', 'statistics', 'probability'],
      fileUrl: FILE, fileName: 'st2101-past-papers.pdf', fileSize: 3670016,
      uploader: carol._id, status: 'approved', trustScore: 76, downloads: 119,
      versions: v1(FILE),
    },
    {
      title: 'PH1101 Physics — Year 1 Past Papers 2021–2023',
      description: 'Three years of Year 1 physics exam papers with model answers covering mechanics, optics and waves.',
      type: 'past_paper', faculty: 'Science', year: 1, semester: 1,
      module: 'PH1101', moduleTags: ['exam-prep', 'past-papers', 'physics'],
      fileUrl: FILE, fileName: 'ph1101-past-papers.pdf', fileSize: 3145728,
      uploader: carol._id, status: 'approved', trustScore: 69, downloads: 142,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  SCIENCE  —  Slides
    // ══════════════════════════════════════════════════
    {
      title: 'MA2201 Calculus — Lecture Slides (All 14 Weeks)',
      description: 'Full semester slide deck. Includes step-by-step integration animations, ODE solving flowcharts and graphical illustrations.',
      type: 'slide', faculty: 'Science', year: 2, semester: 1,
      module: 'MA2201', moduleTags: ['mathematics', 'calculus', 'differential-equations'],
      fileUrl: FILE, fileName: 'ma2201-calc-slides.pdf', fileSize: 8912896,
      uploader: carol._id, status: 'approved', trustScore: 83, downloads: 176, avgRating: 4.5,
      ratings: [{ user: alice._id, rating: 5, comment: 'ODE flowcharts are genius for quick revision.' }],
      versions: v1(FILE),
    },
    {
      title: 'ST2101 Statistics — Slides & R Code Examples',
      description: 'Slides embedded with R code blocks for computing statistics, plotting distributions and running hypothesis tests interactively.',
      type: 'slide', faculty: 'Science', year: 2, semester: 2,
      module: 'ST2101', moduleTags: ['statistics', 'r-programming', 'data-analysis'],
      fileUrl: FILE, fileName: 'st2101-stats-slides.pdf', fileSize: 7340032,
      uploader: carol._id, status: 'approved', trustScore: 78, downloads: 97,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  BUSINESS  —  Lecture Notes
    // ══════════════════════════════════════════════════
    {
      title: 'BM2101 Principles of Management — Lecture Notes',
      description: "Classical & contemporary management theories, planning, organising, leading and controlling. Includes Porter's Five Forces and SWOT analysis.",
      type: 'lecture_note', faculty: 'Business', year: 2, semester: 1,
      module: 'BM2101', moduleTags: ['management', 'strategy', 'business', 'leadership'],
      fileUrl: FILE, fileName: 'bm2101-management-notes.pdf', fileSize: 2097152,
      uploader: david._id, status: 'approved', trustScore: 73, downloads: 145,
      versions: v1(FILE),
    },
    {
      title: 'AC2201 Financial Accounting — Complete Study Notes',
      description: 'Double-entry bookkeeping, trial balance, income statement, balance sheet, cash flow statement, ratio analysis and accounting standards (IFRS basics).',
      type: 'lecture_note', faculty: 'Business', year: 2, semester: 2,
      module: 'AC2201', moduleTags: ['accounting', 'finance', 'business', 'ifrs'],
      fileUrl: FILE, fileName: 'ac2201-accounting-notes.pdf', fileSize: 2621440,
      uploader: david._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 400,
      trustScore: 85, downloads: 167, avgRating: 4.6,
      ratings: [{ user: carol._id, rating: 5, comment: 'Ratio analysis section is very exam-focused.' }],
      versions: v1(FILE),
    },
    {
      title: 'MK2301 Marketing Management — Notes & Case Studies',
      description: 'Marketing mix (4Ps/7Ps), market segmentation, consumer behaviour, branding, digital marketing overview and local market case studies.',
      type: 'lecture_note', faculty: 'Business', year: 2, semester: 1,
      module: 'MK2301', moduleTags: ['marketing', 'branding', 'business', 'consumer-behaviour'],
      fileUrl: FILE, fileName: 'mk2301-marketing-notes.pdf', fileSize: 1835008,
      uploader: david._id, status: 'approved', trustScore: 71, downloads: 123,
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  BUSINESS  —  Past Papers & Slides
    // ══════════════════════════════════════════════════
    {
      title: 'AC2201 Financial Accounting — Past Papers 2019–2023',
      description: 'Five years of financial accounting exam papers with model financial statements, ratio workings and commentary on marking criteria.',
      type: 'past_paper', faculty: 'Business', year: 2, semester: 2,
      module: 'AC2201', moduleTags: ['exam-prep', 'past-papers', 'accounting', 'finance'],
      fileUrl: FILE, fileName: 'ac2201-past-papers.pdf', fileSize: 4194304,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 450,
      trustScore: 87, downloads: 134, avgRating: 4.7,
      ratings: [{ user: david._id, rating: 5, comment: 'Model answers show exactly what examiners want.' }],
      versions: v1(FILE),
    },
    {
      title: 'BM2101 Management — Past Exam Papers 2020–2023',
      description: 'Four years of management exam papers. Includes essay-style and case-study-based questions with model answer outlines.',
      type: 'past_paper', faculty: 'Business', year: 2, semester: 1,
      module: 'BM2101', moduleTags: ['exam-prep', 'past-papers', 'management', 'strategy'],
      fileUrl: FILE, fileName: 'bm2101-past-papers.pdf', fileSize: 3670016,
      uploader: david._id, status: 'approved', trustScore: 74, downloads: 89,
      versions: v1(FILE),
    },
    {
      title: 'MK2301 Marketing — Full Slide Deck with Case Study Visuals',
      description: 'Slides covering all 12 marketing lectures with brand comparison tables, real ad campaign examples and digital marketing infographics.',
      type: 'slide', faculty: 'Business', year: 2, semester: 1,
      module: 'MK2301', moduleTags: ['marketing', 'branding', 'business', 'digital-marketing'],
      fileUrl: FILE, fileName: 'mk2301-marketing-slides.pdf', fileSize: 7864320,
      uploader: david._id, status: 'approved', trustScore: 70, downloads: 98,
      versions: v1(FILE),
    },
    {
      title: 'AC2201 Accounting — Slides with Excel Workings',
      description: 'Weekly slides with screenshots of Excel spreadsheets showing trial balance, ledger accounts and ratio calculations.',
      type: 'slide', faculty: 'Business', year: 2, semester: 2,
      module: 'AC2201', moduleTags: ['accounting', 'finance', 'excel', 'business'],
      fileUrl: FILE, fileName: 'ac2201-accounting-slides.pdf', fileSize: 6291456,
      uploader: david._id, status: 'approved', trustScore: 76, downloads: 112, avgRating: 4.2,
      ratings: [{ user: carol._id, rating: 4, comment: 'Excel screenshots are really helpful.' }],
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  MEDICINE  —  Lecture Notes, Past Papers & Slides
    // ══════════════════════════════════════════════════
    {
      title: 'AN2101 Human Anatomy — Musculoskeletal System Notes',
      description: 'Bones, joints, muscles, tendons and ligaments of the upper & lower limbs. Clinical correlations, surface anatomy and radiology references.',
      type: 'lecture_note', faculty: 'Medicine', year: 2, semester: 1,
      module: 'AN2101', moduleTags: ['anatomy', 'medicine', 'musculoskeletal', 'clinical'],
      fileUrl: FILE, fileName: 'an2101-anatomy-notes.pdf', fileSize: 5242880,
      uploader: emma._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 600,
      trustScore: 92, downloads: 203, avgRating: 4.9,
      ratings: [{ user: carol._id, rating: 5, comment: 'Clinical correlations are extremely useful.' }],
      versions: v1(FILE),
    },
    {
      title: 'PH2101 Physiology — Cardiovascular System Notes',
      description: 'Cardiac cycle, ECG interpretation, blood pressure regulation, haemodynamics, heart sounds and common cardiovascular pathophysiology.',
      type: 'lecture_note', faculty: 'Medicine', year: 2, semester: 2,
      module: 'PH2101', moduleTags: ['physiology', 'medicine', 'cardiovascular', 'ecg'],
      fileUrl: FILE, fileName: 'ph2101-cardio-notes.pdf', fileSize: 3670016,
      uploader: emma._id, status: 'approved', trustScore: 86, downloads: 178, avgRating: 4.7,
      ratings: [{ user: alice._id, rating: 5, comment: 'ECG interpretation flowchart is exceptional.' }],
      versions: v1(FILE),
    },
    {
      title: 'MB2201 Microbiology — Bacteriology & Virology Notes',
      description: 'Bacterial cell structure, growth, pathogenesis, antibiotic mechanisms & resistance. Viral replication cycles and key viral pathogens.',
      type: 'lecture_note', faculty: 'Medicine', year: 2, semester: 1,
      module: 'MB2201', moduleTags: ['microbiology', 'medicine', 'bacteriology', 'virology'],
      fileUrl: FILE, fileName: 'mb2201-micro-notes.pdf', fileSize: 2883584,
      uploader: emma._id, status: 'approved', trustScore: 81, downloads: 154,
      versions: v1(FILE),
    },
    {
      title: 'AN2101 Anatomy — MCQ Past Papers 2020–2023',
      description: '300+ anatomy MCQ questions from four years of exams with answers and explanations, organised by body system.',
      type: 'past_paper', faculty: 'Medicine', year: 2, semester: 1,
      module: 'AN2101', moduleTags: ['exam-prep', 'past-papers', 'anatomy', 'medicine'],
      fileUrl: FILE, fileName: 'an2101-past-papers.pdf', fileSize: 6815744,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 650,
      trustScore: 94, downloads: 219, avgRating: 4.9,
      ratings: [{ user: emma._id, rating: 5, comment: 'Explanations for wrong answers are brilliant.' }],
      versions: v1(FILE),
    },
    {
      title: 'PH2101 Physiology — Cardiovascular Lecture Slides',
      description: 'Slides covering the full cardiovascular module with ECG trace examples, pressure-volume loops and Frank-Starling diagrams.',
      type: 'slide', faculty: 'Medicine', year: 2, semester: 2,
      module: 'PH2101', moduleTags: ['physiology', 'medicine', 'cardiovascular', 'ecg'],
      fileUrl: FILE, fileName: 'ph2101-cardio-slides.pdf', fileSize: 9437184,
      uploader: emma._id, status: 'approved', trustScore: 84, downloads: 131, avgRating: 4.5,
      ratings: [{ user: carol._id, rating: 4, comment: 'ECG slides are very clear.' }],
      versions: v1(FILE),
    },

    // ══════════════════════════════════════════════════
    //  LAW  —  Lecture Notes, Past Papers & Slides
    // ══════════════════════════════════════════════════
    {
      title: 'LW1101 Introduction to Law — Lecture Notes',
      description: 'Sources of law, legal systems, constitutional law basics, tort law introduction, contract formation and remedies.',
      type: 'lecture_note', faculty: 'Law', year: 1, semester: 1,
      module: 'LW1101', moduleTags: ['law', 'constitutional-law', 'contract', 'tort'],
      fileUrl: FILE, fileName: 'lw1101-law-notes.pdf', fileSize: 2097152,
      uploader: frank._id, status: 'approved', trustScore: 68, downloads: 87,
      versions: v1(FILE),
    },
    {
      title: 'LW2201 Contract Law — Comprehensive Notes & Case Summaries',
      description: 'Offer & acceptance, consideration, intention, capacity, terms, exclusion clauses, misrepresentation, breach and remedies — with key case summaries.',
      type: 'lecture_note', faculty: 'Law', year: 2, semester: 1,
      module: 'LW2201', moduleTags: ['law', 'contract-law', 'case-law', 'legal'],
      fileUrl: FILE, fileName: 'lw2201-contract-notes.pdf', fileSize: 2621440,
      uploader: frank._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 350,
      trustScore: 82, downloads: 104, avgRating: 4.5,
      ratings: [{ user: carol._id, rating: 5, comment: 'Case summaries are exactly what you need.' }],
      versions: v1(FILE),
    },
    {
      title: 'LW1101 Introduction to Law — Past Papers 2020–2023',
      description: 'Four years of introductory law exam papers with essay question outlines, problem question frameworks and model answer plans.',
      type: 'past_paper', faculty: 'Law', year: 1, semester: 1,
      module: 'LW1101', moduleTags: ['exam-prep', 'past-papers', 'law', 'legal'],
      fileUrl: FILE, fileName: 'lw1101-past-papers.pdf', fileSize: 3145728,
      uploader: frank._id, status: 'approved', trustScore: 65, downloads: 71,
      versions: v1(FILE),
    },
    {
      title: 'LW2201 Contract Law — Lecture Slides & Problem Question Maps',
      description: 'Slides for all contract law lectures plus problem question flowcharts to help structure answers in exams.',
      type: 'slide', faculty: 'Law', year: 2, semester: 1,
      module: 'LW2201', moduleTags: ['law', 'contract-law', 'problem-solving'],
      fileUrl: FILE, fileName: 'lw2201-contract-slides.pdf', fileSize: 5242880,
      uploader: frank._id, status: 'approved', trustScore: 72, downloads: 83,
      versions: v1(FILE),
    },
  ];

  await Resource.insertMany(resourceDocs);
  console.log(`📚 Inserted ${resourceDocs.length} resources`);
  console.log('  Lecture Notes : ' + resourceDocs.filter(r => r.type === 'lecture_note').length);
  console.log('  Past Papers   : ' + resourceDocs.filter(r => r.type === 'past_paper').length);
  console.log('  Slides        : ' + resourceDocs.filter(r => r.type === 'slide').length);

  // ── Questions ─────────────────────────────────────────────────────────────
  await Question.insertMany([
    {
      title: 'How does quicksort achieve O(n log n) average case complexity?',
      content: 'I understand that quicksort has an average case of O(n log n) but I cannot grasp how pivot selection affects this. Can someone explain with an example?',
      author: carol._id, module: 'CS3012', faculty: 'Computing', year: 2,
      moduleTags: ['algorithms', 'sorting', 'complexity'],
      answers: [{ content: 'Quicksort achieves O(n log n) on average because the pivot divides the array roughly in half each time. With n elements and log n levels of recursion, and n work per level, we get O(n log n). Random pivot selection ensures this is the expected case.', author: alice._id, upvotes: [admin._id, bob._id], isBestAnswer: true }],
      upvotes: [admin._id], views: 87,
    },
    {
      title: 'What is the difference between 3NF and BCNF normalisation?',
      content: 'My DBMS professor mentioned BCNF is stronger than 3NF but I am confused about when a relation satisfies 3NF but not BCNF. Can you give examples?',
      author: alice._id, module: 'CS2201', faculty: 'Computing', year: 2,
      moduleTags: ['database', 'normalisation', 'sql'],
      answers: [{ content: 'A relation is in 3NF if for every non-trivial FD X→Y, either X is a superkey or Y is a prime attribute. BCNF is stricter: X must always be a superkey. Every BCNF relation is in 3NF but not vice versa.', author: admin._id, upvotes: [carol._id], isBestAnswer: true }],
      upvotes: [bob._id, carol._id], views: 64,
    },
    {
      title: 'How to interpret a Thevenin equivalent circuit?',
      content: 'I understand the steps to find Vth and Rth but I am not sure how to use them to find the current through an external load.',
      author: henry._id, module: 'EE2301', faculty: 'Engineering', year: 2,
      moduleTags: ['circuits', 'electronics', 'thevenin'],
      answers: [{ content: 'Once you have Vth and Rth, connect your load RL in series with them. The current is simply Vth / (Rth + RL). The Thevenin model replaces any linear network with this simple series circuit.', author: bob._id, upvotes: [henry._id, carol._id], isBestAnswer: true }],
      upvotes: [bob._id], views: 43,
    },
    {
      title: 'Best approach for integration by parts problems?',
      content: 'I keep choosing the wrong u and dv when doing integration by parts. Is there a reliable strategy?',
      author: carol._id, module: 'MA2201', faculty: 'Science', year: 2,
      moduleTags: ['calculus', 'mathematics', 'integration'],
      answers: [{ content: 'Use the LIATE rule: choose u in this priority — Logarithmic, Inverse trig, Algebraic, Trigonometric, Exponential. The remaining part becomes dv. This works for the vast majority of standard problems.', author: admin._id, upvotes: [carol._id, alice._id, bob._id], isBestAnswer: true }],
      upvotes: [alice._id, henry._id], views: 112,
    },
    {
      title: 'Difference between offer and invitation to treat in contract law?',
      content: 'Our lecturer stresses this distinction but I find it hard to apply in problem questions. Are there clear tests to use?',
      author: frank._id, module: 'LW2201', faculty: 'Law', year: 2,
      moduleTags: ['law', 'contract-law', 'offer-acceptance'],
      answers: [{ content: 'An offer is a definite promise to be bound on acceptance. An invitation to treat (ITT) invites others to make offers — shop window goods, advertisements and auction lots are classic ITTs. Apply the objective test: would a reasonable person interpret the statement as intending to be bound?', author: admin._id, upvotes: [frank._id], isBestAnswer: true }],
      upvotes: [frank._id], views: 52,
    },
    {
      title: 'What ECG changes indicate left ventricular hypertrophy?',
      content: 'I know LVH affects the QRS but I cannot remember which leads to look at and what voltage criteria apply.',
      author: emma._id, module: 'PH2101', faculty: 'Medicine', year: 2,
      moduleTags: ['physiology', 'ecg', 'cardiovascular', 'medicine'],
      answers: [{ content: 'The Sokolow-Lyon criteria: S in V1 + R in V5 or V6 ≥ 35 mm. Also look for left axis deviation, broad notched P waves and ST-T wave changes (strain pattern) in lateral leads.', author: admin._id, upvotes: [emma._id, carol._id], isBestAnswer: true }],
      upvotes: [carol._id], views: 67,
    },
    {
      title: 'How does OSPF differ from RIP in routing?',
      content: 'Both are interior gateway protocols but my notes say OSPF scales better. What are the key technical differences?',
      author: alice._id, module: 'CS2105', faculty: 'Computing', year: 2,
      moduleTags: ['networking', 'protocols', 'routing'],
      answers: [], upvotes: [grace._id], views: 31,
    },
    {
      title: 'Best resources for learning neural network backpropagation?',
      content: 'I am struggling to understand how gradients flow backwards through layers. Are there simplified explanations or visualisations?',
      author: bob._id, module: 'CS4102', faculty: 'Computing', year: 3,
      moduleTags: ['ml', 'ai', 'neural-networks'],
      answers: [], upvotes: [], views: 38,
    },
  ]);

  console.log('❓ Inserted 8 questions');
  console.log('\n🎉 Seeding complete!');
  console.log('─────────────────────────────────────');
  console.log('Admin   → admin@unilearn.com  / admin123');
  console.log('Student → alice@student.com   / pass1234');
  console.log('Student → bob@student.com     / pass1234');
  await mongoose.disconnect();
}

seed().catch(console.error);