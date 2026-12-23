import { TopicContent } from '@/types/content';

export default {
  "slug": "defining-plc",
  "sourceRef": "1.5",
  "title": "Defining the PLC",
  "durationMinutes": 5,
  "summary": "The National Electrical Manufacturers Association (NEMA) defines a PLC as: \"A digitally operating electronic apparatus which uses a programmable memory for the internal storage of instructions for...",
  "body": [
    {
      "heading": "1.5 Defining the PLC: NEMA Standards and Historical Origins",
      "text": "The National Electrical Manufacturers Association (NEMA) defines a PLC as: \"A digitally operating electronic apparatus which uses a programmable memory for the internal storage of instructions for implementing specific functions such as logic, sequencing, timing, counting, and arithmetic, to control, through digital or analog input/output modules, various types of machines or processes.\" The concept originated in 1968, when manufacturing engineers at General Motors' Hydramatic Division issued a 10-point technical specification seeking a replacement for hardwired relay panels: easy programming without electrician retraining, logic revisions without panel rewiring, compact footprint, lower cost, and high reliability in harsh plant floor conditions. The resulting breakthrough—the Modicon 084 designed by Dick Morley—inaugurated the modern industrial automation era.",
      "keyPoints": [
        "NEMA Standard Definition: Digital apparatus, programmable internal memory, logic/timer/counter/math functions, modular digital/analog I/O interface",
        "1968 GM Hydramatic Specification: 10 design criteria intended to eradicate relay panel downtime in automotive stamping and assembly plants",
        "The First Commercial PLC: The Modicon 084 developed in 1969",
        "Terminology: PLC (Programmable Logic Controller) and PC (Programmable Controller in North American literature) represent the identical apparatus",
        "Technical Writing Standard: \"PLC\" is preferred globally to avoid confusion with \"Personal Computer\""
      ]
    }
  ],
  "figures": [
    {
      "src": "/images/slides/01-programmable-control/PLC_Slide_1__016.png",
      "caption": "S7-1200 controllers with signal and communication modules mounted on a DIN rail"
    }
  ],
  "caseStudy": {
    "title": "The 1968 GM Hydramatic Specification: Birth of the Industrial PLC Standard",
    "context": "In 1968, General Motors' Hydramatic Division published a 10-point technical tender seeking a solid-state electronic replacement for relay panels: easy programming without computer specialist retraining; program changes without wiring alterations; compact footprint; lower cost; and robust operation in oily, dusty, electrically noisy plant floor environments. Dick Morley's breakthrough design—the Modicon 084—fulfilled all criteria and established the modern PLC standard governed today by NEMA ICS 3 and IEC 61131.",
    "hardware": [
      "International Standards: NEMA ICS 3-1978 & IEC 61131-1",
      "Operating Environment: 0°C to +60°C ambient, 95% non-condensing relative humidity",
      "Galvanic Isolation: Optocouplers rated for 500V–1500V dielectric isolation",
      "Enclosure Rating: Heavy-duty flame-retardant ABS/polycarbonate housing meeting UL 94 V-0"
    ],
    "pitfall": "Confusing a PLC with a commercial PC or hobbyist micro-controller: Office PCs and micro-controllers fail quickly in industrial environments due to lack of optical isolation, noise suppression, and environmental sealing."
  },
  "quiz": [
    {
      "q": "What was the breakthrough commercial PLC developed in 1969 to satisfy General Motors Hydramatic specifications?",
      "options": [
        "Siemens S7-1500",
        "Modicon 084 (designed by Dick Morley)",
        "Intel 8086",
        "Raspberry Pi Industrial"
      ],
      "answer": 1,
      "explain": "The Modicon 084, engineered by Dick Morley in 1969, met GM Hydramatic specifications and launched the modern commercial PLC industry."
    }
  ],
  "narration": {
    "vi": "IEC 61131-1 định nghĩa PLC là thiết bị điện tử kỹ thuật số lập trình được, dùng để điều khiển máy móc và quy trình. Ba từ quan trọng: lập trình được — hành vi thay đổi bằng phần mềm; kỹ thuật số — xử lý bit 0 và 1; điều khiển — nhận tín hiệu, quyết định, ra lệnh. Khác với máy tính thông thường ở chỗ PLC được thiết kế chịu nhiệt độ, rung động, và bụi trong môi trường nhà máy.",
    "durationSec": 33,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "What the Term PLC Means",
      "points": [
        "PLC = programmable logic controller, a digital electronic device for industry",
        "A programmable memory stores the instructions that define its function",
        "Functions: logic, sequencing, timing, counting and arithmetic",
        "It controls machines or processes through digital or analog inputs and outputs"
      ],
      "explain": "This is the substance of the definition published by NEMA, the US association of electrical manufacturers. Two words carry the meaning. Programmable: the function is not built in but loaded. Controller: the device exists to act on a machine through its inputs and outputs, which separates it from an office computer that only processes data.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__018.png",
        "caption": "Industrial S7-1200 PLC housing integrating power terminals, CPU memory, digital inputs, and relay outputs"
      }
    },
    {
      "kind": "concept",
      "title": "Origin: A Replacement for the Relay Panel",
      "points": [
        "1968: General Motors specified an electronic replacement for relay panels",
        "1969: the Modicon 084, designed by Dick Morley's team, met that specification",
        "Goal: change the control sequence without rewiring the panel",
        "Ladder diagram was kept so that electricians could read the program"
      ],
      "explain": "The PLC was not invented as a small computer for factories; it was invented as a relay panel that could be changed quickly. This origin explains two things still visible today: programs are drawn like relay circuits, and the hardware is built for the cabinet, with screw terminals, 24 V signals and tolerance of electrical noise.",
      "figure": {
        "src": "/images/diagrams/plc-history-1968-modicon.svg",
        "caption": "Evolution from the 1968 GM Hydramatic specification and Modicon 084 to modern Ladder controllers"
      }
    },
    {
      "kind": "concept",
      "title": "The S7-1200: The Controller Used in This Course",
      "points": [
        "A compact controller: CPU, power supply and I/O are in one housing",
        "Available in versions for AC supply and for DC supply",
        "A PROFINET port connects it to the programming device, HMIs and other PLCs",
        "It is programmed with the TIA Portal software"
      ],
      "explain": "All examples in the following lessons are shown on the Siemens S7-1200. It is a typical compact PLC: one unit already contains everything needed for a small machine, and modules are added only when the task grows. What is learned on it, such as wiring inputs and outputs, organising a program and going online, transfers directly to larger controllers.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__016.png",
        "caption": "S7-1200 controllers with signal and communication modules mounted on a DIN rail"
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
