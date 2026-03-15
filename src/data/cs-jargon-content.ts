import { LevelType } from "@/lib/supabase-helpers";

export interface FlashcardData {
  id: string;
  term: string;
  definition: string;
  example: string;
  category: string;
}

export interface VocabularyCategory {
  name: string;
  icon: string;
  terms: {
    term: string;
    definition: string;
    example?: string;
  }[];
}

// Beginner Level (A1-A2) - Foundations of CS Jargon
export const beginnerFlashcards: FlashcardData[] = [
  // General Computer Science Terms
  {
    id: "b1",
    term: "Computer",
    definition: "An electronic device that processes data according to instructions.",
    example: "A computer runs programs to perform tasks.",
    category: "General CS Terms"
  },
  {
    id: "b2",
    term: "Program",
    definition: "A set of instructions that tells a computer what to do.",
    example: "A program is a set of instructions for a computer.",
    category: "General CS Terms"
  },
  {
    id: "b3",
    term: "Code",
    definition: "Written instructions in a programming language that a computer can execute.",
    example: "The programmer writes code in an editor.",
    category: "General CS Terms"
  },
  {
    id: "b4",
    term: "Software",
    definition: "Programs and applications that run on a computer.",
    example: "An operating system is an example of software.",
    category: "General CS Terms"
  },
  {
    id: "b5",
    term: "Hardware",
    definition: "The physical parts of a computer system.",
    example: "Mouse and keyboard are examples of hardware.",
    category: "General CS Terms"
  },
  {
    id: "b6",
    term: "Application (App)",
    definition: "A program designed to perform a specific task for users.",
    example: "A calculator is an application for mathematical operations.",
    category: "General CS Terms"
  },
  {
    id: "b7",
    term: "System",
    definition: "A collection of components that work together.",
    example: "An operating system manages computer resources.",
    category: "General CS Terms"
  },
  // Programming Basics
  {
    id: "b8",
    term: "Variable",
    definition: "A container that stores data in a program.",
    example: "A variable stores a value that can change during program execution.",
    category: "Programming Basics"
  },
  {
    id: "b9",
    term: "Value",
    definition: "The data stored inside a variable.",
    example: "The value 42 is stored in the variable 'age'.",
    category: "Programming Basics"
  },
  {
    id: "b10",
    term: "Data",
    definition: "Information that a computer processes or stores.",
    example: "Data is information stored or processed by a program.",
    category: "Programming Basics"
  },
  {
    id: "b11",
    term: "Function",
    definition: "A reusable block of code that performs a specific task.",
    example: "A function performs a specific task when called.",
    category: "Programming Basics"
  },
  {
    id: "b12",
    term: "Input",
    definition: "Data given to a program for processing.",
    example: "Input is the data provided to a computer.",
    category: "Programming Basics"
  },
  {
    id: "b13",
    term: "Output",
    definition: "The result produced by a program after processing.",
    example: "The final result shown on screen is output.",
    category: "Programming Basics"
  },
  {
    id: "b14",
    term: "Run / Execute",
    definition: "To start a program and make it perform its instructions.",
    example: "We run the program to see the results.",
    category: "Programming Basics"
  },
  // Data Types
  {
    id: "b15",
    term: "Integer",
    definition: "A whole number without decimal points.",
    example: "Age → Integer (1, 10, -5)",
    category: "Data & Logic"
  },
  {
    id: "b16",
    term: "String",
    definition: "A sequence of characters, typically text.",
    example: "Name → String ('Hello', 'World')",
    category: "Data & Logic"
  },
  {
    id: "b17",
    term: "Boolean",
    definition: "A data type with only two values: true or false.",
    example: "Login status → Boolean (true or false)",
    category: "Data & Logic"
  },
  // Coding Tools
  {
    id: "b18",
    term: "IDE",
    definition: "Integrated Development Environment - software used to write and run code.",
    example: "VS Code is a popular IDE for developers.",
    category: "Coding Tools"
  },
  {
    id: "b19",
    term: "Editor",
    definition: "A tool used to write and edit code.",
    example: "The programmer writes the code in an editor.",
    category: "Coding Tools"
  },
  {
    id: "b20",
    term: "Terminal",
    definition: "A text-based interface to interact with the computer.",
    example: "Commands are entered in the terminal.",
    category: "Coding Tools"
  },
  // Errors
  {
    id: "b21",
    term: "Error",
    definition: "Something that went wrong in the program.",
    example: "An error occurs when the computer cannot understand instructions.",
    category: "Errors & Debugging"
  },
  {
    id: "b22",
    term: "Bug",
    definition: "A mistake or flaw in the program that causes unexpected behavior.",
    example: "A mistake in code is known as an error or bug.",
    category: "Errors & Debugging"
  },
  {
    id: "b23",
    term: "Syntax Error",
    definition: "An error caused by incorrect language structure in code.",
    example: "SyntaxError: unexpected token - There is a mistake in code structure.",
    category: "Errors & Debugging"
  },
  {
    id: "b24",
    term: "Debug",
    definition: "The process of finding and fixing errors in code.",
    example: "Debugging is the process of finding and fixing errors in code.",
    category: "Errors & Debugging"
  },
  // Web & Software
  {
    id: "b25",
    term: "Website",
    definition: "A collection of web pages accessible through the internet.",
    example: "Google.com is a website.",
    category: "Web & Software"
  },
  {
    id: "b26",
    term: "Browser",
    definition: "An application used to access websites on the internet.",
    example: "Chrome and Firefox are web browsers.",
    category: "Web & Software"
  },
  {
    id: "b27",
    term: "Database",
    definition: "An organized collection of data stored electronically.",
    example: "User information is stored in a database.",
    category: "Web & Software"
  },
  {
    id: "b28",
    term: "Algorithm",
    definition: "A step-by-step procedure for solving a problem.",
    example: "An algorithm is a step-by-step problem-solving procedure.",
    category: "Programming Basics"
  }
];

