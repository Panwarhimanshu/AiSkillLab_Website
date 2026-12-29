/* ===================================================================
   LESSONS: everything the falcon says and asks, course by course.
   Level titles come from each course's curriculum in index.html, so level 1 here
   teaches curriculum module 1, and so on up to level 5.

   hi    what the falcon says when someone taps the course logo
   ask   one personal question about the course: [option, falcon's reply] x 3, least to most experienced
   win   what the falcon says after level 5
   levels[n] = [teaching line, exercise, exercise, exercise]

   Exercise helpers (always write the RIGHT answer first, the app shuffles):
   q(question, [right, wrong, wrong], why)          pick one
   f(sentence with ___, [right, wrong, wrong], why) fill the gap
   b(task, 'tiles in order', 'extra tiles', why)    build a line from tiles ("_" keeps words on one tile)
   o(task, [first, second, third, ...], why)        put steps in order
   m(task, [[left, right], ...])                    match pairs
   =================================================================== */
const LESSONS = (() => {
const q = (ask, options, why) => ({ type: 'pick', ask, options, why });
const f = (ask, options, why) => ({ type: 'fill', ask, options, why });
const b = (ask, answer, extra, why) => ({ type: 'build', ask, answer: answer.split(' ').map(w => w.replace(/_/g, ' ')), extra: extra.split(' ').filter(Boolean).map(w => w.replace(/_/g, ' ')), why });
const o = (ask, steps, why) => ({ type: 'order', ask, answer: steps, extra: [], why });
const m = (ask, pairs) => ({ type: 'match', ask, pairs });

return {
  'gmail': {
    hi: 'Ah, the inbox. Give me five short levels and yours will feel like a tidy desk.',
    ask: ['Be honest. What does your inbox look like today?', [
      ['A pile I try not to look at', 'I have seen worse, I promise. We will start with the basics.'],
      ['Busy, but I cope', 'Good. A few labels and filters will take a load off you.'],
      ['Pretty tidy already', 'Nice work! Then you will enjoy the search tricks in level 4.']]],
    win: 'You can write, sort, search and protect an inbox now. That is a skill you will use every single day.',
    levels: [
      ['Let us look around first. New mail lands in the Inbox. Star what matters. Archive what is finished: it leaves the inbox but is never lost.',
        q('You have dealt with an email but may need it next month. What do you do?', ['Archive it', 'Delete it', 'Mark it as spam'], 'Archived mail leaves the inbox and stays searchable in All Mail.'),
        m('Match each place to what you find there', [['Inbox', 'New mail'], ['Sent', 'Mail you wrote'], ['Drafts', 'Mail you have not finished'], ['Starred', 'Mail you marked as important']]),
        f('An email you archived is still kept in ___.', ['All Mail', 'Spam', 'Bin'], 'All Mail holds everything except spam and deleted mail.')],
      ['A busy person reads the subject first. Make it say what you need, then ask for one thing in the email.',
        b('Build a clear subject line for your professor', 'Extension request: lab report due Thursday', 'Hello URGENT', 'It names the request, the work and the date.'),
        q('Which closing suits an email to a professor?', ['Kind regards, Meera', 'Cya, M', 'Reply fast!!'], 'Polite and short, with your name so they know who is asking.'),
        q('Three people should see your email, but not each other’s addresses. Where do they go?', ['Bcc', 'Cc', 'Subject'], 'Bcc hides recipients from one another.')],
      ['Labels are like coloured folders, and one email can wear several. Filters put the labels on for you while you sleep.',
        q('What can a Gmail filter do?', ['Label new mail automatically', 'Write your replies', 'Make the internet faster'], 'A filter watches for matching mail and acts on it.'),
        o('Put these in order to create a filter', ['Open the search options', 'Enter the sender’s address', 'Choose Create filter', 'Tick Apply the label'], 'Say what to look for first, then what to do with it.'),
        f('One email can have ___ label.', ['more than one', 'only one', 'never a'], 'A message from college about a job can be both College and Career.')],
      ['Never scroll for an old email again. Tell the search box who sent it, or that it has an attachment.',
        q('Which search finds mail from Asha that has a file attached?', ['from:asha has:attachment', 'asha please find file', 'to:asha is:unread'], 'Search operators narrow things down in one go.'),
        m('Match the search to the result', [['from:hr', 'Mail sent by HR'], ['has:attachment', 'Mail with files'], ['is:unread', 'Mail you have not opened'], ['subject:invoice', 'Invoice in the subject']]),
        q('You send the same reply every week. What saves you typing it?', ['A template', 'A star', 'A new account'], 'Save it once as a template, then insert it when you need it.')],
      ['Your email opens the door to your other accounts. Let us put a second lock on it.',
        q('What does two-step verification ask for?', ['Your password and a second proof', 'Two email addresses', 'Your password twice'], 'Someone with only your password still cannot get in.'),
        q('An email says “Your account closes in 1 hour, click here”. What is wisest?', ['Do not click. Check in your account directly', 'Click quickly', 'Forward it to friends'], 'Hurry is a favourite trick of phishing emails.'),
        f('A recovery phone number helps you ___.', ['get back into your account', 'send bigger files', 'block adverts'], 'Keep it up to date so you are never locked out.')]
    ]
  },

  'google-workspace': {
    hi: 'Group project? Shared budget? This is where everybody finally works on the same file.',
    ask: ['How do your group projects usually go?', [
      ['Files fly around on chat', 'Final_v7_REAL_final. I know that file. We will fix this together.'],
      ['We share a doc or two', 'Lovely start. Now let us connect the pieces.'],
      ['Everything is in one shared folder', 'You are the one everybody relies on. Let us make you quicker.']]],
    win: 'One folder, one plan, one version. Your next team will be glad you are in it.',
    levels: [
      ['Workspace is a set of tools that talk to each other. Pick the right one and half the job is done.',
        m('Match the job to the tool', [['Write a report', 'Docs'], ['Track a budget', 'Sheets'], ['Present an idea', 'Slides'], ['Keep the files', 'Drive']]),
        q('Where should a team keep every file for one project?', ['One shared Drive folder', 'Each person’s desktop', 'A chat group'], 'One home for the files means nobody asks where things are.'),
        f('You use Google ___ to find a time that suits everyone.', ['Calendar', 'Slides', 'Forms'], 'Calendar can show when people are free if they share it.')],
      ['A good document is easy to skim. Use heading styles and Docs builds the outline for you.',
        q('Why use a heading style instead of just bold text?', ['It builds an outline you can click', 'It prints faster', 'It hides the text'], 'Headings also feed the table of contents.'),
        o('Put a simple report in order', ['Title', 'Summary', 'Findings', 'Next steps'], 'Tell the reader the point early, then show how you got there.'),
        f('Docs saves your work ___.', ['automatically', 'only on Fridays', 'when you print'], 'Changes are saved to Drive as you type.')],
      ['Sharing is about choosing how much someone can do: look, comment or change.',
        m('Match the access to what it allows', [['Viewer', 'Read only'], ['Commenter', 'Read and leave notes'], ['Editor', 'Change the content']]),
        q('Your teacher should give feedback but not change your text. Which access?', ['Commenter', 'Editor', 'Owner'], 'They can leave notes and your words stay yours.'),
        b('Build a file name your team can find later', 'Water_project - Report - Draft_2', 'final FINAL', 'Project, type, version. No guessing.')],
      ['Working at the same time is the fun part. Leave a comment, tag a person, and it becomes a task they can see.',
        q('You want Ravi to check one paragraph. What works best?', ['A comment that mentions Ravi', 'Change the font to red', 'Send a photo of the screen'], 'He is notified and lands on the exact spot.'),
        q('Someone deleted a page by mistake. Where do you look?', ['Version history', 'The bin on your desktop', 'Spam'], 'You can open an earlier version and restore it.'),
        f('___ mode shows your edits as ideas others can accept or reject.', ['Suggesting', 'Viewing', 'Dark'], 'Perfect for polite edits to someone else’s work.')],
      ['Now let us join it all up. Answers from a form can fill a sheet, and a chart from that sheet can sit in your slides.',
        o('Put this event plan in order', ['Make a form', 'Collect replies in Sheets', 'Draw a chart', 'Add the chart to Slides'], 'Each tool hands its work to the next.'),
        q('You add a linked chart to Slides and the numbers change. What next?', ['Press Update on the chart', 'Draw it again', 'Start a new deck'], 'A linked chart refreshes from the sheet.'),
        m('Match the need to the pair of tools', [['Survey results', 'Forms and Sheets'], ['Charts in a talk', 'Sheets and Slides'], ['Notes for a meeting', 'Calendar and Docs']])]
    ]
  },

  'google-forms': {
    hi: 'Curious what people really think? Let us ask them well, and they will tell you.',
    ask: ['Have you ever made a form?', [
      ['Only filled them in', 'Then you know what a boring one feels like. Yours will be better.'],
      ['One or two', 'Good. Now let us make people want to finish them.'],
      ['Plenty of them', 'Great. Branching in level 2 is where it gets clever.']]],
    win: 'You can ask a good question, guide people through it and read what they say. That is real research.',
    levels: [
      ['A good form respects people’s time. Pick the question type that makes answering easy.',
        m('Match the question to its type', [['Pick one day', 'Multiple choice'], ['Pick all that apply', 'Checkboxes'], ['Tell us your story', 'Paragraph'], ['Rate from 1 to 5', 'Linear scale']]),
        q('Which question will get the clearest answers?', ['Which day suits you best?', 'Days and times and place?', 'Is it not a good idea?'], 'It asks one thing and does not push for an answer.'),
        f('Mark a question as ___ if you cannot do without the answer.', ['Required', 'Optional', 'Hidden'], 'Use it sparingly. Too many required questions and people leave.')],
      ['People should only see questions that concern them. That is what branching is for.',
        q('Someone answers “No, I am not coming”. What should they see next?', ['The final thank-you page', 'Questions about lunch', 'The same question again'], 'Branching sends each person where they belong.'),
        o('Put these in order to branch a form', ['Add a second section', 'Write a multiple choice question', 'Choose Go to section based on answer', 'Pick a section for each answer'], 'Sections first, then the paths between them.'),
        f('Response ___ can check that an answer is a number.', ['validation', 'decoration', 'invitation'], 'It catches typing slips before they reach you.')],
      ['Teachers love this one. Turn on quiz mode and the form marks itself.',
        q('What must you add before a form can mark a quiz?', ['An answer key', 'A background photo', 'A longer title'], 'Forms needs to know which answer is right, and its points.'),
        q('Which kind of question can Forms mark without your help?', ['Multiple choice', 'A one-page essay', 'A drawing'], 'Long answers still need a human reader.'),
        b('Write kind feedback for a wrong answer', 'Not quite. Read section 2 again.', 'Wrong! Bad', 'It tells the learner where to look next.')],
      ['Answers are in! Look at the summary first, then ask what surprised you.',
        q('Where do you see charts of all the answers?', ['Responses, then Summary', 'Settings', 'The print menu'], 'Forms draws the charts for you.'),
        q('Only 4 of 200 people replied. What can you say?', ['Too few to speak for everyone', 'Everyone agrees', 'The survey is complete'], 'A handful of replies is a hint, not a result.'),
        m('Match the tab to its use', [['Summary', 'Charts of all answers'], ['Question', 'One question at a time'], ['Individual', 'One person’s answers']])],
      ['Last step. Send the answers to a sheet and they arrive there live, one row for each person.',
        f('Each new response becomes a new ___ in the sheet.', ['row', 'chart', 'file'], 'And each question becomes a column.'),
        o('Put the journey of an answer in order', ['Someone submits the form', 'A row appears in Sheets', 'Your total updates', 'You share the result'], 'Set it up once and the counting is done for you.'),
        q('You want to know how many chose Saturday. Which formula helps?', ['COUNTIF', 'UPPER', 'TODAY'], 'COUNTIF counts the cells that match.')]
    ]
  },

  'google-sheets': {
    hi: 'Do not worry, spreadsheets do not bite. Let us build a budget that does its own maths.',
    ask: ['How do you feel when you see a spreadsheet?', [
      ['Slightly nervous', 'That is normal. We will take it one cell at a time.'],
      ['Fine, for lists', 'Good. Now let us make those lists do some work.'],
      ['Happy. I like formulas', 'A friend! You will fly through level 2.']]],
    win: 'You just went from cells to charts. Next time someone says “who can do the numbers?”, that is you.',
    levels: [
      ['Every box is a cell, and every cell has an address: a column letter, then a row number.',
        q('What is the address of the cell in column B, row 3?', ['B3', '3B', 'B-row-3'], 'Letter first, number second.'),
        m('Match the word to its meaning', [['Column', 'Runs up and down'], ['Row', 'Runs across'], ['Cell', 'One single box'], ['Range', 'A group of cells']]),
        f('You ___ the top row so headings stay visible while you scroll.', ['freeze', 'delete', 'merge'], 'Find it under View, then Freeze.')],
      ['Here is the secret: start with an equals sign and the cell becomes a calculator.',
        b('Build a formula that adds B2 to B4', '= SUM( B2:B4 )', 'ADD( B2-B4', 'The colon means “from here to there”.'),
        m('Match the formula to its job', [['SUM', 'Adds up'], ['AVERAGE', 'Finds the mean'], ['IF', 'Chooses between two results'], ['VLOOKUP', 'Finds a matching row']]),
        q('=IF(B2>500,"High","OK") and B2 is 650. What appears?', ['High', 'OK', '650'], '650 is more than 500, so you get the first result.')],
      ['A chart answers a question at a glance. Choose the chart that fits the question.',
        m('Match the question to the chart', [['Which month sold most?', 'Bar chart'], ['How did sales change over time?', 'Line chart'], ['What share is rent?', 'Pie chart']]),
        q('You want every overspend to turn red by itself. What do you use?', ['Conditional formatting', 'Spell check', 'A new tab'], 'Set the rule once and it colours cells for you.'),
        f('A tiny chart inside one cell is called a ___.', ['sparkline', 'headline', 'sticker'], 'The function is SPARKLINE.')],
      ['Sharing a sheet is brave. Protect the formulas and you can relax.',
        q('Others may fill in numbers but must not touch the totals. What do you do?', ['Protect the total cells', 'Hide the whole sheet', 'Send a screenshot'], 'Protected ranges limit who can edit them.'),
        q('How do you ask a teammate about one number?', ['Comment on that cell', 'Type over it', 'Delete the row'], 'The question stays right beside the number.'),
        f('___ history lets you go back to yesterday’s sheet.', ['Version', 'Browser', 'Call'], 'Useful after a brave experiment.')],
      ['Time to build something real: a monthly budget you can actually use.',
        o('Put these in order to build a budget', ['Write the headings', 'Enter each cost', 'Add a total with SUM', 'Compare it with your income'], 'Data first, maths second, decision last.'),
        q('Rent goes up and you change one cell. What happens to the total?', ['It updates by itself', 'It stays the same', 'It is deleted'], 'That is the whole point of a formula.'),
        b('Build the formula for what is left', '= Income - Costs', '+ SUM', 'In a sheet you would click the two cells instead of typing their names.')]
    ]
  },

  'zoom-google-meet': {
    hi: '“Can you hear me?” Let us make sure the answer is always yes.',
    ask: ['How do video calls feel for you?', [
      ['I hope nobody looks at me', 'I get it. A little practice and it becomes easy.'],
      ['Okay as a guest', 'Now let us put you in the host’s chair.'],
      ['I host them often', 'Then let us polish: breakout rooms and smooth screen sharing.']]],
    win: 'You can host, share, rescue a silent microphone and end on time. People notice that.',
    levels: [
      ['Two minutes before the call is all it takes: check the camera, the microphone and the light.',
        q('Where should the light be?', ['In front of you', 'Behind you', 'Under the table'], 'Light behind you turns you into a shadow.'),
        o('Put your pre-call check in order', ['Open the app', 'Test the microphone', 'Check the camera view', 'Join the meeting'], 'Find problems before anyone else is waiting.'),
        f('To join a Google Meet call you usually click a ___.', ['link', 'file', 'formula'], 'Zoom links work the same way, or you type a meeting ID.')],
      ['A good invitation answers three questions: when, where and why.',
        b('Build an invitation title', 'Project check-in - Tuesday 4_pm - 30_min', 'soon maybe', 'Topic, time and length. People can say yes straight away.'),
        q('What does a waiting room do?', ['Lets the host admit people one by one', 'Plays music', 'Records the call'], 'It keeps uninvited guests out.'),
        q('Someone’s keyboard is very loud. As host, what is kind?', ['Mute them and say so', 'End the call', 'Shout over it'], 'They can unmute again when they want to speak.')],
      ['Big groups go quiet. Small groups talk. That is why breakout rooms exist.',
        m('Match the tool to the moment', [['Breakout rooms', 'Small group talk'], ['Poll', 'A quick vote'], ['Recording', 'For people who missed it'], ['Raise hand', 'Taking turns']]),
        q('What must you do before recording?', ['Tell everyone and get their agreement', 'Turn off your camera', 'Nothing'], 'It is polite, and in many places it is the law.'),
        f('Before opening breakout rooms, give people a clear ___.', ['task and time', 'song', 'password'], 'Otherwise the first minutes go to “what are we doing?”.')],
      ['Before you share your screen, ask yourself: what else will they see?',
        q('What is safest to share?', ['One window', 'Your entire desktop', 'Your message inbox'], 'Your notifications stay private.'),
        o('Put these in order to share well', ['Close private tabs', 'Click Share screen', 'Choose the window', 'Ask if everyone can see it'], 'Tidy first, share second, check third.'),
        q('How do you keep people with you during a long demo?', ['Pause and ask a question', 'Speak faster', 'Turn off the chat'], 'A question every few minutes brings everyone back.')],
      ['Something will go wrong one day. You will be the calm one.',
        q('Nobody can hear you. What do you check first?', ['Whether you are muted', 'Your internet bill', 'The weather'], 'It is nearly always the mute button.'),
        m('Match the problem to the fix', [['Echo', 'Use headphones'], ['Frozen video', 'Turn the camera off'], ['No sound', 'Choose the right speaker'], ['Black camera', 'Allow camera access']]),
        f('If your connection is weak, turning off ___ helps most.', ['video', 'chat', 'captions'], 'Video uses far more data than voice.')]
    ]
  },

  'canva': {
    hi: 'You have an idea in your head. Let us put it on a poster people stop to read.',
    ask: ['Do you see yourself as a creative person?', [
      ['Not really', 'Good news: design is mostly a few simple rules. I will show you.'],
      ['Sometimes', 'Then you will enjoy this. We will make it look intended, not lucky.'],
      ['Yes, always', 'Wonderful. Let us give those ideas structure and a brand.']]],
    win: 'You now see layout, colour and type where others see “nice”. That is a designer’s eye.',
    levels: [
      ['Never start from an empty page. Pick a template, then make it yours.',
        m('Match the panel to what it holds', [['Templates', 'Ready-made layouts'], ['Elements', 'Shapes and icons'], ['Text', 'Headings and fonts'], ['Uploads', 'Your own photos']]),
        q('What do you choose first for a new design?', ['The size for where it will appear', 'The shadow colour', 'The file name'], 'A poster and a story need very different shapes.'),
        f('You ___ elements so they move together.', ['group', 'erase', 'print'], 'Select them all, then choose Group.')],
      ['If everything shouts, nothing is heard. Choose one thing to be big.',
        q('What should be the largest thing on an event poster?', ['The event name', 'The small print', 'The sponsor list'], 'Lead with what people need first.'),
        q('How many fonts suit one poster?', ['One or two', 'Five', 'As many as you like'], 'Fewer fonts look calmer and more professional.'),
        m('Match the principle to the effect', [['Contrast', 'Easy to read'], ['Alignment', 'Looks tidy'], ['White space', 'Room to breathe'], ['Size', 'Shows what matters most']])],
      ['People scroll fast. You have about one second, so keep it to one message.',
        b('Build a headline for a music night', 'Music Night. Friday. 7_pm.', 'Dear_Sir furthermore', 'What, when. Done.'),
        q('Which text is easiest to read on a dark photo?', ['White', 'Dark blue', 'Dark grey'], 'Strong contrast wins every time.'),
        f('Keep important text away from the ___ of a story.', ['very top and bottom', 'middle', 'colours'], 'App buttons and names cover those areas.')],
      ['Slides are posters for the ears. They support you, they do not replace you.',
        q('How much text suits one slide?', ['One idea', 'Your whole script', 'Every fact you know'], 'If they are reading, they are not listening.'),
        o('Put an infographic in order', ['Title', 'Main number', 'Supporting facts', 'Source'], 'The eye goes from top to bottom, big to small.'),
        q('Which format is best for printing?', ['PDF Print', 'GIF', 'MP4'], 'It keeps the text and edges sharp.')],
      ['When ten posts look like they come from one place, people start to recognise you.',
        q('What belongs in a brand kit?', ['Logo, colours and fonts', 'Passwords', 'Holiday photos'], 'It is the small set of things that never changes.'),
        f('Using the ___ colours every time makes you recognisable.', ['same', 'brightest', 'newest'], 'Consistency beats novelty here.'),
        o('Put these in order to make a reusable template', ['Choose your brand colours', 'Design one good post', 'Save it as a template', 'Change only the text each time'], 'Design once, reuse for months.')]
    ]
  },

  'linkedin': {
    hi: 'Somebody out there is looking for a person like you. Let us help them find you.',
    ask: ['How is your LinkedIn profile right now?', [
      ['I do not have one yet', 'Perfect. We will start clean and do it right.'],
      ['It exists. That is about it', 'You are in good company. Let us wake it up.'],
      ['Up to date and active', 'Impressive. Then let us work on being found.']]],
    win: 'Clear headline, warm messages, steady posts. You are no longer hoping to be noticed. You are helping it happen.',
    levels: [
      ['Your headline follows you everywhere on LinkedIn. Say what you do and who it helps.',
        b('Build a headline recruiters understand', 'Commerce_student | Excel_and_Tally | Seeking_audit_internship', 'Hardworking_guru', 'Who you are, what you can do, what you want.'),
        q('Which photo works best?', ['A clear face, plain background', 'A group photo', 'A sunset'], 'People want to see who they are talking to.'),
        f('In your experience section, start each line with a strong ___.', ['verb', 'emoji', 'apology'], 'Organised, built, taught, sold. Show what you did.')],
      ['Networking is just being kind to people before you need something.',
        b('Build a warm connection note', 'I enjoyed your talk on audits. May_I connect?', 'job now', 'It says why you are writing, and it is easy to say yes to.'),
        q('You just connected with a manager. What is a good next step?', ['Comment thoughtfully on their post', 'Ask for a job at once', 'Send your CV three times'], 'Trust first, requests later.'),
        m('Match the person to the reason to connect', [['Classmate', 'Grow together'], ['Alumni', 'Shared background'], ['Recruiter', 'Hears about openings'], ['Speaker', 'Learn from their work']])],
      ['You do not need to be an expert to post. Share what you learned this week.',
        q('Which first line makes people read on?', ['I made a mistake in my first audit.', 'Greetings of the day to all.', 'This is a post.'], 'It is honest, specific and makes you curious.'),
        o('Put a simple post in order', ['A hook', 'What happened', 'What you learned', 'A question'], 'A question at the end invites people in.'),
        f('Posting ___ works better than posting ten times in one day.', ['regularly', 'at midnight', 'secretly'], 'Once a week is a fine start.')],
      ['Let LinkedIn do some of the searching for you.',
        q('What does a job alert do?', ['Tells you about new matching jobs', 'Applies for you', 'Calls the company'], 'Being early often helps.'),
        o('Put these in order for a strong application', ['Read the job post', 'Match your skills to it', 'Adjust your CV', 'Apply'], 'Ten careful minutes beat ten quick clicks.'),
        q('You want recruiters to know you are looking. What do you switch on?', ['Open to work', 'Airplane mode', 'Dark mode'], 'You can choose whether everyone sees it or only recruiters.')],
      ['Numbers are not a grade. They tell you what to try next.',
        m('Match the number to what it tells you', [['Profile views', 'Who is curious'], ['Search appearances', 'How often you are found'], ['Post impressions', 'How many times it was shown']]),
        q('You show up in few searches. What do you improve?', ['The skills and words in your profile', 'The colour of your banner', 'Your password'], 'Use the words recruiters type.'),
        f('Check your numbers every ___, not every hour.', ['few weeks', 'minute', 'ten years'], 'Look for a trend, then adjust one thing.')]
    ]
  },

  'whatsapp-business': {
    hi: 'Your customers are already on WhatsApp. Let us make answering them a pleasure.',
    ask: ['How do you talk to customers today?', [
      ['From my personal number', 'Many people do. Let us give your business its own voice.'],
      ['WhatsApp Business, just chatting', 'Good. Now let the app do the repeating.'],
      ['With labels and quick replies', 'Very organised! Let us look at your catalogue and numbers.']]],
    win: 'Quick, friendly and organised, even at closing time. That is how customers come back.',
    levels: [
      ['A complete profile answers questions before anyone asks them.',
        q('What should a business profile show?', ['Hours, address and what you sell', 'Your personal holiday photos', 'Only a logo'], 'It is a small shop window.'),
        m('Match the detail to the question it answers', [['Hours', 'Are you open?'], ['Address', 'Where are you?'], ['Description', 'What do you do?'], ['Website', 'Where can I read more?']]),
        f('WhatsApp Business lets you keep work and ___ chats apart.', ['personal', 'silent', 'paper'], 'Use a separate number for your business.')],
      ['A catalogue lets people browse without asking “price please?” forty times a day.',
        b('Build a clear product name', 'Cotton kurta - Blue - Size_M', 'nice best', 'Item, colour, size. Nothing to guess.'),
        q('Which product photo sells better?', ['Bright, plain background', 'Dark and blurry', 'With a big watermark'], 'People buy what they can see clearly.'),
        o('Put these in order to add a product', ['Open the catalogue', 'Add a photo', 'Write name and price', 'Save'], 'Two minutes each, and it answers for you all year.')],
      ['You have to sleep. Your greeting message does not.',
        m('Match the message to its moment', [['Greeting', 'First hello'], ['Away message', 'Shop is closed'], ['Quick reply', 'A common question']]),
        b('Build an away message', 'We are closed now. We reply after 9_am.', 'Never Go_away', 'Honest, and it tells them when to expect you.'),
        q('How do you use a quick reply?', ['Type / and its shortcut', 'Restart the phone', 'Call the customer'], 'For example, /price can send your whole price list.')],
      ['Labels stop a customer from slipping through the cracks.',
        q('An order is waiting for payment. What helps you remember?', ['A label such as Pending payment', 'A louder ringtone', 'Your memory'], 'Then open that label to see everyone who is waiting.'),
        q('Who receives a broadcast message?', ['People who saved your number', 'Everyone in the city', 'Only your family'], 'It arrives as a normal private chat.'),
        f('Send offers only to people who ___ to receive them.', ['agreed', 'forgot', 'refused'], 'Unwanted messages get you blocked.')],
      ['Look at your numbers once a week. They are customers, talking quietly.',
        m('Match the number to its meaning', [['Sent', 'Left your phone'], ['Delivered', 'Reached theirs'], ['Read', 'They opened it']]),
        q('Many messages are delivered but few are read. What could you try?', ['A better time and first line', 'Sending it five times', 'CAPITAL LETTERS'], 'The first line shows in the notification.'),
        o('Put a good reply to a complaint in order', ['Thank them', 'Say sorry', 'Offer a fix', 'Follow up'], 'People remember how you put it right.')]
    ]
  },

  'google-business-profile': {
    hi: 'Someone nearby is searching for what you do. Let us make sure they find you, not the shop next door.',
    ask: ['Can people find your business on Google Maps?', [
      ['No idea', 'Let us find out, and then fix it.'],
      ['Yes, but it is bare', 'Then you have the hard part done. Let us fill it in.'],
      ['Yes, with reviews', 'Lovely. Now let us turn those reviews into visitors.']]],
    win: 'Open hours, good photos and kind replies. You made it easy to choose you.',
    levels: [
      ['First Google needs to know that the business is real, and that it is yours.',
        o('Put these in order to get listed', ['Add your business name', 'Choose a category', 'Add your address', 'Verify the business'], 'Verification is what lets you manage how it appears.'),
        q('Why does Google verify a business?', ['To confirm it is really yours', 'To set your prices', 'To design your logo'], 'It protects you from someone else claiming it.'),
        f('Write your business name exactly as it is on your ___.', ['shop sign', 'favourite film', 'phone bill'], 'Extra keywords in the name can get a listing suspended.')],
      ['Your main category is a big clue. Be exact.',
        q('You run a cake shop. Which main category?', ['Cake shop', 'Shop', 'Food'], 'The more exact, the better the match.'),
        m('Match the detail to the search it helps', [['Hours', 'Open now'], ['Attributes', 'Wheelchair access'], ['Services', 'Birthday cakes'], ['Area', 'Near me']]),
        b('Build a useful first line', 'Fresh eggless cakes in Alkapuri, baked daily.', 'cheap world-best', 'What, where and why. No shouting.')],
      ['People eat, shop and choose with their eyes.',
        q('Which photo helps a first-time visitor most?', ['The shop front from the street', 'Your business card', 'A stock photo'], 'They will recognise the door when they arrive.'),
        m('Match the photo to what it tells people', [['Outside', 'How to find you'], ['Inside', 'How it feels'], ['Team', 'Who will help'], ['Products', 'What to buy']]),
        f('Photos should show the place as it ___ looks.', ['really', 'never', 'almost'], 'A surprise at the door is not a good surprise.')],
      ['Reviews are conversations in public. The next customer is reading your reply.',
        b('Build a reply to an unhappy customer', 'Sorry about the wait. Please call us. We will fix this.', 'You are wrong', 'Calm, short and helpful.'),
        q('How do you get more reviews fairly?', ['Ask happy customers with a link', 'Buy them', 'Write them yourself'], 'Fake or paid reviews break Google’s rules.'),
        f('Reply to ___ reviews, not only the bad ones.', ['good', 'fake', 'old'], 'A thank-you takes ten seconds.')],
      ['See what people did after they found you. That tells you what to do next.',
        m('Match the action to the interest', [['Directions', 'Wants to visit'], ['Calls', 'Has a question'], ['Website clicks', 'Wants details']]),
        q('Many people ask for directions on Sunday, but you are closed. What is worth testing?', ['Opening on Sunday', 'Removing the address', 'Closing on Monday too'], 'The numbers are showing you a demand.'),
        q('Diwali hours are different this year. What do you do?', ['Set special hours', 'Nothing', 'Delete the profile'], 'Nothing annoys people like a closed door that said open.')]
    ]
  },

  'crm-fundamentals': {
    hi: 'Every customer has a story. A CRM remembers it, so you never have to say “sorry, who are you?”',
    ask: ['Where do you keep customer details today?', [
      ['In my head, mostly', 'A very busy head! Let us give it a rest.'],
      ['A notebook or a sheet', 'A good habit. A CRM is that, with a memory for dates.'],
      ['In a CRM already', 'Great. Let us make those reports tell you something.']]],
    win: 'You know who to call next, and why. That is what good relationships are made of.',
    levels: [
      ['CRM means Customer Relationship Management. In plain words: remember people, and keep your promises.',
        q('What is a CRM really for?', ['Keeping track of every customer relationship', 'Editing photos', 'Paying salaries'], 'One place for who they are, what was said and what is next.'),
        m('Match the word to its meaning', [['Lead', 'Might be interested'], ['Customer', 'Has bought'], ['Deal', 'A possible sale'], ['Activity', 'A call or a meeting']]),
        f('With a CRM, a colleague can help a customer ___.', ['without asking them to start again', 'only on Mondays', 'by guessing'], 'The history is there for everyone on the team.')],
      ['A contact is a person, not a row. Note what matters to them.',
        q('Which note helps the next caller most?', ['Wants a course that starts after exams', 'Nice person', 'Called'], 'It tells you what to talk about.'),
        f('Two records for one person are called a ___.', ['duplicate', 'pipeline', 'dashboard'], 'Merge them, or someone gets called twice.'),
        q('Why put contacts into segments?', ['To send each group something relevant', 'To make the list longer', 'To hide them'], 'A student and a parent need different messages.')],
      ['A pipeline shows how far each person is on the road to yes.',
        o('Put the pipeline in order', ['New lead', 'Contacted', 'Proposal sent', 'Won'], 'Each stage needs one clear next step.'),
        q('A deal has not moved for a month. What do you do?', ['Ask kindly if it still matters', 'Delete the customer', 'Wait another year'], 'A gentle question brings many back.'),
        f('Every open deal should have a ___.', ['next step with a date', 'logo', 'discount'], 'No date means no follow-up.')],
      ['If it is not written down, the team does not know it happened.',
        b('Build a good call note', 'Asked about fees. Send plan by Friday.', 'whatever stuff', 'What they said, and what you promised.'),
        q('When is the best time to log a call?', ['Right after it', 'Next month', 'When the boss asks'], 'Details fade within the hour.'),
        m('Match the event to the follow-up', [['First enquiry', 'Welcome call'], ['Sent a quote', 'Check questions'], ['Just bought', 'Thank-you message']])],
      ['A good report answers one question. Start with the question.',
        m('Match the question to the report', [['Where do leads come from?', 'Leads by source'], ['Where do we lose people?', 'Pipeline by stage'], ['Who needs a call today?', 'Tasks due']]),
        q('20 leads, 5 of them buy. What is the conversion rate?', ['25%', '5%', '20%'], '5 divided by 20 is one quarter.'),
        q('One source brings few leads, but most of them buy. What do you do?', ['Invest more in it', 'Stop it', 'Ignore it'], 'Quality beats quantity.')]
    ]
  },

  'erp-fundamentals': {
    hi: 'You click Buy. What happens behind the curtain? That is an ERP, and it is rather beautiful.',
    ask: ['How well do you know how a company runs inside?', [
      ['It is a mystery', 'Then you are in for a treat. We will follow one single order.'],
      ['I know my own department', 'Good. Let us walk through the other doors.'],
      ['I have used an ERP', 'Excellent. We will put words to what you have seen.']]],
    win: 'You can follow an order from click to cash. Many people work years in a company without seeing that.',
    levels: [
      ['ERP means Enterprise Resource Planning. One system, so all departments see the same truth.',
        q('What problem does an ERP solve?', ['Departments working from different data', 'Slow internet', 'Bad coffee'], 'When stock changes, everybody sees it.'),
        f('In an ERP, sales and stores share one ___.', ['database', 'desk', 'password'], 'Nobody has to copy numbers from one file to another.'),
        q('Who uses an ERP?', ['People across the whole company', 'Only programmers', 'Only the owner'], 'Finance, HR, stores, sales: each sees their part.')],
      ['An ERP is built from modules. Think of rooms in one house.',
        m('Match the module to its job', [['Finance', 'Invoices and accounts'], ['HR', 'Leave and payroll'], ['Inventory', 'Stock on the shelf'], ['Procurement', 'Buying from suppliers']]),
        q('An employee asks for leave. Which module?', ['HR', 'Inventory', 'Procurement'], 'And payroll will know about it as well.'),
        f('When stock gets low, ___ orders more.', ['Procurement', 'HR', 'Marketing'], 'It can start from an automatic alert.')],
      ['Now the good part: one order sets a whole chain in motion.',
        o('Follow one order', ['Customer orders', 'Stock is reserved', 'Goods are shipped', 'Invoice is sent', 'Payment is recorded'], 'Each step updates the next department.'),
        q('Goods leave the warehouse. What should change at once?', ['The stock count', 'The office address', 'Staff birthdays'], 'So sales does not promise what is not there.'),
        q('Why is one connected process better than emails between teams?', ['Fewer mistakes from retyping', 'More meetings', 'Longer forms'], 'Data is entered once and used many times.')],
      ['Putting in an ERP is mostly about people. The software is the easy half.',
        o('Put the project in order', ['Understand the process', 'Clean the data', 'Test with real users', 'Go live'], 'Moving messy data only gives you a new mess.'),
        q('Staff are worried about the new system. What helps most?', ['Training and listening', 'A stricter email', 'Keeping it secret'], 'People support what they understand.'),
        f('Moving old records into the new system is called data ___.', ['migration', 'vacation', 'decoration'], 'Check a sample by hand after every move.')],
      ['ERPs are moving to the cloud, and learning to predict.',
        q('What is a benefit of cloud ERP?', ['You use it from anywhere, without your own servers', 'It works without any internet', 'It needs no users'], 'The provider looks after the machines.'),
        m('Match the trend to an example', [['Cloud', 'Log in from home'], ['AI', 'Predict next month’s demand'], ['Mobile', 'Approve on your phone']]),
        f('AI can forecast demand using ___ sales.', ['past', 'secret', 'imaginary'], 'A person should still check whether it makes sense.')]
    ]
  },

  'lms-fundamentals': {
    hi: 'You teach something. Let us give it a home where learners can find it, do it and feel proud.',
    ask: ['Which side of the classroom are you on?', [
      ['I am a learner', 'Then you will soon see what your teacher sees.'],
      ['I teach or train', 'Thank you for that. Let us save you some evenings.'],
      ['I manage a platform', 'Wonderful. We will look at roles and reports.']]],
    win: 'You can build a lesson, give the right access and spot who needs a hand. Learners feel that care.',
    levels: [
      ['LMS means Learning Management System. It holds the lessons, the tasks and the progress in one place.',
        q('What does an LMS do?', ['Delivers courses and tracks progress', 'Books flights', 'Edits videos'], 'Moodle, Canvas and Google Classroom are well-known examples.'),
        m('Match the part to its use', [['Module', 'A group of lessons'], ['Assignment', 'Work to hand in'], ['Gradebook', 'All the marks'], ['Forum', 'Questions and talk']]),
        f('Learners can study at ___ pace.', ['their own', 'nobody’s', 'the fastest'], 'That helps people who work or care for family.')],
      ['Walk through your course as a learner first. You will notice everything.',
        o('Put the learner’s journey in order', ['Log in', 'Open the course', 'Do the lesson', 'Submit the task', 'Read the feedback'], 'Feedback is where most of the learning happens.'),
        q('A learner cannot find the task. What probably went wrong?', ['The course layout', 'The learner', 'The keyboard'], 'If many people get lost, fix the signs, not the people.'),
        f('A ___ date helps learners plan their week.', ['due', 'blind', 'random'], 'Put it where they can see it early.')],
      ['Small pieces win. One idea, one activity, one check.',
        o('Put a good lesson in order', ['Say the goal', 'Explain one idea', 'Let them try it', 'Check with a quiz'], 'Trying it is the part people remember.'),
        q('Which is best for one topic?', ['A six-minute video', 'A two-hour video', 'A 90-page PDF'], 'Short pieces are easier to finish and repeat.'),
        b('Write a clear learning goal', 'After this lesson you can build a budget.', 'try know_about', 'It says what they will be able to do.')],
      ['Not everyone needs every key. Give each person the right one.',
        m('Match the role to what they do', [['Admin', 'Manages the whole system'], ['Teacher', 'Builds and grades'], ['Learner', 'Studies and submits']]),
        q('A guest speaker should add one lesson. Which access?', ['Teacher in that course only', 'Admin of everything', 'No account, share your password'], 'Give enough to do the job, and no more.'),
        f('Adding people to a course is called ___.', ['enrolment', 'deployment', 'refreshment'], 'You can add them by hand, by link or by list.')],
      ['A report is a way of asking: who needs me today?',
        q('Most learners stop at lesson 3. What do you check first?', ['Lesson 3 itself', 'The logo', 'Their handwriting'], 'It may be too long, too hard or simply broken.'),
        m('Match the number to its meaning', [['Completion rate', 'How many finish'], ['Average score', 'How well they do'], ['Last login', 'Who has gone quiet']]),
        b('Write to a learner who has gone quiet', 'We miss you. Can I help with lesson_3?', 'Final warning', 'A kind message brings people back.')]
    ]
  },

  'chatgpt-fundamentals': {
    hi: 'Think of ChatGPT as a study partner who never gets tired. I will show you how to ask, and when to doubt.',
    ask: ['How well do you and ChatGPT know each other?', [
      ['We have not met', 'Then let me introduce you. It is easier than you think.'],
      ['I ask it things sometimes', 'Good. Better questions will give you much better answers.'],
      ['I use it every day', 'Then let us sharpen your prompts and your fact-checking.']]],
    win: 'You ask clearly, you check the facts and you stay the author. That is how to use AI well.',
    levels: [
      ['ChatGPT writes by predicting what comes next, based on patterns it learned. That makes it fluent. It does not make it always right.',
        q('ChatGPT gives you a very confident answer. Is it true?', ['Maybe. Check it', 'Yes, always', 'No, never'], 'Confidence is a writing style, not proof.'),
        m('Good job for it, or a job for you?', [['Explain a topic simply', 'Good for ChatGPT'], ['Decide your career', 'Your decision'], ['A medical diagnosis', 'Ask a doctor']]),
        f('What you type to ChatGPT is called a ___.', ['prompt', 'cell', 'ticket'], 'The better the prompt, the better the answer.')],
      ['Tell it the task, the background and the shape you want. Three small things, big difference.',
        b('Build a strong prompt', 'Explain photosynthesis to a 12-year-old in 5_sentences', 'stuff something', 'Topic, audience and length. Now it knows what good looks like.'),
        q('The answer is too long. What is the easiest fix?', ['Ask for a shorter version', 'Close the app', 'Ask the same thing again'], 'It is a conversation. Just say what to change.'),
        m('Match the prompt part to an example', [['Task', 'Write an invitation'], ['Context', 'For my cousin’s wedding'], ['Format', 'Under 80 words']])],
      ['Use it to get past the blank page. Then make the words your own.',
        o('Put these in order to write with AI', ['Decide what you want to say', 'Ask for a draft', 'Rewrite it in your voice', 'Check the facts'], 'You start it, and you finish it.'),
        q('How do you make a draft sound like you?', ['Give it a sample of your writing', 'Use a bigger font', 'Nothing can help'], 'It can follow a tone when it can see one.'),
        b('Ask for ideas, not one answer', 'Give me ten titles and say why each works', 'please_please only', 'Ten options help you see what you really want.')],
      ['It can read and compare quickly. You decide what matters.',
        q('Which is a good way to study with it?', ['Ask it to quiz you', 'Copy its answers', 'Skip the textbook'], 'Remembering things yourself is what makes them stick.'),
        q('It names a research paper. What do you do before citing it?', ['Find the real paper and read it', 'Copy the reference', 'Trust the title'], 'AI tools sometimes invent sources that look real.'),
        f('Paste the text and ask for a summary in ___ points.', ['three', 'endless', 'zero'], 'A limit makes it choose what matters.')],
      ['Last one, and it matters most: use it honestly.',
        q('Your college allows AI for ideas, but not for writing. What do you do?', ['Use it for ideas and write it yourself', 'Submit its essay', 'Hide it'], 'Follow the rules you were given, and ask if unsure.'),
        q('What should you never paste in?', ['Someone’s private details', 'A poem you wrote', 'A public article'], 'Treat it like a public place.'),
        m('Match the habit to the reason', [['Check facts', 'It can be wrong'], ['Say you used AI', 'It is honest'], ['Remove names', 'It protects people']])]
    ]
  },

  'claude-fundamentals': {
    hi: 'Got a long report and little time? Claude is good at reading with you. Let us ask it the right things.',
    ask: ['When you get a 40-page document, what do you do?', [
      ['Read the first page and hope', 'Ha! We have all done it. Let us find a better way.'],
      ['Skim for the main points', 'Good instinct. Now let us skim with a partner.'],
      ['Read it all and take notes', 'I admire that. Claude can help you question what you noted.']]],
    win: 'You learned to read with AI, not instead of reading. Your questions got better too.',
    levels: [
      ['Claude is an AI assistant made by Anthropic. You talk to it in ordinary sentences.',
        q('How do you begin with Claude?', ['Type what you need in plain words', 'Learn a code', 'Fill in a tax form'], 'Write as you would to a helpful colleague.'),
        q('Who makes Claude?', ['Anthropic', 'Canva', 'Zoom'], 'Anthropic is an AI company.'),
        f('Claude can make ___, so check important facts.', ['mistakes', 'tea', 'phone calls'], 'That is true of every AI assistant.')],
      ['A conversation has memory. Build on what you said, and say what to change.',
        o('Put a good conversation in order', ['Explain your goal', 'Read the first answer', 'Say what to change', 'Ask for a final version'], 'The second answer is usually the good one.'),
        q('You are switching to a completely new topic. What is tidy?', ['Start a new chat', 'Keep going in the old one', 'Type in capitals'], 'Old details can get in the way of the new subject.'),
        b('Give useful feedback on a draft', 'Keep the opening but make the ending warmer', 'bad again', 'Say what works as well as what does not.')],
      ['Hand Claude a document, then ask what it says, and also what it leaves out.',
        q('Which question goes deepest?', ['What does this report not explain?', 'Is it long?', 'What font is it?'], 'Gaps are often more interesting than claims.'),
        b('Ask for proof from the document', 'Quote the sentence that supports this claim', 'trust me', 'Then you can check it in the original yourself.'),
        m('Match the need to the request', [['Little time', 'Summarise in five lines'], ['Hard words', 'Explain the key terms'], ['A decision', 'List pros and cons']])],
      ['For long writing, agree on the plan before the words.',
        o('Put these in order for a long article', ['Agree an outline', 'Draft one section', 'Edit it together', 'Move to the next section'], 'It is easier to steer one section than ten pages.'),
        q('You want a careful edit, not a rewrite. What do you say?', ['Fix the grammar and keep my wording', 'Make it better', 'Do something'], 'Say what must stay the same.'),
        f('Tell Claude who will ___ it, and the tone will fit.', ['read', 'print', 'delete'], 'A parent and a professor need different words.')],
      ['Claude can also reason through problems and help with code. Ask it to show its thinking.',
        q('You want to check an answer to a maths problem. What helps?', ['Ask for the steps', 'Ask it to hurry', 'Ask for an emoji'], 'Steps let you find where something went wrong.'),
        m('Match the task to a good request', [['Code', 'Explain this error'], ['Decision', 'Compare two options'], ['Study', 'Ask me questions first']]),
        q('You are choosing between AI tools. What is fairest?', ['Give each the same task and compare', 'Pick the nicest logo', 'Ask one of them'], 'Test on work you really do.')]
    ]
  },

  'google-gemini': {
    hi: 'Point your camera at something and ask about it. Gemini can look as well as read.',
    ask: ['What would you ask about a photo?', [
      ['I did not know I could', 'You can! That is where the fun begins.'],
      ['What plant is this?', 'A classic. We will go from plants to spreadsheets.'],
      ['Explain this chart to me', 'Now you are talking. You will like level 3.']]],
    win: 'Words, pictures, documents: you can ask about all of them now. Stay curious.',
    levels: [
      ['Gemini is Google’s AI assistant. You can use it in a browser or on your phone.',
        q('What does “multimodal” mean?', ['It works with text, images and more', 'It has many logos', 'It speaks only English'], 'You can mix a photo and a question in one prompt.'),
        q('What do you usually need to use the Gemini app?', ['A Google account', 'A printer', 'A webcam'], 'The same account you use for Gmail works.'),
        f('Gemini is made by ___.', ['Google', 'LinkedIn', 'Zoom'], 'That is why it connects with Google’s other tools.')],
      ['Start simple, then follow up. Good answers come in the second round.',
        b('Build a clear request', 'Plan a two-day trip to Udaipur for a student budget', 'trip nice', 'Length, place and budget. It can plan with that.'),
        q('The plan has too much walking. What do you write?', ['Make it easier, my mother joins us', 'Wrong', 'Start again'], 'A reason helps it adjust everything else too.'),
        m('Match the goal to the verb', [['Shorter', 'Summarise'], ['Side by side', 'Compare'], ['Many ideas', 'Brainstorm'], ['Other language', 'Translate']])],
      ['Now show it something. A photo plus a clear question is powerful.',
        q('You photograph a fuse box and ask for help. What is wise?', ['Learn the terms, then call an electrician', 'Follow every step', 'Touch it to test'], 'AI can misread a photo. Do not bet your safety on it.'),
        b('Ask well about a photo of a chart', 'What changed most between 2020 and 2024 here', 'pretty picture', 'You point its eyes at the thing you care about.'),
        m('Match the photo to a good question', [['A menu', 'What is vegetarian?'], ['A leaf', 'Which plant is this?'], ['A notice', 'What does this say in English?']])],
      ['Depending on your account, Gemini also appears inside Docs, Sheets and Gmail.',
        m('Match the app to the help', [['Docs', 'Draft a paragraph'], ['Sheets', 'Suggest a formula'], ['Gmail', 'Summarise a thread'], ['Slides', 'Create an image']]),
        q('Gemini drafts your email. What do you do before sending?', ['Read it and correct it', 'Send it at once', 'Add more emojis'], 'It has your name on it.'),
        f('If you do not see Gemini in Docs, check your ___.', ['account or plan', 'keyboard', 'chair'], 'Features differ between accounts and countries.')],
      ['Let us solve something from real life, start to finish.',
        o('Put a study session in order', ['Photograph your notes', 'Ask for a summary', 'Correct the mistakes', 'Ask for quiz questions'], 'Correct first, or you will learn the errors.'),
        q('Gemini and your textbook disagree. What now?', ['Look for a third reliable source', 'Gemini wins', 'The longer text wins'], 'Two views are a reason to look, not to guess.'),
        q('Which task suits Gemini best?', ['Explaining a chart in simple words', 'Signing a contract for you', 'Keeping your passwords'], 'It explains. You decide and sign.')]
    ]
  },

  'prompt-engineering': {
    hi: 'Same AI, better question, completely different answer. Let me show you the difference one sentence makes.',
    ask: ['When an AI answer disappoints you, what do you do?', [
      ['Give up', 'Do not. It was probably the prompt, and that we can fix.'],
      ['Try again with other words', 'Good. Now let us do that with a method.'],
      ['Add context and examples', 'You have the instinct already. Time for frameworks.']]],
    win: 'You no longer hope for a good answer. You design one. That works with every AI tool out there.',
    levels: [
      ['An AI only knows what you tell it here and now. Say who, what and by when.',
        q('Which prompt is clearest?', ['Write a 60-word thank-you note to my teacher', 'Write something nice', 'Note'], 'Length, type and reader are all there.'),
        m('Match the prompt part to its question', [['Role', 'Who should it be?'], ['Task', 'What should it do?'], ['Context', 'What should it know?'], ['Format', 'What should it look like?']]),
        f('A vague prompt gets a ___ answer.', ['general', 'perfect', 'secret'], 'It fills your gaps with averages.')],
      ['Showing beats telling. Give one or two examples and it follows the pattern.',
        m('Match the technique to its meaning', [['Zero-shot', 'No examples'], ['Few-shot', 'A few examples'], ['Chain of thought', 'Step by step']]),
        q('You want reviews sorted as Happy or Unhappy. What helps most?', ['Show two sorted examples', 'Say please three times', 'Use a longer title'], 'Examples settle what you mean by each word.'),
        b('Ask for reasoning', 'Work through it step_by_step before you answer', 'quick guess', 'Useful for logic and sums. Some newer models reason on their own already.')],
      ['Give it a role and it chooses its words accordingly. Turn good prompts into templates.',
        b('Build a role prompt', 'You are a patient maths tutor. Explain fractions.', 'genius magic', 'The role sets the tone, the task sets the goal.'),
        f('A ___ prompt sets the rules for the whole conversation.', ['system', 'random', 'closing'], 'App builders use it to set tone and limits.'),
        q('You write the same prompt every week. What saves time?', ['A template with gaps to fill', 'Typing faster', 'A new account'], 'For example: Summarise [text] for [reader] in [length].')],
      ['Different jobs need different prompts. A poem and a report are not the same animal.',
        m('Match the task to the detail it needs', [['Writing', 'Reader and tone'], ['Analysis', 'Data and question'], ['Coding', 'Language and error'], ['Images', 'Style and light']]),
        q('For an analysis, what should you ask for as well?', ['What the data cannot show', 'More adjectives', 'A joke'], 'It keeps both of you honest.'),
        q('You want exactly three bullet points. How do you get them?', ['Say “exactly three bullet points”', 'Hope', 'Say “not too long”'], 'Numbers are clearer than feelings.')],
      ['Your first prompt is a draft. Test it, change one thing, test again.',
        o('Put the improvement loop in order', ['Run the prompt', 'Spot what is wrong', 'Change one thing', 'Compare the results'], 'Change two things and you will not know which one helped.'),
        q('How do you know a prompt is reliable?', ['It works on several inputs', 'It worked once', 'It is long'], 'Try the easy case and the strange one.'),
        f('Decide what a ___ answer looks like before you test.', ['good', 'long', 'fast'], 'Otherwise you will just like whatever comes out.')]
    ]
  },

  'notebooklm': {
    hi: 'Bring me your messy pile of lecture notes. We will turn it into answers you can trace to the page.',
    ask: ['How do you revise for an exam?', [
      ['I reread everything', 'It feels safe, but there is a kinder way.'],
      ['I make summaries', 'Good. Now let the notes answer back.'],
      ['I test myself', 'The best method there is. Let us make better questions.']]],
    win: 'Your notes answer you now, and they show their source. Exam week just got calmer.',
    levels: [
      ['NotebookLM is different: it answers from the sources you give it.',
        q('Where do its answers come from?', ['The sources you add', 'Your neighbour', 'A random web page'], 'So the quality of your sources matters.'),
        o('Put these in order to begin', ['Create a notebook', 'Add your sources', 'Read the summary', 'Ask a question'], 'Sources first. Without them it has little to say.'),
        f('Keep one notebook for each ___.', ['subject', 'pen', 'year of your life'], 'Mixed topics give mixed answers.')],
      ['PDFs, documents, web pages, videos. Choose them like you choose guests for dinner.',
        m('Match the source to its use', [['PDF', 'A textbook chapter'], ['Google Doc', 'Your own notes'], ['Web link', 'An article'], ['YouTube link', 'A recorded lecture']]),
        q('Which sources give the best answers?', ['A few good ones on the topic', 'Everything you own', 'One with no text'], 'More is not better. Relevant is better.'),
        f('Give each source a clear ___.', ['name', 'colour', 'song'], 'You will thank yourself when you see the citations.')],
      ['Ask, then look at the little number beside the answer. It leads to the exact passage.',
        q('What does the citation number do?', ['Shows the passage it used', 'Counts your questions', 'Gives a grade'], 'Click it and read the original.'),
        b('Ask across two sources', 'Where do these two chapters disagree', 'yes no', 'Comparing is where understanding begins.'),
        q('It cannot find an answer. What does that often mean?', ['Your sources do not cover it', 'The app is broken', 'You are wrong'], 'Then you know which source to add.')],
      ['Now make it work for the exam: study guides, questions, timelines.',
        m('Match the need to the material', [['Quick overview', 'Briefing'], ['Order of events', 'Timeline'], ['Self-test', 'Quiz questions'], ['Common questions', 'FAQ']]),
        o('Put a good revision round in order', ['Make a study guide', 'Close it and test yourself', 'Check with the source', 'Repeat what you missed'], 'Forgetting a little, then remembering, is what builds memory.'),
        q('What makes a study guide truly yours?', ['Adding your own examples', 'Printing it twice', 'Changing the font'], 'Your own examples are easier to recall.')],
      ['For a project, keep the trail: which claim came from where.',
        q('You want to use a claim in your essay. What do you cite?', ['The original source', 'NotebookLM', 'Nothing'], 'The tool helped you find it. The author said it.'),
        o('Put the research in order', ['Ask a question', 'Collect sources', 'Save key passages', 'Write your view'], 'Your view comes last, and it matters most.'),
        f('Save a useful answer as a ___ so you can find it again.', ['note', 'ringtone', 'poster'], 'Notes stay in the notebook beside your sources.')]
    ]
  },

  'ai-job-search': {
    hi: 'Job hunting can feel lonely. Let us do it together, with AI as your editor and me as your cheerleader.',
    ask: ['Where are you in your job search?', [
      ['Just thinking about it', 'A good time to prepare, without any pressure.'],
      ['Applying, little response', 'That is hard, and it is not all about you. Let us tune the CV.'],
      ['Interviews are coming', 'Exciting! We will practise the difficult questions.']]],
    win: 'A CV that fits, a letter that sounds like you and answers you have practised. Go get it. I am proud of you.',
    levels: [
      ['AI can polish, compare and practise with you. It cannot be you. That part is your advantage.',
        m('Who does what?', [['Spot missing keywords', 'AI helps'], ['Tell your real story', 'You'], ['Practise questions', 'AI and you']]),
        q('AI suggests a skill you do not have. What do you do?', ['Leave it out', 'Keep it, it sounds good', 'Add two more'], 'One question in the interview would reveal it.'),
        f('Before you paste your CV into an AI tool, remove your ___.', ['address and phone number', 'job titles', 'skills'], 'It does not need them to improve your wording.')],
      ['Do not send one CV to fifty companies. Send a fitting one to ten.',
        b('Turn a duty into a result', 'Trained 6 new cashiers and cut_errors in one month', 'responsible for', 'A number and an outcome beat a job description.'),
        o('Put these in order to tailor a CV', ['Read the job post', 'List what they ask for', 'Match your real experience', 'Reword your bullet points'], 'Start from their needs, then show your proof.'),
        q('Why use the same words as the job post?', ['Software and recruiters look for them', 'It fills the page', 'It is a secret code'], 'Only where they are true for you.')],
      ['A letter should answer one question: why you, and why here?',
        q('Which opening is strongest?', ['Your clinic’s home visits are why I am writing.', 'I am writing to apply for a job.', 'To whom it may concern, hello.'], 'It could only be sent to this one place.'),
        o('Put a short letter in order', ['Why this company', 'Your best proof', 'What you would bring', 'A friendly close'], 'Four short paragraphs are plenty.'),
        b('Ask AI for a useful edit', 'Make this shorter but keep my examples', 'fancy words', 'Your examples are what they will remember.')],
      ['Practise out loud. The first time should not be in front of them.',
        o('Put the STAR method in order', ['Situation', 'Task', 'Action', 'Result'], 'Spend most of your time on the action.'),
        b('Set up a practice interview', 'Act as a hiring_manager and ask one question at_a_time', 'answer everything', 'One at a time feels like the real thing.'),
        q('They ask about a weakness. What works?', ['A real one, and how you improve it', 'I have none', 'I work too hard'], 'They want to see that you can learn.')],
      ['Know the company before you walk in. It shows, and it calms you.',
        q('AI tells you the company’s revenue. What do you do?', ['Check it on the company’s own site', 'Quote it proudly', 'Ignore the company'], 'AI can be outdated or simply wrong.'),
        m('Match the question to the source', [['What do they sell?', 'Company website'], ['How do staff feel?', 'Employee reviews'], ['Who will I meet?', 'LinkedIn']]),
        q('Which question is good to ask them?', ['What does success look like after six months?', 'What does your company do?', 'Can I leave early?'], 'It shows that you already see yourself there.')]
    ]
  },

  'presentation-making': {
    hi: 'Sweaty hands before a talk? Me too, and I am a falcon. A clear story helps more than anything.',
    ask: ['What worries you most about presenting?', [
      ['Standing in front of people', 'You are not alone. A good structure will hold you up.'],
      ['My slides look dull', 'We can fix that in one level.'],
      ['Keeping their attention', 'Then stories are your next tool.']]],
    win: 'One idea per slide, a story in the middle and a calm voice. They will remember you after you sit down.',
    levels: [
      ['Before any slide, finish this sentence: after my talk, I want people to…',
        q('What do you decide first?', ['What the audience should take away', 'The colour theme', 'The animation'], 'Everything else follows from it.'),
        o('Put a simple talk in order', ['The problem', 'Your idea', 'The proof', 'What to do next'], 'People follow you when they feel the problem first.'),
        f('A talk for experts needs less ___ than one for beginners.', ['background', 'honesty', 'preparation'], 'Start from what they already know.')],
      ['One slide, one idea. If you need the word “also”, you need another slide.',
        b('Turn a topic into a message', 'Sales doubled after we opened on Sundays', 'Overview Sales_update', 'The title already tells the story.'),
        q('Your slide has nine bullet points. What now?', ['Split it into several slides', 'Use a smaller font', 'Read them all aloud'], 'Slides are free. Attention is not.'),
        m('Match the tool to its effect', [['Large text', 'Seen first'], ['Empty space', 'Feels calm'], ['One colour', 'Points to what matters']])],
      ['Facts inform. Stories stay. Put a person in it.',
        o('Put a short story in order', ['A person', 'A problem', 'A turning point', 'A new normal'], 'Even a sales report can follow this.'),
        q('Which opening pulls people in?', ['Last March, Tara missed her train…', 'My name is on the slide.', 'Today’s agenda has nine points.'], 'We want to know what happened next.'),
        f('End with one clear ___.', ['request', 'apology', 'surprise'], 'Tell them exactly what you want them to do.')],
      ['A chart should make one point. Say it in the title.',
        q('You want to show growth over five years. Which chart?', ['Line chart', 'Pie chart', 'A table with 60 rows'], 'The eye follows the line.'),
        q('What do you do with the one bar that matters?', ['Colour it, and make the rest grey', 'Make every bar a new colour', 'Remove it'], 'Now nobody has to search.'),
        f('A photo should ___ your point, not decorate the slide.', ['support', 'hide', 'repeat'], 'If it adds nothing, leave the space empty.')],
      ['Practise aloud, standing up. Your body needs to rehearse as well.',
        q('You lose your thread. What helps?', ['Pause and breathe', 'Speak faster', 'Apologise five times'], 'A pause feels long to you, and thoughtful to them.'),
        o('Put your preparation in order', ['Say it aloud alone', 'Time yourself', 'Try it on a friend', 'Check the room'], 'Each step removes one surprise.'),
        q('Someone asks something you do not know. What do you say?', ['Good question. I will find out and tell you.', 'That is not important.', 'Next!'], 'Honesty builds more trust than a guess.')]
    ]
  },

  'no-code-productivity': {
    hi: 'You have thought “there should be an app for this”. Let us build it, without writing any code.',
    ask: ['What would you love to have a small app for?', [
      ['No idea yet', 'No problem. We will build a request tracker and ideas will come.'],
      ['Something at home or at college', 'The best apps start exactly there.'],
      ['A real problem at work', 'Excellent. Bring it along and think of it in every level.']]],
    win: 'You just thought like an app builder: data, form, action. What will you make first?',
    levels: [
      ['No-code means you build with blocks. The thinking is the same as programming, only the typing is gone.',
        q('What suits a no-code tool best?', ['A request tracker for your team', 'A new operating system', 'A space rocket'], 'Start with small tools for real, everyday problems.'),
        m('Match the block to its role', [['Form', 'Collects information'], ['Table', 'Stores it'], ['View', 'Shows it'], ['Automation', 'Acts on it']]),
        f('Before you build, describe the ___ in one sentence.', ['problem', 'logo', 'price'], 'If you cannot say it, you cannot build it yet.')],
      ['A database is a table with good manners: every column holds one kind of thing.',
        m('Match the data to the field type', [['12 March', 'Date'], ['Approved', 'Status'], ['₹450', 'Currency'], ['A yes or no', 'Checkbox']]),
        q('One customer has many orders. How do you store that?', ['Two linked tables', 'One very long cell', 'A new file for each order'], 'Link them, and you type the customer’s name once.'),
        f('A ___ shows the same data in another way.', ['view', 'copy', 'virus'], 'As a list, a calendar or a board.')],
      ['A smart form asks less. Show a question only when it is needed.',
        q('Someone chooses “Delivery”. What should appear?', ['The address question', 'Every question', 'Nothing more'], 'This is called conditional logic.'),
        o('Put the path of a request in order', ['Person fills in the form', 'A row is created', 'The team is notified', 'The status is updated'], 'This is the heart of most small business apps.'),
        b('Build a friendly thank-you message', 'Got it! We will reply by tomorrow.', 'Error Submitted_successfully_200', 'Say what happens next, like a person would.')],
      ['Build the smallest useful version. Then watch someone use it.',
        o('Put these in order', ['Sketch it on paper', 'Build one screen', 'Test it with a friend', 'Improve it'], 'Paper is the fastest app builder there is.'),
        q('Your friend taps the wrong button. What do you learn?', ['The button is unclear', 'Your friend is careless', 'Nothing'], 'Confusion is free advice.'),
        f('A ___ is the smallest version that is already useful.', ['minimum viable product', 'maximum version', 'final release'], 'Often shortened to MVP.')],
      ['Tools get interesting when they talk to each other.',
        q('A form reply should also appear in your calendar. What do you need?', ['An integration', 'A second phone', 'A printer'], 'It passes the data along for you.'),
        o('Put a connection in order', ['Pick the trigger', 'Match the fields', 'Send a test', 'Switch it on'], 'Test with made-up data first.'),
        q('Who should be able to see your customer table?', ['Only people who need it', 'Anyone with the link', 'Everyone at the event'], 'Check sharing settings before you go live.')]
    ]
  },

  'ai-visual-generation': {
    hi: 'Close your eyes and picture a scene. Now let us describe it so well that an AI can paint it.',
    ask: ['Have you made an image with AI before?', [
      ['Never', 'Then your first one will be special. We will take it slowly.'],
      ['I played with it', 'Good. Now we go from lucky to deliberate.'],
      ['Often', 'Then light and composition will take you further.']]],
    win: 'You do not just describe pictures any more. You direct them.',
    levels: [
      ['The AI learned from many pictures and their descriptions. It builds a new one from your words.',
        q('What do you give an image generator?', ['A written description', 'A paintbrush', 'A password'], 'Some tools also accept a photo as a starting point.'),
        q('The same prompt gives a different picture each time. Why?', ['It starts from random noise', 'It is broken', 'It is bored'], 'Make a few and choose the best one.'),
        f('AI images can get ___ wrong, so look closely.', ['hands and text', 'nothing', 'only colours'], 'Zoom in before you publish.')],
      ['Subject, place, light, style. Four small bricks for any picture.',
        b('Build an image prompt', 'A clay teapot on a blue table, soft morning light', 'nice good', 'Subject, place, light. You can almost see it.'),
        m('Match the word to its brick', [['An old fisherman', 'Subject'], ['At a harbour', 'Place'], ['Golden hour', 'Light'], ['Watercolour', 'Style']]),
        q('Which word helps the most?', ['Foggy', 'Beautiful', 'Amazing'], 'It can be drawn. “Beautiful” cannot.')],
      ['Now think like a photographer. Where do you stand, and what is in the frame?',
        m('Match the shot to what you see', [['Close-up', 'A face or a detail'], ['Wide shot', 'The whole scene'], ['From above', 'A table, laid out'], ['Low angle', 'The subject looks tall']]),
        q('You need room for a headline. What do you ask for?', ['Empty space on the left', 'More objects', 'A busy background'], 'Plan the text before the picture.'),
        q('You want a style, but fairly. What do you describe?', ['Colours, light and technique', 'Copy a living artist', 'A brand’s logo'], 'Build your own look instead of borrowing someone’s name.')],
      ['The first image is a sketch. Repair the corner, keep the rest.',
        m('Match the tool to its job', [['Inpainting', 'Change one part'], ['Outpainting', 'Extend the edges'], ['Upscaling', 'Make it larger']]),
        q('Everything is perfect except one cup. What do you use?', ['Inpainting', 'A new prompt', 'Upscaling'], 'Select the cup and describe what should be there.'),
        o('Put the editing in order', ['Choose the best version', 'Fix the details', 'Upscale', 'Export'], 'Repair first. Upscaling makes mistakes bigger too.')],
      ['Use it well, and be open about it.',
        q('You use an AI picture of a “customer” in an advert. What is honest?', ['Do not present it as a real customer', 'Invent a name and a quote', 'Say it is a photo'], 'People should be able to trust what you show.'),
        q('What do you check before commercial use?', ['The tool’s licence terms', 'The weather', 'The file name'], 'The rules differ from tool to tool.'),
        o('Put a campaign image in order', ['Decide the message', 'Write the prompt', 'Pick and edit', 'Add your text'], 'Message first. A lovely picture without one is only decoration.')]
    ]
  },

  'ai-voice-audio': {
    hi: 'Shhh, listen. A clear voice can carry a whole story. Let us clean up the sound around it.',
    ask: ['What would you like to do with audio?', [
      ['Turn speech into text', 'A real time saver. That is level 2.'],
      ['Make a voiceover', 'Lovely. We will find the right voice and pace.'],
      ['Produce a podcast', 'Ooh! You will use every single level.']]],
    win: 'Recorded, cleaned, written down and ready to share. People will hear the difference.',
    levels: [
      ['AI can write down speech, read text aloud and clean up noise. Know which one you need.',
        m('Match the tool to its job', [['Transcription', 'Speech to text'], ['Voice synthesis', 'Text to speech'], ['Noise removal', 'Cleaner sound']]),
        q('You have a one-hour interview and need quotes. Which tool?', ['Transcription', 'Voice synthesis', 'A louder speaker'], 'Then search the text instead of listening again.'),
        f('The better the ___, the better every tool works.', ['recording', 'headline', 'logo'], 'No tool can rescue everything.')],
      ['A transcript is a first draft. Names and numbers need your eyes.',
        q('What does AI transcription often get wrong?', ['Names and technical words', 'The word “the”', 'The file size'], 'Search for them and fix them all at once.'),
        o('Put these in order', ['Ask for permission to record', 'Record close to the speaker', 'Transcribe', 'Correct the names'], 'Permission always comes first.'),
        f('Telling speakers apart is called speaker ___.', ['labelling', 'volume', 'stand'], 'You may also see the word diarisation.')],
      ['Text for the ear is different. Short sentences. Room to breathe.',
        b('Make this easy to listen to', 'Open the app. Tap Record. Start talking.', 'Subsequently whereby', 'Three short steps. You can follow them with your eyes closed.'),
        q('The AI voice reads too fast. What helps in the text?', ['Shorter sentences and commas', 'Capital letters', 'A bigger font'], 'Punctuation is how you tell it to breathe.'),
        q('When may you clone someone’s voice?', ['Only with their clear permission', 'If they are famous', 'If it is funny'], 'A voice belongs to the person who has it.')],
      ['Take away the hum, keep the human.',
        m('Match the problem to the fix', [['Constant hum', 'Noise removal'], ['Too quiet', 'Raise the level'], ['Long silences', 'Trim them'], ['Echo', 'Record in a softer room']]),
        q('You removed all noise and the voice sounds robotic. What now?', ['Reduce the effect', 'Add more', 'Delete the recording'], 'A little room sound feels natural.'),
        f('Always keep a copy of the ___ recording.', ['original', 'shortest', 'loudest'], 'So you can go back if you change your mind.')],
      ['Let us make an episode, from idea to published.',
        o('Put your podcast in order', ['Plan three questions', 'Record', 'Clean and cut', 'Publish with a transcript'], 'The transcript also helps people who cannot hear it.'),
        q('How should an episode begin?', ['With the most interesting moment', 'With two minutes of music', 'With an apology'], 'Give people a reason to stay.'),
        q('Your intro uses an AI voice. What is fair to listeners?', ['Tell them', 'Keep it secret', 'Say it is a friend'], 'Trust is what a podcast lives on.')]
    ]
  },

  'workflow-automation': {
    hi: 'What did you do today that a machine could have done? Let us give you that time back.',
    ask: ['Which task do you repeat most often?', [
      ['Copying things between apps', 'Oh, that one is made for automation.'],
      ['Sending the same emails', 'You will love the moment the first one sends itself.'],
      ['I already automate a little', 'Great. Then conditions and error handling are for you.']]],
    win: 'You build it once and it runs while you live your life. Use the time for something nice.',
    levels: [
      ['A good task to automate is boring, frequent and always the same.',
        q('Which task should you automate first?', ['Saving every form reply to a sheet', 'Comforting a friend', 'Choosing a strategy'], 'It is frequent, and it never needs judgement.'),
        m('Automate it or do it yourself?', [['Weekly reminder', 'Automate'], ['Angry customer', 'Do it yourself'], ['Birthday speech', 'From the heart']]),
        f('10 minutes a day saves you about ___ hours a month.', ['5', '50', '1'], '10 minutes times 30 days is 300 minutes.')],
      ['Every automation is one sentence: when this happens, do that.',
        b('Build your first automation', 'When a form is submitted, send a thank-you email', 'maybe never', 'The first half is the trigger. The second half is the action.'),
        m('Trigger or action?', [['New email arrives', 'Trigger'], ['Add a row', 'Action'], ['Every Monday, 9 am', 'Scheduled trigger']]),
        q('What starts a workflow?', ['A trigger', 'An action', 'A coffee'], 'No trigger, no action.')],
      ['Add a condition and it can tell cases apart.',
        o('Put this workflow in order', ['Form is filled in', 'Check: is it urgent?', 'Alert the team', 'Log it in the sheet'], 'Decide before you act.'),
        q('Only orders above ₹5,000 need approval. What do you add?', ['A filter', 'A second form', 'A louder alert'], 'It lets only matching items through.'),
        f('A ___ sends different cases down different paths.', ['branch', 'folder', 'battery'], 'Some tools call it a router or a path.')],
      ['Apps connect when you match their fields: this name goes there.',
        m('Match the form field to its place', [['Email', 'To'], ['Name', 'Greeting'], ['Question', 'Message body']]),
        q('Which access should you give an automation tool?', ['Only what the workflow needs', 'Everything', 'Your friend’s account'], 'You can always add more later.'),
        o('Put these in order to connect two apps', ['Sign in to both', 'Choose the trigger', 'Match the fields', 'Run a test'], 'One test with fake data saves many red faces.')],
      ['Automations fail quietly. Ask them to tell you.',
        q('What should happen when a step fails?', ['You get an alert', 'Nothing', 'It tries forever'], 'An error you know about is a small error.'),
        q('A customer got the same email twice. What do you check?', ['Whether the trigger fires twice', 'Their inbox colour', 'Your font'], 'Duplicates usually start at the trigger.'),
        f('Review your workflows every few months and ___ the ones you do not need.', ['switch off', 'copy', 'hide'], 'Fewer moving parts, fewer surprises.')]
    ]
  },

  'ai-assisted-coding': {
    hi: 'Red error on the screen? Do not panic. An error is just the computer asking for help.',
    ask: ['Have you written code before?', [
      ['Never', 'Then every line will be new, and that is exciting.'],
      ['A little', 'Good. AI can explain what your tutorial skipped.'],
      ['Yes, regularly', 'Then let us get you faster, and still in control.']]],
    win: 'You read errors, ask better questions and test before you trust. That is what programmers do.',
    levels: [
      ['An AI assistant suggests code. You are still the programmer: you decide what stays.',
        m('Match the tool to how you use it', [['Editor assistant', 'Suggests as you type'], ['Chat assistant', 'Answers your questions'], ['Test runner', 'Checks that it works']]),
        q('Who is responsible for AI-written code in your project?', ['You', 'The AI', 'Nobody'], 'Never ship what you do not understand.'),
        f('GitHub ___ is an AI assistant that works in your editor.', ['Copilot', 'Captain', 'Compass'], 'It suggests the next lines as you type.')],
      ['Tell it the language, the input and the output you expect.',
        b('Build a good code request', 'Write a Python function that averages a list of marks', 'code thing', 'Language, job and input. It has what it needs.'),
        o('Put these in order', ['Describe the goal', 'Read the suggestion', 'Run it', 'Try a strange input'], 'Strange inputs are where bugs like to hide.'),
        q('The AI gives you 200 lines. You understand ten. What now?', ['Ask it to explain in small parts', 'Paste it all in', 'Delete your project'], 'Small steps you understand beat big ones you do not.')],
      ['The last line of an error usually tells you what happened. Read it before you ask.',
        m('Match the error to its meaning', [['ZeroDivisionError', 'Divided by zero'], ['NameError', 'Unknown name'], ['IndexError', 'Position does not exist'], ['SyntaxError', 'Python cannot read it']]),
        q('average([]) crashes with ZeroDivisionError. Why?', ['An empty list has length 0', 'Python is old', 'The marks are too low'], 'The total is divided by the number of marks, and that is zero.'),
        b('Ask for help with a bug', 'Here is my code, the error and what I expected', 'broken help!!', 'Three things, and the answer is usually right.')],
      ['Reading code is a skill of its own. Let the AI be your translator.',
        q('You find code you do not understand. What do you ask?', ['Explain this line by line', 'Is it good?', 'Make it longer'], 'Then explain it back in your own words.'),
        q('What does this print?  for i in range(3): print(i)', ['0 1 2', '1 2 3', '3 3 3'], 'range(3) starts at 0 and stops before 3.'),
        f('A ___ in the code explains why, not what.', ['comment', 'crash', 'colour'], 'The code itself already shows the what.')],
      ['Build something small and finish it. Finished beats perfect.',
        o('Put your first project in order', ['Pick a tiny idea', 'Build one feature', 'Test it', 'Show someone'], 'Then add the second feature.'),
        q('What do you never paste into an AI chat?', ['Passwords and API keys', 'An error message', 'A function name'], 'Treat keys like house keys.'),
        q('The AI changed three files. What do you do before saving?', ['Read what changed', 'Trust it', 'Rename them'], 'Reviewing changes is a habit that saves whole days.')]
    ]
  }
};
})();
