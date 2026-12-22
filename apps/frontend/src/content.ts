// Workshop codes follow the order within each track. Keep each ID stable for bookmarks.
import type { LabConfig } from "./types";

export const lab: LabConfig = {
  "name": "AI Skill Lab",
  "headline": "Learn AI.",
  "highlight": "By doing.",
  "intro": "Master the digital and AI tools that matter for college, work and what comes next. Start with a hands-on challenge — no login needed.",
  "cta": "Start learning free",
  "about": "AI Skill Lab helps students practice everyday tasks for college and work. In each workshop, you make something you can use, such as an event budget, a study guide or a draft application. The times shown are estimates.\n\nIf you’re new to workplace tools, start with LinkedIn and Presentation Making. For academic work, start with Responsible AI & Academic Integrity, then try ChatGPT Fundamentals and Better Prompting.\n\nUse fictional examples for practice. Save workshops in this browser so you can find them again.",
  "image": "",
  "colors": {
    "heading": "#0956db",
    "action": "#075be4",
    "pop": "#0779fe",
    "accent": "#00a859",
    "page": "#ffffff"
  },
  "workshops": [
    {
      "id": "linkedin",
      "track": "digital",
      "tool": "LinkedIn",
      "time": 35,
      "goal": "Show an employer what you can do, even before your first job.",
      "title": "Build a student profile",
      "task": "A headline, a short About section and a project description that shows your contribution.",
      "steps": [
        "Choose an internship listing. Highlight two skills you have practiced in class or through volunteering.",
        "Write a headline with your field and one skill, such as “Economics student building dashboards in Sheets”. Draft three sentences about your interests, experience and next goal.",
        "Describe a project using the problem, your own contribution and a real result. Ask a classmate which skill the example demonstrates before publishing."
      ],
      "url": "https://www.linkedin.com/",
      "linkLabel": "Open LinkedIn"
    },
    {
      "id": "presentation",
      "track": "digital",
      "tool": "Presentation Making",
      "time": 40,
      "goal": "Explain an idea clearly and give your audience a reason to act.",
      "title": "Pitch a campus improvement in three slides",
      "task": "A two-minute presentation with a specific request and a source for each factual claim.",
      "steps": [
        "Choose a problem you have observed, such as long queues at the library. Identify who could approve a change.",
        "Make one slide each for the problem, evidence and proposed fix. Give each slide a sentence headline and use a single visual to support it.",
        "Rehearse with a timer. Ask a listener to repeat your request and the strongest reason to support it. Revise any slide they found confusing."
      ],
      "url": "https://slides.google.com/",
      "linkLabel": "Open Google Slides"
    },
    {
      "id": "canva",
      "track": "digital",
      "tool": "Canva",
      "time": 30,
      "goal": "Use visual hierarchy, contrast and spacing to make event details easy to scan.",
      "title": "Design a campus event poster",
      "task": "An A4 poster and a phone-friendly version with the same event details.",
      "steps": [
        "Invent a student club event. Write its name, date, time, venue and how to join.",
        "Start with an A4 design. Use one large headline, a supporting image and a short block of event details. Limit the design to two fonts.",
        "Ask a friend to find the date and venue in five seconds. Adjust the layout, export a PDF and adapt the design to a square image for social media."
      ],
      "url": "https://www.canva.com/",
      "linkLabel": "Open Canva"
    },
    {
      "id": "gmail",
      "track": "digital",
      "tool": "Gmail",
      "time": 25,
      "goal": "Write a professional request and keep track of follow-ups.",
      "title": "Request feedback from a mentor",
      "task": "A draft email with a clear subject, a specific request and a reminder to follow up.",
      "steps": [
        "Choose a class project. Use a subject such as “Feedback on my project outline by Friday”. Address the draft to yourself for practice.",
        "Explain the context in one sentence. Ask one question, state a reasonable deadline and add a polite closing. Attach a sample document or check the access settings on its link.",
        "Send the test to yourself. Check the attachment on your phone, label the message Projects and snooze it until your follow-up date."
      ],
      "url": "https://mail.google.com/",
      "linkLabel": "Open Gmail"
    },
    {
      "id": "forms",
      "track": "digital",
      "tool": "Google Forms",
      "time": 30,
      "goal": "Choose question types, validate responses and review a survey summary.",
      "title": "Collect workshop preferences",
      "task": "A tested interest form and a summary showing which session students prefer.",
      "steps": [
        "Create a form with a multiple-choice topic, a preferred time and an optional question. Turn off email collection if you want anonymous replies.",
        "Make the first two questions required. Preview the form and test what happens when a required answer is blank.",
        "Enter five fictional responses. Open the response summary, identify the most popular slot and link a spreadsheet for further analysis."
      ],
      "url": "https://forms.google.com/",
      "linkLabel": "Open Google Forms"
    },
    {
      "id": "calendar",
      "track": "digital",
      "tool": "Google Calendar",
      "time": 25,
      "goal": "Coordinate study time across busy schedules and avoid missed deadlines.",
      "title": "Plan a group study week",
      "task": "A calendar with two study blocks, a mock group meeting and a deadline reminder.",
      "steps": [
        "Add an assignment deadline. Work backward to reserve two focused study blocks and give each one a specific task.",
        "Create a practice meeting with a time zone, agenda, meeting link and reminder. Use your own calendar for this exercise.",
        "Review the week for conflicts. Move one study block and check that the other events and reminders still make sense."
      ],
      "url": "https://calendar.google.com/",
      "linkLabel": "Open Calendar"
    },
    {
      "id": "meet",
      "track": "digital",
      "tool": "Zoom & Google Meet",
      "time": 30,
      "goal": "Host a short online meeting and share only the material participants need.",
      "title": "Run a five-minute team check-in",
      "task": "A meeting invitation, a screen-sharing rehearsal and notes assigning the next action.",
      "steps": [
        "Choose Zoom or Google Meet. Prepare a two-item agenda, create a test meeting and check how the waiting room or host admission controls work.",
        "Join with a practice partner. Check your microphone, captions and camera, then share a single presentation window. Ask what they can see.",
        "Stop sharing, agree on one action with an owner and due date, and end the session. Locate the equivalent host controls in the other tool."
      ],
      "url": "https://meet.google.com/",
      "linkLabel": "Open Google Meet"
    },
    {
      "id": "sheets",
      "track": "digital",
      "tool": "Google Sheets",
      "time": 40,
      "goal": "Use formulas, filters and totals to check a budget.",
      "title": "Track expenses for a club event",
      "task": "A working budget that recalculates correctly when quantities change.",
      "steps": [
        "Create columns A through D for item, quantity, unit cost and total. Enter five items, starting with 10 notebooks at 25 each.",
        "In D2 enter =B2*C2 and fill down through D6. Use =SUM(D2:D6) in D7. Format the cost columns as currency.",
        "Filter the five item rows to find the biggest expense. Change the notebook quantity from 10 to 12 and confirm the grand total rises by 50."
      ],
      "url": "https://sheets.google.com/",
      "linkLabel": "Open Sheets"
    },
    {
      "id": "dashboards",
      "track": "digital",
      "tool": "Dashboards",
      "time": 45,
      "goal": "Choose metrics and charts that answer a decision-maker’s question.",
      "title": "Compare attendance across workshops",
      "task": "A one-page dashboard with two key figures, a chart and a recommendation.",
      "steps": [
        "In a spreadsheet, enter three workshops with registrations of 20, 30 and 50 and attendance of 18, 21 and 35.",
        "Calculate total attendance and the overall attendance rate by dividing total attendees by total registrations. Show attendance rates by workshop in a bar chart.",
        "Check for 74 attendees and a 74% overall rate. Explain why the workshop with the most attendees did not have the highest rate. Suggest one follow-up."
      ],
      "url": "https://sheets.google.com/",
      "linkLabel": "Open Sheets"
    },
    {
      "id": "whatsapp",
      "track": "digital",
      "tool": "WhatsApp Business",
      "time": 30,
      "goal": "Organize customer inquiries and write concise replies with a consistent tone.",
      "title": "Set up a practice help desk",
      "task": "A draft business description, three quick replies and a system for tracking open conversations.",
      "steps": [
        "Invent a campus stationery store. Draft a short business description, opening hours and a greeting. You can work in a document without a business number.",
        "Write quick replies for prices, pickup times and returns. Choose a shortcut for each and draft labels for New, Waiting and Resolved.",
        "Role-play a pickup inquiry with a partner. Select the right reply, personalize it and decide when to change the label to Resolved."
      ],
      "url": "https://business.whatsapp.com/",
      "linkLabel": "Explore WhatsApp Business"
    },
    {
      "id": "crm",
      "track": "digital",
      "tool": "CRM",
      "time": 40,
      "goal": "Use a customer relationship management system to track conversations and next steps.",
      "title": "Build a sponsorship pipeline",
      "task": "A five-record contact tracker with a stage, owner and follow-up date for every active lead.",
      "steps": [
        "Use a spreadsheet or a training CRM. Add five fictional sponsors with columns for organization, stage, last contact, owner, next action and due date.",
        "Assign stages such as New, Contacted, Meeting booked and Closed. Record a mock reply and update the corresponding stage and next action.",
        "Filter active leads by due date. Identify the first two people to follow up with and explain how the contact history shapes each message."
      ],
      "url": "https://sheets.google.com/",
      "linkLabel": "Build a tracker in Sheets"
    },
    {
      "id": "erp",
      "track": "digital",
      "tool": "ERP",
      "time": 45,
      "goal": "Trace how purchasing, inventory and finance share records in enterprise resource planning.",
      "title": "Follow a purchase from order to payment",
      "task": "A linked order, receipt and invoice with a stock discrepancy flagged for review.",
      "steps": [
        "Make three spreadsheet tabs for orders, stock receipts and invoices. Give each record the same reference, PO-101. Order 20 notebooks at 25 each.",
        "Record a delivery of 18 notebooks and an invoice for 20. Start with zero stock and update the balance using the actual delivery.",
        "Compare the order, receipt and invoice. Flag the missing two units and the 50 difference before approving payment. Describe what changes when the remaining units arrive."
      ],
      "url": "https://sheets.google.com/",
      "linkLabel": "Model the order in Sheets"
    },
    {
      "id": "lms",
      "track": "digital",
      "tool": "LMS",
      "time": 25,
      "goal": "Navigate a learning management system and confirm that an assignment reached the right place.",
      "title": "Practice submitting an assignment",
      "task": "A submission checklist covering the file, deadline, receipt and feedback location.",
      "steps": [
        "Open a practice course in your institution’s LMS or use a sample assignment brief. Locate the deadline, time zone, file requirements and grading rubric.",
        "Name a sample file clearly and check that it opens. Use a practice assignment to rehearse uploading and submitting. If there is no sandbox, write down the steps instead.",
        "Identify where the submission status, timestamp and instructor feedback appear. Explain how you would tell a draft from a final submission."
      ],
      "url": "",
      "linkLabel": ""
    },
    {
      "id": "business",
      "track": "digital",
      "tool": "Google Business Profile",
      "time": 30,
      "goal": "Prepare accurate information that helps people find and evaluate a local business.",
      "title": "Audit a local business listing",
      "task": "A mock listing and two professional responses to sample reviews.",
      "steps": [
        "Choose a fictional neighborhood café. Draft its name, category, hours, public contact information and a description of what it offers.",
        "Check the details against a mock storefront sign and menu. Note any conflicting hours and list three useful photos.",
        "Draft a thank-you response and a reply to a complaint without revealing personal details. Keep the practice listing offline. Only authorized representatives should manage real profiles."
      ],
      "url": "https://support.google.com/business/",
      "linkLabel": "View profile guidance"
    },
    {
      "id": "workspace",
      "track": "digital",
      "tool": "Google Workspace",
      "time": 45,
      "goal": "Coordinate a team project across Drive, Docs, Sheets and Calendar.",
      "title": "Create a shared project workspace",
      "task": "A project folder with a brief, task tracker, review meeting and appropriate access levels.",
      "steps": [
        "Create a Drive folder for a sample event. Add a Docs brief with the aim and deadline and a Sheets tracker with owners, tasks and due dates.",
        "Link the tracker from the brief. Decide who needs viewer, commenter or editor permissions. Keep access restricted to intended collaborators.",
        "Add a calendar review with a link to the brief. Use a practice comment to request one change and check version history after editing."
      ],
      "url": "https://drive.google.com/",
      "linkLabel": "Open Google Drive"
    },
    {
      "id": "openai",
      "track": "ai",
      "tool": "ChatGPT Fundamentals",
      "time": 30,
      "goal": "Use context and follow-up questions to turn notes into an interactive quiz.",
      "title": "Quiz yourself on one lecture",
      "task": "Five practice questions and a corrected explanation of one topic you found difficult.",
      "steps": [
        "Select a short passage from notes you are allowed to share. Remove private details. Write down the key ideas before opening ChatGPT.",
        "Paste the passage and ask, “Using only these notes, ask me five questions one at a time. Wait for each answer, then point to the line that supports your feedback.”",
        "Check each explanation against your notes. Flag any unsupported feedback and write one corrected answer in your own words."
      ],
      "url": "https://chatgpt.com/",
      "linkLabel": "Open ChatGPT"
    },
    {
      "id": "prompting",
      "track": "ai",
      "tool": "Better Prompting",
      "time": 30,
      "goal": "Write instructions that specify the audience, constraints and output format.",
      "title": "Compare two versions of a prompt",
      "task": "A reusable prompt and a short comparison of the two outputs.",
      "steps": [
        "Start with “Make a study plan”. Record which details the tool guessed, including your available time or topics.",
        "Try again with “I have three evenings of 40 minutes each to revise fractions, ratios and percentages. Give me a table with one exercise and one self-check per evening.”",
        "Score both responses for relevance, accuracy and feasibility. Change one constraint, run the prompt again and record which change helped most."
      ],
      "url": "https://chatgpt.com/",
      "linkLabel": "Test a prompt"
    },
    {
      "id": "notebooklm",
      "track": "ai",
      "tool": "NotebookLM Fundamentals",
      "time": 35,
      "goal": "Ask questions about selected sources and trace answers back to the original passages.",
      "title": "Build a course revision notebook",
      "task": "A revision sheet with three key ideas and verified source references.",
      "steps": [
        "Create a notebook with two short readings you have permission to upload. Give the sources distinct names.",
        "Ask for three shared concepts, one disagreement and the passages that support each point. Open the source references and read the surrounding paragraphs.",
        "Correct any unsupported comparison. Write three revision questions with the relevant source and section beside each answer."
      ],
      "url": "https://notebooklm.google.com/",
      "linkLabel": "Open NotebookLM"
    },
    {
      "id": "research",
      "track": "ai",
      "tool": "AI-Assisted Research & Study",
      "time": 45,
      "goal": "Use AI to plan a search, compare sources and distinguish evidence from interpretation.",
      "title": "Build an evidence table",
      "task": "A table comparing two real sources and a paragraph explaining what remains uncertain.",
      "steps": [
        "Ask an AI tool for search terms about a focused question, such as how sleep affects recall in university students. Choose two searches to try.",
        "Locate and read two sources through a library or scholarly search. Record authors, year, research method, findings, limitations and a working link.",
        "Compare an AI summary with your evidence table. Verify every claim and citation in the original sources. Draft your own answer and note one limitation."
      ],
      "url": "https://scholar.google.com/",
      "linkLabel": "Search Google Scholar"
    },
    {
      "id": "job",
      "track": "ai",
      "tool": "AI-Assisted Job Search",
      "time": 40,
      "goal": "Match a job description to real experience and improve the wording of an application.",
      "title": "Tailor a résumé to an internship",
      "task": "A three-row skills comparison, two accurate résumé bullets and an interview question.",
      "steps": [
        "Choose a public internship description and identify three requirements. Write down a real project, task or course that demonstrates each one, or mark a gap.",
        "Remove contact details and sensitive information. Ask an AI tool to suggest two résumé bullets using only the experience you supplied and to flag missing evidence.",
        "Delete invented figures or responsibilities. Rewrite in your own voice, check each claim and practice answering a question about one of the projects."
      ],
      "url": "https://www.linkedin.com/jobs/",
      "linkLabel": "Browse LinkedIn Jobs"
    },
    {
      "id": "nocode",
      "track": "ai",
      "tool": "Beginner No-Code Productivity",
      "time": 40,
      "goal": "Connect a form to a spreadsheet so new requests appear without manual copying.",
      "title": "Build a request tracker without code",
      "task": "A working form and response sheet with three test submissions and a status field.",
      "steps": [
        "Create a Google Form for club equipment requests. Include an item, quantity and date. Use fictional requests and avoid collecting names.",
        "In Responses, link a new Google Sheet. Submit two test requests. In a spare column, add a status dropdown with New, Approved and Returned.",
        "Submit a third request and check that it appears as a new row. Assign a status, filter for open items and explain which steps still need a person."
      ],
      "url": "https://forms.google.com/",
      "linkLabel": "Open Google Forms"
    },
    {
      "id": "integrity",
      "track": "ai",
      "tool": "Responsible AI & Academic Integrity",
      "time": 30,
      "goal": "Decide when AI assistance is permitted and document how you used it.",
      "title": "Review an assignment before submission",
      "task": "A checklist and an example disclosure that follows the assignment rules.",
      "steps": [
        "Read an assignment brief and your institution’s policy. Mark brainstorming, editing and drafting as permitted, prohibited or unclear. Ask your instructor about unclear cases.",
        "Review a sample AI-generated paragraph. Trace factual claims to original sources, flag invented references and identify any confidential information that should never be uploaded.",
        "If permitted, write a disclosure naming the tool, its purpose, what you kept and how you checked it. If AI use is prohibited, outline a way to complete the task independently."
      ],
      "url": "",
      "linkLabel": ""
    }
  ],
  "digitalName": "Digital & Workplace Essentials",
  "digitalIntro": "Build a profile, run meetings and manage data with tools like LinkedIn, Canva and Google Sheets.",
  "aiName": "AI & Academic Productivity",
  "aiIntro": "Practice prompting, research and responsible study with ChatGPT and NotebookLM."
};
