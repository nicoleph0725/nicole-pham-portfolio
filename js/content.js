/*
 * ALL PORTFOLIO CONTENT LIVES HERE. Edit this file to fill in your details.
 * (Your name is in index.html.)
 *
 * Filled in from your CV. Still to add: Year 2 average and project screenshots.
 *
 * Every section
 *   guide:          what little Zibai says on the main page when you point at the star
 *   place:          small line under the section's name when it is discovered
 *   constellation:  name shown when that star is activated (the six real names from Zibai's constellation, Equa Alba)
 *   star:           position in Zibai's constellation (same coordinates as js/horse.js)
 *   silk:           'below' (default) or 'above', where the name silk wraps around the star
 *
 * Academics
 *   modules: one line for each module you took that year. Add or remove as many as you like.
 *   top:     your three best modules with their scores. Write each name exactly as it is in modules,
 *            and it moves up from the list below by itself. Delete top to hide the ranking.
 *   grade:   your average for the year, e.g. '72%' or 'First'. Leave it as '' to hide it.
 *   numeral: shown inside the moon dial. Leave it out for a star instead.
 *
 * Projects and hobbies
 *   stars:  3, 4 or 5, shown as gold stars.
 *   image:  optional screenshot, e.g. 'assets/projects/my-app.png'. Without one a moonlit sky is drawn.
 *   href:   web address of the project, and link: the words on its button.
 *           '' shows "Link coming soon". Leave href out to show nothing.
 *   pictures: a line for each picture, [file, caption], kept in assets/projects. Leave it out for no pictures button.
 *
 * Full stops: sentences end with one (text, flavour, what Zibai says). Short points, titles and captions do not.
 *
 * Experience
 *   href and link: optional web address and the words on its button.
 *
 * Simple logos you can name in icon: controller, brush, teapot, music, camera, film, hockey, running, ski, game, book, scroll, letter,
 *   people, code, moon, ribbon, lantern, languages, frontend, backend, tools, and any tool in the tech stack
 */

/* ABOUT ME: shown under your name once the moon is awake. Keep the ` marks at each end; press Enter for a new line. */
window.ABOUT = `I'm a second-year Computer Science student at King's College London, looking for a 2027 placement. \
I love building things that are fast, easy to use and fun.`;

