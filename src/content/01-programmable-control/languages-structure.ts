import { TopicContent } from '@/types/content';

export default {
  "slug": "languages-structure",
  "sourceRef": "1.9",
  "title": "Programming Languages and Program Structure",
  "durationMinutes": 5,
  "summary": "The international standard IEC 61131-3 defines five standardized programming languages for industrial control systems.",
  "body": [
    {
      "heading": "1.9 IEC 61131-3 Programming Languages and Block Architecture",
      "text": "The international standard IEC 61131-3 defines five standardized programming languages for industrial control systems. The three most prevalent in industry originate from distinct engineering backgrounds: Ladder Diagram (LAD) emulates relay contact ladder schematics, offering immediate familiarity to industrial electricians and technicians; Function Block Diagram (FBD) portrays program logic as interconnected functional blocks, favored in safety interlock and process control loops; Structured Control Language (SCL / ST) is a high-level Pascal/C-like text language, exceptionally powerful for complex mathematical formulas, data array sorting, recipe indexing, and nested iterative loops. All three languages coexist seamlessly within the same TIA Portal project. Above the language syntax is the program block hierarchy: Organization Blocks (OB, handling cyclic and interrupt-driven execution), Functions (FC, stateless modular subroutines), and Function Blocks (FB, stateful subroutines backed by dedicated Instance Data Blocks).",
      "keyPoints": [
        "LAD (Ladder Diagram): Graphical relay-ladder representation; ideal for discrete digital interlocks and straightforward online troubleshooting",
        "FBD (Function Block Diagram): Graphical signal-flow block representation; ideal for analog signal conditioning and burner management systems",
        "SCL (Structured Control Language): Textual structured syntax; optimal for complex mathematical algorithms, data table manipulation, and loop operations",
        "IL (Instruction List) & SFC (Sequential Function Chart): The remaining IEC languages; SFC is particularly dominant for state-machine sequential processes",
        "Main Organization Block (OB1): The top-level entry routine called cyclically by the operating system in every scan",
        "FC vs FB Modular Architecture: Functions (FC) execute stateless logic; Function Blocks (FB) maintain static state memory within dedicated Instance DBs"
      ]
    }
  ],
  "figures": [
    {
      "src": "/images/slides/01-programmable-control/PLC_Slide_1__024.jpeg",
      "caption": "Ladder diagram rungs with contacts and coils, labelled LAD, IEC 61131-3"
    }
  ],
  "caseStudy": {
    "title": "Industrial Decision Matrix for the 5 Standardized IEC 61131-3 Languages",
    "context": "Complex automation systems rarely rely on a single programming language. Machine safety interlocks, start/stop motor circuits, and simple discrete sequencing are implemented in Ladder Diagram (LAD) for plant electrician accessibility; continuous analog signal conditioning and closed-loop PID control utilize Function Block Diagram (FBD); mathematical calculations, array sorting, and ASCII barcode string parsing are written in Structured Control Language (SCL / Structured Text); multi-stage sequential batch processes utilize Sequential Function Chart (SFC).",
    "hardware": [
      "LAD (Ladder Diagram): Graphical language modeled after electromechanical relay schematics",
      "FBD (Function Block Diagram): Block-oriented language modeled after logic gate diagrams",
      "SCL (Structured Control Language): High-level text language with Pascal/C-like syntax",
      "STL (Statement List): Low-level accumulator-based assembly language (legacy S7-300)",
      "SFC (Sequential Function Chart): State-transition graphical language for sequential workflows"
    ],
    "pitfall": "Attempting to implement complex math formulas or loops (FOR / WHILE) in Ladder Diagram results in dozens of convoluted rungs that are virtually impossible to debug compared to 5 clean lines of SCL."
  },
  "quiz": [
    {
      "q": "Which IEC 61131-3 programming language resembles high-level Pascal and is best suited for complex math and data algorithms?",
      "options": [
        "Ladder Diagram (LAD)",
        "Structured Text / SCL (Structured Control Language)",
        "Function Block Diagram (FBD)",
        "Instruction List (IL/STL)"
      ],
      "answer": 1,
      "explain": "Structured Text (SCL in Siemens) provides high-level algorithmic control (FOR loops, IF-THEN-ELSE, math arrays) ideal for complex data processing."
    }
  ],
  "narration": {
    "vi": "IEC 61131-3 chuẩn hóa năm ngôn ngữ lập trình PLC. Ladder Diagram giống sơ đồ rơ-le, phổ biến nhất ở châu Âu và Việt Nam. Function Block Diagram dùng khối kết nối, quen thuộc với kỹ sư điều khiển tự động. Structured Text giống Pascal, mạnh cho tính toán phức tạp. Instruction List là mã hợp ngữ, ít dùng trên S7-1200. Sequential Function Chart dùng cho quy trình tuần tự nhiều bước. Trong khóa học này chúng ta chủ yếu dùng Ladder và một ít SCL.",
    "durationSec": 38,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Languages Defined by IEC 61131-3",
      "points": [
        "Ladder diagram (LD, called LAD by Siemens): drawn like a relay circuit",
        "Function block diagram (FBD): drawn like a diagram of logic gates",
        "Structured text (ST, called SCL by Siemens): written like Pascal",
        "Instruction list (IL, called STL by Siemens): mnemonics like assembler",
        "Sequential function chart (SFC): steps and transitions of a sequence"
      ],
      "explain": "The standard exists so that a programmer can move between brands without learning everything again. The languages are not rivals; each suits a kind of task. Graphical languages are preferred for interlocks and sequences that maintenance staff must read, while text is better for calculations and data handling. The S7-1200 offers LAD, FBD and SCL.",
      "figure": {
        "src": "/images/diagrams/iec-61131-languages.svg",
        "caption": "The five standardized IEC 61131-3 PLC programming languages: LAD, FBD, SCL, STL, and SFC"
      }
    },
    {
      "kind": "concept",
      "title": "LAD: The Program Looks Like a Relay Circuit",
      "points": [
        "Contacts and coils are arranged on rungs between two power rails",
        "The picture matches the contact diagrams used in electrical engineering",
        "Electricians can read a LAD program without training in programming",
        "LAD is the language used for most examples in this course"
      ],
      "explain": "LAD was designed so that the people who maintained relay panels could maintain the PLC that replaced them. A rung is read like a circuit: if there is a closed path from the left rail to the coil, the coil is energised. This directness makes LAD the usual first language, and it remains the standard for discrete logic in many plants.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__024.jpeg",
        "caption": "Ladder diagram rungs with contacts and coils, labelled LAD, IEC 61131-3"
      }
    },
    {
      "kind": "concept",
      "title": "FBD and STL: Other Views of the Same Logic",
      "points": [
        "FBD shows the logic as boxes such as AND (&) and OR (>=1)",
        "STL lists mnemonic instructions, one operation per line",
        "The same function can be written in LAD, FBD or STL",
        "Typical users: LAD in electrical work, FBD in electronics, STL in computing"
      ],
      "explain": "Because the three notations describe the same logic, a program can often be switched from one view to another. FBD is convenient when many signals are combined, since a box takes several inputs at once. STL is compact but hard to read for anyone who did not write it, and it is not available on the S7-1200; it is met on the S7-300, S7-400 and S7-1500.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__023.jpeg",
        "caption": "Function block diagram with linked logic boxes, labelled FBD, IEC 61131-3"
      }
    },
    {
      "kind": "concept",
      "title": "Program Structure: Main Program, Subroutines, Interrupts",
      "points": [
        "Main program: executed once in every scan (OB1 on the S7-1200)",
        "Subroutines: executed only when called (FC and FB blocks on the S7-1200)",
        "Interrupt routines: executed when their event occurs (interrupt OBs)",
        "Data blocks (DB) hold the data that the code blocks work with"
      ],
      "explain": "A program written as one long list becomes unmanageable after a few dozen networks. Dividing it into blocks, one per machine function, makes each part small enough to test on its own and allows a tested block to be reused. Interrupt routines are the exception to the scan: they run at once when their event arrives, for tasks that cannot wait.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__009.png",
        "caption": "TIA Portal Add New Block dialog showing Organization Blocks (OB), Function Blocks (FB), Functions (FC), and Data Blocks (DB)"
      }
    },
    {
      "kind": "diagram",
      "title": "A Sequence Drawn as a Sequential Function Chart",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__021.png",
        "caption": "Sequential function chart: steps step1 and Step32 with actions, linked by transitions t4, t41, t42"
      },
      "explain": "Each box is a step and each short bar is a transition condition. Only the active step executes its action; when the condition below it becomes true, the next step takes over. This is the natural notation for machines that work through a fixed sequence."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
