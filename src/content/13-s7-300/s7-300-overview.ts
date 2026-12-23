import { TopicContent } from '@/types/content';

export default {
  "slug": "s7-300-overview",
  "title": "S7-300 Platform Overview",
  "durationMinutes": 10,
  "summary": "The SIMATIC S7-300 is a modular automation system engineered for medium-to-high performance factory applications.",
  "body": [
    {
      "heading": "S7-300 Platform Overview",
      "text": "The SIMATIC S7-300 is a modular automation system engineered for medium-to-high performance factory applications. Unlike the S7-1200 which snaps modules together via side sliding connectors, the S7-300 mounts onto a dedicated aluminum S7 rail and interconnects modules using active U-shaped backplane bus connectors (bus connectors) plugged between adjacent cards. Hardware rack slots follow strict architectural rules: Slot 1 is reserved exclusively for the Power Supply (PS 307: 2A, 5A, or 10A 24VDC); Slot 2 hosts the Central Processing Unit (CPU: ranging from the economical CPU 312 to high-performance CPU 315-2 PN/DP, CPU 317, and CPU 319-3 PN/DP); Slot 3 is reserved strictly for an Interface Module (IM 360/361 or IM 365) used to expand to up to 4 interconnected multi-tier racks; Slots 4 through 11 host up to 8 Signal Modules (SM), Function Modules (FM), or Communication Processors (CP). Legacy CPUs relied on internal lithium backup batteries (for retaining RAM data), whereas modern S7-300 CPUs utilize a non-volatile Micro Memory Card (MMC). Field communications operate primarily over Multi-Point Interface (MPI: 187.5 kbps proprietary token-passing bus) and PROFIBUS-DP (up to 12 Mbps), with modern variants integrating PROFINET.",
      "keyPoints": [
        "Modular Backplane Architecture: Modules bolt onto an aluminum mounting rail and interconnect via rear multi-pin U-shaped bus connectors",
        "Strict Slot Assignment Rules: Slot 1 = Power Supply (PS), Slot 2 = CPU Module, Slot 3 = Interface Module (IM for multi-tier expansion), Slots 4–11 = I/O and CP Modules",
        "Multi-Tier Expansion Racks: Up to 4 physical racks (32 total modules) linked via IM 360 (send) and IM 361 (receive) interface modules",
        "SIMATIC Micro Memory Card (MMC): Non-volatile Flash storage retaining the compiled project, DB values, and symbols without battery backup",
        "Multi-Point Interface (MPI): Integrated RS485 programming and HMI interface running at 187.5 kbps (or 12 Mbps on high-end CPUs) supporting up to 32 nodes",
        "Integrated PROFIBUS-DP Port: Integrated DB9 female connector supporting master/slave decentralized peripheral I/O at speeds up to 12 Mbps",
        "End-of-Life Lifecycle: Spare parts and repair services are guaranteed by Siemens through approximately 2030, after which components transition to legacy status"
      ],
      "note": "Never remove or insert an S7-300 Micro Memory Card (MMC) while power is applied to the CPU! Unseating the MMC while the CPU is powered will corrupt the card's non-volatile flash partition, requiring a low-level format using a specialized Siemens prommer or resulting in permanent card failure."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/13-s7-300/PLC___Slide__033.jpg",
      "caption": "S7-300 station with power supply, CPU and signal modules side by side"
    }
  ],
  "quiz": [
    {
      "q": "How are I/O modules mechanically connected to the backplane bus on a SIMATIC S7-300 rack?",
      "options": [
        "Using flexible ribbon cables",
        "Via small black U-shaped backplane bus connectors plugged into the rear of adjacent modules on the aluminum DIN rail",
        "Through wireless RF tags",
        "Using standard RJ45 patch cords"
      ],
      "answer": 1,
      "explain": "S7-300 modules click together via U-shaped bus connectors that slide into rear sockets, linking the internal address and data buses across the rail."
    }
  ],
  "narration": {
    "vi": "S7-300 là dòng PLC tầm trung của Siemens ra đời từ những năm 1990 và vẫn còn rất phổ biến trong nhà máy hiện nay. Phần cứng gồm rack gắn các module theo hàng ngang — CPU ở giữa, module I/O hai bên. Giao tiếp mặc định là MPI, phiên bản cao hơn có PROFIBUS tích hợp. Mỗi rack chứa tối đa tám module mở rộng, và bạn có thể nối nhiều rack qua cáp mở rộng.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "A Modular Controller for Medium and Large Systems",
      "points": [
        "Introduced after the S7-200, with far more functions and computing power",
        "Used where many I/O, fast response and networking are required",
        "Built from modules on a rail: power supply, CPU and expansion modules",
        "Power supply PS 307: 24 V DC for the other modules, rated 2 A, 5 A or 10 A",
        "Module types: IM (interface), SM (signal), FM (function), CP (communication)"
      ],
      "explain": "Where a compact controller has a fixed set of terminals, a modular controller is assembled for the task: exactly the modules that are needed are placed next to the CPU. The S7-300 was for many years the standard controller of European machine building, and a very large number of plants are still running on it today.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__033.jpg",
        "caption": "S7-300 station with power supply, CPU and signal modules side by side"
      }
    },
    {
      "kind": "concept",
      "title": "Racks, Slots and Bus Connectors",
      "points": [
        "At most 8 SM, FM or CP modules are mounted to the right of the CPU on one rack",
        "The modules are linked by bus connectors plugged in at their backs",
        "Slots: power supply 1, CPU 2, interface module 3, other modules from 4",
        "Up to 4 racks: IM360 in rack 0 sends, IM361 in racks 1 to 3 receive",
        "The slot number determines the default start address of a module"
      ],
      "explain": "The S7-300 has no backplane; the bus is formed by small connectors that link each module to its neighbour, so a rack is exactly as long as the modules on it. The slot rule explains the addresses seen in older programs: the first signal module in slot 4 starts at address 0, the next at 4, and so on.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__045.png",
        "caption": "Front views of the interface modules IM360 and IM361 with their X1 OUT and X2 IN connectors"
      }
    },
    {
      "kind": "concept",
      "title": "CPU Variants",
      "points": [
        "The CPU holds the processor, operating system, memory, timers and counters",
        "It has an RS485 communication port; some CPUs have a few onboard I/O",
        "CPUs are named after their performance class: CPU 312, 314, 315 ...",
        "Suffix IFM: integrated functions with matching onboard I/O",
        "Suffix DP: a second port for distributed I/O, as on the CPU 315-2 DP"
      ],
      "explain": "Reading the type designation tells most of what a CPU can do. The number stands for memory and speed, and the suffix for what is built in. A CPU with a DP port can act as the master of a PROFIBUS DP network, which is the usual arrangement in plants where the I/O is spread along the machine.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__020.jpg",
        "caption": "S7-300 CPU with two nine-pin communication ports highlighted, next to signal modules"
      }
    },
    {
      "kind": "concept",
      "title": "Signal, Function and Communication Modules",
      "points": [
        "Digital SM: 8, 16 or 32 inputs or outputs, or mixed modules",
        "Analog SM: 2, 4 or 8 inputs; 2 or 4 outputs; or mixed modules",
        "FM: counting, positioning and closed-loop control with their own processing",
        "CP: point-to-point, PROFIBUS and Industrial Ethernet",
        "DM 370: a dummy module that reserves a slot for a later module"
      ],
      "explain": "Function modules exist because some tasks are too fast for the cyclic program of the CPU: an FM counts or positions on its own and exchanges only parameters and results with the CPU. On the S7-1200 the same tasks are built into the CPU as high-speed counters and technology objects, which is one of the visible differences between the two generations.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_028.png",
        "caption": "Multi-rack SIMATIC S7-300 slot layout housing Power Supply, CPU, Interface Modules (IM), and SM/FM/CP expansion slots"
      }
    },
    {
      "kind": "diagram",
      "title": "Inside an Analog Input Module",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__044.png",
        "caption": "Block diagram of an S7-300 analog input module: multiplexer, ADC, galvanic isolation, bus interface"
      },
      "explain": "Inputs for voltage, current, resistance and thermocouples pass through a multiplexer to one analog-to-digital converter. Galvanic isolation separates the field side from the backplane bus. The result is a two's complement number, and a red SF LED signals a fault."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
