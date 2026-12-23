import { TopicContent } from '@/types/content';

export default {
  "slug": "hardwired-vs-programmable",
  "sourceRef": "1.3",
  "title": "Hardwired versus Programmable Control",
  "durationMinutes": 7,
  "summary": "Historically, industrial automation evolved across two distinct paradigms.",
  "body": [
    {
      "heading": "1.3 Hardwired Relay Logic versus Programmable Control",
      "text": "Historically, industrial automation evolved across two distinct paradigms. Hardwired control comprises electromechanical contact logic (interposing relays, contactors, pneumatic timers) and static solid-state logic (discrete logic gates, transistor arrays, SCR/TRIAC trigger modules). In both implementations, the control sequence is physically locked into copper wiring topologies. By contrast, programmable control encapsulates the decision logic entirely within microprocessor memory addresses. This distinction fundamentally transforms engineering workflows: re-sequencing a hardwired panel requires scheduled line shutdowns, mechanical panel re-drilling, contactor additions, and labor-intensive rewiring; a PLC system retains 100% of existing field terminal wiring, requiring only software logic modification and a 10-second program download.",
      "keyPoints": [
        "Electromechanical Relay Systems: Utilize moving mechanical contacts subject to contact pitting, mechanical wear, and arc erosion after hundreds of thousands of duty cycles",
        "Solid-State Discrete Systems: Utilize discrete transistor and IC logic gates; offers faster switching speeds but remains topologically rigid to wiring layout",
        "Programmable Logic Controllers: Physical copper wiring terminates once at screw terminals (DI/DO); all interlocking rules reside in software code",
        "Hardwired Engineering Workflow: Requirement → Schematic Drafting → Component Procurement → Panel Wiring → Commissioning",
        "PLC Engineering Workflow: Requirement → Algorithm Modeling → Software Coding → CPU Download → Online Debugging"
      ]
    }
  ],
  "figures": [
    {
      "src": "/images/slides/01-programmable-control/PLC_Slide_1__012.jpeg",
      "caption": "Wiring of an S7-1200 CPU (6ES7 212-1BE40-0XB0): supply, digital inputs, relay outputs, analog input"
    }
  ],
  "caseStudy": {
    "title": "Automotive Stamping Line Retrofit: Hardwired Relay Panel to S7-1200 PLC",
    "context": "A legacy body stamping press line originally incorporated over 2,000 electromechanical control relays and mechanical timers spanning 3 massive steel enclosures. When plant retooling required a new stamping sequence for a redesigned car chassis, electricians endured 3 weeks of plant downtime to unmount relays, drill backplates, and trace thousands of copper jumpers. Following retrofit to an S7-1200 system, field wiring connects permanently to terminal strips once, and sequence re-tooling requires only a 5-minute software download via TIA Portal.",
    "hardware": [
      "Legacy System: 2,000 Omron MY4N Control Relays (requiring 3 large 1200×800mm cabinets)",
      "Modern System: 1 DIN-rail rack with S7-1200 CPU 1215C + 6 × SM 1223 I/O Modules",
      "Physical Footprint: 85% reduction in panel enclosure space; 70% power savings",
      "Component Lifespan: Extended from 10^6 duty cycles (relay contact wear) to 15+ years solid-state MTBF"
    ],
    "pitfall": "Mechanical relay contacts suffer from contact bounce, contact pitting, and arc erosion over time, leading to intermittent, hard-to-diagnose field faults that multimeter continuity tests often miss."
  },
  "quiz": [
    {
      "q": "What is the primary operational drawback of hardwired electromechanical relay logic panels?",
      "options": [
        "They are immune to electrical noise",
        "Any sequence change requires physical rewiring, scheduled plant shutdowns, and labor-intensive panel modifications",
        "They cannot operate on 24VDC",
        "They require ethernet switches"
      ],
      "answer": 1,
      "explain": "In hardwired relay panels, the control logic is physically locked in copper wiring; re-sequencing requires costly manual rewiring and downtime."
    }
  ],
  "narration": {
    "vi": "Điều khiển cứng dùng dây nối vật lý để tạo logic — muốn thay đổi phải đấu lại dây, tốn thời gian và dễ sai. Điều khiển lập trình như PLC cho phép thay đổi hoàn toàn hành vi bằng phần mềm mà không cần chạm vào phần cứng. Đây là lý do PLC thay thế hoàn toàn tủ rơ-le cổ điển trong nhà máy hiện đại.",
    "durationSec": 25,
    "by": "ai",
    "updatedAt": "2026-10-10"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Hard-Wired Control With and Without Contacts",
      "points": [
        "With contacts: relays, contactors and sensors wired in a fixed circuit",
        "Without contacts: logic gates and digital ICs replace the relay contacts",
        "Power devices such as SCRs and TRIACs switch the load in contactless designs",
        "In both cases the wiring itself is the control function"
      ],
      "explain": "In a hard-wired system there is no separate place where the logic is stored. The sequence exists only as the pattern of connections between devices, so reading the function means reading the circuit diagram. This is perfectly reliable for small fixed tasks, and it is still how safety circuits and simple motor starters are frequently built.",
      "figure": {
        "src": "/images/diagrams/hardwired-contacts-vs-solidstate.svg",
        "caption": "Electromechanical relay-contact circuits versus hard-wired solid-state gate cards"
      }
    },
    {
      "kind": "concept",
      "title": "Five Steps of a Hard-Wired Project",
      "points": [
        "1. Define the process requirements",
        "2. Design the control diagram",
        "3. Select the circuit components",
        "4. Wire the circuit and connect the components",
        "5. Test run and check the circuit"
      ],
      "explain": "Note where the effort lies: steps 3 and 4 are manual work on physical parts, and they have to be repeated whenever step 1 changes. A new requirement late in the project sends the engineer back to the diagram and the technician back into the cabinet. The duration of a modification is therefore set by wiring time, not by thinking time.",
      "figure": {
        "src": "/images/diagrams/hardwired-project-steps.svg",
        "caption": "Five engineering phases of a hard-wired panel and the cost of late changes"
      }
    },
    {
      "kind": "concept",
      "title": "A New Requirement Means a New Circuit",
      "points": [
        "Example 1: two motors start in sequence; a second circuit stops them in sequence",
        "Example 2: sequential start and sequential stop are required in one circuit",
        "The combined circuit needs additional devices, such as a timing relay",
        "Each added condition adds contacts, wires and possible wiring faults"
      ],
      "explain": "The two relay examples control the same two motors, yet their diagrams differ considerably. That is the practical limit of hard-wired control: complexity grows with every requirement, and so do cabinet space, cost and fault-finding time. A plant that changes its product several times a year cannot afford to rewire its machines each time.",
      "figure": {
        "src": "/images/diagrams/hardwired-motor-rework.svg",
        "caption": "Adding sequential stop timing forces extra relays and physical panel rewiring"
      }
    },
    {
      "kind": "concept",
      "title": "Programmable Control: The Wiring Stays, the Program Changes",
      "points": [
        "Changing the function only changes the content of the PLC memory",
        "The external wiring of sensors and actuators is not affected",
        "Steps: define the requirements, design the algorithm, write the program",
        "Then download the program to the PLC and test the machine"
      ],
      "explain": "With a PLC the first and last steps are unchanged, but the manual steps in the middle are replaced by writing and downloading a program. A changed requirement now costs minutes at a computer instead of hours in the cabinet. The wiring is done once, to connect every sensor and actuator to a terminal, and afterwards it rarely needs to be touched.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__012.jpeg",
        "caption": "Wiring of an S7-1200 CPU (6ES7 212-1BE40-0XB0): supply, digital inputs, relay outputs, analog input"
      }
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
