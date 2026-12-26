/*
 * ALL PORTFOLIO CONTENT LIVES HERE. Edit this file to fill in your details.
 * (Your name is in index.html.)
 *
 * Everything below that describes you is PLACEHOLDER text until you replace it.
 *
 * Every section
 *   guide:          what little Zibai says on the main page when you point at the star
 *   place:          small line under the section's name when it is discovered
 *   constellation:  name shown when that star is activated
 *   star:           position in Zibai's constellation (same coordinates as js/horse.js)
 *   silk:           'below' (default) or 'above', where the name silk wraps around the star
 *
 * Academics
 *   modules: one line for each module you took that year. Add or remove as many as you like.
 *   grade:   your average for the year, e.g. '72%' or 'First'. Leave it as '' to hide it.
 *   numeral: shown inside the moon dial. Leave it out for a star instead.
 *
 * Projects and hobbies
 *   stars:  3, 4 or 5, shown as gold stars.
 *   image:  optional screenshot, e.g. 'assets/projects/my-app.png'. Without one a moonlit sky is drawn.
 *   href:   leave as '' until you have a link.
 *
 * Simple logos you can name in icon: controller, brush, teapot, music, camera, book, scroll, letter,
 *   people, code, moon, ribbon, lantern, languages, frontend, backend, tools, and any tool in the tech stack
 */

/* ABOUT ME: shown under your name once the moon is awake. Keep the ` marks at each end; press Enter for a new line. */
window.ABOUT = `Hellooo, my name's Nicole and I study Computer Science at KCL!
I love building things that solve real problems, and making sure they're fast, easy to use and fun.`;