window.PORTFOLIO = [
  {
    id: 'projects',
    label: 'Projects',
    guide: "Everything Nicole has made so far. I'd start here!",
    place: 'Hung out beneath the moon',
    constellation: 'Burst Forth With Vigor, But Enter in Silence',
    icon: 'assets/constellations/projects.svg',
    star: [192, 146],
    kind: 'scrolls',
    items: [
      {
        title: 'Explora',
        type: 'Digital travel journal, Jul 2026 to present',
        stars: 5,
        image: '',
        text: 'After a trip I had over the summer, my photos and videos were just sitting in my camera roll. So I built Explora, a scrapbook you can flip through like a real book. I spent far too long getting the page turn to feel right on a phone.',
        points: [
          'Cut median save time by 64% (1.27s to 460ms) by batching queries',
          'Autosave with local caching: 85% fewer backend writes',
          'Photos and videos up to 50MB upload straight to the cloud through signed links',
          'Built a secure "forgot password" feature that emails users a private reset link, which works only once and expires after 30 minutes',
        ],
        tags: ['Python', 'FastAPI', 'React', 'PostgreSQL', 'Tailwind CSS'],
        href: 'https://explora-omega.vercel.app/',
        link: 'Open Explora',
        pictures: [
          ['assets/projects/explora-journal.webp', 'Inside a journal'],
          ['assets/projects/explora-editor.webp', 'Designing a page'],
          ['assets/projects/explora-dashboard.webp', 'The dashboard'],
          ['assets/projects/explora-phone.webp', 'On a phone'],
        ],
      },
      {
        title: 'Student Team Allocator',
        type: 'Group project, Nov to Dec 2026',
        stars: 5,
        image: '',
        text: 'A web app that sorts students into teams. Five of us built it for Software Engineering Group Project, one of my Year 2 modules.',
        points: [
          'Designed the database schema and the CSV student import',
          'Used constraints and atomic transactions, so a failed upload never leaves a project partly saved',
          'Worked through Git pull requests and code reviews',
        ],
        tags: ['Python', 'Django', 'SQLite', 'Git', 'Bootstrap'],
        // add href: 'https://...' here if you want a button to it
      },
      {
        title: 'BeanTogether',
        type: 'IKU Hackathon, Oct 2026',
        stars: 5,
        image: '',
        text: "Having trouble finding the best cafe to study in? BeanTogether lets you specify your preferences for your perfect working environment.",
        points: [
          'Coordinated a team of 3 at the IKU Hackathon in London',
          'Built with Google Maps Platform, the Gemini API and a Tiger Data database',
          'Deployed on Vercel as a live, public product',
        ],
        tags: ['Flask', 'JavaScript', 'Google Maps Platform', 'Gemini API', 'Tiger Data'],
        href: 'https://beantogether.study',
        link: 'Visit BeanTogether',
        pictures: [
          ['assets/projects/beantogether-map.webp', 'Cafes around London'],
          ['assets/projects/beantogether-results.webp', 'Spots picked for your preferences'],
        ],
      },
    ],
  },
  {
    id: 'academics',
    label: 'Academics',
    guide: "What Nicole studies. There's maths in it, so I'm a fan.",
    place: 'An almanac kept above the clouds',
    constellation: 'Perceive the Worthless and Debate It Not',
    icon: 'assets/constellations/academics.svg',
    star: [148, 103], silk: 'above',
    kind: 'almanac',
    items: [
      {
        title: 'University',
        name: "King's College London",
        course: 'Computer Science with a Year in Industry',
        date: 'Expected graduation: 2029',
        text: '', // optional: a sentence about why you chose it
        // the moon fills up year by year: [name, small line]. now: which one you are in (1 is the first)
        path: [['Year 1', '2025'], ['Year 2', 'Current year'], ['Placement', '2027'], ['Final year', '2028']],
        now: 2,
      },
      {
        title: 'Year 1', numeral: 'I', meta: 'First year',
        grade: '75.5%',
        text: 'Modules',
        // your best three, in order: [module, score]
        top: [
          ['Elementary Logic with Applications', '91%'],
          ['Introduction to Software Engineering', '86%'],
          ['Data Structures', '83%'],
        ],
        modules: [
          'Foundations of Computing 1',
          'Computer Systems',
          'Database Systems',
          'Programming Practice and Applications',
        ],
      },
      {
        title: 'Year 2', numeral: 'II', meta: 'Second year',
        grade: '??%',
        text: 'Modules',
        modules: [
          'Foundations of Computing 2',
          'Practical Experiences of Programming',
          'Internet Systems',
          'Software Engineering Group Project',
        ],
      },
    ],
  },
  {
    id: 'experience',
    label: 'Experience',
    guide: "Time flies like a white horse. Here's where Nicole's went!",
    place: 'The white horse remembers every road',
    constellation: 'The World, A Journey in Passing',
    icon: 'assets/constellations/experience.svg',
    star: [95, 190],
    kind: 'journey',
    // oldest first: the horse travels the silk from left to right
    items: [
      { title: 'Food Server', meta: 'Selective Personnel, Edinburgh, Oct 2023 to Mar 2025', text: 'Worked stadium and arena events, from football and Six Nations rugby at Murrayfield to large concerts, with a new venue, team and role each shift.', goals: ['Ran tills and served high volumes of customers through the pre-match and half-time rush', 'Gave table and bar service to guests in executive and hospitality lounges'], gained: ['Working under pressure', 'Adaptability', 'Customer service'] },
      { title: 'Volunteer Tutor', meta: 'VTO, Edinburgh, Sept 2024 to Apr 2025', text: 'Volunteered at a primary school, teaching foundational maths and English.', goals: ['Delivered structured lesson plans to a cohort of 15 students'], gained: ['Teaching', 'Lesson planning'] },
      { title: 'Student Representative', meta: "NMES 50, King's College London, Nov 2025 to present", text: 'One of 50 students chosen across the faculty to evaluate the curriculum and pass on feedback for the Department of Informatics.', goals: ['Co-designed summative Informatics assessments with academic staff', 'Checked that they matched what students can do and what modules set out to teach'], gained: ['Representing students', 'Assessment design'] },
    ],
  },
  {
    id: 'tech-stack',
    label: 'Tech Stack',
    guide: "All of Nicole's tools. I counted them twice, for fun.",
    place: 'Jade is shaped by many hands',
    constellation: 'The Spirit Passes, Then Form Follows',
    icon: 'assets/constellations/tech-stack.svg',
    star: [248, 197],
    kind: 'stack',
    items: [
      { title: 'Languages', icon: 'languages', text: 'What I write in.', tools: ['Python', 'Java', 'C++', 'Scala', 'SQL', 'JavaScript', 'HTML', 'PHP'] },
      { title: 'Frameworks and libraries', icon: 'frontend', text: 'What I build apps with.', tools: ['React', 'FastAPI', 'Flask', 'Django', 'SQLAlchemy', 'Tailwind CSS', 'Bootstrap'] },
      { title: 'Databases and cloud', icon: 'backend', text: 'Where the data lives.', tools: ['PostgreSQL', 'SQLite', 'Supabase'] },
      { title: 'Developer tools', icon: 'tools', text: 'What keeps it all running.', tools: ['Docker', 'Git', 'GitHub', 'GitHub Actions', 'REST APIs'] },
    ],
  },
  {
    id: 'hobbies',
    label: 'Hobbies',
    guide: "What Nicole does for fun. I'm more of a moon gazer.",
    place: 'Idle clouds and wandering cranes',
    constellation: 'Free From Constraints and Worldly Ties',
    icon: 'assets/constellations/hobbies.svg',
    star: [133, 250],
    kind: 'bag',
    items: [
      { title: 'Hockey', type: 'Team sport', stars: 5, icon: 'hockey', text: "I started playing hockey at around 7 years old, took a break for a few years and now I play for the GKT III's at King's College London.", points: ['First in our BUCS league tier, with a 100% win rate'], flavour: 'I never get as many calf cramps as I do when playing in matches...' },
      { title: 'Cross-country', type: 'Running', stars: 4, icon: 'running', text: 'I have raced in regional cross-country competitions across Scotland but now I just run for fun from time to time.', points: ['1st out of more than 60 runners in house cross-country'], flavour: 'Getting back to my prime might be my new years resolution (for the 5th time).' },
      { title: 'Video editing', type: 'Motion graphics', stars: 5, icon: 'film', text: 'Self-taught in Adobe After Effects, making edits for multiple different fanbases.', points: ['Over 15 million views and 7 million likes', 'A community of more than 100,000 followers'], flavour: '1 hour of editing always turns into 7.' },
      { title: 'Skiing', type: 'Snow sport', stars: 4, icon: 'ski', text: 'I started over 10 years ago and have enjoyed it a lot ever since. Now I just go for fun when the opportunity presents itself.', points: ["Selected for my school's race team"], flavour: 'I want to learn to do a cork 720 while my knees can still tolerate the pressure.' },
      { title: 'Gaming', type: 'Games', stars: 5, icon: 'game', text: 'I enjoy playing first-person shooter games like Valorant and adventure games like Genshin.', points: ["Peaked Diamond 3 in Valorant", "Genshin AR 60"], flavour: 'This is what I did with most of my time from 2020 to 2024...' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact & CV',
    guide: "Want to say hello? Come and chat with me!",
    place: 'Send word upon the wind',
    constellation: 'At Birth Are Souls Born, and in Death Leave But Husks',
    icon: 'assets/constellations/contact.svg',
    star: [81, 331],
    kind: 'talk',
    speaker: 'Zibai',
    greeting: 'Oh, you came all this way up? Sit, rest a while! What would you like to know about Nicole?',
    // reply is what Zibai says. She then hands over a card with the address from href on it:
    //   card: [small line above the address, words on the button]
    // href '' shows the "pending" line instead of a card
    // preview (CV only) is a picture of the page. If you replace the PDF, replace this picture too.
    items: [
      { title: "Could I see Nicole's CV?", icon: 'scroll', href: 'assets/Nicole-Pham-CV.pdf', preview: 'assets/Nicole-Pham-CV.webp', reply: "Here you go! I checked it for mistakes, because I can't help myself. Didn't find a single one.", card: ["Nicole's CV", 'Preview'], name: 'The Story So Far', pending: "The CV isn't up here yet. Come back soon!" },
      { title: 'How can I email Nicole?', icon: 'letter', href: 'mailto:nicolepham2019@gmail.com', reply: "Ooh, a letter! I'll make sure it gets there. Just go easy on the slang, I'm still catching up.", card: ['A letter to', 'Write a letter'], copied: "Copied! Now you just need something nice to say.", pending: "There's no address here yet. Come back soon!" },
      { title: 'Is Nicole on LinkedIn?', icon: 'people', href: 'https://www.linkedin.com/in/nicolepham789', reply: "Yep! Take this card, and tell them the White Horse Adeptus sent you. Hehe, that should get their attention.", card: ['A calling card for', 'Go to LinkedIn'], pending: "That one isn't open yet. Come back soon!" },
      { title: 'Does Nicole have a GitHub?', icon: 'code', href: 'https://github.com/nicoleph0725', reply: "All of Nicole's code lives there. It's basically maths with more brackets, so of course I love it.", card: ['The workshop of', 'Go to GitHub'] },
    ],
    again: 'Ask something else',
    farewell: 'Goodbye for now',
    goodbye: "Aw, leaving already? Time really does gallop by. Bye bye! Say hi to the moon for me on your way down.",
  },
];

/* What little Zibai says on the main page. Tapping her moves through idle. */
window.GUIDE = {
  hello: "Pick a star and I'll take you up there!",
  idle: ['Every star you visit stays lit.', "Six stars! That's a perfect number, you know. Maths says so.", 'Moon gazing is my favourite. Want to join me?', 'Keep an eye on the sky. You might spot a white horse. Hehe.', "Pick a star and I'll take you up there!"],
  casket: "You lit all six! Yes, I counted. This is for you.",
  after: "Come back any time! I'll be up here watching the moon.",
};

/* Inside the moon casket. message is for you to write: a fun fact, a thank you, a joke. */
window.TREASURE = {
  title: 'Moon Casket',
  message: 'You lit every star in the sky. Thank you for exploring.',
  gifts: [['moon', 'A little moonlight'], ['ribbon', 'A length of silk'], ['lantern', 'A lantern for the way back']],
};