// Intermediate Level (B1-B2) - Applied CS Jargon
export const intermediateFlashcards: FlashcardData[] = [
  // System & Architecture
  {
    id: "i1",
    term: "System Architecture",
    definition: "The structure and organization of a software system's components.",
    example: "The system architecture defines how components interact.",
    category: "System & Architecture"
  },
  {
    id: "i2",
    term: "Component",
    definition: "A modular part of a system that performs a specific function.",
    example: "The login component handles user authentication.",
    category: "System & Architecture"
  },
  {
    id: "i3",
    term: "Workflow",
    definition: "A sequence of steps or processes to complete a task.",
    example: "The deployment workflow includes testing and staging.",
    category: "System & Architecture"
  },
  {
    id: "i4",
    term: "API (Application Programming Interface)",
    definition: "A software interface that allows programs to communicate with each other.",
    example: "The weather app uses an API to fetch current conditions.",
    category: "System & Architecture"
  },
  {
    id: "i5",
    term: "Framework",
    definition: "A reusable set of tools and conventions for building applications.",
    example: "React is a framework for building user interfaces.",
    category: "System & Architecture"
  },
  {
    id: "i6",
    term: "Dependency",
    definition: "A package or module that a project relies on to function.",
    example: "The project has a dependency on the lodash library.",
    category: "System & Architecture"
  },
  {
    id: "i7",
    term: "Module",
    definition: "A self-contained unit of code that can be imported and reused.",
    example: "Import the authentication module to handle logins.",
    category: "System & Architecture"
  },
  {
    id: "i8",
    term: "State",
    definition: "The current condition or data values of an application at a given time.",
    example: "The component's state tracks whether the user is logged in.",
    category: "System & Architecture"
  },
  // Version Control
  {
    id: "i9",
    term: "Version Control",
    definition: "A system for tracking and managing changes in source code.",
    example: "Git is a popular version control system.",
    category: "Tools & Processes"
  },
  {
    id: "i10",
    term: "Repository",
    definition: "A storage location for code and its version history.",
    example: "The project repository is hosted on GitHub.",
    category: "Tools & Processes"
  },
  {
    id: "i11",
    term: "Commit",
    definition: "A saved snapshot of changes in version control.",
    example: "A commit stores changes in version control.",
    category: "Tools & Processes"
  },
  {
    id: "i12",
    term: "Branch",
    definition: "A separate line of development in version control.",
    example: "A branch allows parallel development of features.",
    category: "Tools & Processes"
  },
  {
    id: "i13",
    term: "Merge",
    definition: "Combining changes from one branch into another.",
    example: "We merge the feature branch into main after review.",
    category: "Tools & Processes"
  },
  {
    id: "i14",
    term: "Pull Request",
    definition: "A request to review and merge code changes into a repository.",
    example: "Submit a pull request for code review.",
    category: "Tools & Processes"
  },
  {
    id: "i15",
    term: "Clone",
    definition: "Creating a local copy of a remote repository.",
    example: "Clone the repository to start working locally.",
    category: "Tools & Processes"
  },
  // Logic & Behavior
  {
    id: "i16",
    term: "Condition",
    definition: "A statement that evaluates to true or false to control program flow.",
    example: "If the condition is met, the function returns the value.",
    category: "Logic & Behavior"
  },
  {
    id: "i17",
    term: "Loop",
    definition: "A structure that repeats instructions until a condition is met.",
    example: "A loop repeats a set of instructions.",
    category: "Logic & Behavior"
  },
  {
    id: "i18",
    term: "Iteration",
    definition: "One cycle through a loop or repeating process.",
    example: "The loop iterates over each item in the array.",
    category: "Logic & Behavior"
  },
  {
    id: "i19",
    term: "Return Value",
    definition: "The data that a function sends back after execution.",
    example: "The function returns a Boolean value.",
    category: "Logic & Behavior"
  },
  {
    id: "i20",
    term: "Callback",
    definition: "A function passed as an argument to be executed later.",
    example: "The callback function runs after the API response.",
    category: "Logic & Behavior"
  },
  // Problems & Fixes
  {
    id: "i21",
    term: "Exception",
    definition: "An error that interrupts normal program execution.",
    example: "An exception interrupts normal execution.",
    category: "Problems & Fixes"
  },
  {
    id: "i22",
    term: "Stack Trace",
    definition: "A detailed log showing the sequence of function calls during an error.",
    example: "The stack trace shows where the error occurred.",
    category: "Problems & Fixes"
  },
  {
    id: "i23",
    term: "Logic Bug",
    definition: "An error in the program's logic that produces incorrect results.",
    example: "The developer resolved the logic bug by refactoring the code.",
    category: "Problems & Fixes"
  },
  {
    id: "i24",
    term: "Patch",
    definition: "A small update that fixes a specific bug or issue.",
    example: "Apply the patch to fix the security vulnerability.",
    category: "Problems & Fixes"
  },
  // Documentation
  {
    id: "i25",
    term: "Function Signature",
    definition: "The declaration of a function including its name and parameters.",
    example: "The function signature shows calculateSum(a, b).",
    category: "Documentation"
  },
  {
    id: "i26",
    term: "Parameter",
    definition: "An input variable defined in a function declaration.",
    example: "The function takes two parameters, a and b.",
    category: "Documentation"
  },
  {
    id: "i27",
    term: "Deployment",
    definition: "Making an application available for real users.",
    example: "Deployment makes the application available to users.",
    category: "Tools & Processes"
  }
];

