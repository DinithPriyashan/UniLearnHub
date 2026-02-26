const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./src/models/User');
const Resource = require('./src/models/Resource');
const Question = require('./src/models/Question');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/unilearn');
  console.log('Connected to MongoDB');

  // Clear existing
  await Promise.all([User.deleteMany(), Resource.deleteMany(), Question.deleteMany()]);

  // Create admin
  const admin = await User.create({
    name: 'Admin User', email: 'admin@unilearn.com', password: 'admin123',
    role: 'admin', faculty: 'Computing', year: 4, points: 500,
    badges: [{ name: 'Top Contributor', icon: '🏆' }, { name: 'Verified Uploader', icon: '✅' }],
  });

  // Create students
  const students = await User.insertMany([
    { name: 'Alice Johnson', email: 'alice@student.com', password: 'pass1234', faculty: 'Computing', year: 2, points: 320, badges: [{ name: 'Helpful', icon: '👍' }] },
    { name: 'Bob Smith', email: 'bob@student.com', password: 'pass1234', faculty: 'Engineering', year: 3, points: 180 },
    { name: 'Carol White', email: 'carol@student.com', password: 'pass1234', faculty: 'Science', year: 1, points: 95 },
  ]);

  // Create resources
  const resources = await Resource.insertMany([
    {
      title: 'CS3012 Data Structures & Algorithms - Complete Notes',
      description: 'Comprehensive lecture notes covering arrays, linked lists, trees, graphs and sorting algorithms.',
      type: 'lecture_note', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS3012', moduleTags: ['algorithms', 'data-structures', 'programming'],
      fileUrl: '/uploads/sample.pdf', fileName: 'cs3012-notes.pdf', fileSize: 2048000,
      uploader: students[0]._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      trustScore: 85, downloads: 142, avgRating: 4.5,
      ratings: [{ user: admin._id, rating: 5, comment: 'Excellent notes!' }],
    },
    {
      title: 'CS3012 Past Papers 2019-2023',
      description: 'Collection of past exam papers with model answers for algorithm design module.',
      type: 'past_paper', faculty: 'Computing', year: 2, semester: 1,
      module: 'CS3012', moduleTags: ['exam-prep', 'past-papers', 'algorithms'],
      fileUrl: '/uploads/sample.pdf', fileName: 'cs3012-papers.pdf', fileSize: 5120000,
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 500, trustScore: 90, downloads: 87, avgRating: 4.8,
    },
    {
      title: 'Database Management Systems - Lecture Slides',
      description: 'PowerPoint slides covering ER diagrams, SQL, normalization and transaction management.',
      type: 'slide', faculty: 'Computing', year: 2, semester: 2,
      module: 'CS2201', moduleTags: ['database', 'sql', 'normalization'],
      fileUrl: '/uploads/sample.pdf', fileName: 'dbms-slides.pdf',
      uploader: students[1]._id, status: 'approved', trustScore: 72, downloads: 63,
    },
    {
      title: 'Engineering Thermodynamics Notes - Year 2',
      description: 'Detailed notes on thermodynamics laws, heat engines and refrigeration cycles.',
      type: 'lecture_note', faculty: 'Engineering', year: 2, semester: 1,
      module: 'ME2101', moduleTags: ['thermodynamics', 'physics', 'engineering'],
      fileUrl: '/uploads/sample.pdf', fileName: 'thermo-notes.pdf',
      uploader: students[1]._id, status: 'approved', trustScore: 68, downloads: 29,
    },
    {
      title: 'Introduction to Machine Learning - Comprehensive Guide',
      description: 'Guide covering supervised learning, neural networks, and model evaluation techniques.',
      type: 'lecture_note', faculty: 'Computing', year: 3, semester: 1,
      module: 'CS4102', moduleTags: ['ml', 'ai', 'python', 'algorithms'],
      fileUrl: '/uploads/sample.pdf', fileName: 'ml-guide.pdf',
      uploader: admin._id, status: 'approved', isVerified: true, verifiedBy: admin._id,
      isPremium: true, price: 750, trustScore: 92, downloads: 204, avgRating: 4.9,
    },
  ]);

  // Sample questions
  await Question.insertMany([
    {
      title: 'How does quicksort achieve O(n log n) average case complexity?',
      content: 'I understand that quicksort has an average case of O(n log n) but I cannot grasp how the pivot selection affects this. Can someone explain with an example?',
      author: students[2]._id, module: 'CS3012', faculty: 'Computing', year: 2,
      moduleTags: ['algorithms', 'sorting', 'complexity'],
      answers: [{
        content: 'Quicksort achieves O(n log n) on average because the pivot divides the array roughly in half each time. With n elements and log n levels of recursion, and n work per level, we get O(n log n). The key is that random pivot selection makes this the expected case.',
        author: students[0]._id, upvotes: [admin._id, students[1]._id], isBestAnswer: true,
      }],
      upvotes: [admin._id], views: 45,
    },
    {
      title: 'What is the difference between 3NF and BCNF normalization?',
      content: 'My database design professor mentioned that BCNF is stronger than 3NF but I am confused about when a relation satisfies 3NF but not BCNF. Can you provide examples?',
      author: students[0]._id, module: 'CS2201', faculty: 'Computing', year: 2,
      moduleTags: ['database', 'normalization', 'sql'],
      answers: [{
        content: 'A relation is in 3NF if for every non-trivial functional dependency X→Y, either X is a superkey or Y is a prime attribute. BCNF is stricter: X must always be a superkey. Every BCNF relation is in 3NF, but not vice versa.',
        author: admin._id, upvotes: [students[2]._id], isBestAnswer: true,
      }],
      upvotes: [students[1]._id, students[2]._id], views: 38,
    },
    {
      title: 'Best resources for learning neural network backpropagation?',
      content: 'I am struggling to understand how gradients flow backwards through layers in a neural network. Are there any good resources or simplified explanations?',
      author: students[1]._id, module: 'CS4102', faculty: 'Computing', year: 3,
      moduleTags: ['ml', 'ai', 'neural-networks'],
      answers: [], upvotes: [], views: 22,
    },
  ]);

  console.log('✅ Database seeded successfully!');
  console.log('Admin: admin@unilearn.com / admin123');
  console.log('Student: alice@student.com / pass1234');
  await mongoose.disconnect();
}

seed().catch(console.error);
