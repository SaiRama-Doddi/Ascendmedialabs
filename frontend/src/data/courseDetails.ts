export interface CourseModule {
  title: string;
  weeks: string;
  topics: string[];
}

export interface CourseDetail {
  tagline: string;
  overview: string;
  audience: string[];
  prerequisites: string[];
  outcomes: string[];
  modules: CourseModule[];
  projects: { title: string; desc: string }[];
  tools: string[];
  careers: string[];
  faqs: { q: string; a: string }[];
}

export const COURSE_DETAILS: Record<string, CourseDetail> = {
  'frontend-web': {
    tagline: 'Build fast, beautiful, responsive websites and web apps that look great on every screen.',
    overview:
      'Start from zero and learn how modern websites are built. You will move from semantic HTML and CSS layouts to JavaScript and React 19, and finish by deploying real projects you can show employers and clients.',
    audience: ['Students and fresh graduates starting a tech career', 'Beginners who want to become frontend or React developers', 'Designers who want to turn their designs into working websites'],
    prerequisites: ['No prior coding experience needed', 'A laptop with internet and basic computer skills'],
    outcomes: [
      'Write clean, semantic and SEO-friendly HTML5',
      'Build responsive layouts with Flexbox, Grid and Tailwind CSS',
      'Use modern ES6+ JavaScript and consume REST APIs',
      'Create interactive apps with React 19 hooks and routing',
      'Manage code with Git and GitHub like a professional team',
      'Deploy live websites on Vercel or Netlify',
    ],
    modules: [
      { title: 'Web foundations', weeks: 'Weeks 1–3', topics: ['HTML5 semantic elements and forms', 'SEO and accessibility basics', 'CSS3 box model, Flexbox and Grid', 'Responsive design and animations'] },
      { title: 'JavaScript essentials', weeks: 'Weeks 4–6', topics: ['ES6+ syntax, functions and arrays', 'DOM manipulation and events', 'Promises, async/await and fetch', 'Working with REST APIs'] },
      { title: 'React 19', weeks: 'Weeks 7–9', topics: ['Components, props and JSX', 'Hooks: useState, useEffect and more', 'State management and context', 'Routing and forms'] },
      { title: 'Styling, deployment and portfolio', weeks: 'Weeks 10–12', topics: ['Tailwind CSS design workflow', 'Git, GitHub and collaboration', 'Deploying to Vercel and Netlify', 'Portfolio website and interview prep'] },
    ],
    projects: [
      { title: 'Responsive business website', desc: 'A multi-section landing page with a mobile-first layout, forms and smooth animations.' },
      { title: 'API-powered web app', desc: 'A weather or movie explorer that fetches live data and handles loading and errors.' },
      { title: 'React portfolio / store UI', desc: 'A complete React project with routing, reusable components and a live deployment.' },
    ],
    tools: ['HTML5', 'CSS3', 'JavaScript', 'React 19', 'Tailwind CSS', 'Git', 'GitHub', 'VS Code', 'Vercel'],
    careers: ['Frontend Developer', 'React Developer', 'UI Developer', 'Junior Web Developer'],
    faqs: [
      { q: 'Is this course suitable for complete beginners?', a: 'Yes. The course starts from the basics of HTML and builds up step by step, so no prior coding experience is required.' },
      { q: 'Will I build projects for my portfolio?', a: 'Yes. You will build and deploy several projects and create a portfolio website to share with recruiters.' },
    ],
  },

  'backend-web': {
    tagline: 'Design and build secure, scalable servers and APIs that power real applications.',
    overview:
      'Learn how the back end of the web works. You will build REST APIs with Node.js and Express, secure them with JWT authentication, test them with Postman and deploy them to the cloud.',
    audience: ['Frontend developers who want to become full-stack', 'Students who know basic JavaScript', 'Developers moving into backend and API roles'],
    prerequisites: ['Basic JavaScript knowledge', 'Familiarity with how websites work'],
    outcomes: [
      'Understand the Node.js runtime and event loop',
      'Build RESTful APIs with Express',
      'Implement secure JWT-based authentication',
      'Use middleware, CORS and structured error handling',
      'Test and document APIs with Postman',
      'Deploy backend servers to Render, Heroku or AWS EC2',
    ],
    modules: [
      { title: 'Node.js foundations', weeks: 'Weeks 1–3', topics: ['Event loop and async patterns', 'Modules, npm and the file system', 'Streams and buffers', 'Environment configuration'] },
      { title: 'Express and REST APIs', weeks: 'Weeks 4–6', topics: ['Routing and controllers', 'RESTful API design', 'Request validation', 'Database integration'] },
      { title: 'Authentication and security', weeks: 'Weeks 7–9', topics: ['JWT and secure user authentication', 'Password hashing', 'Middleware, CORS and error handling', 'Rate limiting and best practices'] },
      { title: 'Testing and deployment', weeks: 'Weeks 10–12', topics: ['Postman testing and collections', 'API documentation', 'Deploying to Render and Heroku', 'AWS EC2 deployment'] },
    ],
    projects: [
      { title: 'REST API for a blog or task manager', desc: 'Complete CRUD API with validation, pagination and a clean folder structure.' },
      { title: 'User authentication system', desc: 'Sign up, login, protected routes and role-based access using JWT.' },
      { title: 'Production-ready deployment', desc: 'Deploy your API with environment variables, logging and a live URL.' },
    ],
    tools: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Postman', 'Git', 'Render', 'AWS EC2'],
    careers: ['Backend Developer', 'Node.js Developer', 'API Developer', 'Junior Full-Stack Developer'],
    faqs: [
      { q: 'Do I need to know a database before joining?', a: 'No. Database basics for APIs are covered in the course, and a dedicated Database Systems course is available if you want to go deeper.' },
      { q: 'Is this course online or classroom?', a: 'This course is delivered as online live sessions with recorded support and mentor guidance.' },
    ],
  },

  'database-systems': {
    tagline: 'Master SQL and NoSQL databases, from schema design to performance tuning.',
    overview:
      'Every application runs on data. In this course you learn how to model, query, secure and scale both relational databases (PostgreSQL, MySQL) and document databases (MongoDB).',
    audience: ['Beginners who want a strong data foundation', 'Developers who want to write faster, safer queries', 'Students preparing for backend or data roles'],
    prerequisites: ['No prior database knowledge needed', 'Basic computer and logical thinking skills'],
    outcomes: [
      'Design normalized relational schemas',
      'Write complex SQL with joins and subqueries',
      'Model data in MongoDB and use aggregations',
      'Improve performance with indexes and query tuning',
      'Understand transactions and ACID properties',
      'Back up, restore and scale databases',
    ],
    modules: [
      { title: 'Relational database fundamentals', weeks: 'Weeks 1–2', topics: ['Tables, keys and relationships', 'Normalization and schema design', 'PostgreSQL and MySQL setup', 'Data types and constraints'] },
      { title: 'SQL mastery', weeks: 'Weeks 3–4', topics: ['SELECT, filtering and sorting', 'Joins and subqueries', 'Aggregations and grouping', 'Views and stored logic'] },
      { title: 'NoSQL with MongoDB', weeks: 'Weeks 5–6', topics: ['Document data model', 'CRUD operations', 'Aggregation pipeline', 'Schema design patterns'] },
      { title: 'Performance and operations', weeks: 'Weeks 7–8', topics: ['Indexes and query optimization', 'Transactions and ACID', 'Security and access control', 'Backup, restore and scaling'] },
    ],
    projects: [
      { title: 'E-commerce database design', desc: 'Design and implement a normalized schema with orders, products and customers.' },
      { title: 'Sales analytics queries', desc: 'Answer real business questions from a dataset using advanced SQL.' },
      { title: 'MongoDB data layer', desc: 'Model a document database and build reporting with aggregation pipelines.' },
    ],
    tools: ['PostgreSQL', 'MySQL', 'MongoDB', 'SQL', 'pgAdmin', 'MongoDB Compass'],
    careers: ['SQL Developer', 'Database Developer', 'Backend Developer', 'Junior Data Engineer'],
    faqs: [
      { q: 'Will I learn both SQL and NoSQL?', a: 'Yes. You learn relational databases with PostgreSQL and MySQL, and document databases with MongoDB.' },
      { q: 'Can I take this along with another course?', a: 'Yes. It pairs very well with the Backend, Full-Stack or Data Analytics courses.' },
    ],
  },

  'fullstack-web': {
    tagline: 'Become a complete developer: build, connect and deploy frontend, backend and database.',
    overview:
      'Our flagship program takes you from user interface to server to database in one connected path. You will build and deploy full-stack applications with React 19, Next.js 15, Node.js and modern databases.',
    audience: ['Students and graduates aiming for a developer job', 'Career switchers moving into software', 'Developers who want to become full-stack'],
    prerequisites: ['Beginners welcome, with basic computer skills', 'Commitment to practise and build projects'],
    outcomes: [
      'Build modern UIs with React 19 and TypeScript',
      'Create server-rendered apps with the Next.js 15 App Router',
      'Develop REST APIs with Node.js and Express',
      'Work with MongoDB and PostgreSQL databases',
      'Style with Tailwind CSS and add motion',
      'Ship to production on Vercel and AWS',
    ],
    modules: [
      { title: 'Frontend with React and TypeScript', weeks: 'Weeks 1–5', topics: ['HTML, CSS and JavaScript refresh', 'React 19 components and hooks', 'TypeScript for safer code', 'Tailwind CSS and responsive UI'] },
      { title: 'Next.js 15', weeks: 'Weeks 6–8', topics: ['App Router and layouts', 'Server and client components', 'Data fetching and caching', 'SEO and performance'] },
      { title: 'Backend and databases', weeks: 'Weeks 9–12', topics: ['Node.js and Express APIs', 'MongoDB and PostgreSQL', 'Authentication and authorization', 'Validation and error handling'] },
      { title: 'Production and capstone', weeks: 'Weeks 13–16', topics: ['Deployment on Vercel and AWS', 'CI basics and environment setup', 'Capstone full-stack project', 'Resume, portfolio and interview prep'] },
    ],
    projects: [
      { title: 'Full-stack e-commerce or job portal', desc: 'Authentication, listings, search, cart or applications, with an admin view.' },
      { title: 'Real-time dashboard', desc: 'A data-driven dashboard with charts, filters and protected routes.' },
      { title: 'Capstone client-style project', desc: 'Plan, build and launch a complete product the way an agency would.' },
    ],
    tools: ['React 19', 'TypeScript', 'Next.js 15', 'Node.js', 'Express', 'MongoDB', 'PostgreSQL', 'Tailwind CSS', 'Vercel', 'AWS'],
    careers: ['Full-Stack Developer', 'MERN Stack Developer', 'Next.js Developer', 'Software Engineer (Junior)'],
    faqs: [
      { q: 'How is this different from taking Frontend and Backend separately?', a: 'It is a single connected path with a capstone project, so you learn how frontend, backend and database work together in one product.' },
      { q: 'Will I work on real-world style projects?', a: 'Yes. Our team builds client websites and apps every day, and the projects are designed around that real workflow.' },
    ],
  },

  'python-ai': {
    tagline: 'Learn Python, machine learning and generative AI by building real intelligent applications.',
    overview:
      'This program covers the full AI journey: data analysis with Python, machine learning models, deep learning with PyTorch and building applications with large language model APIs, plus how to deploy them.',
    audience: ['Students interested in AI and data science careers', 'Developers who want to add AI to their skills', 'Professionals moving into data-driven roles'],
    prerequisites: ['Basic programming logic helps but is not mandatory', 'High-school level mathematics'],
    outcomes: [
      'Analyze and visualize data with Pandas and NumPy',
      'Train and evaluate machine learning models',
      'Build neural networks with PyTorch',
      'Create apps using generative AI and LLM APIs',
      'Work on computer vision and NLP problems',
      'Deploy models and understand MLOps basics',
    ],
    modules: [
      { title: 'Python and the data stack', weeks: 'Weeks 1–4', topics: ['Python programming essentials', 'Pandas and NumPy', 'Data cleaning and visualization', 'Exploratory data analysis'] },
      { title: 'Machine learning', weeks: 'Weeks 5–8', topics: ['Regression and classification', 'Model evaluation and tuning', 'Clustering and feature engineering', 'scikit-learn workflow'] },
      { title: 'Deep learning, vision and NLP', weeks: 'Weeks 9–12', topics: ['Neural networks with PyTorch', 'Computer vision basics', 'Natural language processing', 'Transfer learning'] },
      { title: 'Generative AI and deployment', weeks: 'Weeks 13–16', topics: ['LLM APIs and prompt design', 'Building AI-powered applications', 'Model deployment', 'MLOps fundamentals'] },
    ],
    projects: [
      { title: 'Price prediction model', desc: 'Clean data, train a regression model and measure its accuracy.' },
      { title: 'Image classifier', desc: 'Train a neural network to recognise images and test it on new data.' },
      { title: 'AI chatbot application', desc: 'Build a chatbot using an LLM API with a simple web interface.' },
    ],
    tools: ['Python', 'Pandas', 'NumPy', 'scikit-learn', 'PyTorch', 'Jupyter', 'LLM APIs', 'Git'],
    careers: ['Junior ML Engineer', 'Data Scientist (Junior)', 'AI Application Developer', 'Python Developer'],
    faqs: [
      { q: 'Do I need strong maths to join?', a: 'No. We explain the required concepts as we go. A school-level maths background is enough to start.' },
      { q: 'Will I learn generative AI?', a: 'Yes. A full module covers LLM APIs, prompt design and building AI-powered applications.' },
    ],
  },

  'java-fullstack': {
    tagline: 'Build enterprise-grade software with Java 21, Spring Boot and microservices.',
    overview:
      'Java powers banks, e-commerce and large enterprises. Learn core Java, Spring Boot 3, Hibernate, microservices with Docker, and messaging with Kafka and Redis, the same stack used in industry.',
    audience: ['Students targeting enterprise and product company roles', 'Developers moving to Java and Spring Boot', 'Graduates who want a strong backend career'],
    prerequisites: ['Basic programming knowledge in any language', 'Understanding of basic OOP is helpful'],
    outcomes: [
      'Write robust Java 21 code with multithreading',
      'Build secure REST APIs with Spring Boot 3',
      'Persist data using Hibernate and JPA',
      'Design and run microservices with Docker',
      'Use Kafka and Redis for messaging and caching',
      'Apply system design principles to real projects',
    ],
    modules: [
      { title: 'Core Java 21', weeks: 'Weeks 1–4', topics: ['OOP, collections and generics', 'Streams and lambdas', 'Multithreading and concurrency', 'Java 21 modern features'] },
      { title: 'Spring Boot and persistence', weeks: 'Weeks 5–9', topics: ['Spring Boot 3 fundamentals', 'REST APIs and validation', 'Spring Security', 'Hibernate and JPA'] },
      { title: 'Microservices and messaging', weeks: 'Weeks 10–13', topics: ['Microservice architecture', 'Docker containers', 'Apache Kafka', 'Redis caching'] },
      { title: 'System design and capstone', weeks: 'Weeks 14–16', topics: ['REST API design principles', 'Scalability and design patterns', 'Capstone microservices project', 'Interview preparation'] },
    ],
    projects: [
      { title: 'Spring Boot REST API', desc: 'A complete API with JPA persistence, validation and exception handling.' },
      { title: 'Microservices e-commerce', desc: 'Split an application into services that communicate through APIs and Kafka.' },
      { title: 'Secured application', desc: 'Add authentication and role-based authorization with Spring Security.' },
    ],
    tools: ['Java 21', 'Spring Boot 3', 'Hibernate', 'Docker', 'Kafka', 'Redis', 'Maven', 'Git'],
    careers: ['Java Developer', 'Spring Boot Developer', 'Backend Engineer', 'Microservices Developer'],
    faqs: [
      { q: 'Can I join Java Full Stack without knowing Java?', a: 'Yes, the course begins with core Java, but prior programming exposure makes the pace more comfortable.' },
      { q: 'Is the batch online or classroom?', a: 'This course is available as classroom and online batches.' },
    ],
  },

  'cloud-devops': {
    tagline: 'Learn to ship software faster: cloud infrastructure, containers and automated pipelines.',
    overview:
      'Modern teams deploy many times a day. This course teaches Linux, AWS, Docker, Kubernetes, Terraform and CI/CD so you can build reliable, automated infrastructure.',
    audience: ['Developers who want to learn deployment and cloud', 'IT graduates aiming for DevOps and cloud roles', 'System administrators moving to the cloud'],
    prerequisites: ['Basic understanding of programming or IT', 'Comfort with using a computer terminal helps'],
    outcomes: [
      'Administer Linux systems and write Bash scripts',
      'Launch and manage AWS EC2, S3 and RDS resources',
      'Containerize applications with Docker',
      'Operate workloads on Kubernetes clusters',
      'Provision infrastructure as code with Terraform',
      'Automate builds and releases with GitHub Actions',
    ],
    modules: [
      { title: 'Linux and scripting', weeks: 'Weeks 1–2', topics: ['Linux administration basics', 'Users, permissions and networking', 'Bash scripting', 'Git workflow'] },
      { title: 'AWS core services', weeks: 'Weeks 3–5', topics: ['EC2 compute and security groups', 'S3 storage', 'RDS databases', 'IAM and cloud basics'] },
      { title: 'Docker and Kubernetes', weeks: 'Weeks 6–8', topics: ['Docker images and containers', 'Docker Compose', 'Kubernetes cluster operations', 'Deployments and services'] },
      { title: 'Infrastructure as code and CI/CD', weeks: 'Weeks 9–12', topics: ['Terraform infrastructure', 'CI/CD with GitHub Actions', 'Monitoring basics', 'End-to-end DevOps project'] },
    ],
    projects: [
      { title: 'Website hosting on AWS', desc: 'Host an application using EC2 and S3 with proper security settings.' },
      { title: 'Containerized deployment', desc: 'Dockerize an app and run it on a Kubernetes cluster.' },
      { title: 'Automated CI/CD pipeline', desc: 'Build, test and deploy automatically on every commit with GitHub Actions.' },
    ],
    tools: ['Linux', 'Bash', 'AWS', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions', 'Git'],
    careers: ['DevOps Engineer', 'Cloud Engineer', 'Site Reliability Engineer (Junior)', 'Cloud Support Engineer'],
    faqs: [
      { q: 'Do I need an AWS account?', a: 'You will practise on AWS. Our mentors guide you on using the free tier safely so you do not incur unexpected costs.' },
      { q: 'Is programming required?', a: 'Basic scripting is taught in the course. You do not need to be an expert developer.' },
    ],
  },

  'cyber-security': {
    tagline: 'Learn offensive and defensive security the ethical way, in hands-on lab environments.',
    overview:
      'Understand how attackers think and how defenders respond. Cover networking, web application security, penetration testing and security operations, with practice in legal lab setups only.',
    audience: ['Students interested in cyber security careers', 'IT professionals moving into security', 'Developers who want to build secure applications'],
    prerequisites: ['Basic computer and networking awareness', 'No prior security experience needed'],
    outcomes: [
      'Analyze network traffic with Wireshark',
      'Find and fix OWASP Top 10 web vulnerabilities',
      'Run penetration tests with Metasploit in labs',
      'Understand SOC operations and incident handling',
      'Apply cryptography and Linux security basics',
      'Prepare confidently for the CEH exam',
    ],
    modules: [
      { title: 'Networking and Linux security', weeks: 'Weeks 1–3', topics: ['Network fundamentals', 'Wireshark packet analysis', 'Linux hardening', 'Cryptography basics'] },
      { title: 'Web application security', weeks: 'Weeks 4–6', topics: ['OWASP Top 10', 'Injection and XSS', 'Authentication flaws', 'Secure coding practices'] },
      { title: 'Penetration testing', weeks: 'Weeks 7–9', topics: ['Reconnaissance and scanning', 'Metasploit framework', 'Exploitation in lab environments', 'Reporting findings'] },
      { title: 'SOC and certification prep', weeks: 'Weeks 10–12', topics: ['SOC operations and monitoring', 'Incident response workflow', 'Threat detection basics', 'CEH exam preparation'] },
    ],
    projects: [
      { title: 'Network traffic analysis lab', desc: 'Capture and investigate suspicious traffic using Wireshark.' },
      { title: 'Web app vulnerability assessment', desc: 'Test a demo application against the OWASP Top 10 and document fixes.' },
      { title: 'Incident response report', desc: 'Investigate a simulated incident and prepare a professional report.' },
    ],
    tools: ['Wireshark', 'Metasploit', 'Kali Linux', 'Nmap', 'Burp Suite', 'Linux'],
    careers: ['Security Analyst', 'SOC Analyst', 'Penetration Tester (Junior)', 'Cyber Security Associate'],
    faqs: [
      { q: 'Is ethical hacking legal?', a: 'Yes, when done with permission. All practice in this course is performed only in authorised lab environments.' },
      { q: 'Does the course help with CEH?', a: 'Yes. The final module includes CEH exam preparation and practice questions.' },
    ],
  },

  'dsa-system-design': {
    tagline: 'Crack coding interviews with patterns, practice and system design.',
    overview:
      'A focused program on problem solving. Learn the core data structures and algorithm patterns, solve 300+ practice problems, and finish with low-level and high-level system design for interviews.',
    audience: ['Students preparing for campus and product company interviews', 'Developers switching to better roles', 'Anyone who wants stronger problem-solving skills'],
    prerequisites: ['Knowledge of any one programming language', 'Basic understanding of loops and functions'],
    outcomes: [
      'Recognise and apply common DSA patterns',
      'Solve array, hashmap and two-pointer problems',
      'Work confidently with trees, graphs and BFS/DFS',
      'Master dynamic programming approaches',
      'Practise 300+ LeetCode-style problems',
      'Design systems with LLD and HLD fundamentals',
    ],
    modules: [
      { title: 'Foundations and patterns', weeks: 'Weeks 1–3', topics: ['Complexity analysis', 'Arrays and hashmaps', 'Two pointers and sliding window', 'Recursion and backtracking'] },
      { title: 'Trees and graphs', weeks: 'Weeks 4–6', topics: ['Binary trees and BSTs', 'Graph representations', 'BFS and DFS', 'Shortest path basics'] },
      { title: 'Dynamic programming', weeks: 'Weeks 7–8', topics: ['DP thinking and states', 'Classic DP patterns', 'Optimization techniques', 'Contest-style practice'] },
      { title: 'System design and interviews', weeks: 'Weeks 9–10', topics: ['Low-level design (LLD)', 'High-level design (HLD)', 'Mock interviews', 'Resume and strategy'] },
    ],
    projects: [
      { title: '300+ problem practice track', desc: 'A structured set of solved problems grouped by pattern with regular reviews.' },
      { title: 'Low-level design exercises', desc: 'Design systems like a parking lot or booking app with clean class design.' },
      { title: 'High-level design walkthroughs', desc: 'Plan architectures such as a URL shortener or chat service.' },
    ],
    tools: ['Java / Python / C++', 'LeetCode', 'Git', 'Whiteboard design'],
    careers: ['Software Engineer (Junior)', 'SDE', 'Backend Developer', 'Product company roles'],
    faqs: [
      { q: 'Which language will be used?', a: 'You can use the language you are comfortable with, such as Java, Python or C++.' },
      { q: 'Does it include mock interviews?', a: 'Yes. Mock interview practice and feedback are part of the final module.' },
    ],
  },

  'ui-ux-design': {
    tagline: 'Design products people love, from research and wireframes to polished Figma prototypes.',
    overview:
      'Learn the full design workflow: understanding users, structuring flows, designing in Figma, building design systems and handing off designs that turn into clean, working interfaces.',
    audience: ['Beginners who want a creative tech career', 'Developers who want strong design skills', 'Students and freelancers who want design clients'],
    prerequisites: ['No design experience needed', 'Creativity and a laptop'],
    outcomes: [
      'Apply core UI and UX design principles',
      'Create wireframes and user flows',
      'Design and prototype interfaces in Figma',
      'Build reusable design systems and tokens',
      'Add micro-animations and interaction states',
      'Convert designs into HTML, CSS and React styling',
    ],
    modules: [
      { title: 'Design foundations', weeks: 'Weeks 1–2', topics: ['Visual design principles', 'Color and typography', 'User research basics', 'Information architecture'] },
      { title: 'Figma masterclass', weeks: 'Weeks 3–5', topics: ['Frames and auto layout', 'Components and variants', 'Wireframing and user flows', 'Interactive prototyping'] },
      { title: 'Design systems and interaction', weeks: 'Weeks 6–8', topics: ['Design tokens and systems', 'Micro-animations', 'Responsive UI layouts', 'Accessibility basics'] },
      { title: 'Design to code and portfolio', weeks: 'Weeks 9–10', topics: ['HTML5 and CSS3 handoff', 'Styling in React', 'Case study writing', 'Portfolio presentation'] },
    ],
    projects: [
      { title: 'Website redesign', desc: 'Research, redesign and prototype a landing page with a clear case study.' },
      { title: 'Mobile app prototype', desc: 'Design an app flow with screens, interactions and a clickable prototype.' },
      { title: 'Design system', desc: 'Create a reusable component library with colors, type and spacing tokens.' },
    ],
    tools: ['Figma', 'FigJam', 'HTML5', 'CSS3', 'React', 'Tailwind CSS'],
    careers: ['UI Designer', 'UX Designer', 'Product Designer (Junior)', 'Frontend Designer'],
    faqs: [
      { q: 'Do I need to draw well?', a: 'No. UI/UX design is about solving problems and structure. Tools like Figma do the heavy lifting.' },
      { q: 'Will I get portfolio projects?', a: 'Yes. You finish with case-study style projects you can present to employers and clients.' },
    ],
  },

  'data-analytics': {
    tagline: 'Turn raw data into clear business insight with SQL, Power BI, Python and Excel.',
    overview:
      'Businesses make decisions with data. Learn to clean, analyse and visualise data using advanced SQL, Excel modeling, Power BI dashboards and Python, and to present insights clearly.',
    audience: ['Beginners who want an analytics career', 'Business professionals who want data skills', 'Graduates looking for data analyst roles'],
    prerequisites: ['No technical background needed', 'Basic Excel familiarity is helpful'],
    outcomes: [
      'Clean and model data in Excel',
      'Write advanced SQL queries for analysis',
      'Build interactive Power BI dashboards',
      'Analyze datasets with Python and Pandas',
      'Apply basic statistical analysis',
      'Present business insights in clear reports',
    ],
    modules: [
      { title: 'Excel and statistics', weeks: 'Weeks 1–2', topics: ['Excel data modeling', 'Formulas and pivot tables', 'Descriptive statistics', 'Data cleaning basics'] },
      { title: 'Advanced SQL', weeks: 'Weeks 3–5', topics: ['Joins and subqueries', 'Window functions', 'Aggregations and reporting queries', 'Query optimization'] },
      { title: 'Power BI dashboarding', weeks: 'Weeks 6–8', topics: ['Data modeling in Power BI', 'DAX basics', 'Interactive visuals', 'Dashboard design'] },
      { title: 'Python and insight reporting', weeks: 'Weeks 9–10', topics: ['Python data cleaning', 'Pandas analysis', 'Statistical analysis', 'Business insight reporting'] },
    ],
    projects: [
      { title: 'Sales dashboard in Power BI', desc: 'An interactive dashboard with KPIs, filters and drill-downs.' },
      { title: 'Retail analysis with SQL', desc: 'Answer business questions from a retail dataset using advanced SQL.' },
      { title: 'Business insights report', desc: 'Clean, analyze and present findings with Python and clear visuals.' },
    ],
    tools: ['Excel', 'SQL', 'Power BI', 'Python', 'Pandas', 'Jupyter'],
    careers: ['Data Analyst', 'BI Analyst', 'Business Analyst', 'Reporting Analyst'],
    faqs: [
      { q: 'Is coding required?', a: 'Basic SQL and Python are taught from scratch, and no prior coding is needed.' },
      { q: 'Which tools will I learn?', a: 'Excel, SQL, Power BI and Python with Pandas, the most in-demand analytics tools.' },
    ],
  },
};
