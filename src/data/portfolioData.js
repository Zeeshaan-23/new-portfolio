/**
 * Portfolio Data Configuration (Single Source of Truth)
 * Derived strictly from resume.pdf with zero fabricated metrics or links.
 */

export const portfolioData = {
  personal: {
    name: 'Shaik Zeeshaan Suhail',
    shortName: 'Zeeshaan Suhail',
    brandName: 'Zeeshaan',
    headline: 'Full-Stack Developer & Computer Science Student',
    tagline: 'Building Fast, Shipping even Faster',
    location: 'Sattenapalli, Andhra Pradesh',
    email: 'zeeshaansuhail23@gmail.com',
    phone: '+91 90591 49898',
    now: 'Building CrawlSync and sharpening Go and system design. Weekly LeetCode contests.',
    linkedin: {
      label: 'linkedin.com/in/zeeshaan-suhail',
      url: 'https://linkedin.com/in/zeeshaan-suhail'
    },
    github: {
      username: 'Zeeshaan-23',
      label: 'github.com/Zeeshaan-23',
      url: 'https://github.com/Zeeshaan-23'
    },
    leetcode: {
      username: 'Zeeshaan__Codes',
      url: 'https://leetcode.com/u/Zeeshaan__Codes/'
    }
  },

  education: {
    institution: 'SRM University AP',
    location: 'Amaravati, AP',
    degree: 'B.Tech in Computer Science and Engineering (AI & ML)',
    period: 'Aug. 2024 – Expected May 2028',
    cgpa: '9.41 / 10.0',
    coursework: [
      'Data Structures & Algorithms',
      'DBMS',
      'OOPs',
      'Operating Systems',
      'Computer Networks',
      'Design & Analysis of Algorithms'
    ]
  },

  experience: [
    {
      id: 'open-idea',
      company: 'Open Idea Ecosyz',
      role: 'Full-Stack Developer Intern',
      period: 'August 2026 – October 2026',
      location: 'Remote',
      isCurrent: false,
      description:
        'Built frontend features for Bhojpatra, a premium feast and caterer booking platform, and the official Open Idea website.',
      bullets: [
        'Built Bhojpatra and Open Idea frontend features in Next.js and React.',
        'Found 4 security vulnerabilities with an Antigravity audit.',
        'Tested checkout and payments with manual QA and AI-driven tests.'
      ],
      notes: [
        {
          label: 'workflow',
          text: 'Built with Claude, Gemini, and Antigravity alongside a written-down Git and GitHub workflow.'
        },
        {
          label: 'test plan',
          text: 'Listed every checkout and payment case in Excel, then ran the list as AI-driven automated tests.'
        },
        {
          label: 'design',
          text: 'Studied user behaviour and UI/UX to guide design choices on the official Open Idea website.'
        }
      ],
      stack: ['Next.js 16', 'React 19', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Security Auditing']
    },
    {
      id: 'bottrion',
      company: 'Bottrion Systems Pvt. Ltd.',
      role: 'Software Development Intern',
      period: 'May 2026 – July 2026',
      location: 'Remote',
      isCurrent: false,
      description:
        'Delivered the eSign Platform, an e-signature backend, and learned IBM DataPower Gateway hands-on in a containerised development environment.',
      bullets: [
        'Delivered the eSign Platform, an e-signature backend.',
        'Rebuilt IBM DataPower firewalls and gateways with XSLT and TLS.',
        'Cut setup friction with Docker and WSL2.'
      ],
      notes: [
        {
          label: 'signing flow',
          text: 'Built serial and parallel signing routes, package management, and a full audit trail for every signature event.'
        },
        {
          label: 'gateways',
          text: 'Replicated XML Firewalls, Multi-Protocol Gateways, and Web Service Proxies, with XSLT transforms, AAA policies, and TLS client profiles.'
        },
        {
          label: 'environment',
          text: 'Ran the DataPower dev setup on Ubuntu through WSL2, boxed inside Docker.'
        }
      ],
      stack: ['Django', 'React', 'PostgreSQL', 'Docker', 'IBM DataPower']
    }
  ],

  // Add "live" (a full https URL) to a project only when it is deployed and
  // public. Without it, the card shows no deployment link at all.
  projects: [
    {
      id: 'crawlsync',
      title: 'CrawlSync',
      role: 'Backend',
      timeline: 'Nov. – Dec. 2026',
      stack: ['Go', 'net/http', 'REST API', 'Chart.js', 'GitHub Actions'],
      repo: 'https://github.com/Zeeshaan-23/CrawlSync',
      description:
        'A concurrent web crawler with a bounded worker pool, checkpoint and resume, an HTTP API, and an embedded benchmark dashboard.',
      bullets: [
        'Cut crawl time 82% with an 8-worker pool (4.75s to 0.84s).',
        'Reached 100% deduplication in 10/10 multi-worker trials.',
        'Crash-safe checkpoints with --resume; blocks SSRF.',
        '141 Go tests pass with -race and go vet in CI.'
      ],
      details: [
        'Cut crawl time 82% (4.75s to 0.84s) with 8 workers vs 1 across a 48-run benchmark (8 warm-up + 40 measured) using a bounded goroutine pool.',
        'Reached 100% deduplication accuracy in 10/10 multi-worker trials, with 141 Go tests passing -race and go vet in GitHub Actions CI.',
        'Made crawls crash-recoverable with atomic JSON checkpoints and --resume; blocked SSRF and capped response bodies at 5 MB.',
        'Built 4,000+ LOC of implementation and 6,900+ LOC of tests, with 10 REST endpoints and an embedded Chart.js dashboard.'
      ],
      caseStudy: {
        problem:
          'One worker is slow. Many workers bring new problems: duplicate URLs, lost progress on a crash, and requests that can hit internal services.',
        built:
          'A Go crawler with a bounded goroutine pool, atomic JSON checkpoints, --resume, SSRF guards, a 5 MB response cap, and 10 REST endpoints with a Chart.js dashboard.',
        result:
          '82% faster (4.75s to 0.84s). 100% deduplication in 10/10 trials. 141 tests pass with -race, and CI is green.'
      }
    },
    {
      id: 'esign',
      title: 'eSign Platform',
      role: 'Backend / Frontend',
      timeline: 'May – Jul. 2026',
      stack: ['Django', 'React', 'PostgreSQL', 'Redis', 'Celery', 'Cloudflare R2'],
      repo: 'https://github.com/Zeeshaan-23/esign-platform',
      description:
        'A multi-signer e-signature platform with audit trails, JWT-secured APIs, and automated document workflows.',
      bullets: [
        'Serial and parallel signing with a full audit trail.',
        '10+ JWT-secured REST APIs with role-based access.',
        'Celery, Redis, SendGrid, and Cloudflare R2 for files.',
        'Live MVP on Railway and Vercel, Dockerised.',
        'React signing UI with a canvas signature pad.'
      ],
      details: [
        'Streamlined multi-signer workflows with serial and parallel routing, package management, and a full audit trail.',
        'Secured document handling with 10+ REST APIs using JWT authentication and role-based access control.',
        'Automated notifications and background jobs with Celery, Redis, and SendGrid; stored files on Cloudflare R2.',
        'Shipped a live MVP: Dockerised Django on Railway with managed PostgreSQL, and the React/Vite frontend on Vercel.',
        'Built a React/Vite signing UI with react-pdf rendering, an HTML-canvas signature pad, and JWT sessions.'
      ],
      caseStudy: {
        problem:
          'Teams need several people to sign a document in the right order. Each event must be logged, and documents must stay private.',
        built:
          'A Django and React app with serial and parallel routing, 10+ JWT and role-based REST APIs, Celery and Redis jobs, SendGrid mail, and Cloudflare R2 storage.',
        result:
          'A live MVP on Railway and Vercel with a full audit trail for every signature event.'
      }
    },
    {
      id: 'unimeet',
      title: 'UniMeet',
      role: 'Code',
      timeline: 'May 2026',
      stack: ['MongoDB', 'Express.js', 'React', 'Node.js'],
      repo: 'https://github.com/Zeeshaan-23/UniMeet',
      description:
        'A MERN appointment platform where students, teachers, and admins book slots through JWT-secured APIs.',
      bullets: [
        'Booking for 3 roles: students, teachers, and admins.',
        'JWT-secured REST APIs for slots, requests, and approvals.'
      ],
      details: [
        'Simplified faculty scheduling by building an appointment platform with dashboards for 3 user roles (Students, Teachers, Admins), enabling real-time booking via JWT-secured REST APIs for slots, requests, and approvals.'
      ]
    },
    {
      id: 'hospital-mgmt',
      title: 'Hospital Management System',
      role: 'Code',
      timeline: 'May 2026',
      stack: ['MySQL'],
      repo: 'https://github.com/Zeeshaan-23/DBMS-Hospital-Management',
      description:
        'A normalised MySQL database for patient, doctor, appointment, and billing records.',
      bullets: [
        'Normalised MySQL schema for patients, doctors, and billing.',
        'Stored procedures and triggers enforce data integrity.'
      ],
      details: [
        'Centralised patient, doctor, appointment, and billing data in a normalised MySQL schema.',
        'Enforced data integrity with stored procedures and triggers.'
      ]
    }
  ],

  // Security audit findings from the Open Idea internship.
  audit: [
    {
      id: 'payment',
      issue: 'client-controlled payment amounts',
      fix: 'server-side amount check'
    },
    {
      id: 'database',
      issue: 'exposed database',
      fix: 'private network and auth rules'
    },
    {
      id: 'rate-limit',
      issue: 'missing rate limits',
      fix: 'per-IP request limits'
    },
    {
      id: 'sessions',
      issue: 'duplicate sessions',
      fix: 'one active session per login'
    }
  ],

  gallery: [
    {
      id: 'liberty-walk',
      src: 'pictures/736d1fc83f95cfbe0e668a50f28279c7.jpg',
      label: 'liberty walk f40',
      alt: 'Poster of a Liberty Walk Ferrari F40 parked under city lights.'
    },
    {
      id: 'electric-hands',
      src: 'pictures/e094cf85c35a3a7763f3df418b1d776c.jpg',
      label: 'electric hands',
      alt: 'Rework of the Creation of Adam: two cracked stone hands lit by purple electricity.'
    },
    {
      id: 'panel-collage',
      src: 'pictures/custom1.jpg',
      label: 'panel collage',
      alt: 'Collage of black-and-white manga panels with red accents.'
    },
    {
      id: 'photo-edits',
      src: 'pictures/Master1.jpg',
      label: 'photo edits',
      alt: 'Collage of edited portrait photographs styled as magazine covers.'
    },
    {
      id: 'glass-palette',
      src: 'pictures/glass-palette-wallpaper-5120x2880-v0-ybbeukiwui1g1 (1).webp',
      label: 'glass palette',
      alt: 'Six translucent glass capsules fading from red to violet on a dark background.'
    }
  ],

  technicalSkills: {
    categories: [
      {
        name: 'Languages',
        skills: ['Go', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'SQL', 'HTML/CSS']
      },
      {
        name: 'Frameworks & Libraries',
        skills: ['Next.js', 'React', 'Node.js', 'Express.js', 'Django', 'Django REST Framework', 'FastAPI', 'Tailwind CSS', 'Framer Motion', 'Chart.js']
      },
      {
        name: 'Databases',
        skills: ['PostgreSQL (Neon)', 'MySQL', 'MongoDB', 'SQLite', 'Redis']
      },
      {
        name: 'Tools & Cloud',
        skills: ['Git', 'GitHub', 'GitHub Actions (CI)', 'Docker', 'Postman', 'Figma', 'WSL2', 'Linux', 'Vercel', 'Railway', 'Cloudflare R2']
      },
      {
        name: 'Concepts',
        skills: ['Concurrent Programming', 'REST APIs', 'JWT', 'TLS/SSL', 'SSRF Mitigation', 'Fault Tolerance', 'IBM DataPower', 'QA Testing', 'Security Auditing', 'AI-Assisted Development']
      }
    ]
  },

  certifications: [
    {
      name: 'MongoDB Associate Developer',
      issuer: 'MongoDB'
    },
    {
      name: 'IBM AI Fundamentals',
      issuer: 'IBM'
    },
    {
      name: 'Google Vertex AI: Prompt Design',
      issuer: 'Google'
    }
  ],

  achievements: {
    competitiveProgramming: {
      title: 'Competitive Programming',
      description: 'Weekly LeetCode contest participant; sharpening DSA problem-solving under timed conditions'
    },
    cybersecurity: {
      title: 'Cybersecurity',
      description: 'Hands-on TryHackMe labs in Linux, Active Directory, and network security',
      topics: ['Linux', 'Active Directory', 'Nmap', 'Wireshark', 'Metasploit']
    }
  },

  timeline: [
    {
      date: 'August 2024',
      badge: 'EDUCATION',
      title: 'SRM University AP',
      subtitle: 'B.Tech in Computer Science and Engineering (AI & ML)',
      location: 'Amaravati, AP',
      description: 'Started B.Tech in Computer Science and Engineering (AI & ML) at SRM University AP. Maintaining CGPA: 9.41 / 10.0 with core CS coursework in Data Structures & Algorithms, DBMS, OOPs, Operating Systems, Computer Networks, and Design & Analysis of Algorithms.'
    },
    {
      date: 'May 2026',
      badge: 'PROJECTS',
      title: 'Academic & Full-Stack Projects',
      subtitle: 'UniMeet & Hospital Management System',
      description: 'Built UniMeet (MERN appointment platform with role-based dashboards and JWT-secured REST APIs) and Hospital Management System (normalised MySQL database schema with complete CRUD, stored procedures, and triggers).'
    },
    {
      date: 'May – July 2026',
      badge: 'INTERNSHIP',
      title: 'Bottrion Systems Pvt. Ltd.',
      subtitle: 'Software Development Intern (Remote)',
      description: 'Delivered the eSign Platform, an e-signature backend with serial and parallel signing workflows. Learned IBM DataPower Gateway hands-on by rebuilding XML Firewalls, Multi-Protocol Gateways, and Web Service Proxies with XSLT transformations, AAA policies, and TLS client profiles. Containerised the DataPower dev environment with Docker and WSL2/Ubuntu.'
    },
    {
      date: 'August 2026 – October 2026',
      badge: 'INTERNSHIP',
      title: 'Open Idea Ecosyz',
      subtitle: 'Full-Stack Developer Intern (Remote)',
      description: 'Built frontend features for Bhojpatra and the official Open Idea website with Next.js, React, TypeScript, Tailwind CSS, and Framer Motion. Uncovered 4 vulnerabilities with an Antigravity security audit and validated checkout with manual QA and AI-driven automated testing.'
    }
  ],

  fieldsOfStudy: [
    {
      id: 'cs',
      title: 'Computer Science',
      tag: 'CORE FOUNDATIONS',
      description: 'Fundamental algorithmic theories, data structures, and computer systems studied at SRM University AP.',
      skills: [
        'Data Structures & Algorithms',
        'DBMS',
        'OOPs',
        'Operating Systems',
        'Computer Networks',
        'Design & Analysis of Algorithms'
      ]
    },
    {
      id: 'fullstack',
      title: 'Full-Stack Development',
      tag: 'WEB ARCHITECTURE',
      description: 'End-to-end full-stack application development across modern frontend and scalable backend environments.',
      skills: [
        'React',
        'Next.js',
        'Django',
        'Django REST Framework',
        'Node.js',
        'Express.js',
        'REST APIs'
      ]
    },
    {
      id: 'backend',
      title: 'Backend & Infrastructure',
      tag: 'SYSTEMS & CLOUD',
      description: 'Relational & NoSQL database architecture, asynchronous job workers, caching, containerization, and cloud hosting.',
      skills: [
        'PostgreSQL',
        'MySQL',
        'MongoDB',
        'Redis',
        'Docker',
        'Cloudflare R2',
        'Railway'
      ]
    },
    {
      id: 'security',
      title: 'Security',
      tag: 'INFRASTRUCTURE & PROTOCOLS',
      description: 'Cryptographic profiles, access tokens, API firewalls, vulnerability auditing, and hands-on laboratory security testing.',
      skills: [
        'JWT',
        'TLS/SSL',
        'Security Auditing',
        'Linux',
        'Active Directory',
        'Nmap',
        'Wireshark',
        'Metasploit',
        'IBM DataPower'
      ]
    },
    {
      id: 'ai',
      title: 'AI-Assisted Development',
      tag: 'AGENTIC ENGINEERING',
      description: 'Leveraging frontier language models and autonomous agent skills to accelerate development, audit vulnerabilities, and automate QA.',
      skills: [
        'Claude',
        'Gemini',
        'Antigravity',
        'AI-Assisted Development'
      ]
    }
  ]
};

export default portfolioData;
