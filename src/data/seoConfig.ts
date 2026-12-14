import { Course, BlogPost } from '../types';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Admissions' | 'Courses & Fees' | 'Online & Campus' | 'Certification & Careers';
}

export interface RouteSEOConfig {
  path: string;
  title: string;
  description: string;
  keywords: string;
  sectionId: 'home' | 'december-special' | 'courses' | 'privacy-policy' | 'terms-and-conditions' | 'not-found';
  courseId?: string;
  priority: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  robots?: string;
}

export const SEO_ROUTES: RouteSEOConfig[] = [
  {
    path: '/',
    title: 'SkillAI Tech Institute — AI Automation, n8n & Agentic AI Courses',
    description:
      'Learn AI Automation, n8n, Agentic AI, Voice Agents & RAG at SkillAI Tech Institute. Join December Special 2026 (30 days, Rs. 10,000) online or in Nankana Sahib.',
    keywords:
      'AI Automation course, n8n course Pakistan, Agentic AI course, AI Automation & Agentic AI Engineering, December Special 2026 AI course, AI Voice Agent course ElevenLabs Vapi, WhatsApp AI automation, RAG chatbot course, SkillAI Tech Institute Nankana Sahib, Zeeshan Abdul Jabbar',
    sectionId: 'home',
    priority: '1.0',
    changefreq: 'daily'
  },
  {
    path: '/december-special',
    title: 'December Special 2026: AI Automation & Agentic AI Engineering | SkillAI',
    description:
      '30-day intensive AI Automation & Agentic AI Engineering course (20 classes, Rs. 10,000). Master n8n, OpenAI, Claude, Gemini, RAG, Supabase, ElevenLabs, Vapi & WhatsApp AI.',
    keywords:
      'December Special 2026 AI course, AI Automation & Agentic AI Engineering, n8n automation training, Agentic AI Systems Builder, AI Clinic Receptionist, AI Hotel Receptionist, WhatsApp Cloud API AI, Vapi voice agent course Pakistan, Rs 10000 AI course, 20 December admission',
    sectionId: 'december-special',
    courseId: 'ai-automation-agentic-engineering-dec2026',
    priority: '0.98',
    changefreq: 'daily'
  },
  {
    path: '/courses/ai-automation-agentic-ai-engineering',
    title: 'AI Automation & Agentic AI Engineering Course — Dec Special | SkillAI',
    description:
      'Enroll in the 30-day AI Automation & Agentic AI Engineering program (20 classes, 80% practical, Rs. 10,000). Learn n8n, AI agents, RAG, Vapi, ElevenLabs & WhatsApp bots.',
    keywords:
      'AI Automation & Agentic AI Engineering, n8n AI course, Agentic AI Engineering Pakistan, AI automation training Nankana Sahib online, December Special 2026',
    sectionId: 'december-special',
    courseId: 'ai-automation-agentic-engineering-dec2026',
    priority: '0.95',
    changefreq: 'daily'
  },
  {
    path: '/courses/agentic-ai-automation',
    title: 'Agentic AI & n8n Automation Course (3 Months) | SkillAI Institute',
    description:
      'Master autonomous AI agents, n8n, Make, LangChain, LangGraph, CrewAI, MCP, RAG & WhatsApp Business automation in 3 months (Online + Physical).',
    keywords:
      'Agentic AI & Automation, LangGraph CrewAI MCP course, n8n self-hosted automation course, AI agent developer training Pakistan',
    sectionId: 'courses',
    courseId: 'agentic-ai-automation',
    priority: '0.90',
    changefreq: 'weekly'
  },
  {
    path: '/courses/ai-chatbot-voice-agent',
    title: 'AI Chatbot & Voice Agent Course (ElevenLabs & Vapi) | SkillAI',
    description:
      'Build Urdu/English AI chatbots and low-latency voice receptionists with Voiceflow, Botpress, ElevenLabs, Bland AI & WhatsApp Cloud API in 2 months.',
    keywords:
      'AI Chatbot course, AI Voice Agent course, ElevenLabs Vapi Bland AI training, WhatsApp AI chatbot developer Pakistan',
    sectionId: 'courses',
    courseId: 'ai-chatbot-voice',
    priority: '0.88',
    changefreq: 'weekly'
  },
  {
    path: '/courses/python-programming',
    title: 'Python Programming for AI & Automation (3 Months) | SkillAI',
    description:
      'Learn Python from beginner to intermediate for AI engineering, FastAPI microservices, web scraping & workflow automation at SkillAI Tech Institute.',
    keywords:
      'Python course for AI, Python automation course Pakistan, FastAPI BeautifulSoup Selenium training Nankana Sahib',
    sectionId: 'courses',
    courseId: 'python-programming',
    priority: '0.85',
    changefreq: 'weekly'
  },
  {
    path: '/courses/full-stack-web-development',
    title: 'Full Stack Web Development (MERN) — PKR 5,000/mo | SkillAI',
    description:
      '6-month hands-on MERN Stack Web Development training (React, TypeScript, Node.js, Express, MongoDB, Tailwind CSS) at PKR 5,000/month online or on campus.',
    keywords:
      'Full Stack Web Development course Pakistan, MERN stack course PKR 5000, React Node.js training Nankana Sahib',
    sectionId: 'courses',
    courseId: 'fullstack-web',
    priority: '0.85',
    changefreq: 'weekly'
  },
  {
    path: '/courses/ai-for-everyone',
    title: 'AI for Everyone & Office Productivity (3 Months) | SkillAI',
    description:
      '3-month practical program (PKR 5,000/month) covering ChatGPT, Gemini, Claude, Excel AI, Gamma presentations & daily office automation.',
    keywords:
      'AI for Everyone course Pakistan, ChatGPT Gemini office productivity training, beginner AI course Nankana Sahib',
    sectionId: 'courses',
    courseId: 'ai-for-everyone',
    priority: '0.82',
    changefreq: 'weekly'
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | SkillAI Tech Institute Nankana',
    description:
      'Learn how SkillAI Tech Institute protects student admission records, payment receipts, Student Portal accounts, and analytics preferences.',
    keywords: 'SkillAI privacy policy, student data protection, cookie policy Nankana Sahib',
    sectionId: 'privacy-policy',
    priority: '0.50',
    changefreq: 'monthly'
  },
  {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions | SkillAI Tech Institute Nankana',
    description:
      'Official enrollment, tuition fee verification, Student Portal LMS access, and certification terms for SkillAI Tech Institute programs.',
    keywords: 'SkillAI terms and conditions, course fee policy, student portal guidelines',
    sectionId: 'terms-and-conditions',
    priority: '0.50',
    changefreq: 'monthly'
  }
];

