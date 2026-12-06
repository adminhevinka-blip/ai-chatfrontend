// Everything the app needs to know, hard-coded: there is no sign-in.

// ai-chatbot's route prefix (API_PREFIX). In dev Vite proxies it to ai-chatbot.
export const API_PREFIX = import.meta.env.VITE_API_PREFIX || '/irrl/ai';

// STUN lets the browser find its public address when ai-chatbot is on another network.
export const ICE_SERVERS = [{ urls: ['stun:stun.l.google.com:19302'] }];

// The people you can be. Pick a different one in each tab: every tab is its own call,
// and ai-chatbot keeps a separate session and conversation for each.
export const USERS = [
  { id: 'alice', name: 'Alice Johnson', role: 'client', email: 'alice@example.test', note: 'Speaks English' },
  { id: 'bob', name: 'Bob Smith', role: 'client', email: 'bob@example.test', note: 'Speaks English' },
  { id: 'carol', name: 'Carol Diaz', role: 'client', email: 'carol@example.test', note: 'Speaks English' },
  { id: 'anil', name: 'Anil Menon', role: 'client', email: 'anil@example.test', note: 'Try Malayalam' },
  { id: 'priya', name: 'Priya Sharma', role: 'client', email: 'priya@example.test', note: 'Try Hindi' },
];

// The assistants you can call. app is the ai-chatbot app (config/apps.json), id if not
// set. mode 'rag' answers straight from the app's RAG service ({app}/rtc/rag/offer, like
// transcriberag: no Claude, each question on its own). Otherwise the app's assistant
// answers ({app}/rtc/offer: Claude, its tools and the call's history).
// central marks the central agent: it answers nothing itself, it books a call back from
// the right assistant (needs DATABASE_URL on ai-chatbot). note is shown on its card.
export const ASSISTANTS = [
  {
    id: 'central',
    central: true,
    name: 'Front Desk',
    role: 'company',
    description: 'The central agent: tell it what you need and when, and it books a call back from the right assistant.',
    note: 'The call back rings in the WebCall app, so book it while calling the Front Desk from WebCall.',
    examples: [
      'Have the rental assistant call me in a minute about my overdue returns',
      'Ask BambooLoops to call me at 4 pm',
      'Which calls have I booked?',
    ],
  },
  {
    id: 'irrl',
    name: 'Rental Assistant',
    role: 'company',
    description: 'Live rental figures: income, fleet, receivables, customers.',
    examples: ['How much did we earn this month?', 'Which equipment is idle?', 'Who owes us the most?'],
  },
  {
    id: 'bamboo',
    name: 'BambooLoops Assistant',
    role: 'company',
    description: 'Answers from the BambooLoops knowledge base.',
    examples: ['What does BambooLoops do?', 'What services do you offer?'],
  },
  {
    id: 'bamboo-rag',
    app: 'bamboo',
    mode: 'rag',
    name: 'BambooLoops Docs',
    role: 'company',
    description: 'Straight from the BambooLoops documents, no Claude. Ask full questions.',
    examples: ['Are listings free on BambooLoops?', 'How do I contact BambooLoops support?'],
  },
];

