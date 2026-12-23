import { TopicContent } from '@/types/content';

export default {
  "slug": "memory-and-leds",
  "sourceRef": "1.7",
  "title": "Memory Structure and Status Indicators",
  "durationMinutes": 7,
  "summary": "The memory of the Siemens S7-1200 CPU is structured functionally rather than as flat physical address space: Program Area stores compiled code blocks (OB, FC, FB); Parameter Area stores hardware co...",
  "body": [
    {
      "heading": "1.7 Memory Organization and Diagnostic LEDs on the S7-1200",
      "text": "The memory of the Siemens S7-1200 CPU is structured functionally rather than as flat physical address space: Program Area stores compiled code blocks (OB, FC, FB); Parameter Area stores hardware configuration tables, IP addresses, and protection passwords; Data Area stores temporary calculations, I/O process image tables (PII/PIQ), bit memory markers (M), and Data Blocks (DB). Physically, memory consists of: Load Memory (non-volatile Flash retaining the complete project including symbolic tags and comments, expandable via SIMATIC Memory Card), Work Memory (high-speed internal volatile RAM where the CPU executes active code), and Retentive Memory (non-volatile NVRAM backed by supercapacitors that preserves critical tags across power cycles). Front-panel diagnostic LEDs provide immediate visual telemetry into the CPU operating state.",
      "keyPoints": [
        "Load Memory: Non-volatile Flash storing compiled code, hardware configurations, and symbolic tags; expandable via SIMATIC SD card",
        "Work Memory: Ultra-fast volatile RAM (~100 KB); the CPU loads executable runtime blocks from Load Memory during startup",
        "Retentive Memory: Non-volatile storage (~10 KB) maintaining production setpoints, batch recipe tags, and part counters across power interruptions",
        "RUN/STOP LED: Solid Green = CPU executing cyclic scan; Solid Amber = CPU stopped with outputs held in safe de-energized state",
        "ERROR LED: Flashing Red = Hardware diagnostic alarm, broken field sensor loop, or runtime math exception (e.g. division by zero)",
        "MAINT LED: Solid Amber = Maintenance demanded (e.g. RTC battery exhausted or memory card service needed)",
        "I/O Status LEDs (Ix.x, Qx.x): Indicate physical presence of 24VDC potential at the terminal screw (independent of software logic state)"
      ],
      "note": "The input LED Ix.x reflects physical electrical potential directly at the terminal strip. If an input LED is illuminated green but the corresponding tag in TIA Portal remains False (0), the fault is strictly in the software configuration or CPU operating mode—not an external field wiring break!"
    }
  ],
  "figures": [
    {
      "src": "/images/slides/01-programmable-control/PLC_Slide_1__028.jpeg",
      "caption": "CPU 1211C, 1212C and 1214C compared: memory, on-board I/O and expansion (labels in Vietnamese)"
    }
  ],
  "caseStudy": {
    "title": "S7-1200 Memory Organization & Supercapacitor Retentive Memory Architecture",
    "context": "In a chemical batch reactor, utility power failure occurs midway through a 6-hour synthesis cycle. Without configured retentive memory, all recipe setpoints, batch timer elapsed values, and ingredient weights reset to zero upon power restoration, forcing scrap of a multi-thousand-dollar batch. The S7-1200 features a maintenance-free supercapacitor that powers on-chip NVRAM, preserving up to 10 KB of designated retentive tags for over 20 days without requiring battery replacement.",
    "hardware": [
      "Load Memory: Non-volatile Flash ROM storing compiled code, symbolic tags, and comments (1 MB to 24 MB SMC)",
      "Work Memory: Volatile ultra-fast RAM (50 KB–150 KB) where CPU executes real-time code",
      "Retentive Memory: Supercapacitor-backed NVRAM preserving critical batch process values",
      "Diagnostic Telemetry: Front panel RUN/STOP, ERROR, and MAINT status indicator LEDs"
    ],
    "pitfall": "Only tags explicitly flagged as \"Retain\" in Data Blocks (DBs) or bit memory (M) survive power cycles. Unchecked variables default to their initial start values on CPU restart!"
  },
  "quiz": [
    {
      "q": "Which S7-1200 memory area preserves critical production tags across an unpowered plant shutdown without a battery?",
      "options": [
        "Work Memory",
        "Retentive Memory (NVRAM backed by supercapacitor)",
        "Temporary Local Stack (L)",
        "Web Server Cache"
      ],
      "answer": 1,
      "explain": "Retentive Memory uses non-volatile NVRAM backed by an internal supercapacitor to safeguard critical recipe tags, counts, and states during power outages."
    },
    {
      "q": "What does a solid yellow/amber RUN/STOP LED indicate on an S7-1200 CPU front panel?",
      "options": [
        "The CPU is in RUN mode executing OB1",
        "The CPU is in STOP mode and user program execution is halted",
        "A fatal hardware fault has occurred",
        "Firmware update is in progress"
      ],
      "answer": 1,
      "explain": "Green indicates RUN mode; solid yellow indicates STOP mode; flashing red indicates a diagnostic error.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__017.jpeg",
        "caption": "Front-panel diagnostic status and channel LEDs on an operating S7-1200 station"
      }
    }
  ],
  "narration": {
    "vi": "S7-1200 có ba vùng nhớ chính. Load Memory lưu toàn bộ project kể cả comment — thường là thẻ nhớ Micro SD. Work Memory là RAM tốc độ cao, CPU chỉ nạp phần cần thực thi vào đây. Retain Memory giữ dữ liệu quan trọng khi mất điện, dùng tụ điện hoặc pin dự phòng. Về đèn LED: RUN xanh là bình thường, STOP vàng là dừng, ERROR đỏ nhấp nháy là có lỗi cần kiểm tra diagnostic buffer.",
    "durationSec": 35,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Three Kinds of Memory in the S7-1200 CPU",
      "points": [
        "Load memory: non-volatile store for the program, data and configuration",
        "Work memory: holds the parts of the program needed while it is executed",
        "Work memory is volatile; its content is lost when power is removed",
        "Retentive memory: keeps selected values through a power loss"
      ],
      "explain": "A download writes the project to load memory, so the program survives a power cycle. At startup the CPU copies what it needs into work memory and executes it from there. Values that change during operation live in work memory and start again from their initial values after power-up, unless they have been declared retentive.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__010.png",
        "caption": "Official SIMATIC S7-1200 CPU comparison table listing Work, Load, and Retentive memory capacities"
      }
    },
    {
      "kind": "concept",
      "title": "What the CPU Has to Store",
      "points": [
        "Program: the instructions written by the user",
        "Parameters: settings such as passwords and addresses",
        "Data: results of calculations, constants and communication buffers",
        "Objects: timers, counters, high-speed counters, analog inputs and outputs"
      ],
      "explain": "The amount of memory decides how large a program a CPU can hold, which is why it is one of the first lines in a CPU comparison table. For the exercises in this course every S7-1200 CPU is sufficient. In a real project, check the program memory and the retentive memory of the chosen CPU against the size of the task before ordering hardware.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__028.jpeg",
        "caption": "CPU 1211C, 1212C and 1214C compared: memory, on-board I/O and expansion (labels in Vietnamese)"
      }
    },
    {
      "kind": "concept",
      "title": "Operand Areas: I, Q, M and Data Blocks",
      "points": [
        "I: the process image of the inputs",
        "Q: the process image of the outputs",
        "M: bit memory for intermediate results of the program",
        "DB: data blocks that hold the data of the program in a structured form",
        "Each area can be accessed as a bit, byte, word or double word"
      ],
      "explain": "An address in a program always names an area first and a position second, for example I0.0 or MW10. The area tells you where the value comes from and who may change it. Inputs are written by the field devices, outputs by the program for the actuators, while bit memory and data blocks belong to the program alone.",
      "figure": {
        "src": "/images/diagrams/s7-1200-memory-areas.svg",
        "caption": "S7-1200 operand areas: Process Image Inputs (%I), Outputs (%Q), Bit Memory (%M), and Data Blocks (DB)"
      }
    },
    {
      "kind": "concept",
      "title": "Status LEDs on the Front of the CPU",
      "points": [
        "RUN/STOP: solid green in RUN, solid yellow in STOP",
        "ERROR: flashing red signals an error; solid red signals defective hardware",
        "MAINT: lit yellow when maintenance is requested",
        "I/O channel LEDs: green shows the state of each digital input and output"
      ],
      "explain": "The LEDs answer the first question at a machine that does not run: is the controller itself in order? A CPU in STOP executes no program, so no output is switched whatever the inputs do. Reading the three status LEDs before opening the software saves time, and the channel LEDs show immediately whether a sensor signal reaches the PLC at all.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__017.jpeg",
        "caption": "S7-1200 front-panel RUN/STOP, ERROR, and MAINT status indicators alongside digital I/O channel LEDs"
      }
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 1
    }
  ],
  "status": "review"
} satisfies TopicContent;