export const NOT_FOUND_SEO: RouteSEOConfig = {
  path: '/404',
  title: 'Page Not Found (404) | SkillAI Tech Institute Nankana',
  description:
    'The requested page could not be found. Browse SkillAI Tech Institute AI Automation, n8n, Agentic AI courses, or join December Special 2026.',
  keywords: '404, SkillAI Tech Institute, December Special 2026, AI courses',
  sectionId: 'not-found',
  priority: '0.1',
  changefreq: 'monthly',
  robots: 'noindex, follow'
};

export function isKnownSeoPath(pathname: string): boolean {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '').toLowerCase();
  return SEO_ROUTES.some((r) => r.path === normalized);
}

export function matchSeoRoute(pathname: string): RouteSEOConfig {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '').toLowerCase();
  return SEO_ROUTES.find((r) => r.path === normalized) || NOT_FOUND_SEO;
}

export const AEO_FAQS: FAQItem[] = [
  {
    id: 'faq-dec-special',
    category: 'Courses & Fees',
    question: 'What is the December Special 2026 AI Automation & Agentic AI Engineering course?',
    answer:
      'SkillAI Tech Institute’s December Special 2026 is a 30-day intensive training program (20 classes, 4 weeks, 5 days/week, 2 hours daily) designed to turn students into AI Automation Developers and Agentic AI Systems Builders. With 80% practical training, it covers n8n workflow automation, OpenAI, Claude, Gemini, APIs, Webhooks, function calling, multi-agent systems, Supabase RAG chatbots, ElevenLabs & Vapi AI voice agents, and WhatsApp Cloud API. Total launch fee is Rs. 10,000 with 15–20 seats and an admission deadline of 20 December 2026 (Online + Physical).'
  },
  {
    id: 'faq-1',
    category: 'Admissions',
    question: 'What AI, n8n, and tech courses are offered at SkillAI Tech Institute Nankana?',
    answer:
      'SkillAI Tech Institute offers practical, project-based training including the December Special 2026 30-day intensive in AI Automation & Agentic AI Engineering (Rs. 10,000), Agentic AI & Automation with n8n/LangGraph/CrewAI (3 months), AI Chatbot & Voice Agent, Python Programming, Machine Learning, Deep Learning, Full Stack Web Development (MERN), Mobile App Development (Flutter), Data Analytics & Power BI, Data Science, Social Media Marketing & AI, YouTube Automation, and AI for Everyone.'
  },
  {
    id: 'faq-projects',
    category: 'Courses & Fees',
    question: 'What real-world AI automation projects do students build in the December Special batch?',
    answer:
      'Students build 6 production-ready portfolio projects: an AI Clinic Receptionist, an AI Hotel Receptionist, a 24/7 WhatsApp AI Business Assistant, an AI Voice Customer Support Agent (Vapi + ElevenLabs), an E-commerce Automation System, and a Personal Multi-Agent AI Assistant, backed by a GitHub portfolio and final Capstone Project.'
  },
  {
    id: 'faq-2',
    category: 'Online & Campus',
    question: 'Where is SkillAI Tech Institute located and can I join AI & n8n classes online?',
    answer:
      'Our physical campus and AI Workstation Lab is at Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan. Students from Lahore, Sheikhupura, Faisalabad, Islamabad, Karachi, and worldwide (UAE, UK, USA, Saudi Arabia) can join live interactive Online classes via Zoom with full HD recordings and Student Portal LMS access.'
  },
  {
    id: 'faq-3',
    category: 'Courses & Fees',
    question: 'What are the course fees and batch timings at SkillAI Tech Institute?',
    answer:
      'The 30-day December Special 2026 AI Automation & Agentic AI Engineering intensive is Rs. 10,000 total. Regular programs are PKR 5,000/month across Full Stack Web Development, Mobile App Development, MERN Specialization, Data Analytics, Data Science, Machine Learning, Deep Learning, Social Media Marketing, YouTube Automation, and AI for Everyone (3 months), while Python Programming is PKR 9,000/month, AI Chatbot & Voice Agent is PKR 10,000/month, and 3-month Agentic AI & Automation is PKR 15,000/month. Morning, Evening, Night, and Weekend batches are available.'
  },
  {
    id: 'faq-4',
    category: 'Admissions',
    question: 'Do I need prior coding or IT experience to join AI Automation or Agentic AI?',
    answer:
      'No prior coding experience is required for beginner-friendly tracks including the December Special 2026 AI Automation & Agentic AI Engineering batch. Classes follow a Concept -> Live Practical -> Homework workflow (80% hands-on labs) guiding learners from fundamentals to production deployment.'
  },
  {
    id: 'faq-5',
    category: 'Certification & Careers',
    question: 'Does SkillAI provide verified certificates after course completion?',
    answer:
      'Yes. Graduates who complete their coursework and capstone project receive an official SkillAI Tech Institute certificate with a unique Credential ID (such as SKILLAI-2026-00125) verifiable online at our Verify Certificate portal by employers and international freelance clients.'
  },
  {
    id: 'faq-6',
    category: 'Certification & Careers',
    question: 'Who is the founder and lead instructor of SkillAI Tech Institute?',
    answer:
      'SkillAI Tech Institute was founded by Zeeshan Abdul Jabbar (MSc IT, AI & Machine Learning Engineer, AI Automation & Agent Developer, and Full Stack Web Developer), who leads practical instruction in n8n workflows, Agentic AI systems, RAG, and freelance monetization.'
  },
  {
    id: 'faq-7',
    category: 'Online & Campus',
    question: 'How does the SkillAI Student Portal (LMS) and online admission work?',
    answer:
      'Applicants click Apply Now or Enroll in December Special, submit their student details and fee receipt (JazzCash, EasyPaisa, or UBL Bank), and receive a unique Student ID (e.g., STU001). Once verified by Admin, students unlock the Student Portal (LMS) for lecture recordings, GitHub assignments, attendance, and certificates.'
  },
  {
    id: 'faq-8',
    category: 'Courses & Fees',
    question: 'Does SkillAI build custom AI chatbots, voice agents, or n8n business automations?',
    answer:
      'Yes. Through SkillAI Business Solutions, our engineering team builds custom RAG knowledge chatbots, WhatsApp lead automation workflows with n8n, AI voice receptionists (ElevenLabs & Vapi), and full-stack web platforms for clinics, hotels, e-commerce stores, and enterprises.'
  }
];