// Advanced Level (C1-C2) - Mastering Technical Communication
export const advancedFlashcards: FlashcardData[] = [
  // System Architecture & Design
  {
    id: "a1",
    term: "Microservices",
    definition: "An architecture that breaks applications into smaller independent services.",
    example: "Microservices architecture allows independent scaling of components.",
    category: "Architecture & Design"
  },
  {
    id: "a2",
    term: "Monolithic Architecture",
    definition: "A traditional unified architecture where all components are interconnected.",
    example: "Migrating from monolithic to microservices improves scalability.",
    category: "Architecture & Design"
  },
  {
    id: "a3",
    term: "Middleware",
    definition: "Software that acts as a bridge between different applications or services.",
    example: "Middleware handles authentication between client and server.",
    category: "Architecture & Design"
  },
  {
    id: "a4",
    term: "Load Balancer",
    definition: "A system that distributes incoming traffic across multiple servers.",
    example: "The load balancer ensures high availability during peak traffic.",
    category: "Architecture & Design"
  },
  {
    id: "a5",
    term: "Scalability",
    definition: "The ability of a system to handle growing amounts of work.",
    example: "Horizontal scalability adds more servers to handle load.",
    category: "Architecture & Design"
  },
  {
    id: "a6",
    term: "Latency",
    definition: "The delay between a request and its response.",
    example: "Low latency is critical for real-time applications.",
    category: "Architecture & Design"
  },
  {
    id: "a7",
    term: "Design Pattern",
    definition: "A reusable solution to a common problem in software design.",
    example: "The Singleton pattern ensures only one instance exists.",
    category: "Architecture & Design"
  },
  {
    id: "a8",
    term: "Dependency Injection",
    definition: "A technique to provide dependencies externally rather than creating them internally.",
    example: "Dependency injection improves code testability.",
    category: "Architecture & Design"
  },
  {
    id: "a9",
    term: "Abstraction",
    definition: "Hiding complex implementation details behind a simple interface.",
    example: "Abstraction simplifies complex systems for users.",
    category: "Architecture & Design"
  },
  {
    id: "a10",
    term: "Encapsulation",
    definition: "Bundling data and methods that operate on that data within a single unit.",
    example: "Encapsulation protects internal state from external access.",
    category: "Architecture & Design"
  },
  // Programming Logic
  {
    id: "a11",
    term: "Race Condition",
    definition: "An error caused by concurrent operations conflicting with each other.",
    example: "Race conditions occur when multiple threads access shared data.",
    category: "Programming Logic"
  },
  {
    id: "a12",
    term: "Deadlock",
    definition: "A situation where two or more processes wait indefinitely for each other.",
    example: "Deadlock occurs when two processes wait indefinitely for each other.",
    category: "Programming Logic"
  },
  {
    id: "a13",
    term: "Concurrency",
    definition: "Multiple processes or threads executing simultaneously.",
    example: "Concurrency refers to multiple processes running simultaneously.",
    category: "Programming Logic"
  },
  {
    id: "a14",
    term: "Recursion",
    definition: "A function that calls itself to solve a problem.",
    example: "Recursion is a function calling itself to solve a problem.",
    category: "Programming Logic"
  },
  {
    id: "a15",
    term: "Async/Await",
    definition: "A pattern for handling asynchronous operations in a synchronous style.",
    example: "Use async/await for cleaner asynchronous code.",
    category: "Programming Logic"
  },
  {
    id: "a16",
    term: "Promise",
    definition: "An object representing the eventual completion of an asynchronous operation.",
    example: "The API call returns a Promise that resolves with data.",
    category: "Programming Logic"
  },
  {
    id: "a17",
    term: "Memory Leak",
    definition: "When a program fails to release memory that is no longer needed.",
    example: "Memory leaks can cause applications to slow down over time.",
    category: "Programming Logic"
  },
  // DevOps & Tools
  {
    id: "a18",
    term: "CI/CD Pipeline",
    definition: "Continuous Integration/Continuous Deployment - automated build and release process.",
    example: "The CI/CD pipeline runs tests and deploys automatically.",
    category: "DevOps & Tools"
  },
  {
    id: "a19",
    term: "Containerization (Docker)",
    definition: "Packaging applications with dependencies in isolated containers.",
    example: "Docker containerization ensures consistent environments.",
    category: "DevOps & Tools"
  },
  {
    id: "a20",
    term: "Orchestration (Kubernetes)",
    definition: "Automated management and coordination of containerized applications.",
    example: "Kubernetes orchestrates container deployment and scaling.",
    category: "DevOps & Tools"
  },
  {
    id: "a21",
    term: "Rebase",
    definition: "Reapplying commits on top of another branch's base.",
    example: "The developer performed a rebase to integrate latest changes.",
    category: "DevOps & Tools"
  },
  {
    id: "a22",
    term: "Rollback",
    definition: "Restoring a system to a previously stable state.",
    example: "A rollback restores the application after a failed deployment.",
    category: "DevOps & Tools"
  },
  {
    id: "a23",
    term: "Hotfix",
    definition: "An urgent fix applied directly to production to resolve critical issues.",
    example: "The team deployed a hotfix for the security vulnerability.",
    category: "DevOps & Tools"
  },
  // Web & APIs
  {
    id: "a24",
    term: "REST API",
    definition: "An architectural style for building web services using HTTP methods.",
    example: "The REST API uses GET, POST, PUT, DELETE methods.",
    category: "Web & APIs"
  },
  {
    id: "a25",
    term: "WebSocket",
    definition: "A protocol enabling real-time bidirectional communication.",
    example: "WebSocket enables real-time chat functionality.",
    category: "Web & APIs"
  },
  {
    id: "a26",
    term: "Caching",
    definition: "Storing frequently accessed data for faster retrieval.",
    example: "Caching improves performance by reducing database calls.",
    category: "Web & APIs"
  },
  {
    id: "a27",
    term: "CDN (Content Delivery Network)",
    definition: "A distributed network of servers that delivers content based on user location.",
    example: "CDN reduces latency by serving content from nearby servers.",
    category: "Web & APIs"
  },
  {
    id: "a28",
    term: "ACID Properties",
    definition: "Atomicity, Consistency, Isolation, Durability - database transaction guarantees.",
    example: "ACID properties ensure reliable database transactions.",
    category: "Web & APIs"
  },
  // Error Analysis
  {
    id: "a29",
    term: "Segmentation Fault",
    definition: "An error when a program attempts to access restricted memory.",
    example: "Segmentation Fault: address not mapped to memory.",
    category: "Error Analysis"
  },
  {
    id: "a30",
    term: "Root Cause Analysis",
    definition: "The process of identifying the fundamental cause of a problem.",
    example: "Root cause analysis revealed a configuration error.",
    category: "Error Analysis"
  },
  {
    id: "a31",
    term: "Profiling",
    definition: "Analyzing code performance to identify bottlenecks.",
    example: "Profiling showed the database query was the bottleneck.",
    category: "Error Analysis"
  },
  {
    id: "a32",
    term: "Test-Driven Development (TDD)",
    definition: "Writing tests before implementing the actual code.",
    example: "TDD ensures code meets requirements from the start.",
    category: "DevOps & Tools"
  }
];