window.PORTFOLIO = [
  {
    id: 'projects',
    label: 'Projects',
    guide: 'Everything Nicole has made so far. I would start here!',
    place: 'Hung out beneath the moon',
    constellation: 'Six Threads, One Loom',
    icon: 'assets/constellations/projects.svg',
    star: [192, 146],
    kind: 'scrolls',
    items: [
      {
        title: 'Project one',
        type: 'Kind of project',
        stars: 5,
        image: '',
        text: 'What it does, who it helps, and the part you are proudest of.',
        points: ['One result worth remembering', 'One decision you made and why'],
        tags: ['React', 'TypeScript', 'Node'],
        href: '',
      },
      {
        title: 'Project two',
        type: 'Kind of project',
        stars: 4,
        image: '',
        text: 'The problem you set out to solve and what changed because of it.',
        points: ['One result worth remembering'],
        tags: ['Python', 'FastAPI'],
        href: '',
      },
      {
        title: 'Project three',
        type: 'Kind of project',
        stars: 4,
        image: '',
        text: 'A smaller experiment, and what it taught you.',
        points: ['One thing you would do differently'],
        tags: ['Figma', 'CSS'],
        href: '',
      },
    ],
  },
  {
    id: 'academics',
    label: 'Academics',
    guide: 'What Nicole has studied, page by page.',
    place: 'An almanac kept above the clouds',
    constellation: 'The Page Remembers the Ink',
    icon: 'assets/constellations/academics.svg',
    star: [148, 103], silk: 'above',
    kind: 'almanac',
    items: [
      { title: 'University', meta: "King's College London", text: 'Your degree, your major, and what drew you to it.', notes: ['Computer Science with a Year in Industry', 'Expected graduation: 2029'] },
      {
        title: 'Year 1', numeral: 'I', meta: 'First year',
        grade: '75.5%',
        text: 'Modules',
        modules: [
          'Foundations of Computing 1',
          'Elementary Logic with Applications',
          'Computer Systems',
          'Data Structures',
          'Database Systems',
          'Introduction to Software Engineering',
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
    guide: 'Every stop along the road so far.',
    place: 'The white horse remembers every road',
    constellation: 'A Long Road Asks No Toll',
    icon: 'assets/constellations/experience.svg',
    star: [95, 190],
    kind: 'journey',
    // oldest first: the horse travels the silk from left to right
    items: [
      { title: 'Volunteer or club role', meta: 'Organisation, start to end', text: 'How you helped and who you worked with.', goals: ['Something you organised'], gained: ['Skill gained', 'Skill gained'] },
      { title: 'Earlier role title', meta: 'Company, start to end', text: 'One or two concrete contributions, with numbers if you have them.', goals: ['Something you delivered'], gained: ['Skill gained', 'Skill gained'] },
      { title: 'Role title', meta: 'Company, start to present', text: 'Lead with the outcome: what you shipped, improved or owned.', goals: ['Something you delivered', 'Something you improved, with a number'], gained: ['Skill gained', 'Skill gained', 'Skill gained'] },
    ],
  },
  {
    id: 'tech-stack',
    label: 'Tech Stack',
    guide: 'The tools Nicole reaches for, all in one place.',
    place: 'Jade is shaped by many hands',
    constellation: 'A Hundred Tools, One Craft',
    icon: 'assets/constellations/tech-stack.svg',
    star: [248, 197],
    kind: 'stack',
    // Sample tools: keep the ones you use
    items: [
      { title: 'Languages', icon: 'languages', text: 'What you write most, and what for.', tools: ['TypeScript', 'Python', 'Java', 'SQL'] },
      { title: 'Frontend', icon: 'frontend', text: 'What you build interfaces with.', tools: ['React', 'HTML', 'CSS'] },
      { title: 'Backend and data', icon: 'backend', text: 'What runs behind the scenes.', tools: ['Node', 'PostgreSQL', 'REST'] },
      { title: 'Tools', icon: 'tools', text: 'What you reach for every day.', tools: ['Git', 'Figma', 'Docker'] },
    ],
  },
  {
    id: 'hobbies',
    label: 'Hobbies',
    guide: 'What Nicole does when the laptop is closed.',
    place: 'Idle clouds and wandering cranes',
    constellation: 'Tea Before the Moon Sets',
    icon: 'assets/constellations/hobbies.svg',
    star: [133, 250],
    kind: 'bag',
    items: [
      { title: 'Games', type: 'Pastime', stars: 5, icon: 'controller', text: 'The worlds you keep going back to, and why.', flavour: '"Just one more domain," said every traveler, shortly before sunrise.' },
      { title: 'A creative hobby', type: 'Pastime', stars: 4, icon: 'brush', text: 'Drawing, music, photography: whatever you make for fun.', flavour: 'The ink has dried in some very interesting places.' },
      { title: 'Something unexpected', type: 'Curiosity', stars: 4, icon: 'teapot', text: 'A detail that makes for a good first conversation.', flavour: 'Warm to the touch. Nobody remembers putting the kettle on.' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact & CV',
    guide: 'Want to say hello? I will pass it on.',
    place: 'Send word upon the wind',
    constellation: 'A Lantern for the Far Shore',
    icon: 'assets/constellations/contact.svg',
    star: [81, 331],
    kind: 'talk',
    speaker: 'Zibai',
    greeting: 'You came all this way up? Then rest a while. What would you like to know about Nicole?',
    // href '' shows the "pending" line instead of opening anything
    items: [
      { title: "Could I see Nicole's CV?", icon: 'scroll', href: '', reply: 'Here it is. Take your time with it.', pending: 'The CV has not reached the clouds yet. Please come back soon.' },
      { title: 'I would like to send a letter.', icon: 'letter', href: '', reply: 'I will see that it reaches Nicole.', pending: 'There is no address here yet. The code is a good place to start.' },
      { title: 'Is Nicole on LinkedIn?', icon: 'people', href: '', reply: 'Of course. Go and say hello.', pending: 'That path is not open yet. Please come back soon.' },
      { title: 'Show me some code.', icon: 'code', href: 'https://github.com/nicoleph0725', reply: "Nicole's GitHub has opened in a new tab." },
    ],
    farewell: 'Goodbye for now.',
  },
];

/* What little Zibai says on the main page. Tapping her moves through idle. */
window.GUIDE = {
  hello: 'Pick a star and I will take you up there.',
  idle: ['Every star you visit stays lit.', 'Watch the sky. My horse likes to run past.', 'Pick a star and I will take you up there.'],
  casket: 'You lit all six! I kept this for you.',
  after: 'Come back any time. The moon will be up.',
};

/* Inside the moon casket. message is for you to write: a fun fact, a thank you, a joke. */
window.TREASURE = {
  title: 'Moon Casket',
  message: 'You lit every star in the sky. Thank you for exploring.',
  gifts: [['moon', 'A little moonlight'], ['ribbon', 'A length of silk'], ['lantern', 'A lantern for the way back']],
};