const DEFAULT_CATALOG_COURSES = [
  {
    id: 'ai-automation-agentic-engineering-dec2026',
    path: '/december-special',
    title: 'AI Automation & Agentic AI Engineering (December Special 2026)',
    description:
      '30-day intensive AI Automation & Agentic AI Engineering training (20 classes, 4 weeks, 80% practical). Build n8n workflows, AI agents, Supabase RAG chatbots, ElevenLabs & Vapi voice agents, and WhatsApp Cloud API systems.',
    level: 'Beginner to Advanced',
    duration: 'P30D',
    feePKR: 10000
  },
  {
    id: 'agentic-ai-automation',
    path: '/courses/agentic-ai-automation',
    title: 'Agentic AI & Automation',
    description:
      '3-month program covering Python for AI, OpenAI & Gemini APIs, n8n & Make workflows, LangChain, LangGraph, CrewAI multi-agents, Model Context Protocol (MCP), RAG, and WhatsApp Business automation.',
    level: 'Beginner to Professional',
    duration: 'P3M',
    feePKR: 15000
  },
  {
    id: 'ai-chatbot-voice',
    path: '/courses/ai-chatbot-voice-agent',
    title: 'AI Chatbot & Voice Agent',
    description:
      '2-month hands-on program on Voiceflow, Botpress, ElevenLabs, Bland AI, Twilio telephony, and WhatsApp conversational systems.',
    level: 'Beginner to Intermediate',
    duration: 'P2M',
    feePKR: 10000
  },
  {
    id: 'python-programming',
    path: '/courses/python-programming',
    title: 'Python Programming',
    description:
      '3-month Python engineering track covering OOP, data structures, BeautifulSoup/Selenium automation, FastAPI microservices, and AI libraries.',
    level: 'Beginner to Intermediate',
    duration: 'P3M',
    feePKR: 9000
  },
  {
    id: 'fullstack-web',
    path: '/courses/full-stack-web-development',
    title: 'Full Stack Web Development (MERN)',
    description:
      '6-month MERN stack program covering React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, JWT auth, and cloud deployment at PKR 5,000/month.',
    level: 'Beginner to Advanced',
    duration: 'P6M',
    feePKR: 5000
  },
  {
    id: 'ai-for-everyone',
    path: '/courses/ai-for-everyone',
    title: 'AI for Everyone & Office Productivity',
    description:
      '3-month beginner program (PKR 5,000/month) covering ChatGPT, Gemini, Claude, Excel AI, Gamma presentations, Canva Magic Studio, and daily workflow automation.',
    level: 'Absolute Beginner',
    duration: 'P3M',
    feePKR: 5000
  }
];

