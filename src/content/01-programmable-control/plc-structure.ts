import { TopicContent } from '@/types/content';

export default {
  "slug": "plc-structure",
  "sourceRef": "1.6",
  "title": "Structure of a PLC",
  "durationMinutes": 8,
  "summary": "At its core, a PLC is an industrial-hardened computer enclosed in an impact-resistant, dust-sealed, and vibration-damped chassis.",
  "body": [
    {
      "heading": "1.6 Internal Hardware Architecture of a PLC",
      "text": "At its core, a PLC is an industrial-hardened computer enclosed in an impact-resistant, dust-sealed, and vibration-damped chassis. Its anatomical architecture consists of 5 primary subsystems: (1) Power Supply Unit (PSU), converting 120/230VAC mains or regulating 24VDC to clean internal bus logic voltages (5VDC/3.3VDC); (2) Central Processing Unit (CPU Module), containing the industrial microprocessor, clock generators, and memory chips that govern all system operations; (3) Digital/Analog Input Section, interfacing field switches, encoders, and sensors through optical isolators (optocouplers) and RC filter networks that block transient voltage spikes; (4) Output Section, executing switching commands via electromechanical relays or power MOSFET transistors; (5) Internal System Bus, comprising the Address Bus, Data Bus, and Control Bus for synchronized inter-module backplane communication.",
      "keyPoints": [
        "Power Supply Unit: Provides isolated 24VDC/5VDC rails to internal logic cards; attenuates line noise and surges",
        "CPU Module: System brain executing cyclic input sampling, OB1 user code evaluation, and interrupt service routines",
        "Digital Input (DI) Modules: Feature optocouplers (500VAC isolation) and hardware RC filters to suppress contact bounce and inductive surges",
        "Digital Output (DO) Modules: Relay contacts (2A AC/DC rating, low switching speed) or Transistor outputs (0.5A DC, high-speed switching for PWM/PTO motion)",
        "Backplane Bus: Address Bus (pinpoints register offsets), Data Bus (transfers bit/word values), Control Bus (synchronizes read/write clocks)"
      ]
    }
  ],
  "figures": [
    {
      "src": "/images/slides/01-programmable-control/PLC_Slide_1__004.png",
      "caption": "Expansion limits: S7-200 with up to 7 modules; S7-1200 with 3 CM on the left and 8 SM on the right"
    }
  ],
  "caseStudy": {
    "title": "Optical Isolation & 500V Noise Suppression in S7-1200 Digital Input Channels",
    "context": "Field sensor cables running through cable trays alongside 400VAC variable frequency drive motor leads pick up massive inductive spikes and electromagnetic interference. The S7-1200 digital input stage protects the CPU microprocessor through a robust 3-stage defense: 1. Bridge diode polarity protection; 2. Configurable RC hardware filter suppressing contact bounce and high-frequency noise spikes; 3. Optocoupler (phototransistor) that converts electrical pulses into light and back, creating an impenetrable 500VAC electrical barrier.",
    "hardware": [
      "Internal Power: Switched-mode power supply generating clean 5VDC and 3.3VDC logic rails",
      "Galvanic Isolation: Vishay/Toshiba industrial optocouplers with 500VAC isolation rating",
      "Output Stage: Omron 2A mechanical relays or Infineon high-speed MOSFET solid-state switches",
      "Backplane Bus: High-speed synchronized Address, Data, and Control buses"
    ],
    "pitfall": "Setting the input filter time too low (e.g. 0.1 μs) on mechanical pushbuttons causes contact bounce to register as multiple false trigger pulses. Mechanical buttons require 3.2 ms filtering."
  },
  "quiz": [
    {
      "q": "Why are optical isolators (optocouplers) universally installed on PLC digital input channels?",
      "options": [
        "To speed up CPU clock frequency",
        "To electrically decouple sensitive 3.3V/5V microprocessor electronics from high-voltage 24V/230V plant field transients",
        "To convert digital signals into analog signals",
        "To save memory space"
      ],
      "answer": 1,
      "explain": "Optocouplers isolate field wiring from CPU logic using light transmission, protecting silicon microchips against plant ground loops and voltage surges."
    }
  ],
  "narration": {
    "vi": "Bên trong một PLC S7-1200 có năm khối chức năng. CPU xử lý chương trình và điều phối toàn bộ hoạt động. Bộ nhớ lưu chương trình, dữ liệu và vùng ảnh I/O. Khối đầu vào đọc trạng thái từ cảm biến và nút nhấn. Khối đầu ra điều khiển contactor, đèn và van. Nguồn điện cung cấp 24VDC ổn định cho tất cả khối còn lại. Các khối này giao tiếp qua bus nội bộ tốc độ cao.",
    "durationSec": 34,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Four Functional Blocks of a PLC",
      "points": [
        "Power supply: usually 24 V DC; some PLCs are supplied with 220 V AC",
        "CPU module: the microprocessor and the memory that holds the program",
        "Input modules receive signals from switches, push buttons and sensors",
        "Output modules drive relay and contactor coils, signal lamps and similar loads"
      ],
      "explain": "Whatever the brand or size, every PLC can be divided into these four blocks. In a compact controller they share one housing; in a modular controller each is a separate module on a rail. Recognising the blocks is the first step in reading any PLC data sheet, because the technical data is always organised in this way.",
      "figure": {
        "src": "/images/diagrams/plc-four-functional-blocks.svg",
        "caption": "Power supply, input module, CPU with memory, and output module architecture"
      }
    },
    {
      "kind": "concept",
      "title": "The Internal Bus: Address, Data and Control Lines",
      "points": [
        "Address bus: selects the address on the block that is being accessed",
        "Data bus: carries data from one block to another",
        "Control bus: carries timing and control signals that synchronise the blocks"
      ],
      "explain": "The bus is what makes separate modules behave as one controller. The CPU places an address on the address bus, the addressed module answers on the data bus, and the control bus keeps the exchange in step. The user never programs the bus directly, but it explains why every module needs a unique address and why a module must be configured before the CPU can use it.",
      "figure": {
        "src": "/images/diagrams/plc-internal-bus.svg",
        "caption": "Internal address, data, and control buses linking the microprocessor, memory, and I/O interfaces"
      }
    },
    {
      "kind": "concept",
      "title": "Inputs and Outputs Are Isolated from the Processor",
      "points": [
        "Field signals are 24 V DC or mains voltage; the processor works at a few volts",
        "An input passes its signal across an optocoupler, with no direct connection",
        "Electrical noise and wiring faults on the field side are kept away from the CPU",
        "Each channel has an LED that shows its present state"
      ],
      "explain": "A factory is a harsh electrical environment: long cables, switching contactors and motors all inject disturbances. The isolation barrier lets the signal through as light while blocking the electrical path, so a fault in the field damages at most one channel instead of the processor. It is one of the features that separates a PLC from an ordinary computer.",
      "figure": {
        "src": "/images/diagrams/optocoupler-galvanic-isolation.svg",
        "caption": "Optocoupler galvanic isolation barrier separating 24 VDC field wiring from low-voltage CPU logic"
      }
    },
    {
      "kind": "concept",
      "title": "Expanding the S7-1200: Boards and Modules",
      "points": [
        "Signal board (SB): plugs into the front of the CPU and adds a few I/O points",
        "Signal modules (SM): added to the right of the CPU, up to 8 depending on the CPU",
        "Communication modules (CM): added to the left of the CPU, up to 3",
        "A module's address follows from its I/O type and its position in the row"
      ],
      "explain": "The CPU alone covers a small machine. When more signals are needed, the controller grows by modules instead of being replaced. A signal board is the economical choice when only one or two extra signals are missing, because it needs no additional space on the rail. Inputs and outputs, digital and analog, are each addressed in their own area.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__004.png",
        "caption": "Expansion limits: S7-200 with up to 7 modules; S7-1200 with 3 CM on the left and 8 SM on the right"
      }
    },
    {
      "kind": "diagram",
      "title": "Terminals and Indicators of a CPU 1214C",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__034.jpeg",
        "caption": "Front view drawing of a CPU 1214C AC/DC/RLY with its terminal rows, status LEDs and PROFINET port"
      },
      "explain": "Top row, from the left: mains supply, the 24 V DC sensor supply, the digital inputs and the analog inputs. Bottom row: the relay outputs. The RUN/STOP, ERROR and MAINT LEDs are on the left of the front, and the PROFINET port is at the bottom left."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