// Vocabulary by Category for each level
export const beginnerVocabulary: VocabularyCategory[] = [
  {
    name: "General Computer Science Terms",
    icon: "💻",
    terms: [
      { term: "Computer", definition: "An electronic device that processes data" },
      { term: "Computing", definition: "The use of computers to process information" },
      { term: "Program", definition: "A set of instructions for a computer" },
      { term: "Programming", definition: "The act of writing programs" },
      { term: "Code", definition: "Written instructions in a programming language" },
      { term: "Coding", definition: "The act of writing code" },
      { term: "Software", definition: "Programs and applications that run on a computer" },
      { term: "Hardware", definition: "Physical parts of a computer system" },
      { term: "Application (App)", definition: "A program designed for end users" },
      { term: "System", definition: "A collection of components working together" },
      { term: "User", definition: "A person who uses a computer or application" },
      { term: "User Interface", definition: "The visual elements users interact with" },
      { term: "Technology", definition: "Tools and methods for solving problems" },
      { term: "Device", definition: "A piece of electronic equipment" },
      { term: "Digital", definition: "Related to electronic computer technology" },
      { term: "Network", definition: "A group of connected computers" },
      { term: "Internet", definition: "A global network of computers" },
      { term: "Database", definition: "An organized collection of data" },
      { term: "Platform", definition: "A foundation for running applications" }
    ]
  },
  {
    name: "Programming Basics",
    icon: "⚡",
    terms: [
      { term: "Variable", definition: "A container that stores data" },
      { term: "Constant", definition: "A value that doesn't change" },
      { term: "Value", definition: "The data stored in a variable" },
      { term: "Data", definition: "Information used by a program" },
      { term: "Function", definition: "A block of code that performs a task" },
      { term: "Method", definition: "A function associated with an object" },
      { term: "Input", definition: "Data given to a program" },
      { term: "Output", definition: "Result produced by a program" },
      { term: "Parameter", definition: "A variable in a function declaration" },
      { term: "Argument", definition: "A value passed to a function" },
      { term: "Execute", definition: "To run a program" },
      { term: "Run", definition: "To start a program" },
      { term: "Statement", definition: "A single instruction in code" },
      { term: "Algorithm", definition: "A step-by-step problem-solving procedure" },
      { term: "Logic", definition: "The reasoning in a program" }
    ]
  },
  {
    name: "Data & Logic",
    icon: "🔢",
    terms: [
      { term: "Integer", definition: "Whole numbers (1, 10, -5)" },
      { term: "String", definition: "Text data ('Hello')" },
      { term: "Boolean", definition: "True or False value" },
      { term: "Number", definition: "Any numeric value" },
      { term: "Text", definition: "Written content" },
      { term: "Character", definition: "A single letter or symbol" },
      { term: "Condition", definition: "A statement that is true or false" },
      { term: "True", definition: "Boolean value representing yes/correct" },
      { term: "False", definition: "Boolean value representing no/incorrect" },
      { term: "Data Type", definition: "The category of data (number, text, etc.)" }
    ]
  },
  {
    name: "Coding Tools & Environment",
    icon: "🛠️",
    terms: [
      { term: "IDE", definition: "Software used to write and run code" },
      { term: "Code Editor", definition: "Tool to write code" },
      { term: "Text Editor", definition: "Basic tool for editing text files" },
      { term: "Compiler", definition: "Converts code to machine language" },
      { term: "Interpreter", definition: "Executes code line by line" },
      { term: "Terminal", definition: "Text-based interface for commands" },
      { term: "Console", definition: "Interface for viewing output" },
      { term: "File", definition: "A stored collection of data" },
      { term: "Folder", definition: "A container for files" },
      { term: "Directory", definition: "Another term for folder" },
      { term: "Project", definition: "A collection of related code files" },
      { term: "Workspace", definition: "Your development environment" }
    ]
  },
  {
    name: "Errors, Bugs & Debugging",
    icon: "🐛",
    terms: [
      { term: "Error", definition: "Something went wrong in the program" },
      { term: "Bug", definition: "A mistake in the program" },
      { term: "Issue", definition: "A problem to be fixed" },
      { term: "Syntax Error", definition: "Incorrect language structure" },
      { term: "Runtime Error", definition: "Error while program is running" },
      { term: "Warning", definition: "A potential problem notice" },
      { term: "Debug", definition: "Finding and fixing errors" },
      { term: "Debugging", definition: "The process of removing bugs" },
      { term: "Fix", definition: "To repair an error" },
      { term: "Message", definition: "Text displayed about an error" }
    ]
  },
  {
    name: "Basic Web & Software Terms",
    icon: "🌐",
    terms: [
      { term: "Website", definition: "A collection of web pages" },
      { term: "Webpage", definition: "A single page on a website" },
      { term: "Browser", definition: "Application to access websites" },
      { term: "Server", definition: "A computer that provides services" },
      { term: "Client", definition: "A computer that requests services" },
      { term: "Login", definition: "To access an account" },
      { term: "Logout", definition: "To exit an account" },
      { term: "Username", definition: "Your account identifier" },
      { term: "Password", definition: "Secret key for access" },
      { term: "Update", definition: "A newer version of software" },
      { term: "Version", definition: "A specific release of software" }
    ]
  }
];

