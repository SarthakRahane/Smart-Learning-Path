// ================================================================
//  PORTFOLIO BACKEND — routes/recommender.js
//
//  Handles:  POST /api/recommend
//
//  HOW IT WORKS:
//  ─────────────
//  Each project in the PROJECT_DATABASE has:
//    - requiredLangs  : programming languages that match
//    - requiredTech   : technologies/frameworks that match
//    - domains        : what field it belongs to (web, ai, data…)
//    - levels         : which experience levels it suits
//    - weight         : base popularity/impact score (1-10)
//    - roadmap        : step-by-step build guide
//
//  SCORING ALGORITHM:
//    For each project we calculate:
//      score = (language_matches × 3) +
//              (tech_matches     × 4) +
//              (domain_match     × 5) +  ← if user chose a domain
//              (level_match      × 3) +
//              base_weight
//    Projects are ranked by score, top 5 are returned.
//
//  REQUEST BODY:
//    {
//      "skills": ["Python", "JavaScript"],   // required
//      "level":  "beginner",                 // required: beginner | intermediate | advanced
//      "domain": "ai"                        // optional: web | ai | data | security | mobile | cloud
//    }
//
//  RESPONSE:
//    Array of up to 5 project objects, ordered by match score.
// ================================================================

'use strict';

const express = require('express');
const router  = express.Router();

