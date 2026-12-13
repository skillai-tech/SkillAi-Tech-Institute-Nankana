import { INSTITUTE_INFO } from '../data/instituteData';
import { adminStore } from './adminStore';
import { websiteStore } from './websiteStore';

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Admissions' | 'Courses & Fees' | 'Online & Campus' | 'Certification & Careers';
}

export const INSTITUTE_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    category: 'Admissions',
    question: 'What courses are offered at SkillAI Tech Institute Nankana?',
    answer:
      'SkillAI Tech Institute Nankana offers practical, project-based training including the December Special 2026 30-day intensive in AI Automation & Agentic AI Engineering (20 classes, Rs. 10,000), Agentic AI & Automation, AI Chatbots & Voice Agents, Full Stack Web Development (MERN), Python Programming, Data Analytics & Power BI, Mobile App Development, Social Media Marketing, and AI for Everyone.'
  },
  {
    id: 'faq-2',
    category: 'Online & Campus',
    question: 'Where is SkillAI Tech Institute located and are online classes available?',
    answer:
      'Our physical campus and modern AI Workstation Lab is located at Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan. We also conduct live interactive Online classes via Zoom with full HD lecture recordings and lifetime Student Portal LMS access for students across Pakistan and worldwide.'
  },
  {
    id: 'faq-3',
    category: 'Courses & Fees',
    question: 'What are the monthly course fees and batch timings at SkillAI?',
    answer:
      'Monthly program fees start at PKR 5,000/month across most programs (Full Stack Web Development, Mobile App Development, Data Analytics, Data Science, Social Media Marketing, YouTube Automation, Machine Learning, Deep Learning, and AI for Everyone), while Python Programming is PKR 9,000/month, AI Chatbot & Voice Agent is PKR 10,000/month, Agentic AI & Automation is PKR 15,000/month, and our 30-day December Special 2026 AI Automation & Agentic AI Engineering intensive is Rs. 10,000 total (15–20 seats). Flexible Morning, Evening, Night, and Weekend batches are available.'
  },
  {
    id: 'faq-4',
    category: 'Admissions',
    question: 'Do I need prior coding or IT experience to join AI or Web Development courses?',
    answer:
      'No prior coding experience is required for beginner-friendly tracks. All programs start from fundamentals and follow a 70% practical, hands-on lab methodology so school students, university graduates, and working professionals can build real production projects.'
  },
  {
    id: 'faq-5',
    category: 'Certification & Careers',
    question: 'Does SkillAI provide verified certificates after course completion?',
    answer:
      'Yes. Every student who completes their coursework and capstone project receives an official SkillAI Tech Institute certificate with a unique Credential ID (such as SKILLAI-2026-00125) that employers and international freelance clients can instantly verify on our website Verify Certificate portal.'
  },
  {
    id: 'faq-6',
    category: 'Certification & Careers',
    question: 'Who is the founder and lead instructor of SkillAI Tech Institute Nankana?',
    answer:
      'SkillAI Tech Institute Nankana was founded by Zeeshan Abdul Jabbar (MSc IT, AI & Machine Learning Engineer, AI Automation & Agent Developer, and Full Stack Web Developer), who personally mentors students on real-world AI systems and global freelancing.'
  },
  {
    id: 'faq-7',
    category: 'Online & Campus',
    question: 'How does the SkillAI Student Portal (LMS) work?',
    answer:
      'Once enrolled and approved by Admin, each student gets private access to the SkillAI Student Portal (LMS) using their Student ID, email, or WhatsApp number and personal password to watch recorded lectures, submit GitHub assignments, track attendance and fee receipts, and download verified certificates.'
  },
  {
    id: 'faq-8',
    category: 'Courses & Fees',
    question: 'Does SkillAI build custom AI chatbots, voice agents, or business websites for companies?',
    answer:
      'Yes. Through SkillAI Business Solutions, our engineering team develops domain-specific RAG chatbots, WhatsApp lead automation workflows with n8n, AI voice booking receptionists, custom web applications, and performance marketing systems for businesses in Pakistan and internationally.'
  }
];