function resolveCoursePath(courseId: string): string {
  const map: Record<string, string> = {
    'ai-automation-agentic-engineering-dec2026': '/december-special',
    'agentic-ai-automation': '/courses/agentic-ai-automation',
    'ai-chatbot-voice': '/courses/ai-chatbot-voice-agent',
    'python-programming': '/courses/python-programming',
    'fullstack-web': '/courses/full-stack-web-development',
    'ai-for-everyone': '/courses/ai-for-everyone'
  };
  return map[courseId] || `/#courses`;
}

export function buildStructuredDataGraph(
  origin: string,
  pathname: string = '/',
  liveCourses?: Course[],
  liveBlogs?: BlogPost[]
): Record<string, unknown> {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const route = matchSeoRoute(pathname);
  const currentUrl = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;

  const catalogItems =
    liveCourses && liveCourses.length > 0
      ? liveCourses.map((c) => ({
          id: c.id,
          path: resolveCoursePath(c.id),
          title: c.title,
          description: c.description,
          level: c.level,
          duration: c.duration,
          feePKR: c.feePKR || 5000
        }))
      : DEFAULT_CATALOG_COURSES;

  const blogPosts =
    liveBlogs && liveBlogs.length > 0
      ? liveBlogs.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          articleSection: post.category,
          datePublished: post.date,
          image: post.imageUrl && post.imageUrl.startsWith('http') ? post.imageUrl : `${cleanOrigin}/logo.png`,
          author: {
            '@type': 'Organization',
            name: 'SkillAI Academic Team'
          }
        }))
      : [
          {
            '@type': 'BlogPosting',
            headline: 'AI Automation & Agentic AI Engineering — December Special 2026 Roadmap',
            description:
              'Complete 20-class practical guide to mastering n8n, OpenAI, Claude, Gemini, RAG with Supabase, ElevenLabs & Vapi AI voice agents, and WhatsApp Cloud API.',
            articleSection: 'AI & Automation',
            datePublished: '2026-12-12',
            url: `${cleanOrigin}/december-special`,
            image: `${cleanOrigin}/og-preview.jpg`,
            author: { '@type': 'Person', name: 'Zeeshan Abdul Jabbar' }
          }
        ];

  const breadcrumbItems: Array<Record<string, unknown>> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'SkillAI Tech Institute Home',
      item: `${cleanOrigin}/`
    }
  ];

  if (route.path !== '/') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: route.title.split('|')[0].trim(),
      item: currentUrl
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EducationalOrganization', 'LocalBusiness'],
        '@id': `${cleanOrigin}/#organization`,
        name: 'SkillAI Tech Institute Nankana',
        alternateName: ['SkillAI', 'SkillAI Institute', 'SkillAI Tech Institute'],
        url: `${cleanOrigin}/`,
        logo: `${cleanOrigin}/logo.png`,
        image: `${cleanOrigin}/og-preview.jpg`,
        description:
          'Practical AI Automation, n8n Workflow Engineering, Agentic AI Systems, Voice AI Agents, RAG Chatbots, Full Stack Web Development & Python training institute in Nankana Sahib, Punjab, Pakistan and live online worldwide.',
        slogan: 'Future Skills for Future Leaders',
        telephone: '+923014870303',
        email: 'skillaitechinstitutenns@gmail.com',
        priceRange: 'PKR 5,000 - PKR 15,000',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Y/272 Housing Colony',
          addressLocality: 'Nankana Sahib',
          addressRegion: 'Punjab',
          postalCode: '39100',
          addressCountry: 'PK'
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 31.4501,
          longitude: 73.7065
        },
        areaServed: [
          { '@type': 'City', name: 'Nankana Sahib' },
          { '@type': 'City', name: 'Lahore' },
          { '@type': 'City', name: 'Sheikhupura' },
          { '@type': 'City', name: 'Faisalabad' },
          { '@type': 'City', name: 'Islamabad' },
          { '@type': 'City', name: 'Karachi' },
          { '@type': 'AdministrativeArea', name: 'Punjab, Pakistan' },
          { '@type': 'Country', name: 'Pakistan' },
          { '@type': 'Place', name: 'Worldwide (Online Live via Zoom)' }
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            opens: '09:00',
            closes: '21:30'
          }
        ],
        founder: {
          '@type': 'Person',
          name: 'Zeeshan Abdul Jabbar',
          jobTitle: 'CEO & Founder — AI & ML Engineer',
          knowsAbout: [
            'AI Automation',
            'n8n Workflow Automation',
            'Agentic AI Systems',
            'OpenAI & Gemini APIs',
            'RAG & Supabase Vector Databases',
            'ElevenLabs & Vapi AI Voice Agents',
            'WhatsApp Cloud API Automation',
            'Full Stack Web Development'
          ]
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'SkillAI AI Automation, Agentic AI & Tech Courses',
          itemListElement: catalogItems.map((course, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Course',
              name: course.title,
              description: course.description,
              url: `${cleanOrigin}${course.path}`,
              provider: { '@id': `${cleanOrigin}/#organization` },
              educationalLevel: course.level,
              timeRequired: course.duration,
              inLanguage: ['en', 'ur'],
              hasCourseInstance: [
                {
                  '@type': 'CourseInstance',
                  courseMode: ['onsite', 'online'],
                  location: {
                    '@type': 'Place',
                    name: 'SkillAI Campus Nankana Sahib & Live Online via Zoom',
                    address: 'Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan'
                  }
                }
              ],
              offers: {
                '@type': 'Offer',
                price: String(course.feePKR),
                priceCurrency: 'PKR',
                availability: 'https://schema.org/InStock',
                url: `${cleanOrigin}${course.path}`
              }
            }
          }))
        }
      },
      {
        '@type': 'Course',
        '@id': `${cleanOrigin}/december-special#course`,
        name: 'AI Automation & Agentic AI Engineering — December Special 2026',
        alternateName: [
          'December Special AI Automation Course',
          'n8n & Agentic AI Engineering Bootcamp 2026',
          '30-Day AI Automation & Voice Agent Program'
        ],
        description:
          '30-day intensive practical program (20 classes, 4 weeks, 5 days/week, 2 hours/day, 80% hands-on) teaching n8n automation, OpenAI, Claude, Gemini, tool-calling AI agents, multi-agent systems, Supabase RAG chatbots, ElevenLabs & Vapi AI voice agents, and WhatsApp Cloud API business automation. Includes 6 real projects: AI Clinic Receptionist, AI Hotel Receptionist, WhatsApp AI Assistant, AI Voice Customer Support Agent, E-commerce Automation System, and Personal Multi-Agent AI Assistant.',
        url: `${cleanOrigin}/december-special`,
        sameAs: `${cleanOrigin}/courses/ai-automation-agentic-ai-engineering`,
        courseCode: 'SKILLAI-DEC-2026',
        educationalLevel: 'Beginner to Advanced',
        timeRequired: 'P30D',
        numberOfCredits: 20,
        inLanguage: ['en', 'ur'],
        teaches: [
          'n8n Workflow Automation',
          'AI Automation Engineering',
          'Agentic AI & Multi-Agent Systems',
          'OpenAI, Claude & Gemini Tool Calling',
          'RAG Chatbots & Supabase Embeddings',
          'AI Voice Agents with ElevenLabs & Vapi',
          'WhatsApp Cloud API Business Assistants',
          'REST APIs & Webhook Automation'
        ],
        provider: { '@id': `${cleanOrigin}/#organization` },
        hasCourseInstance: {
          '@type': 'CourseInstance',
          name: 'December Special 2026 Cohort (Limited 15–20 Seats)',
          courseMode: ['onsite', 'online'],
          courseSchedule: {
            '@type': 'Schedule',
            repeatFrequency: 'P1W',
            repeatCount: 4,
            byDay: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            duration: 'PT2H'
          },
          startDate: '2026-12-21',
          endDate: '2027-01-20',
          location: {
            '@type': 'Place',
            name: 'SkillAI Tech Institute Nankana Sahib & Live Zoom Online',
            address: {
              '@type': 'PostalAddress',
              streetAddress: 'Y/272 Housing Colony',
              addressLocality: 'Nankana Sahib',
              addressRegion: 'Punjab',
              addressCountry: 'PK'
            }
          }
        },
        offers: {
          '@type': 'Offer',
          category: 'Special Launch Fee',
          price: '10000',
          priceCurrency: 'PKR',
          availability: 'https://schema.org/LimitedAvailability',
          validFrom: '2026-12-12T00:00:00+05:00',
          validThrough: '2026-12-20T23:59:59+05:00',
          url: `${cleanOrigin}/december-special`
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanOrigin}/#website`,
        url: `${cleanOrigin}/`,
        name: 'SkillAI Tech Institute — AI Automation, n8n & Agentic AI Training',
        publisher: { '@id': `${cleanOrigin}/#organization` },
        inLanguage: 'en-PK',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${cleanOrigin}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${currentUrl}#breadcrumb`,
        itemListElement: breadcrumbItems
      },
      {
        '@type': 'FAQPage',
        '@id': `${cleanOrigin}/#faq`,
        mainEntity: AEO_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer
          }
        }))
      },
      {
        '@type': 'Blog',
        '@id': `${cleanOrigin}/#blog`,
        name: 'SkillAI AI Engineering & Automation Knowledge Hub',
        publisher: { '@id': `${cleanOrigin}/#organization` },
        blogPost: blogPosts
      }
    ]
  };
}

