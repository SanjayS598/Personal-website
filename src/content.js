export const profile = {
  name: 'Sanjay Shankar',
  email: 'sanjays@vt.edu',
  github: 'https://github.com/SanjayS598',
  linkedin: 'https://www.linkedin.com/in/sanjay598/',
  roles: ['AI Engineer', 'Virginia Tech Computer Science Alumni'],
  biography: [
    'I’m from Dayton, Ohio, and graduated from Virginia Tech with a B.S. in computer science and economics (GPA 4.0). I co-founded Clonin, where I lead the development of real-time AI agents that can participate in meetings on someone’s behalf.',
    'During two internships at Lockheed Martin, I built AI tools that helped engineering teams work with their code, documents, and data. At Virginia Tech’s Hume Center and the Air Force Research Laboratory, I built simulations to study autonomous systems and test ideas in virtual environments.',
    'My side projects include a computer vision system for tennis line calls, an on-device messaging agent, and an AI tool that helps instructors understand classroom discussions.',
  ],
}

export const experience = [
  {
    id: 'clonin',
    company: 'Clonin', role: 'Co-Founder & CEO',
    dates: 'Jul 2026 – Present', location: 'Chantilly, VA',
    highlights: [
      'Co-founded Clonin and led product strategy and engineering from prototype to beta for personalized AI agents that can attend and participate in virtual meetings.',
      'Built a real-time architecture that combines streaming speech, LLM reasoning, voice cloning, and video avatars. Designed fine-tuning approaches to help agents determine when to listen and when to contribute.',
    ],
  },
  {
    id: 'lockheed',
    company: 'Lockheed Martin', role: 'AI/ML Software Developer Intern',
    dates: 'May–Aug 2025 & 2026', location: 'Camden, NJ and Manassas, VA',
    highlights: [
      'Built and deployed 5+ Model Context Protocol (MCP) servers with Python, FastMCP, SQL, and REST APIs, connecting LLM agents to enterprise databases, documentation, analytics platforms, and APIs.',
      'Deployed 5+ containerized AI services with Docker and Kubernetes, bringing MCP and agent prototypes into team-wide use and automating recurring Operations Analysis workflows.',
      'Cut manual implementation time by 40% with LLM code-generation workflows using LangChain, OpenAI APIs, vector search, and prompt chaining.',
      'Reduced manual documentation search effort by 80% by building FAISS-based retrieval over 1,000+ engineering documents and generating responses with retrieved context.',
    ],
  },
  {
    id: 'hume',
    company: 'Hume Center for National Security and Technology', role: 'Undergraduate Research Assistant',
    dates: 'Aug 2024 – May 2026', location: 'Blacksburg, VA',
    highlights: [
      'Built a modular Python simulation testbed using Entity–Component–System architecture, real-time 3D visualization, and 10+ research scenarios.',
      'Integrated real-world sensor and flight data to evaluate autonomous decision-making and coordination across 30+ simulated entities.',
    ],
  },
  {
    id: 'afrl',
    company: 'Air Force Research Laboratory', role: 'Software Engineering Intern',
    dates: 'Jun 2022 – Aug 2024', location: 'Dayton, OH',
    highlights: [
      'Built Unreal Engine and C++ simulations for aerial refueling, lunar exploration, and optical safety research.',
      'Delivered a virtual refueling rehearsal environment to the Air Force Life Cycle Management Center and collaborated with NASA researchers on Lunar South Pole terrain and lighting for Artemis III.',
    ],
  },
]

export const presentations = [
  { event: 'Virginia Tech Undergraduate Research Symposium', year: '2026', title: 'AI Course Discussion Analyzer' },
  { event: 'Virginia Tech AI Teaching Symposium', year: '2026', title: 'AI-Supported Canvas Discussions: Scaling Feedback and Engagement' },
  { event: '12th Annual Hume Center National Security Colloquium', year: '2025', title: 'Night’s Watch: Virtual Environment for Counter-UAS' },
  { event: 'AFRL Summer Showcase', year: '2024', title: 'Aerial Refueling Simulation' },
  { event: 'AFRL Summer Showcase', year: '2023', title: 'GLIMMER: VR Simulation of the Lunar South Pole' },
  { event: 'AFRL Summer Showcase', year: '2022', title: 'Laser Eye Protection Simulation' },
]