// ================================================================
//  PROJECT DATABASE
//  20 carefully curated project ideas covering all skill levels
//  and technology combinations.
// ================================================================
const PROJECT_DATABASE = [
  {
    id: 'ai-resume-screener',
    title: 'AI Resume Screening System',
    emoji: '🤖',
    description: 'NLP-powered system that parses resumes, extracts skills using named entity recognition, and ranks candidates by job description match score. Deploy as a REST API with a React dashboard.',
    longDescription: 'Build an end-to-end recruitment tool: upload a resume PDF, extract structured data (name, skills, education, experience) using spaCy NLP, then compare against a job description using TF-IDF cosine similarity. The candidate gets a scored report.',
    difficulty: 'advanced',
    requiredLangs: ['Python', 'JavaScript'],
    requiredTech:  ['Machine Learning', 'NLP', 'React', 'Flask'],
    domains: ['ai', 'web'],
    levels:  ['intermediate', 'advanced'],
    weight:  9,
    skills:  ['Python', 'spaCy', 'Flask', 'React', 'scikit-learn'],
    roadmap: [
      'Learn spaCy for NLP — named entity recognition',
      'Build a PDF parser with PyMuPDF or pdfplumber',
      'Implement TF-IDF vectorizer + cosine similarity scoring',
      'Create Flask REST API with /upload and /match endpoints',
      'Build React frontend with drag-and-drop file upload',
      'Deploy on Heroku or AWS EC2 with Docker'
    ]
  },
  {
    id: 'task-manager',
    title: 'Task Manager Web App',
    emoji: '✅',
    description: 'A full-featured task management app with categories, due dates, priority levels, and local storage persistence. Great beginner project that teaches core JavaScript and DOM manipulation.',
    longDescription: 'Build a Trello-inspired task board using vanilla JavaScript. Features: add/edit/delete tasks, drag-and-drop between columns (To Do, In Progress, Done), category tags, due date warnings, and local storage to persist data between sessions.',
    difficulty: 'beginner',
    requiredLangs: ['JavaScript', 'HTML/CSS'],
    requiredTech:  [],
    domains: ['web'],
    levels:  ['beginner'],
    weight:  7,
    skills:  ['HTML', 'CSS', 'JavaScript'],
    roadmap: [
      'Design the UI layout with HTML and CSS Grid',
      'Implement CRUD operations for tasks using vanilla JS',
      'Add drag-and-drop with HTML5 Drag API',
      'Persist data with localStorage',
      'Add due-date warnings and priority colour coding'
    ]
  },
  {
    id: 'weather-app',
    title: 'Weather Dashboard',
    emoji: '🌤️',
    description: 'Real-time weather app using the OpenWeatherMap API. Shows current conditions, a 5-day forecast, and an hourly chart. Beginner-friendly introduction to working with external APIs.',
    longDescription: 'Fetch live weather data for any city using the OpenWeatherMap free API. Display temperature, humidity, wind speed, and conditions. Plot the hourly temperature curve with Chart.js. Store recent searches in localStorage.',
    difficulty: 'beginner',
    requiredLangs: ['JavaScript'],
    requiredTech:  [],
    domains: ['web'],
    levels:  ['beginner'],
    weight:  6,
    skills:  ['HTML', 'CSS', 'JavaScript', 'REST APIs', 'Chart.js'],
    roadmap: [
      'Sign up for a free OpenWeatherMap API key',
      'Build the search bar and city input form',
      'Fetch current weather and parse the JSON response',
      'Display weather cards with icons and conditions',
      'Add a 5-day forecast using the forecast endpoint',
      'Plot hourly temperature with Chart.js'
    ]
  },
  {
    id: 'plant-disease-detector',
    title: 'Plant Disease Detection App',
    emoji: '🌿',
    description: 'Upload a leaf photo and get instant disease diagnosis using a CNN trained on 87,000 images. Achieves 96% accuracy on the PlantVillage dataset. Great intermediate ML project.',
    longDescription: 'Use transfer learning with MobileNetV2 on the PlantVillage dataset to classify 38 plant disease categories. Serve the model via a Flask API. Build a simple web frontend with drag-and-drop image upload showing the diagnosis and confidence score.',
    difficulty: 'intermediate',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning', 'TensorFlow'],
    domains: ['ai'],
    levels:  ['beginner', 'intermediate'],
    weight:  8,
    skills:  ['Python', 'TensorFlow', 'Keras', 'Flask', 'Transfer Learning'],
    roadmap: [
      'Download PlantVillage dataset from Kaggle',
      'Build CNN using MobileNetV2 transfer learning',
      'Train and evaluate — target 95%+ accuracy',
      'Export model to SavedModel format',
      'Build Flask API with /predict endpoint',
      'Create image upload frontend with result display'
    ]
  },
  {
    id: 'stock-price-predictor',
    title: 'Stock Price Predictor',
    emoji: '📈',
    description: 'LSTM neural network trained on 10 years of historical data to forecast stock prices. Integrates live market data via Yahoo Finance API. Visualised with interactive Plotly charts.',
    longDescription: 'Use yfinance to download historical OHLCV data. Preprocess with min-max normalisation. Train an LSTM model in TensorFlow to predict the next N days of closing prices. Display predictions vs actuals on an interactive chart.',
    difficulty: 'advanced',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning', 'TensorFlow'],
    domains: ['ai', 'data'],
    levels:  ['intermediate', 'advanced'],
    weight:  8,
    skills:  ['Python', 'TensorFlow', 'LSTM', 'Pandas', 'Plotly'],
    roadmap: [
      'Download historical data with yfinance library',
      'Preprocess: normalise prices, create sliding windows',
      'Build and train LSTM model in TensorFlow/Keras',
      'Evaluate with RMSE on the test set',
      'Build interactive Plotly chart showing predictions',
      'Deploy as a Streamlit dashboard'
    ]
  },
  {
    id: 'ecommerce-platform',
    title: 'E-Commerce Platform',
    emoji: '🛒',
    description: 'Full-stack marketplace with Stripe payment integration, inventory management, product search, and a seller dashboard. Covers React frontend + Node.js backend + MongoDB database.',
    longDescription: 'Build a complete online store: product listings with images, shopping cart, user authentication with JWT, checkout with Stripe test payments, order history, and a seller dashboard to manage listings. Covers the full MERN stack.',
    difficulty: 'intermediate',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['React', 'Node.js', 'MongoDB'],
    domains: ['web'],
    levels:  ['intermediate', 'advanced'],
    weight:  8,
    skills:  ['React', 'Node.js', 'Express', 'MongoDB', 'Stripe', 'JWT'],
    roadmap: [
      'Set up Express API with MongoDB (Mongoose)',
      'Implement JWT authentication (register/login)',
      'Build product CRUD endpoints',
      'Create React frontend with cart context',
      'Integrate Stripe test payments',
      'Build seller dashboard with analytics'
    ]
  },
  {
    id: 'fake-news-detector',
    title: 'Fake News Detection System',
    emoji: '📰',
    description: 'NLP classifier that detects misinformation in news articles using BERT fine-tuning. Includes a browser extension and web UI for real-time article checking.',
    longDescription: 'Fine-tune a DistilBERT model on the LIAR dataset to classify news articles as real or fake. Serve via Flask API. Build a Chrome extension that adds a "Check this article" button on any news page and shows the confidence score inline.',
    difficulty: 'advanced',
    requiredLangs: ['Python', 'JavaScript'],
    requiredTech:  ['Machine Learning', 'NLP'],
    domains: ['ai', 'security'],
    levels:  ['intermediate', 'advanced'],
    weight:  8,
    skills:  ['Python', 'PyTorch', 'HuggingFace Transformers', 'Flask', 'Chrome Extensions'],
    roadmap: [
      'Download LIAR or ISOT fake news dataset',
      'Fine-tune DistilBERT with HuggingFace Transformers',
      'Evaluate model with F1 score on test set',
      'Build Flask API that accepts article text or URL',
      'Create Chrome extension with content script',
      'Display confidence score as badge on the page'
    ]
  },
  {
    id: 'expense-tracker',
    title: 'Expense Tracker App',
    emoji: '💰',
    description: 'Personal finance app with spending categories, monthly budget tracking, beautiful pie charts, and receipt scanning via OCR. React Native or web version.',
    longDescription: 'Track income and expenses across categories. Set monthly budgets per category and get alerts when you approach the limit. Visualise spending with Chart.js doughnut charts. Add a receipt scanner using Tesseract.js OCR to auto-fill amounts.',
    difficulty: 'beginner',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['React'],
    domains: ['web', 'mobile'],
    levels:  ['beginner', 'intermediate'],
    weight:  7,
    skills:  ['React', 'Chart.js', 'localStorage', 'CSS'],
    roadmap: [
      'Design data model: transactions, categories, budgets',
      'Build transaction entry form with category picker',
      'Store data in localStorage or IndexedDB',
      'Create Chart.js pie chart for spending breakdown',
      'Add monthly budget limits with visual progress bars',
      'Implement Tesseract.js OCR for receipt scanning'
    ]
  },
  {
    id: 'chat-app',
    title: 'Real-Time Chat Application',
    emoji: '💬',
    description: 'Multi-room chat app with Socket.IO for real-time messaging, user authentication, message history, and emoji reactions. Teaches WebSockets and real-time systems.',
    longDescription: 'Build a Discord-like chat app: users create accounts, join rooms, send messages that appear instantly via Socket.IO, react with emojis, see who is online, and view message history stored in MongoDB.',
    difficulty: 'intermediate',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['Node.js', 'React'],
    domains: ['web'],
    levels:  ['intermediate'],
    weight:  7,
    skills:  ['Node.js', 'Socket.IO', 'React', 'MongoDB', 'JWT'],
    roadmap: [
      'Set up Node.js server with Socket.IO',
      'Implement room management (create, join, leave)',
      'Store messages in MongoDB with timestamps',
      'Build React chat UI with auto-scroll',
      'Add emoji picker and message reactions',
      'Show real-time online user list'
    ]
  },
  {
    id: 'portfolio-cms',
    title: 'Portfolio Website with CMS',
    emoji: '🌐',
    description: 'Dynamic portfolio with an admin dashboard to manage projects, a blog with Markdown support, contact form with email, and SEO optimisation. The perfect starter project.',
    longDescription: 'Build a portfolio like this one! Static HTML/CSS frontend with a Node.js admin panel. Edit project cards, write blog posts in Markdown, receive contact form messages by email, and add a visitor counter.',
    difficulty: 'beginner',
    requiredLangs: ['JavaScript', 'HTML/CSS'],
    requiredTech:  ['Node.js'],
    domains: ['web'],
    levels:  ['beginner'],
    weight:  6,
    skills:  ['HTML', 'CSS', 'JavaScript', 'Node.js', 'Express'],
    roadmap: [
      'Build static pages: Home, About, Projects, Contact',
      'Add smooth scroll animations with IntersectionObserver',
      'Create Node.js Express backend for contact form',
      'Store contact messages in a JSON file',
      'Add Markdown blog with marked.js library',
      'Deploy on Vercel or Netlify with custom domain'
    ]
  },
  {
    id: 'music-recommender',
    title: 'Music Recommendation System',
    emoji: '🎵',
    description: 'Spotify-like recommendation engine that suggests songs based on listening history (collaborative filtering) and audio features like tempo and energy (content-based).',
    longDescription: 'Use the Spotify API to fetch audio features (danceability, energy, tempo, valence). Implement collaborative filtering with SVD matrix factorisation and content-based filtering with cosine similarity. Combine them in a hybrid model.',
    difficulty: 'intermediate',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning'],
    domains: ['ai', 'data'],
    levels:  ['beginner', 'intermediate'],
    weight:  7,
    skills:  ['Python', 'Pandas', 'scikit-learn', 'Spotipy', 'Flask'],
    roadmap: [
      'Set up Spotify API credentials with Spotipy',
      'Fetch audio features for 1000+ tracks',
      'Implement collaborative filtering with SVD',
      'Build content-based filter on audio feature vectors',
      'Combine into a hybrid model',
      'Build Flask web app for demo'
    ]
  },
  {
    id: 'network-ids',
    title: 'Network Intrusion Detection System',
    emoji: '🔐',
    description: 'ML-powered IDS that monitors network traffic and flags anomalous packets. Trained on the NSL-KDD dataset using Random Forest and XGBoost with 96% detection rate.',
    longDescription: 'Download the NSL-KDD dataset, engineer features, and train a Random Forest classifier to detect DoS, Probe, R2L, and U2R attack categories. Build a live packet capture script with Scapy and a dashboard showing real-time alerts.',
    difficulty: 'advanced',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning'],
    domains: ['ai', 'security'],
    levels:  ['intermediate', 'advanced'],
    weight:  7,
    skills:  ['Python', 'scikit-learn', 'XGBoost', 'Pandas', 'Scapy'],
    roadmap: [
      'Download and preprocess NSL-KDD dataset',
      'EDA — understand attack categories and features',
      'Train Random Forest and XGBoost classifiers',
      'Evaluate with precision, recall, F1 per attack type',
      'Implement live packet capture with Scapy',
      'Build real-time alert dashboard'
    ]
  },
  {
    id: 'sentiment-analyzer',
    title: 'Social Media Sentiment Analyser',
    emoji: '😊',
    description: 'Real-time sentiment analysis of tweets or Reddit posts using VADER and BERT. Visualises positive/negative/neutral trends over time with interactive charts.',
    longDescription: 'Scrape tweets with Tweepy or Reddit posts with PRAW. Analyse sentiment with VADER (fast, rule-based) and BERT (accurate, ML-based). Store results in SQLite. Show a live dashboard with trend lines and word clouds.',
    difficulty: 'intermediate',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning', 'NLP'],
    domains: ['ai', 'data'],
    levels:  ['intermediate'],
    weight:  7,
    skills:  ['Python', 'NLTK', 'Transformers', 'Plotly', 'SQLite'],
    roadmap: [
      'Set up Twitter API v2 or Reddit PRAW credentials',
      'Implement VADER for fast baseline sentiment',
      'Fine-tune DistilBERT for better accuracy',
      'Store results in SQLite with timestamps',
      'Build Plotly Dash dashboard with trend charts',
      'Add word cloud generation with wordcloud library'
    ]
  },
  {
    id: 'cloud-storage',
    title: 'Cloud File Storage System',
    emoji: '☁️',
    description: 'AWS S3-backed file storage with drag-and-drop upload, folder organisation, shareable links with expiry, and usage analytics — like a mini Google Drive.',
    longDescription: 'Use AWS S3 for object storage. Build a Node.js backend with the AWS SDK for file operations. JWT-authenticated React frontend with drag-and-drop upload (progress bar), folder tree view, sharing with time-limited signed URLs, and a usage dashboard.',
    difficulty: 'intermediate',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['Node.js', 'React'],
    domains: ['cloud', 'web'],
    levels:  ['intermediate', 'advanced'],
    weight:  7,
    skills:  ['Node.js', 'React', 'AWS S3', 'JWT', 'PostgreSQL'],
    roadmap: [
      'Set up AWS S3 bucket with IAM roles',
      'Build Node.js backend with S3 SDK operations',
      'Implement JWT authentication and user accounts',
      'Create React drag-and-drop upload with progress',
      'Add shareable links with signed URLs and expiry',
      'Build analytics dashboard: storage used, file counts'
    ]
  },
  {
    id: 'house-price-predictor',
    title: 'House Price Prediction Web App',
    emoji: '🏠',
    description: 'Regression model trained on real estate data to predict house prices. Users enter property details and get an instant estimate with confidence interval and feature importance.',
    longDescription: 'Download the Ames Housing dataset from Kaggle. Perform EDA and feature engineering. Train Ridge, Lasso, and XGBoost regressors. Build a Flask web app where users input property details and see the predicted price with a SHAP explanation chart.',
    difficulty: 'beginner',
    requiredLangs: ['Python'],
    requiredTech:  ['Machine Learning'],
    domains: ['ai', 'data'],
    levels:  ['beginner'],
    weight:  6,
    skills:  ['Python', 'scikit-learn', 'Pandas', 'Flask', 'SHAP'],
    roadmap: [
      'Download Ames Housing dataset from Kaggle',
      'EDA and feature engineering — handle nulls, encode',
      'Train XGBoost regressor, cross-validate',
      'Add SHAP for feature importance explanation',
      'Build Flask form: users enter property details',
      'Show predicted price + confidence interval'
    ]
  },
  {
    id: 'quiz-app',
    title: 'Interactive Quiz Platform',
    emoji: '❓',
    description: 'A full-stack quiz application with timed rounds, leaderboards, multiple question types, admin panel to create quizzes, and user accounts. Great beginner to intermediate project.',
    longDescription: 'Build a Kahoot-like quiz platform. Admin creates quizzes with MCQ, true/false, and image questions. Players join with a room code, answer in real-time (with a timer), and see results on a live leaderboard after each question.',
    difficulty: 'beginner',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['Node.js', 'React'],
    domains: ['web'],
    levels:  ['beginner', 'intermediate'],
    weight:  7,
    skills:  ['React', 'Node.js', 'Socket.IO', 'MongoDB'],
    roadmap: [
      'Design quiz and question data models in MongoDB',
      'Build admin panel to create/edit quizzes',
      'Implement room system with unique join codes',
      'Add Socket.IO for real-time score updates',
      'Build animated results screen with confetti',
      'Add a global leaderboard with all-time high scores'
    ]
  },
  {
    id: 'multiplayer-game',
    title: 'Multiplayer Browser Game',
    emoji: '🎮',
    description: 'Real-time multiplayer game (snake, chess, or trivia) using Socket.IO. Includes player lobbies, in-game chat, and a leaderboard stored in Redis.',
    longDescription: 'Pick a game (snake battles is classic). Build game logic in vanilla JavaScript on an HTML Canvas. Node.js + Socket.IO server handles game state synchronisation between players in real time. Add a lobby, chat, and Redis sorted set for a global leaderboard.',
    difficulty: 'intermediate',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['Node.js'],
    domains: ['web'],
    levels:  ['intermediate'],
    weight:  7,
    skills:  ['JavaScript', 'Node.js', 'Socket.IO', 'HTML Canvas', 'Redis'],
    roadmap: [
      'Build game logic (snake or chess) with Canvas 2D',
      'Set up Socket.IO for real-time game state sync',
      'Implement lobby system with room codes',
      'Add in-game chat with emoji support',
      'Store leaderboard in Redis sorted sets',
      'Add spectator mode for finished players'
    ]
  },
  {
    id: 'iot-dashboard',
    title: 'IoT Smart Home Dashboard',
    emoji: '📡',
    description: 'Raspberry Pi-based smart home system with temperature, humidity, and motion sensors. Real-time dashboard via MQTT, historical charts, and Telegram alerts.',
    longDescription: 'Connect a DHT22 sensor to Raspberry Pi. Python script reads values every 30 seconds and publishes to an MQTT broker. Node.js subscriber stores data in MongoDB time-series. React dashboard shows live gauges and 24-hour history. Telegram bot sends alerts when thresholds are exceeded.',
    difficulty: 'advanced',
    requiredLangs: ['Python', 'JavaScript'],
    requiredTech:  ['Node.js', 'MongoDB'],
    domains: ['iot', 'web'],
    levels:  ['intermediate', 'advanced'],
    weight:  6,
    skills:  ['Python', 'MQTT', 'Node.js', 'React', 'MongoDB', 'Raspberry Pi'],
    roadmap: [
      'Set up Raspberry Pi with DHT22 sensor',
      'Python script: read sensor → publish via MQTT',
      'Node.js MQTT subscriber → store in MongoDB',
      'React dashboard with real-time Chart.js gauges',
      'Add threshold-based Telegram bot alerts',
      'Build historical view with date range selector'
    ]
  },
  {
    id: 'email-spam-classifier',
    title: 'Email Spam Classifier',
    emoji: '📧',
    description: 'Naive Bayes + BERT ensemble classifier for spam detection with 99.1% accuracy on the Enron dataset. Includes a Flask API and a Gmail browser extension.',
    longDescription: 'Train a Multinomial Naive Bayes classifier on the Enron email dataset as a fast baseline. Then fine-tune DistilBERT for higher accuracy. Build a Flask prediction API. Create a Gmail Chrome extension that adds a spam confidence badge to each email.',
    difficulty: 'intermediate',
    requiredLangs: ['Python', 'JavaScript'],
    requiredTech:  ['Machine Learning', 'NLP'],
    domains: ['ai'],
    levels:  ['beginner', 'intermediate'],
    weight:  6,
    skills:  ['Python', 'scikit-learn', 'NLTK', 'Flask', 'Chrome Extension API'],
    roadmap: [
      'Download Enron email dataset from Kaggle',
      'Preprocess emails: tokenise, remove stopwords',
      'Train Naive Bayes baseline — evaluate accuracy',
      'Fine-tune DistilBERT for improved results',
      'Build Flask REST API for classification',
      'Create Chrome extension for Gmail'
    ]
  },
  {
    id: 'self-driving-sim',
    title: 'Self-Driving Car Simulation',
    emoji: '🚗',
    description: 'Train a neural network to drive a simulated 2D car using a genetic algorithm and NEAT. Browser-based with real-time visualisation of the neural network activations.',
    longDescription: 'Build a 2D top-down car simulation with HTML Canvas. Cars have ray-cast sensor beams to detect track boundaries. A neural network controls steering and acceleration. NEAT (NeuroEvolution of Augmenting Topologies) evolves the network across generations. Watch brains learn to drive in real time.',
    difficulty: 'advanced',
    requiredLangs: ['JavaScript'],
    requiredTech:  ['Machine Learning'],
    domains: ['ai'],
    levels:  ['advanced'],
    weight:  8,
    skills:  ['JavaScript', 'HTML Canvas', 'Neural Networks', 'Genetic Algorithms'],
    roadmap: [
      'Build 2D car simulation with Canvas 2D API',
      'Implement ray-cast sensor beams for obstacle detection',
      'Build neural network from scratch (no libraries)',
      'Code genetic algorithm: selection, crossover, mutation',
      'Evolve population across 50+ generations',
      'Visualise neural network activations in real time'
    ]
  }
];

