// Your projects. Each one can belong to several categories; the filter on the Projects
// section brings matching projects to the front and highlights them.

export const CATEGORIES = [
  { id: "data", label: "Data Engineering", color: "#0891b2" },
  { id: "ml-ai", label: "ML / AI", color: "#bc13fe" },
  { id: "full-stack", label: "Full Stack", color: "#ff10f0" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export type ProjectKind = "Personal project" | "School project" | "Hackathon project";

export type Project = {
  title: string;
  // What kind of project it is; shown as the first label on its strip.
  kind?: ProjectKind;
  // When it was made, as display text (e.g. "Feb – Apr 2026"); shown on the right of the title row.
  date?: string;
  // The pitch: what it is, for anyone. Project text supports **bold** (see components/rich.tsx).
  description: string;
  // Optional "The spark" line under the pitch: what made you want to build it. Pitch view only.
  spark?: string;
  // Optional technical write-up, shown instead of the pitch while the Pitch/Technical switch is on.
  technical?: string;
  // Optional longer versions for the "Read more" pop-up, so the card can stay short. Without them
  // the pop-up shows description / technical as is.
  fullDescription?: string;
  fullTechnical?: string;
  // Optional bullet points under the technical write-up; shown in the "Read more" pop-up.
  points?: string[];
  // Optional small aside on the card and in the pop-up (e.g. "my first project").
  note?: string;
  // Like note, but only shown with the technical side: on the card while the Pitch/Technical switch
  // is on Technical, and in the pop-up's Technical section (e.g. "built in 24 hours, I worked on…").
  technicalNote?: string;
  // Optional "Wins" dropdown: one line per award, result, or milestone.
  wins?: string[];
  categories: CategoryId[];
  tags: string[];
  // Optional screenshot/cover URL (e.g. an image imported from data/ and its `.src`).
  // Without one, the card shows a grey placeholder.
  image?: string;
  // Optional preview video (muted; plays while its strip is hovered). Put an H.264 .mp4 in data/ and
  // use new URL("../data/name.mp4", import.meta.url).href so the bundler copies and fingerprints it.
  video?: string;
  // First frame of the video, shown in the box until the video has loaded.
  poster?: string;
  // Optional GitHub repo and live site: a GitHub logo and a globe linking to them sit in the open
  // card's top-right corner and the pop-up's tag row (components/ProjectLinks.tsx).
  github?: string;
  website?: string;
  // Optional small badges shown next to the category labels.
  award?: string;
  status?: string;
};

export const PROJECTS: Project[] = [
    // {
    //     title: "Feedle",
    //     github: "https://github.com/nwfsh/feedle",
    //     date: "Sep 2026 – Present",
    //     kind: "Personal project",
    //     status: "In progress",
    //     description:
    //         "Your camera roll is full of good photos. The hard part is making them look good together. **Feedle scans your library, finds your strongest shots, and arranges them into an instagram feed that actually feels cohesive**, with colors that flow and a grid that holds together.",
    //     technical:
    //         "A tool that turns a folder of photos into a **cohesive, aesthetic feed**, deciding both **which photos belong together and what order to arrange them in**. It's built with **PyTorch, scikit-learn, and OpenCV/Pillow** for the machine learning and image analysis, a **FastAPI** backend, a **PostgreSQL** database, and a **React** front end.",
    //     points: [
    //         "**Scored how good each photo looks** using a **pretrained CLIP-based aesthetic model**, so the feed starts from strong individual shots.",
    //         "**Built custom image-analysis features with OpenCV** to measure how well photos work together, such as how smoothly colors flow from one tile to the next and how busy or calm each photo is.",
    //         "**Trained a logistic regression model on example feeds I labeled by hand** as good or bad, so it learns which of these signals matters most for a feed to feel coherent.",
    //         "**Used that learned scoring to drive the final result**, selecting the best subset from any photo folder and arranging it in the order that scores highest.",
    //     ],
    //     categories: ["ml-ai", "full-stack"],
    //     tags: [
    //         "PyTorch",
    //         "scikit-learn",
    //         "OpenCV",
    //         "FastAPI",
    //         "Supabase",
    //         "React",
    //         "TypeScript",
    //     ],
    // },
    {
        title: "SoCurious",
        github: "https://github.com/nwfsh/socurious",
        website: "https://socurious.cc",
        date: "Aug 2026 – Dec 2026",
        kind: "Personal project",
        video: new URL("../data/socurious.mp4", import.meta.url).href,
        poster: new URL("../data/socurious-poster.jpg", import.meta.url).href,
        description:
            "It's **We're Not Really Strangers with a bottomless box**: an **endless deck of conversation questions**, pulled from across the internet, cleaned up, and filtered by **models I trained myself** so only questions that help you get to know someone make it in. Pick how deep you want to go (**Surface Level, Diving Deeper or Abyss**) and start drawing cards.",
        // Hidden for now — uncomment to show "The Spark" dropdown.
        // spark:
        //   "Everyone's obsession with bringing this particular game to bonding events. I adore it because it takes the pressure off figuring out what to say, and I wanted that feeling anytime, with questions that never run out.",
        technical:
            "A **Python ETL pipeline** that collects questions from **Reddit and Lemmy**, cleans them, and runs them through **two classifiers trained on my own hand-labelled data** (**scikit-learn**, sentence embeddings). A **FastAPI** backend serves them from **PostgreSQL** on **Neon**, and **GitHub Actions** runs the pipeline daily.",
        points: [
            "Improved duplicate detection by replacing fuzzy string matching (comparing spelling) with **sentence embeddings** using **all-MiniLM-L6-v2** (comparing meaning). In a test on 1,212 questions, this **caught 50% more duplicates** without flagging extra false matches.",
            "Replaced my hand-written regex filters with a **classifier for questions aimed at one group** (like \"Ladies, ...\"), trained on **~600 questions I labelled by hand**. On a locked test set it serves questions at **89% precision and 92% recall** (up from 82% precision with the old rules), after comparing Naive Bayes, logistic regression and gradient boosting with **nested cross-validation**.",
            "Trained a second model that keeps only **personal questions** (ones where the answer tells you about the person). **Sentence embeddings beat every word-based model** (0.94 average precision vs 0.91), reaching **97% precision at 57% recall**, against 47% precision for serving everything.",
            "Built a **local Llama rewriter** that suggests keep, rewrite or drop for questions that assume your gender or who you like, with a review app so **I approve every change** before it goes live.",
            "Switched to **Lemmy's public API** when Reddit shut down its RSS feeds in November 2026, with no changes needed to the rest of the pipeline.",
            "Redesigned the site around a **box of question cards** with three intimacy levels, and I'm **labelling my own depth data** to replace the pretrained intimacy score, which ranked sex questions above real vulnerability.",
        ],
        categories: ["data", "ml-ai", "full-stack"],
        tags: [
            "Python",
            "FastAPI",
            "PostgreSQL (Neon)",
            "scikit-learn",
            "Hugging Face",
            "React",
            "TypeScript",
            "GitHub Actions",
        ],
    },
    {
        title: "Pickture",
        github: "https://github.com/nwfsh/pikture",
        date: "StormHacks · 2026",
        kind: "Hackathon project",
        description:
            "**Pickture learns your taste in photos of yourself, then coaches you out loud through the live camera**, one fix at a time, so you get the shot on the first try.",
        fullDescription:
            "You hand your phone to a friend, and the photo comes back wrong. They can't see what you see: your chin angle, your good side, the smile you actually like. **Pickture learns your taste in photos of yourself, then coaches you out loud through the live camera, one fix at a time**, so you get the shot on the first try.",
        technicalNote: "Built in 24 hours with a team of 4. I worked on **extracting the face and pose measurements from each camera frame**, **training the taste models** (including the second model we compared against), and **building the onboarding flow and the camera and gallery screens**.",
        technical:
            "A phone camera app that **coaches the person being photographed**, speaking one fix at a time. Built with **React Native (Expo)**, a **Python FastAPI** server, **MediaPipe, InsightFace, and OpenCV**, **scikit-learn**, and **ElevenLabs**.",
        fullTechnical:
            "A phone camera app that **coaches the person being photographed**. It learns what you like in photos of yourself, then watches the live camera and **speaks one fix at a time** in a coach voice you choose. It's built with **React Native (Expo) and TypeScript** for the app, a **Python FastAPI** server with a **SQLite** database, **MediaPipe, InsightFace, and OpenCV** for reading each camera frame, **scikit-learn and NumPy** for the taste model, and **ElevenLabs** for the voice.",
        points: [
            "**Trained a personal taste model from simple \"which do you prefer?\" picks** between two moments of a 15-second clip. Each pick tells the model that one photo beat another, and it learns how much chin angle, face turn, smile, teeth, and eye contact matter to you (a **Bradley-Terry ranker**, fitted as a logistic regression in scikit-learn).",
            "**Kept setup to about two minutes by letting the model choose its own questions.** It asks about the pair of photos it is least sure of, and it stops somewhere between 15 and 40 picks, once it is confident about your top priority or has correctly guessed 12 of your last 15 picks. If your picks show no consistent pattern, it says so instead of inventing a preference.",
            "**Measured 97 features in every camera frame**, combining **four pretrained Google MediaPipe models** (face, body, hands, and objects) with our own OpenCV measurements for lighting, lip and cheek color, sharpness, and framing.",
            "**Turned all of that into a single spoken tip per frame**, ranked so that anything making the photo unusable comes first, then framing and lighting, then the one change your taste model thinks would help most.",
            "**Stopped the coach from talking over itself.** Results flicker from frame to frame, so a tip has to hold for 1 second before it is spoken, lines never cut each other off, and an unfixed tip only repeats after 12 seconds.",
            "**Made it work in group photos by using face recognition (InsightFace)** to find you among several people, so the coach judges only your face and says your name first. On **153 group test photos**, the right person always scored above the cut-off and the wrong person always scored below it.",
            "**Gave the coach four personalities**, each with its own 34 lines written in that character's voice. All **136 clips are generated ahead of time with ElevenLabs** so a tip plays instantly, and your name is recorded live the first time you use a profile.",
            "**Built and compared a second, more flexible model (a Gaussian process written from scratch in NumPy)** that can learn when two features only matter together, like \"chin down only looks good with a soft smile.\" On 51 held-back test picks from one person it **agreed 73% of the time against 65%** for the simpler model, which is the one running in the live app.",
        ],
        categories: ["ml-ai", "full-stack"],
        tags: [
            "React Native (Expo)",
            "TypeScript",
            "Python",
            "FastAPI",
            "SQLite",
            "MediaPipe",
            "InsightFace",
            "OpenCV",
            "scikit-learn",
            "NumPy",
            "ElevenLabs",
        ],
    },
    {
        title: "BlindEye",
        github: "https://github.com/nwfsh/blindeye",
        date: "Sep 2026 – Present",
        kind: "Personal project",
        description:
            "YouTube comment sections are said to be highly moderated, but are they really? **A deep dive into the communities creators foster and the kinds of hate that show up in them**, broken down into subsets like racism, sexism, homophobia, and more.",
        technical:
            "An **ELT data pipeline** built with **Airflow, Python, and Docker** that analyzes YouTube comment sections to show what kinds of hate a creator's community engages in, using **Hugging Face** AI models, with results stored in **BigQuery** for a dashboard.",
        points: [
            "**Bronze layer:** automatically collects YouTube comments and **stores them untouched**, so any later step can be rerun from the original data.",
            "**Silver layer:** cleans the raw comments and **scores each one for sentiment and emotion** using AI models running on my own machine.",
            "**Gold layer (in progress):** organizes the scored data into a **star schema in BigQuery**, a layout built for fast, simple dashboard queries.",
            "**Redesigned the approach after an earlier version failed.** Figuring out who a comment was aimed at didn't work on sarcasm or indirect wording, so the new version sorts each comment directly into **one of 7 hate categories**, like racism or sexism.",
            "**Documented where the AI model is known to struggle**, such as subtle hate and disability-related comments, instead of hiding those gaps.",
        ],
        categories: ["data", "ml-ai"],
        tags: [
            "Python",
            "Airflow",
            "Docker",
            "YouTube Data API",
            "pandas",
            "Hugging Face",
            "dbt",
            "BigQuery",
        ],
    },
    {
        title: "Eepy",
        github: "https://github.com/nwfsh/eepy",
        kind: "Personal project",
        date: "May 2026 – Present",
        description:
            "A cozy sleep accountability app for **long-distance couples** that keeps your goodnights and good mornings connected, no matter how far apart your timezones are.",
        technical:
            "A **React Native** app for long-distance couples, backed by a **Node.js/Express** server and a **PostgreSQL** database on **Supabase**.",
        points: [
            "**Designed the entire app myself in Figma** and built the interface directly from those designs, including a **custom sun and moon character system** and a consistent spacing grid.",
            "**Built a streak system that works across timezones.** Handled **timezone gaps of up to 26 hours** and **daylight saving time** changes, with automated tests for tricky cases like nights that cross midnight.",
            "**Prevented race conditions** in streak counting by replacing a two-step read-then-write with a **single atomic database query**, so simultaneous check-ins always count correctly.",
        ],
        categories: ["full-stack"],
        tags: [
            "React Native",
            "Expo",
            "TypeScript",
            "Node.js",
            "Express",
            "PostgreSQL",
            "Supabase",
            "Luxon",
            "Vitest",
            "Render",
        ],
    },
    {
        title: "Matchie",
        github: "https://github.com/nwfsh/matchie",
        date: "YouCode · Apr 2026",
        kind: "Hackathon project",
        award: "Diversity in CS Winner",
        description:
            "Most volunteer platforms are built for professionals, with skill-based matching and jargon that shut out **passionate BC high schoolers** working toward their 30-hour volunteering requirement. **Matchie is an AI-powered platform that bridges this gap.**",
        technical:
            "A web app that matches BC high school students with local volunteer opportunities, built with **Next.js, React, and TypeScript** on the front end, a **Node.js/Express** server, and a **MongoDB** database.",
        points: [
            '**Matched students to opportunities by meaning rather than keywords.** An AI model turns student profiles and opportunities into comparable numbers, so a student interested in "helping animals" can match a shelter listing that never uses those words.',
            "Showed a short, AI-written explanation for why each opportunity was recommended, generated in **under 0.2 seconds**.",
            "**Built the full app** from interface to server to database, with secure sign-up and login through **Clerk**.",
        ],
        categories: ["ml-ai", "full-stack"],
        tags: [
            "Next.js",
            "React",
            "TypeScript",
            "Tailwind CSS",
            "Express",
            "MongoDB",
            "Nomic Embed",
            "Groq",
            "Clerk",
            "Vercel",
        ],
    },
    {
        title: "TravelWrap",
        github: "https://github.com/nwfsh/travelwrap",
        date: "Feb – Apr 2026",
        kind: "School project",
        video: new URL("../data/travelwrap.mp4", import.meta.url).href,
        poster: new URL("../data/travelwrap-poster.jpg", import.meta.url).href,
        description:
            "**Spotify Wrapped, but for your travels.** TravelWrap brings your trips, destinations, and spending together in one place so you can look back on where you've been.",
        technical:
            "A travel planning web app built by a **team of 3**, with a **React and TypeScript** front end built in **Vite**, a **Node.js/Express REST API**, and an **Oracle** relational database. The front end sends requests to the API, which validates the input and runs SQL queries against a schema of **15+ linked tables** covering travellers, trips, destinations, and purchases.",
        points: [
            "**Designed a database of 15+ tables** covering travellers, trips, destinations, and purchases, organized so each piece of information is **stored in exactly one place**.",
            "Set up the database so deleting a record **automatically cleans up everything connected to it**, preventing leftover orphaned data.",
            "**Protected the server against bad or malicious input**, and **combined database requests** to avoid unnecessary repeated calls.",
            "Built **reusable interface components** from **Figma** designs.",
        ],
        categories: ["full-stack", "data"],
        tags: [
            "React",
            "TypeScript",
            "Vite",
            "Node.js",
            "Express",
            "Oracle DB",
        ],
    },
    {
        title: "LateTrack",
        github: "https://github.com/nwfsh/latetrack",
        date: "Jan – Apr 2024",
        kind: "School project",
        video: new URL("../data/latetrack.mp4", import.meta.url).href,
        poster: new URL("../data/latetrack-poster.jpg", import.meta.url).href,
        description:
            "**Built for the chronically late.** Takes the friction out of tracking your punctuality by **checking in with you on your status the moment your event starts**, so you can watch yourself improve over the weeks, months and years.",
        note: "My very first project, kept here for sentimental reasons.",
        technical:
            "A **Java desktop app** with a **Swing** interface that tracks your punctuality, saving your event history to **JSON** files. You set an event with reminder alarms before it, and when the event alarm goes off, the app asks whether you made it on time and logs the answer against that event.",
        points: [
            "**Built an alarm system** with separate reminder alarms before an event and a main alarm when it starts, so **tracking happens at the moment it matters** instead of relying on you to remember later.",
            "Calculated your **weekly punctuality percentage** from any starting date, so you can see whether you're improving over time.",
            "Added **save and load**, so your full event history persists between sessions.",
            "Tested the core logic with **JUnit**.",
        ],
        // A Java desktop app: none of the filter categories fit, so it shows under "All" only.
        categories: [],
        tags: [
            "Java",
            "Object-Oriented Programming",
            "Java Swing",
            "JSON",
            "JUnit",
        ],
    },
];