export const projectCategories = ['All projects', 'AI & ML', 'Agents', 'Web tools', 'Simulation']

export const projects = [
  {
    id: 'commerce', category: 'Agents', title: 'Autonomous Agent-to-Agent Commerce Platform',
    dates: 'Dec 2026', status: 'In development',
    summary: 'A commerce platform where AI agents can discover products, match buyers and sellers, and negotiate transactions.',
    highlights: [
      'Designing personalized agents that can find products and counterparties, negotiate prices, and coordinate purchases, sales, and trades.',
      'Developing a model-agnostic network for persistent purchase requests, automated offer matching, bidding, multi-party negotiation, and configurable approvals.',
    ],
    stack: ['Python', 'Next.js', 'FastAPI', 'MCP', 'PostgreSQL'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/agent2agent-online-commerce-platform' },
  },
  {
    id: 'tennis', category: 'AI & ML',
    title: 'AI Tennis Tracking and Analysis System', dates: 'Nov 2026',
    summary: 'Tracks the ball, reads the court, and sends confidence-aware line calls to an iPhone or Apple Watch.',
    highlights: [
      'Combined TrackNet, Kalman filtering, and court homography to reconstruct ball trajectories and detect bounces from match footage.',
      'Built stroke analysis with MediaPipe pose estimation and a CNN-BiGRU classifier, plus real-time WebSocket notifications.',
    ],
    stack: ['Python', 'PyTorch', 'OpenCV', 'MediaPipe', 'Swift', 'Docker'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/ai-tennis-tracking-analysis' },
  },
  {
    id: 'imessage', category: 'Agents',
    title: 'Fine-Tuned iMessage Automation Agent', dates: 'Oct 2026',
    summary: 'An on-device agent that drafts replies in a learned writing style and can selectively respond.',
    highlights: [
      'Fine-tuned a quantized Qwen2.5 model with LoRA and Apple MLX on Apple Silicon using locally extracted iMessage conversations.',
      'Added conversation context and semantic validation, with inference running locally.',
    ],
    stack: ['Python', 'PyTorch', 'LoRA', 'JavaScript', 'MLX'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/fine-tuned-automated-imessaging' },
  },
  {
    id: 'course-discussion', category: 'AI & ML',
    title: 'AI Course Discussion Analyzer', dates: 'Jan – Apr 2026',
    summary: 'A Canvas tool used by more than 2,000 Virginia Tech students that helps instructors understand how class discussions are going.',
    highlights: [
      'Worked with Virginia Tech faculty to build a Canvas LTI tool that identifies participation patterns, common misconceptions, and rubric-aligned teaching insights.',
      'Built a real-time Socratic writing coach that gives rubric-aligned feedback while keeping students in charge of their own writing.',
    ],
    stack: ['Python', 'REST APIs', 'Canvas LTI', 'Prompt engineering'],
  },
  {
    id: 'xray', category: 'AI & ML',
    title: 'Chest X-Ray Triage Scheduler', dates: 'Jan – Mar 2026',
    summary: 'A research prototype that tests how reinforcement learning could prioritize radiology cases and balance wait times.',
    highlights: [
      'Used pretrained DenseNet-121 and NIH chest X-ray embeddings to estimate abnormality by comparing images against a healthy reference.',
      'Evaluated a PPO scheduler against first-in-first-out, severity-first, and random scheduling policies.',
    ],
    stack: ['Python', 'PyTorch', 'Gymnasium', 'Stable-Baselines3'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/CXR-Triage-Scheduler' },
  },
  {
    id: 'privacy', category: 'Web tools',
    title: 'URL Privacy Footprint Explorer', dates: 'Jan 2026',
    summary: 'Shows what a website shares with third parties, with an interactive network graph and exportable reports.',
    highlights: [
      'Used Playwright to reveal tracking and fingerprinting across 50+ domains per scan.',
      'Built an interactive dashboard with network analysis, baseline comparison, and regression tracking to show how third-party behavior changes over time.',
    ],
    stack: ['TypeScript', 'Next.js', 'Python', 'FastAPI', 'Celery', 'PostgreSQL', 'Docker'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/URL-Privacy-Footprint-Explorer' },
  },
  {
    id: 'safe-routes', category: 'Web tools',
    title: 'Safe Travel Route Calculator', dates: 'Sep 2024',
    summary: 'A map-based route planner that incorporates crime data into directions across Los Angeles.',
    highlights: [
      'Used K-means to identify higher-risk areas from 800,000+ Los Angeles crime records, with 91% clustering accuracy.',
      'Integrated Google Maps in a Flask application. Generated routes scored 35% higher on average on the project’s safety measure compared with baseline paths.',
    ],
    stack: ['Python', 'Flask', 'Google Maps API', 'HTML', 'CSS', 'JavaScript'],
    link: { label: 'Devpost project', url: 'https://devpost.com/software/street-smart-bdalnv' },
  },
  {
    id: 'refueling', category: 'Simulation',
    title: 'Aerial Refueling Simulation', dates: 'Jun – Aug 2024',
    summary: 'An Unreal Engine 5 training environment for Boeing KC-46 and KC-135 aerial refueling procedures.',
    highlights: [
      'Built a high-fidelity virtual environment with Unreal Engine 5 and Blender that reduced pilot training costs by 35%.',
      'Delivered the simulation to the Air Force Life Cycle Management Center for scalable mission rehearsal.',
    ],
    stack: ['Unreal Engine 5', 'Blender', 'C++'],
  },
  {
    id: 'covid', category: 'AI & ML',
    title: 'COVID-19 Mortality Analyzer', dates: 'Jun – Jul 2024',
    summary: 'A research model and web interface for estimating mortality risk from symptom inputs.',
    highlights: [
      'Analyzed 100,000+ patient records with a Python model that achieved 95% accuracy on the project’s evaluation data.',
      'Built a Flask interface that displayed predictions based on visitor inputs.',
    ],
    stack: ['Python', 'Flask', 'HTML', 'CSS', 'JavaScript'],
    link: { label: 'GitHub repository', url: 'https://github.com/SanjayS598/COVID-19ResultPredictor-' },
  },
  {
    id: 'credit', category: 'AI & ML',
    title: 'Machine Learning Credit Score Analyzer', dates: 'Mar 2024',
    summary: 'A web application that estimates credit scores without collecting Social Security numbers or affecting credit limits.',
    highlights: [
      'Tuned a scikit-learn support vector machine to achieve 94% accuracy on a dataset of 1,000+ financial records.',
      'Deployed real-time predictions through a Flask application backed by REST APIs.',
    ],
    stack: ['Python', 'Flask', 'Scikit-learn', 'HTML', 'CSS', 'JavaScript'],
    link: { label: 'Devpost project', url: 'https://devpost.com/software/eduscore' },
  },
  {
    id: 'lunar', category: 'Simulation',
    title: 'VR Simulation of the Lunar South Pole', dates: 'Jun – Aug 2023',
    summary: 'A virtual lunar terrain and lighting environment built to support Artemis III preparation.',
    highlights: [
      'Modeled terrain and lighting in Unreal Engine 5, reducing astronaut training costs by 20%.',
      'Worked with NASA researchers to simulate geospatial data and environmental conditions for mission planning.',
    ],
    stack: ['Unreal Engine 5', 'C++'],
    link: { label: 'GRILL project page', url: 'https://www.gamingresearchintegrationforlearninglab.com/projects/aerospace-sims/glimmer' },
  },
  {
    id: 'optical-safety', category: 'Simulation',
    title: 'Laser Eye Protection Simulation', dates: '',
    summary: 'An interactive optical safety training simulation with desktop and virtual reality modes.',
    highlights: [
      'Used eye tracking to model how protective eyewear affects what someone sees in a simulated environment.',
    ],
    stack: ['Unreal Engine 4', 'C++', 'Virtual reality'],
    link: { label: 'Project page', url: 'https://www.gamingresearchintegrationforlearninglab.com/projects/cognitive-sims/laser-eye-protection' },
  },
]