// ================================================================
//  SCORING FUNCTION
//  Returns a match score 0–100 for a project against the user input
// ================================================================
function scoreProject(project, skills, level, domain) {
  let score    = 0;
  let maxScore = 0;

  // Normalise skills to lowercase for comparison
  const skillsLower = skills.map(s => s.toLowerCase().trim());

  // ── Language match: +3 per matching required language ──────
  for (const reqLang of project.requiredLangs) {
    maxScore += 3;
    if (skillsLower.some(s => s.includes(reqLang.toLowerCase()) || reqLang.toLowerCase().includes(s))) {
      score += 3;
    }
  }

  // ── Tech match: +4 per matching required technology ────────
  for (const reqTech of project.requiredTech) {
    maxScore += 4;
    if (skillsLower.some(s => s.includes(reqTech.toLowerCase()) || reqTech.toLowerCase().includes(s))) {
      score += 4;
    }
  }

  // ── Domain match: +5 if user's chosen domain matches ───────
  maxScore += 5;
  if (!domain || project.domains.includes(domain)) {
    score += 5;
  }

  // ── Experience level match: +3 if level is appropriate ─────
  maxScore += 3;
  const levelLower = (level || '').toLowerCase();
  if (!level || project.levels.includes(levelLower)) {
    score += 3;
  }

  // ── Base weight (project quality/impact bonus) ─────────────
  // Weight is 5–9, normalised to 0–10 range
  maxScore += 10;
  score    += project.weight;

  // Convert to percentage
  return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
}