const JSON_LD_SCRIPT_ID = 'skillai-structured-data-graph';

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
) {
  if (typeof document === 'undefined') return;
  let el = document.querySelector(`meta[${attribute}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string) {
  if (typeof document === 'undefined') return;
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function syncDynamicSEOSchema(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const baseUrl = `${window.location.origin}${window.location.pathname}`;
  const cleanOrigin = window.location.origin;

  // Dynamic Canonical & Social URLs
  upsertCanonicalLink(baseUrl);
  upsertMetaTag('property', 'og:url', baseUrl);
  upsertMetaTag('property', 'og:image', `${cleanOrigin}/logo.png`);
  upsertMetaTag('name', 'twitter:image', `${cleanOrigin}/logo.png`);

  const courses = adminStore.getCourses();
  const blogs = websiteStore.getBlogs();
  const hero = websiteStore.getHero();

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['EducationalOrganization', 'LocalBusiness'],
        '@id': `${cleanOrigin}/#organization`,
        name: 'SkillAI Tech Institute Nankana',
        alternateName: 'SkillAI Institute',
        url: cleanOrigin,
        logo: `${cleanOrigin}/logo.png`,
        image: `${cleanOrigin}/logo.png`,
        description:
          hero?.subtitle ||
          'Practical AI, Agentic Automation, Full Stack Web Development, Data Analytics & Digital Skills Training Institute in Nankana Sahib, Punjab, Pakistan.',
        slogan: INSTITUTE_INFO.tagline,
        telephone: INSTITUTE_INFO.phoneInternational,
        email: INSTITUTE_INFO.email,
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
          { '@type': 'AdministrativeArea', name: 'Punjab, Pakistan' },
          { '@type': 'Country', name: 'Pakistan' },
          { '@type': 'Place', name: 'Worldwide (Online Live via Zoom)' }
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday'
            ],
            opens: '09:00',
            closes: '21:30'
          }
        ],
        founder: {
          '@type': 'Person',
          name: INSTITUTE_INFO.founder.name,
          jobTitle: INSTITUTE_INFO.founder.role,
          knowsAbout: [
            'Artificial Intelligence',
            'Machine Learning',
            'Agentic AI Systems',
            'n8n Workflow Automation',
            'Full Stack Web Development'
          ]
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'SkillAI Technical Training Courses',
          itemListElement: courses.map((course, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Course',
              name: course.title,
              description: course.description,
              provider: {
                '@id': `${cleanOrigin}/#organization`
              },
              educationalLevel: course.level,
              timeRequired: course.duration,
              hasCourseInstance: [
                {
                  '@type': 'CourseInstance',
                  courseMode: ['onsite', 'online'],
                  location: {
                    '@type': 'Place',
                    name: 'SkillAI Campus Nankana Sahib & Zoom Online',
                    address: 'Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan'
                  }
                }
              ],
              offers: {
                '@type': 'Offer',
                price: String(course.feePKR || 10000),
                priceCurrency: 'PKR',
                availability: 'https://schema.org/InStock',
                url: `${cleanOrigin}/#courses`
              }
            }
          }))
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${cleanOrigin}/#website`,
        url: cleanOrigin,
        name: 'SkillAI Tech Institute Nankana',
        publisher: {
          '@id': `${cleanOrigin}/#organization`
        },
        inLanguage: 'en-PK',
        potentialAction: {
          '@type': 'SearchAction',
          target: `${cleanOrigin}/#courses?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      },
      {
        '@type': 'FAQPage',
        '@id': `${cleanOrigin}/#faq`,
        mainEntity: INSTITUTE_FAQS.map((faq) => ({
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
        name: 'SkillAI Knowledge Hub & Articles',
        publisher: {
          '@id': `${cleanOrigin}/#organization`
        },
        blogPost: blogs.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.summary,
          articleSection: post.category,
          datePublished: post.date,
          image: post.imageUrl && post.imageUrl.startsWith('http')
            ? post.imageUrl
            : `${cleanOrigin}/logo.png`,
          author: {
            '@type': 'Organization',
            name: 'SkillAI Academic Team'
          }
        }))
      }
    ]
  };

  let scriptEl = document.getElementById(JSON_LD_SCRIPT_ID) as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = JSON_LD_SCRIPT_ID;
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(graph);
}
