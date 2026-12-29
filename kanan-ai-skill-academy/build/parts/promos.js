/* ===== LIVE / UPCOMING =====
   The six launch courses named in the PRD. Move an id in or out of this list to change its status everywhere. */
const LIVE_COURSES = ['gmail', 'google-forms', 'google-sheets', 'canva', 'linkedin', 'chatgpt-fundamentals'];
const STATUS_LABEL = { live: 'Live', upcoming: 'Upcoming' };
COURSES.forEach(c => { c.status = LIVE_COURSES.includes(c.id) ? 'live' : 'upcoming'; });

/* ===== PROMOS: [short highlight under the logo, line typed in the hero] ===== */
const COURSE_PROMOS = {
  'gmail': ['Tidy inbox', 'Write the email your professor answers. Clear subject, one request, polite sign-off.'],
  'google-workspace': ['Shared files', 'One folder, one plan, everyone in it. Run your next group project in Google Workspace.'],
  'google-forms': ['Quick surveys', 'Ask the right question and watch the answers come in. Build your first survey in Google Forms.'],
  'google-sheets': ['Smart budgets', 'Change one cost and watch the total follow. Build a budget that updates itself in Google Sheets.'],
  'zoom-google-meet': ['Better calls', 'Host the call, share the screen, end on time. Get comfortable running Zoom and Google Meet.'],
  'canva': ['Striking posters', 'Make the poster people stop to read. Learn layout, colour and type in Canva.'],
  'linkedin': ['Strong profile', 'Turn “student seeking opportunities” into a LinkedIn headline recruiters understand.'],
  'whatsapp-business': ['Fast replies', 'Answer customers in seconds with quick replies, labels and a tidy catalogue.'],
  'google-business-profile': ['Found on Maps', 'Help people nearby find the shop. Set up hours, photos and review replies.'],
  'crm-fundamentals': ['No lost leads', 'Know who to call next, and why. Follow a customer from first hello to final yes.'],
  'erp-fundamentals': ['Linked orders', 'See what one order sets in motion: stock, invoice and accounts, step by step.'],
  'lms-fundamentals': ['Clear progress', 'Build a lesson, set a quiz and see who needs a hand.'],
  'chatgpt-fundamentals': ['Study partner', 'Stuck on a topic? Ask ChatGPT to explain it, then have it quiz you.'],
  'claude-fundamentals': ['Deeper reading', 'Hand Claude a long report and ask what it leaves out. Learn to question what you read.'],
  'google-gemini': ['Ask with photos', 'Take a photo and ask a question about it. Explore what Google Gemini can see and explain.'],
  'prompt-engineering': ['Clear prompts', 'Say who, what and by when. Small changes to a prompt make a big difference.'],
  'notebooklm': ['Cited answers', 'Turn a pile of lecture notes into answers you can trace back to the page.'],
  'ai-job-search': ['Tailored CV', 'Match your real experience to the job post, line by line, with AI as your editor.'],
  'presentation-making': ['Clean slides', 'One slide, one idea. Build a deck people remember after you sit down.'],
  'no-code-productivity': ['Apps from blocks', 'Build a working request tracker from simple blocks. No programming needed.'],
  'ai-visual-generation': ['Directed images', 'Describe the scene, then direct it. Guide AI images with light, style and detail.'],
  'ai-voice-audio': ['Clean audio', 'Clean up a recording and turn speech into text you can search.'],
  'workflow-automation': ['Tasks that run', 'Set it up once and let the follow-up email send itself.'],
  'ai-assisted-coding': ['Fixed bugs', 'Read the error, ask a better question, run the test again. Learn to code with AI beside you.']
};