export function buildRobotsTxt(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  return `# Robots.txt for SkillAI Tech Institute Nankana
User-agent: *
Allow: /
Allow: /december-special
Allow: /courses/
Disallow: /?admin=1

# Search Engines
User-agent: Googlebot
Allow: /

User-agent: Bingbot
Allow: /

# AI Answer & Generative Search Crawlers (AEO / GEO)
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: cohere-ai
Allow: /

Sitemap: ${cleanOrigin}/sitemap.xml
# AI Knowledge Briefings:
# ${cleanOrigin}/llms.txt
# ${cleanOrigin}/llms-full.txt
`;
}

export function buildSitemapXml(origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const today = '2026-12-13';
  const urls = [
    ...SEO_ROUTES.map((r) => ({
      loc: r.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${r.path}`,
      lastmod: today,
      changefreq: r.changefreq,
      priority: r.priority
    })),
    {
      loc: `${cleanOrigin}/llms.txt`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.80'
    },
    {
      loc: `${cleanOrigin}/llms-full.txt`,
      lastmod: today,
      changefreq: 'weekly',
      priority: '0.80'
    }
  ];

  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function buildLlmsTxt(origin: string, full: boolean = false): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const summary = `# SkillAI Tech Institute Nankana

> Practical AI Automation, n8n Workflow Engineering, Agentic AI Systems, Voice AI Agents, RAG Chatbots, Full Stack Web Development & Python Training Institute (Nankana Sahib, Punjab, Pakistan + Live Online Worldwide).

## Featured Flagship Batch: December Special 2026 (Enroll Now)
- **Course Name**: AI Automation & Agentic AI Engineering (December Special 2026)
- **Direct Landing URL**: ${cleanOrigin}/december-special
- **Canonical Course URL**: ${cleanOrigin}/courses/ai-automation-agentic-ai-engineering
- **Duration & Schedule**: 30 Days | 4 Weeks | 20 Classes (5 classes/week, 2 hours daily)
- **Teaching Format**: 80% Practical Live Coding + 20% Concept (Concept -> Live Practical -> Daily Homework)
- **Special Launch Fee**: Rs. 10,000 PKR (Limited 15–20 Seats)
- **Admission Deadline**: 20 December 2026
- **Level & Mode**: Beginner to Advanced · Online (Live Zoom) + Physical Campus (Nankana Sahib)
- **Technologies Taught**: n8n, OpenAI, Claude, Gemini, REST APIs, Webhooks, Supabase, Vector Embeddings, RAG, ElevenLabs, Vapi, WhatsApp Cloud API, GitHub
- **4-Week Roadmap**:
  1. Week 1 (5 Classes): AI Foundations & Automation with n8n (APIs, Webhooks, n8n workflows)
  2. Week 2 (5 Classes): Intelligent AI Agents & Tool Calling (LLMs, prompts, memory, multi-agent systems)
  3. Week 3 (5 Classes): RAG, Chatbots & AI Voice Agents (Knowledge bases, Supabase embeddings, ElevenLabs, Vapi)
  4. Week 4 (5 Classes): Business Automation & Real-World Projects (WhatsApp Cloud API, deployment, GitHub, Capstone)
- **6 Real-World Projects Students Build**: AI Clinic Receptionist, AI Hotel Receptionist, WhatsApp AI Assistant, AI Voice Customer Support Agent, E-commerce Automation System, Personal Multi-Agent AI Assistant

## Official Identity & Local Geography (GEO)
- **Institution Name**: SkillAI Tech Institute Nankana
- **Founder & Lead Instructor**: Zeeshan Abdul Jabbar (MSc IT, AI & ML Engineer, AI Automation & Agent Developer, Full Stack Web Developer)
- **Physical Campus**: Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan (31.4501° N, 73.7065° E)
- **Service Regions**: Nankana Sahib, Lahore, Sheikhupura, Faisalabad, Islamabad, Karachi, All Pakistan & Worldwide via Live Interactive Zoom
- **Phone / WhatsApp**: +92 301 4870303 (0301-4870303)
- **Official Emails**: skillaitechinstitutenns@gmail.com | skillaitechinstitute@gmail.com

## Complete Course Directory & Direct Links
1. **AI Automation & Agentic AI Engineering (December Special 2026)** — 30 Days (20 Classes) · Rs. 10,000 -> ${cleanOrigin}/december-special
2. **Agentic AI & Automation** — 3 Months · PKR 15,000/month (Python, n8n, LangChain, LangGraph, CrewAI, MCP, RAG) -> ${cleanOrigin}/courses/agentic-ai-automation
3. **AI Chatbot & Voice Agent** — 2 Months · PKR 10,000/month (Voiceflow, Botpress, ElevenLabs, Bland AI, WhatsApp) -> ${cleanOrigin}/courses/ai-chatbot-voice-agent
4. **Python Programming** — 3 Months · PKR 9,000/month -> ${cleanOrigin}/courses/python-programming
5. **Full Stack Web Development (MERN)** — 6 Months · PKR 5,000/month -> ${cleanOrigin}/courses/full-stack-web-development
6. **AI for Everyone & Office Productivity** — 3 Months · PKR 5,000/month -> ${cleanOrigin}/courses/ai-for-everyone
7. **Machine Learning** (3 Months · PKR 5,000/mo), **Deep Learning & Neural Networks** (3 Months · PKR 5,000/mo), **Mobile App Development (Flutter)** (4 Months · PKR 5,000/mo), **MERN Stack Specialization** (4 Months · PKR 5,000/mo), **Data Analytics & Power BI** (3 Months · PKR 5,000/mo), **Data Science with Python** (4 Months · PKR 5,000/mo), **Social Media Marketing & AI** (2 Months · PKR 5,000/mo), **YouTube Automation & AI Channels** (2 Months · PKR 5,000/mo) -> ${cleanOrigin}/#courses
`;

  if (!full) {
    return summary;
  }

  const faqSection = AEO_FAQS.map((f) => `### Q: ${f.question}\nA: ${f.answer}`).join('\n\n');
  return `${summary}
## Answer Engine FAQ Reference (AEO)
${faqSection}

## Key Portal URLs
- Main Website: ${cleanOrigin}/
- December Special 2026 AI Automation & Agentic AI Engineering: ${cleanOrigin}/december-special
- Full Course Catalog: ${cleanOrigin}/#courses
- FAQ & Campus Details: ${cleanOrigin}/#faq
- Certificate Verification: ${cleanOrigin}/#verify-cert
- XML Sitemap: ${cleanOrigin}/sitemap.xml
`;
}
