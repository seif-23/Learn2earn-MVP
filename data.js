// Demo data (tracks + learning modules + jobs + market offers). Keep it simple & stable.

window.FINLIST_DATA = {
  user: {
    name: "Mohamed",
    track: "Full Stack",
  },

  tracks: [
    { id:"t1",  title:"Full Stack Fundamentals", rating:4.7, enrolled:1000, tag:"Popular" },
    { id:"t2",  title:"HTML Essentials", rating:4.8, enrolled:2100, tag:"Beginner" },
    { id:"t3",  title:"CSS Mastery", rating:4.6, enrolled:1800, tag:"Beginner" },
    { id:"t4",  title:"JavaScript Core", rating:4.7, enrolled:2500, tag:"Core" },
    { id:"t5",  title:"Responsive Web Design", rating:4.5, enrolled:900,  tag:"Design" },
    { id:"t6",  title:"Git & GitHub Workflow", rating:4.6, enrolled:1500, tag:"Tools" },
    { id:"t7",  title:"REST APIs Basics", rating:4.4, enrolled:800,  tag:"Backend" },
    { id:"t8",  title:"Node.js for Beginners", rating:4.6, enrolled:1100, tag:"Backend" },
    { id:"t9",  title:"Express.js Quickstart", rating:4.5, enrolled:950,  tag:"Backend" },
    { id:"t10", title:"SQL for Developers", rating:4.5, enrolled:1200, tag:"Database" },
    { id:"t11", title:"PHP Basics", rating:4.3, enrolled:700,  tag:"Backend" },
    { id:"t12", title:"Laravel Intro", rating:4.4, enrolled:650,  tag:"Framework" },
    { id:"t13", title:"React Fundamentals", rating:4.6, enrolled:1400, tag:"Frontend" },
    { id:"t14", title:"UI/UX for Developers", rating:4.2, enrolled:500,  tag:"Design" },
    { id:"t15", title:"Deployment & Hosting", rating:4.4, enrolled:770,  tag:"DevOps" },
  ],

  learningModules: [
    {
      id: "html",
      title: "HTML Foundations",
      subtitle: "Structure, semantics, and core tags",
      sections: [
        {
          id: "html-intro",
          title: "HTML Intro",
          doc: [
            "HTML (HyperText Markup Language) defines the structure of a web page.",
            "Elements wrap your content and tell the browser what each piece means.",
          ],
          videoUrl: "https://www.youtube.com/embed/pQN-pnXPaVg",
          tasks: [
            "List 3 things HTML controls on a page.",
            "Open a blank HTML file in your editor.",
          ],
        },
        {
          id: "html-structure",
          title: "Document Structure",
          doc: [
            "A valid HTML document includes <!DOCTYPE html>, <html>, <head>, and <body>.",
            "The <head> stores metadata and the <body> stores visible content.",
          ],
          videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
          tasks: [
            "Create the base document structure.",
            "Add a title inside <head>.",
          ],
        },
        {
          id: "html-headings",
          title: "Headings (h1–h6)",
          doc: [
            "Headings range from <h1> to <h6> and help structure content.",
            "Use one <h1> per page and avoid skipping levels.",
          ],
          videoUrl: "https://www.youtube.com/embed/qz0aGYrrlhU",
          tasks: [
            "Add an <h1> and two subheadings.",
            "Write headings that describe each section.",
          ],
        },
        {
          id: "html-paragraphs",
          title: "Paragraphs",
          doc: [
            "Paragraphs group sentences and make long text readable.",
            "Use <p> for blocks of text instead of multiple <br> tags.",
          ],
          videoUrl: "https://www.youtube.com/embed/qz0aGYrrlhU",
          tasks: [
            "Create two paragraphs under a heading.",
            "Add strong or emphasis inside one paragraph.",
          ],
        },
        {
          id: "html-links",
          title: "Links",
          doc: [
            "Links use <a href=\"...\">Text</a> to navigate between pages or sections.",
            "Write descriptive link text so users know where it goes.",
          ],
          videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
          tasks: [
            "Add a link to your favorite site.",
            "Create a link that opens in a new tab.",
          ],
        },
        {
          id: "html-images",
          title: "Images",
          doc: [
            "Images use <img src=\"...\" alt=\"...\"> and do not have a closing tag.",
            "Always include alt text for accessibility and SEO.",
          ],
          videoUrl: "https://www.youtube.com/embed/qz0aGYrrlhU",
          tasks: [
            "Insert one image with a descriptive alt text.",
            "Set a width attribute to control size.",
          ],
        },
        {
          id: "html-lists",
          title: "Lists",
          doc: [
            "Use <ul> for unordered lists and <ol> for ordered lists.",
            "Each list item sits inside an <li> element.",
          ],
          videoUrl: "https://www.youtube.com/embed/UB1O30fR-EE",
          tasks: [
            "Create a list of three favorite tools.",
            "Create a 3-step ordered list.",
          ],
        },
        {
          id: "html-forms",
          title: "Forms Basics",
          doc: [
            "Forms collect user input using <form>, <label>, and <input>.",
            "Use name attributes so the data can be submitted correctly.",
          ],
          videoUrl: "https://www.youtube.com/embed/qz0aGYrrlhU",
          tasks: [
            "Create a form with name and email fields.",
            "Add a submit button.",
          ],
        },
        {
          id: "html-semantic",
          title: "Semantic Tags",
          doc: [
            "Semantic elements like <header>, <nav>, <main>, <article>, and <footer> describe meaning.",
            "They improve accessibility and make the document easier to understand.",
          ],
          videoUrl: "https://www.youtube.com/embed/3JluqTojuME",
          tasks: [
            "Wrap your page in <header>, <main>, and <footer>.",
            "Add a <nav> with two links.",
          ],
        },
      ],
      quiz: {
        id: "quiz-html",
        title: "HTML Module Quiz",
        passScore: 60,
        questions: [
          {
            text: "What does HTML describe?",
            options: [
              { t: "Structure", correct: true },
              { t: "Styling", correct: false },
              { t: "Server logic", correct: false },
              { t: "Databases", correct: false },
            ],
          },
          {
            text: "Which tag is used for a link?",
            options: [
              { t: "<a>", correct: true },
              { t: "<img>", correct: false },
              { t: "<p>", correct: false },
              { t: "<div>", correct: false },
            ],
          },
          {
            text: "Which element contains page metadata?",
            options: [
              { t: "<head>", correct: true },
              { t: "<body>", correct: false },
              { t: "<section>", correct: false },
              { t: "<footer>", correct: false },
            ],
          },
          {
            text: "Which attribute is used for an image path?",
            options: [
              { t: "src", correct: true },
              { t: "href", correct: false },
              { t: "alt", correct: false },
              { t: "link", correct: false },
            ],
          },
          {
            text: "Which tag is best for a paragraph?",
            options: [
              { t: "<p>", correct: true },
              { t: "<h1>", correct: false },
              { t: "<span>", correct: false },
              { t: "<br>", correct: false },
            ],
          },
        ],
      },
    },
    {
      id: "css",
      title: "CSS Styling",
      subtitle: "Selectors, color, layout, and the box model",
      sections: [
        {
          id: "css-intro",
          title: "CSS Intro",
          doc: [
            "CSS (Cascading Style Sheets) controls the visual style of HTML.",
            "It lets you define colors, spacing, typography, and layouts.",
          ],
          videoUrl: "https://www.youtube.com/embed/yfoY53QXEnI",
          tasks: [
            "Change the background color of the body.",
            "Set a font size for headings.",
          ],
        },
        {
          id: "css-selectors",
          title: "Selectors",
          doc: [
            "Selectors target elements: type selectors, class selectors, and ID selectors.",
            "Prefer classes for reusable styles across multiple elements.",
          ],
          videoUrl: "https://www.youtube.com/embed/1PnVor36_40",
          tasks: [
            "Style a class selector and apply it to two elements.",
            "Use an ID selector for a single element.",
          ],
        },
        {
          id: "css-colors",
          title: "Colors",
          doc: [
            "Colors can be written as hex, rgb, or named values.",
            "Use contrast to keep text readable.",
          ],
          videoUrl: "https://www.youtube.com/embed/yfoY53QXEnI",
          tasks: [
            "Set a text color and background color.",
            "Try a rgba color with transparency.",
          ],
        },
        {
          id: "css-box",
          title: "Box Model",
          doc: [
            "Every element has content, padding, border, and margin.",
            "Padding adds space inside the border, margin adds space outside.",
          ],
          videoUrl: "https://www.youtube.com/embed/rIO5326FgPE",
          tasks: [
            "Add padding and margin to a card.",
            "Change border radius for rounded corners.",
          ],
        },
        {
          id: "css-flex",
          title: "Flex Basics",
          doc: [
            "Flexbox is a layout system for aligning items in a row or column.",
            "Use justify-content and align-items to control positioning.",
          ],
          videoUrl: "https://www.youtube.com/embed/JJSoEo8JSnc",
          tasks: [
            "Create a horizontal flex row.",
            "Center items using align-items and justify-content.",
          ],
        },
      ],
      quiz: {
        id: "quiz-css",
        title: "CSS Module Quiz",
        passScore: 60,
        questions: [
          {
            text: "CSS is mainly used for…",
            options: [
              { t: "Styling", correct: true },
              { t: "Server logic", correct: false },
              { t: "Database design", correct: false },
              { t: "API routing", correct: false },
            ],
          },
          {
            text: "Which selector targets a class?",
            options: [
              { t: ".my-class", correct: true },
              { t: "#my-class", correct: false },
              { t: "<my-class>", correct: false },
              { t: "@my-class", correct: false },
            ],
          },
          {
            text: "Which property controls space outside the border?",
            options: [
              { t: "margin", correct: true },
              { t: "padding", correct: false },
              { t: "border", correct: false },
              { t: "gap", correct: false },
            ],
          },
          {
            text: "Which flex property aligns items on the cross axis?",
            options: [
              { t: "align-items", correct: true },
              { t: "justify-content", correct: false },
              { t: "flex-wrap", correct: false },
              { t: "flex-grow", correct: false },
            ],
          },
        ],
      },
    },
  ],

  freelanceJobs: [
    {
      id: "j1",
      title: "Landing Page for a Startup",
      budget: "$120",
      skills: ["HTML", "CSS", "JS"],
      description: "Build a responsive landing page with 4 sections, smooth scroll, and basic form validation.",
    },
    {
      id: "j2",
      title: "Fix UI Bugs in Dashboard",
      budget: "$80",
      skills: ["CSS", "Responsive"],
      description: "Adjust spacing, fix mobile sidebar, and improve card layout for smaller screens.",
    },
    {
      id: "j3",
      title: "Simple REST API Integration",
      budget: "$150",
      skills: ["JS", "Fetch", "API"],
      description: "Connect to a public API and render filtered results with loading + empty states.",
    },
    {
      id: "j4",
      title: "Add Dark Mode Toggle",
      budget: "$60",
      skills: ["CSS", "JS"],
      description: "Implement dark mode toggle using localStorage and smooth transitions.",
    },
    {
      id: "j5",
      title: "Mini E-commerce Product Cards",
      budget: "$110",
      skills: ["HTML", "CSS", "JS"],
      description: "Create product listing cards with filter + search and a details modal.",
    },
  ],

  marketOffers: [
    {
      id: "m1",
      name: "GreenBite Restaurant",
      category: "Restaurant",
      discount: 25,
      coinCost: 60,
      description: "Healthy bowls and grilled options with a weekday discount.",
    },
    {
      id: "m2",
      name: "Aroma Coffee",
      category: "Cafe",
      discount: 20,
      coinCost: 45,
      description: "Specialty coffee and pastries in a cozy lounge.",
    },
    {
      id: "m3",
      name: "Turbo Car Parts",
      category: "Shop",
      discount: 30,
      coinCost: 90,
      description: "Performance car accessories and detailing kits.",
    },
    {
      id: "m4",
      name: "Fresh Market Grocery",
      category: "Shop",
      discount: 15,
      coinCost: 35,
      description: "Organic produce and daily essentials.",
    },
    {
      id: "m5",
      name: "Skyline Diner",
      category: "Restaurant",
      discount: 18,
      coinCost: 40,
      description: "Classic burgers, salads, and late-night meals.",
    },
    {
      id: "m6",
      name: "BookNest",
      category: "Shop",
      discount: 22,
      coinCost: 55,
      description: "Independent bookstore with study corners.",
    },
    {
      id: "m7",
      name: "Bloom Tea House",
      category: "Cafe",
      discount: 28,
      coinCost: 70,
      description: "Craft teas and light desserts.",
    },
    {
      id: "m8",
      name: "Urban Fit",
      category: "Shop",
      discount: 35,
      coinCost: 120,
      description: "Athleisure and training gear.",
    },
    {
      id: "m9",
      name: "Mediterraneo",
      category: "Restaurant",
      discount: 32,
      coinCost: 110,
      description: "Mediterranean cuisine with weekend offers.",
    },
    {
      id: "m10",
      name: "Pixel & Paper",
      category: "Shop",
      discount: 12,
      coinCost: 25,
      description: "Stationery, notebooks, and desk items.",
    },
    {
      id: "m11",
      name: "Sunrise Bakery",
      category: "Cafe",
      discount: 16,
      coinCost: 30,
      description: "Fresh bread, croissants, and coffee combos.",
    },
  ],
};