export const intermediateVocabulary: VocabularyCategory[] = [
  {
    name: "System & Architecture",
    icon: "🏗️",
    terms: [
      { term: "System Architecture", definition: "The structure of a software system" },
      { term: "Component", definition: "A modular part of a system" },
      { term: "Workflow", definition: "A sequence of steps to complete a task" },
      { term: "Execution", definition: "The running of a program" },
      { term: "Concurrency", definition: "Multiple processes running simultaneously" },
      { term: "Event Loop", definition: "A mechanism that handles async events" },
      { term: "State", definition: "Current condition of an application" },
      { term: "Invocation", definition: "Calling a function or method" },
      { term: "Callback", definition: "A function called after another completes" },
      { term: "Feature", definition: "A specific capability of software" },
      { term: "Module", definition: "A self-contained unit of code" },
      { term: "Package", definition: "A bundled set of code modules" },
      { term: "Dependency", definition: "Code that a project relies on" }
    ]
  },
  {
    name: "Tools & Processes",
    icon: "⚙️",
    terms: [
      { term: "Version Control", definition: "Tracking changes in source code" },
      { term: "Commit", definition: "A saved snapshot of changes" },
      { term: "Branch", definition: "A separate line of development" },
      { term: "Merge", definition: "Combining changes from branches" },
      { term: "Pull Request", definition: "A request to review and merge code" },
      { term: "Repository", definition: "Storage for code and history" },
      { term: "Clone", definition: "Creating a local copy of code" },
      { term: "Push", definition: "Uploading local changes to remote" },
      { term: "Pull", definition: "Downloading remote changes to local" },
      { term: "Fetch", definition: "Getting updates without merging" },
      { term: "Log", definition: "A record of changes" },
      { term: "Diff", definition: "The difference between versions" },
      { term: "Conflict Resolution", definition: "Resolving merge conflicts" },
      { term: "Deployment", definition: "Making an app available to users" }
    ]
  },
  {
    name: "Documentation & Explanation",
    icon: "📝",
    terms: [
      { term: "Instruction", definition: "A direction or command" },
      { term: "Requirement", definition: "A specified need or condition" },
      { term: "Description", definition: "An explanation of something" },
      { term: "Example Block", definition: "Code showing how to use something" },
      { term: "Syntax Notes", definition: "Rules for writing code correctly" },
      { term: "Usage", definition: "How something is used" },
      { term: "Comments", definition: "Notes in code for humans" },
      { term: "Parameter List", definition: "The inputs a function accepts" },
      { term: "Function Signature", definition: "The declaration of a function" },
      { term: "Write-up", definition: "A detailed written explanation" }
    ]
  },
  {
    name: "Logic & Behavior",
    icon: "🧠",
    terms: [
      { term: "Condition", definition: "A true/false statement" },
      { term: "Iteration", definition: "Repeating steps over elements" },
      { term: "Loop", definition: "A structure that repeats code" },
      { term: "Return Value", definition: "Data sent back by a function" },
      { term: "Error Handling", definition: "Managing errors in code" },
      { term: "Exception", definition: "A runtime interruption" },
      { term: "Output Explanation", definition: "Describing what code produces" },
      { term: "Boolean Expression", definition: "An expression that is true/false" },
      { term: "Decision Point", definition: "Where code chooses a path" },
      { term: "Step Sequence", definition: "A series of ordered steps" },
      { term: "Logic Flow", definition: "The order of operations" }
    ]
  },
  {
    name: "Problems & Fixes",
    icon: "🔧",
    terms: [
      { term: "Bug", definition: "A mistake in code" },
      { term: "Warning", definition: "A potential problem notice" },
      { term: "Logic Bug", definition: "An error in program logic" },
      { term: "Runtime Issue", definition: "A problem during execution" },
      { term: "Stack Trace", definition: "Error log showing call sequence" },
      { term: "Resolution", definition: "The solution to a problem" },
      { term: "Patch", definition: "A fix for a specific bug" },
      { term: "Fix", definition: "To repair an error" },
      { term: "Debug Trace", definition: "Following code to find bugs" },
      { term: "Crash Report", definition: "Details about a program failure" }
    ]
  }
];

