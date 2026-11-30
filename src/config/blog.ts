export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: string;
  image: string;
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'how-to-choose-right-tandoor-for-restaurant',
    title: 'How to Choose the Right Tandoor for Your Restaurant',
    excerpt: 'Clay, gas, or electric? This guide breaks down every option — capacity, fuel costs, maintenance — so you can pick the tandoor that fits your kitchen and budget.',
    date: '2024-11-20',
    readTime: '5 min read',
    category: 'Buying Guide',
    image: '/images/blog/choose-tandoor.jpg',
  },
  {
    slug: 'commercial-kitchen-setup-checklist',
    title: 'Complete Commercial Kitchen Setup Checklist for 2025',
    excerpt: "Opening a restaurant or cloud kitchen? Here's the essential equipment checklist — from cooking ranges and fryers to ventilation, refrigeration, and fabrication.",
    date: '2024-11-10',
    readTime: '7 min read',
    category: 'Commercial Kitchen',
    image: '/images/blog/kitchen-setup.jpg',
  },
  {
    slug: 'tandoor-maintenance-tips',
    title: '5 Tandoor Maintenance Tips to Extend Its Life',
    excerpt: 'Proper curing, cleaning, and seasonal storage can double the lifespan of your tandoor. Follow these expert tips from our Ahmedabad workshop.',
    date: '2024-10-28',
    readTime: '4 min read',
    category: 'Maintenance',
    image: '/images/blog/tandoor-maintenance.jpg',
  },
  {
    slug: 'gas-vs-clay-tandoor-comparison',
    title: 'Gas Tandoor vs Clay Tandoor: Which is Better?',
    excerpt: 'Traditional clay gives authentic smoky flavour; gas offers precision and speed. We compare both side-by-side on taste, running cost, and kitchen practicality.',
    date: '2024-10-15',
    readTime: '6 min read',
    category: 'Comparison',
    image: '/images/blog/gas-vs-clay.jpg',
  },
  {
    slug: 'stainless-steel-fabrication-guide',
    title: 'Why Stainless Steel Fabrication Matters in a Commercial Kitchen',
    excerpt: 'Grade 304 vs 202, TIG welding, and food-safe finishes — everything you need to know before ordering custom kitchen counters, sinks, and fabrication work.',
    date: '2024-09-30',
    readTime: '5 min read',
    category: 'Fabrication',
    image: '/images/blog/ss-fabrication.jpg',
  },
  {
    slug: 'cloud-kitchen-equipment-essentials',
    title: 'Essential Equipment for a Cloud Kitchen Startup',
    excerpt: 'Running a delivery-only kitchen? Learn exactly which equipment gives you the most output per square foot — and what you can skip to keep startup costs low.',
    date: '2024-09-18',
    readTime: '6 min read',
    category: 'Commercial Kitchen',
    image: '/images/blog/cloud-kitchen.jpg',
  },
];
