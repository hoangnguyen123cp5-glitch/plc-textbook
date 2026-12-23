import { TopicContent } from '@/types/content';

export default {
  "slug": "digital-expansion",
  "sourceRef": "6.3",
  "title": "Connecting Digital Expansion Modules",
  "durationMinutes": 8,
  "summary": "When field discrete I/O counts exceed the on-board capacity of the S7-1200 CPU (e.g.",
  "body": [
    {
      "heading": "6.3 Connecting Digital Expansion Modules",
      "text": "When field discrete I/O counts exceed the on-board capacity of the S7-1200 CPU (e.g. 14 DI / 10 DO on CPU 1214C), Signal Modules (SM) are attached to expand capacity. The S7-1200 architecture supports SM 1221 digital input modules (8 DI or 16 DI 24VDC), SM 1222 digital output modules (8 DO or 16 DO 24VDC transistor or relay), and SM 1223 combination modules (e.g. 8 DI / 8 DO or 16 DI / 16 DO). Expansion modules mount mechanically to the right-hand side of the CPU on the same TS35 DIN rail. Interconnection is established via a high-speed sliding bus connector integrated into the upper-right housing of each module. When pushed to the left, this bus connector mates with the adjacent module's bus receptacle, locking the hardware backplane electrically. In TIA Portal Device View, the engineer drags the matching SM module from the hardware catalog into the adjacent virtual rack slot (Slot 2, Slot 3, etc.). TIA Portal automatically allocates consecutive peripheral byte addresses (e.g. %I2.0–%I3.7 and %Q2.0–%Q3.7) which can be customized in module properties.",
      "keyPoints": [
        "Expansion Module Types: SM 1221 (Digital Inputs), SM 1222 (Digital Outputs), SM 1223 (Combination DI/DO)",
        "Mechanical Bus Connector: Slide bus connector on top-right housing slides left to engage the adjacent module's backplane bus securely",
        "Rack Mounting Capacity: CPU 1211C supports 0 SMs; CPU 1212C supports up to 2 SMs; CPU 1214C, 1215C, and 1217C support up to 8 SM modules",
        "Default Address Allocation: First digital SM starts addressing at byte 2 (%I2.0... / %Q2.0...); addresses are fully reconfigurable in TIA Portal",
        "Backplane Power Supply Budget: The CPU delivers up to 1600 mA of 5VDC logic power to the backplane; verify that total SM draw does not exceed CPU limit",
        "External Field Power Wiring: Digital output modules require external 24VDC field power wired to terminal L+ and M to drive physical output loads",
        "Hardware Compilation: Press Ctrl+B to compile hardware configuration; validates rack slot order, address overlap, and power budgets"
      ],
      "note": "Always de-energize system power before sliding bus connectors together or separating modules! Mating backplane bus connectors while 24VDC power is applied will trigger backplane bus communication errors and can damage internal CMOS logic transceivers."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/07-system-design/PLC__Slide_7_013.jpg",
      "caption": "Figure 7.3: SM 1221/1222 Digital Expansion Modules: Backplane Slide Bus Mechanical Attachment"
    }
  ],
  "quiz": [
    {
      "q": "How are SM 1221 digital expansion modules mechanically connected to the S7-1200 CPU backplane?",
      "options": [
        "Via an integrated slide bus connector on the top right side that clicks firmly into place",
        "Using external USB cables",
        "Through wireless Bluetooth",
        "Using RS232 null modem cables"
      ],
      "answer": 0,
      "explain": "S7-1200 modules dock side-by-side on the DIN rail and interlock via an integrated top slide connector that forms the backplane bus."
    }
  ],
  "narration": {
    "vi": "Khi CPU S7-1200 không đủ I/O số, bạn gắn thêm Signal Module bên phải. SM 1221 là module input số tám hoặc mười sáu kênh. SM 1222 là module output số. SM 1223 kết hợp cả DI và DQ trên một module. Trong TIA Portal, kéo thả module vào vị trí slot mong muốn trong Device Configuration. Địa chỉ I/O tự động được gán theo thứ tự slot. Số module mở rộng tối đa phụ thuộc vào dòng CPU bạn chọn.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "When the On-Board I/O Is Not Enough",
      "points": [
        "Digital modules supplement the inputs and outputs integrated in the CPU",
        "Signal modules (SM) are separate modules mounted beside the CPU",
        "Signal modules fit every S7-1200 CPU except the CPU 1211C",
        "A signal board (SB) plugs into the CPU itself and fits every S7-1200 CPU"
      ],
      "explain": "A compact CPU is chosen for the typical machine, not for the largest one. When the I/O list is longer than the terminals of the CPU, the controller is extended instead of replaced. A signal board is the first choice when only a few signals are missing, because it needs no additional space on the rail.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_013.jpg",
        "caption": "S7-1200 CPU with expansion modules attached beside it"
      }
    },
    {
      "kind": "concept",
      "title": "Choosing a Digital Module",
      "points": [
        "SM 1221: digital inputs; SM 1222: digital outputs; SM 1223: inputs and outputs",
        "Output versions: relay, or 24 V DC transistor",
        "Example: SM 1223 with 8 inputs 24 V DC and 8 transistor outputs 0.5 A",
        "The order number identifies the exact version: 6ES7 223-1BH32-0XB0"
      ],
      "explain": "Modules that look alike can differ in the number of channels, the output technology and the current rating. The order number is the only unambiguous name, so it belongs in the equipment list and has to be checked against the label when the part arrives. The data sheet behind that number states what each channel can switch.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_012.png",
        "caption": "Data sheet of the SM 1223 module 6ES7223-1BH32-0XB0 opened in a document viewer"
      }
    },
    {
      "kind": "concept",
      "title": "Mounting and Addressing",
      "points": [
        "Signal modules are mounted to the right of the CPU on the DIN rail",
        "A sliding bus connector links each module to its neighbour",
        "Switch off the supply before plugging in or removing a module",
        "TIA Portal assigns the addresses when the module is added to the configuration"
      ],
      "explain": "The hardware in the cabinet and the hardware in the project must match, module for module and slot for slot. If they differ, the CPU reports a configuration error and does not go to RUN. Note the addresses that TIA Portal assigns to the new module and use them in the tag table; they depend on the slot in which the module is placed.",
      "figure": {
        "src": "/images/slides/02-s7-1200-tia-portal/PLC___Slide__006.png",
        "caption": "SIMATIC S7-1200 SM 1223 DC/DC digital signal module showing DIN-rail form factor, channel LEDs, and bus connector"
      }
    },
    {
      "kind": "concept",
      "title": "Typical Tasks for Digital Expansion",
      "points": [
        "Conveyor: motor contactor, start and stop buttons, product sensors",
        "Conveyor with encoder: the pulses go to the high-speed inputs of the CPU itself",
        "Pump system: motor, valves and feedback contacts",
        "Check sink or source wiring and the load current of every channel"
      ],
      "explain": "These tasks differ in size but are approached in the same way: read the manuals of the devices, decide which signals go to the CPU and which to a module, then wire and test channel by channel. Keep the fast signals on the CPU. The inputs of an expansion module are read with the normal scan and cannot follow encoder pulses.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_007.jpg",
        "caption": "Wiring of an S7-1200 CPU (6ES7 212-1BE40-0XB0): digital inputs, relay outputs and analog input"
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