export const advancedVocabulary: VocabularyCategory[] = [
  {
    name: "Architecture & Design",
    icon: "🏛️",
    terms: [
      { term: "Microservices", definition: "Breaking apps into independent services" },
      { term: "Monolithic Architecture", definition: "A unified, interconnected codebase" },
      { term: "Client-Server Model", definition: "Clients request, servers respond" },
      { term: "Middleware", definition: "Software bridging different services" },
      { term: "API Endpoint", definition: "A specific URL for API access" },
      { term: "Load Balancer", definition: "Distributes traffic across servers" },
      { term: "Scalability", definition: "Ability to handle growing work" },
      { term: "Latency", definition: "Delay between request and response" },
      { term: "Throughput", definition: "Amount of work done per time unit" },
      { term: "Design Pattern", definition: "Reusable solution to common problems" },
      { term: "Dependency Injection", definition: "Providing dependencies externally" },
      { term: "Abstraction", definition: "Hiding complexity behind simple interfaces" },
      { term: "Encapsulation", definition: "Bundling data and methods together" },
      { term: "Polymorphism", definition: "Objects taking multiple forms" }
    ]
  },
  {
    name: "Programming Logic",
    icon: "⚡",
    terms: [
      { term: "Deadlock", definition: "Processes waiting indefinitely for each other" },
      { term: "Race Condition", definition: "Concurrent operations causing conflicts" },
      { term: "Exception Handling", definition: "Managing runtime errors gracefully" },
      { term: "Stack Overflow", definition: "When call stack exceeds its limit" },
      { term: "Memory Leak", definition: "Unreleased memory causing slowdown" },
      { term: "Recursion", definition: "A function calling itself" },
      { term: "Heuristic", definition: "A practical problem-solving approach" },
      { term: "Event-Driven Architecture", definition: "Code responding to events" },
      { term: "Callback", definition: "Function executed after another" },
      { term: "Promise", definition: "Represents eventual async completion" },
      { term: "Async/Await", definition: "Pattern for async operations" },
      { term: "Refactoring", definition: "Restructuring code without changing behavior" },
      { term: "Code Optimization", definition: "Improving code performance" },
      { term: "Profiling", definition: "Analyzing code performance" }
    ]
  },
  {
    name: "Documentation & Writing",
    icon: "📖",
    terms: [
      { term: "Technical Specification", definition: "Detailed system requirements doc" },
      { term: "README", definition: "Introduction file for a project" },
      { term: "Changelog", definition: "Record of version changes" },
      { term: "API Documentation", definition: "Guide for using an API" },
      { term: "Code Commenting", definition: "Adding explanatory notes to code" },
      { term: "Annotation", definition: "Metadata added to code" },
      { term: "Versioning", definition: "Tracking different code versions" },
      { term: "Deprecated Function", definition: "A function no longer recommended" },
      { term: "UML Diagram", definition: "Visual representation of system design" },
      { term: "Pseudocode", definition: "Plain language description of logic" }
    ]
  },
  {
    name: "DevOps & Tools",
    icon: "🚀",
    terms: [
      { term: "Fork", definition: "Copy of a repository for independent work" },
      { term: "Rebase", definition: "Reapplying commits on another branch" },
      { term: "Cherry-Pick", definition: "Selecting specific commits to apply" },
      { term: "Code Review", definition: "Examining code for quality" },
      { term: "CI/CD Pipeline", definition: "Automated build and deployment" },
      { term: "Containerization (Docker)", definition: "Packaging apps in containers" },
      { term: "Orchestration (Kubernetes)", definition: "Managing containerized apps" },
      { term: "Environment Variables", definition: "Configuration values for apps" },
      { term: "Automated Testing", definition: "Tests that run automatically" },
      { term: "Rollback", definition: "Reverting to a previous state" },
      { term: "Hotfix", definition: "Urgent fix for production" },
      { term: "Release Candidate", definition: "A version ready for final testing" },
      { term: "Production Environment", definition: "Live system serving users" },
      { term: "Sandbox", definition: "Isolated testing environment" }
    ]
  },
  {
    name: "Web & APIs",
    icon: "🌐",
    terms: [
      { term: "REST API", definition: "Web services using HTTP methods" },
      { term: "WebSocket", definition: "Real-time bidirectional communication" },
      { term: "JSON", definition: "JavaScript Object Notation data format" },
      { term: "Server-Side Rendering", definition: "HTML generated on server" },
      { term: "Client-Side Rendering", definition: "HTML generated in browser" },
      { term: "Caching", definition: "Storing data for faster access" },
      { term: "CDN", definition: "Network for distributed content delivery" },
      { term: "SSL/TLS", definition: "Encryption protocols for security" },
      { term: "Authentication", definition: "Verifying user identity" },
      { term: "Authorization", definition: "Determining user permissions" },
      { term: "Session", definition: "User's interaction period with app" },
      { term: "Token", definition: "Digital key for authentication" },
      { term: "ACID Properties", definition: "Database transaction guarantees" },
      { term: "Query Optimization", definition: "Improving database query speed" },
      { term: "Indexing", definition: "Speeding up database searches" }
    ]
  },
  {
    name: "Error Analysis",
    icon: "🔍",
    terms: [
      { term: "Segmentation Fault", definition: "Accessing restricted memory" },
      { term: "Core Dump", definition: "Memory snapshot on crash" },
      { term: "Panic Error", definition: "Unrecoverable system error" },
      { term: "Exception Trace", definition: "Path leading to an exception" },
      { term: "Memory Corruption", definition: "Invalid memory modifications" },
      { term: "Dependency Error", definition: "Missing or incompatible dependency" },
      { term: "Regression", definition: "Bug introduced by recent changes" },
      { term: "Debugging Session", definition: "Time spent finding bugs" },
      { term: "Performance Bottleneck", definition: "Slowest part of a system" },
      { term: "Incident Report", definition: "Documentation of a failure" },
      { term: "Root Cause Analysis", definition: "Finding the fundamental cause" },
      { term: "Mitigation Strategy", definition: "Plan to reduce problem impact" }
    ]
  }
];

// Helper function to get content by level
export const getFlashcardsByLevel = (level: LevelType): FlashcardData[] => {
  switch (level) {
    case "beginner":
      return beginnerFlashcards;
    case "intermediate":
      return intermediateFlashcards;
    case "advanced":
      return advancedFlashcards;
    default:
      return beginnerFlashcards;
  }
};

export const getVocabularyByLevel = (level: LevelType): VocabularyCategory[] => {
  switch (level) {
    case "beginner":
      return beginnerVocabulary;
    case "intermediate":
      return intermediateVocabulary;
    case "advanced":
      return advancedVocabulary;
    default:
      return beginnerVocabulary;
  }
};