// ================================================================
//  POST /api/recommend
//  Main route handler
// ================================================================
router.post('/', (req, res) => {

  // ── 1. Extract and validate input ──────────────────────────
  const { skills = [], level, domain } = req.body;

  // skills can be sent as an array or as a comma-separated string
  let parsedSkills = Array.isArray(skills)
    ? skills
    : String(skills).split(',').map(s => s.trim()).filter(Boolean);

  if (parsedSkills.length === 0) {
    return res.status(400).json({
      error: 'At least one skill is required',
      tip:   'Send { "skills": ["Python", "React"], "level": "beginner" }'
    });
  }

  const validLevels = ['beginner', 'intermediate', 'advanced'];
  const cleanLevel  = (level || '').toLowerCase().trim();

  if (cleanLevel && !validLevels.includes(cleanLevel)) {
    return res.status(400).json({
      error: `Invalid level: "${level}"`,
      tip:   `Use one of: ${validLevels.join(', ')}`
    });
  }

  const cleanDomain = (domain || '').toLowerCase().trim();

  console.log(`  → Recommending for skills: [${parsedSkills.join(', ')}] | level: ${cleanLevel || 'any'} | domain: ${cleanDomain || 'any'}`);

  // ── 2. Score every project ──────────────────────────────────
  const scored = PROJECT_DATABASE.map(project => ({
    ...project,
    matchScore: scoreProject(project, parsedSkills, cleanLevel, cleanDomain)
  }));

  // ── 3. Sort by score descending, take top 5 ─────────────────
  scored.sort((a, b) => b.matchScore - a.matchScore);
  const top5 = scored.slice(0, 5);

  // ── 4. Format the response ───────────────────────────────────
  const results = top5.map((proj, index) => ({
    rank:        index + 1,
    id:          proj.id,
    title:       proj.title,
    emoji:       proj.emoji,
    description: proj.description,
    difficulty:  proj.difficulty,
    matchScore:  proj.matchScore,       // 0–100 percentage
    skills:      proj.skills,           // what you need
    domains:     proj.domains,
    roadmap:     proj.roadmap           // step-by-step guide
  }));

  // ── 5. Send response ─────────────────────────────────────────
  return res.json({
    count:       results.length,
    inputSkills: parsedSkills,
    level:       cleanLevel || 'any',
    domain:      cleanDomain || 'any',
    results:     results
  });
});

// ── GET /api/recommend — returns the full project list ─────────
// Useful for the frontend to show all available projects
router.get('/', (req, res) => {
  const projects = PROJECT_DATABASE.map(p => ({
    id:          p.id,
    title:       p.title,
    emoji:       p.emoji,
    description: p.description,
    difficulty:  p.difficulty,
    domains:     p.domains,
    levels:      p.levels,
    skills:      p.skills
  }));

  res.json({
    count:    projects.length,
    projects: projects
  });
});

module.exports = router;
