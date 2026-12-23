import { TopicContent } from '@/types/content';

export default {
  "slug": "device-selection",
  "sourceRef": "6.1",
  "title": "Analysing Requirements and Selecting Devices",
  "durationMinutes": 11,
  "summary": "The engineering lifecycle begins with analyzing the customer's functional process specification and translating prose descriptions into a formalized Master I/O Schedule.",
  "body": [
    {
      "heading": "6.1 Analysing Requirements and Selecting Devices",
      "text": "The engineering lifecycle begins with analyzing the customer's functional process specification and translating prose descriptions into a formalized Master I/O Schedule. Every sensor, limit switch, pushbutton, solenoid valve, contactor, and analog transmitter must be enumerated with its physical location, voltage rating, signal format (e.g. 24VDC discrete, 4–20mA analog), and functional description. Professional engineering rules require adding a minimum of 20% spare capacity across all I/O types to accommodate field modifications during commissioning and future plant expansions. Once the total I/O count is established, the engineer calculates the 24VDC system power budget: summing the quiescent current of the CPU, the backplane consumption of expansion cards, and the external load currents drawn by inductive coils, sensors, and indicator lamps. This calculation determines the sizing of the 24VDC regulated power supply (e.g. SITOP PSU 24V/5A or 10A). The CPU model is selected based on work memory requirements, communication interfaces, and backplane expansion slots (e.g. selecting CPU 1214C to support up to 8 SM modules).",
      "keyPoints": [
        "Master I/O Schedule Creation: Tabular matrix detailing Tag Name, Address, Signal Type, Electrical Voltage, Location, and Functional Description",
        "20% Engineering Spare Rule: Always specify at least 20% unallocated spare channels on all digital and analog I/O cards for commissioning flexibility",
        "24VDC Power Budget Calculation: Total Current = CPU Internal Bus + Expansion Card Consumption + Total Field Sensor & Solenoid Loads",
        "SITOP Power Supply Sizing: Select industrial regulated switch-mode power supplies (e.g. 24VDC 5A/10A) with minimum 30% thermal headroom",
        "CPU Sizing Criteria: Evaluate user program work memory, communication socket budget, and maximum number of attachable Signal Modules",
        "Bill of Materials (BOM) Generation: Exact Siemens order part numbers (MLFB), quantities, auxiliary circuit breakers, terminal blocks, and wire ducts",
        "Panel Heat Dissipation: Calculate total enclosure thermal dissipation (Watts) to determine required ventilation fans or air conditioning"
      ],
      "note": "Never size an industrial 24VDC power supply to 100% of calculated full-load current! Inductive inrush currents from multiple solenoids energizing simultaneously can cause voltage sags below 20.4VDC, triggering instantaneous brownout restarts of the S7-1200 CPU."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/07-system-design/PLC__Slide_7_019.png",
      "caption": "Inductive proximity switch detecting parts on a conveyor and reporting to a PLC"
    }
  ],
  "quiz": [
    {
      "q": "What standard safety engineering margin should be reserved for spare I/O channels when specifying a new PLC panel?",
      "options": [
        "0% (exact count)",
        "At least 15% to 20% spare capacity",
        "100% spare modules",
        "50% spare CPUs"
      ],
      "answer": 1,
      "explain": "Good automation engineering practices dictate reserving 15–20% spare I/O terminals and cabinet DIN rail space for future plant expansions."
    }
  ],
  "narration": {
    "vi": "Bước đầu tiên thiết kế hệ thống PLC là phân tích yêu cầu kỹ thuật. Đếm tổng số đầu vào và đầu ra số, số kênh analog cần dùng, và xác định giao thức truyền thông nếu có. Từ đó chọn CPU phù hợp — CPU 1211C cho hệ nhỏ dưới mười sáu I/O, CPU 1214C hoặc 1215C cho hệ vừa và lớn hơn. Nên thêm dự phòng khoảng hai mươi phần trăm số I/O để dễ mở rộng sau này mà không phải thay CPU.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Three Steps from Requirement to Equipment List",
      "points": [
        "Step 1: analyse the operating principle of the system",
        "Step 2: select the equipment from data tables and give the reason for each choice",
        "Step 3: analyse which faults a wrong selection would cause",
        "The result is a list of every device with its signal type and supply"
      ],
      "explain": "A control project does not start in the programming software. It starts with understanding what the machine must do, and with a list of the devices that can do it. Writing down the reason for each choice looks like extra work, but it is what allows a colleague, or you a year later, to replace a device without repeating the whole analysis.",
      "figure": {
        "src": "/images/slides/02-s7-1200-tia-portal/PLC___Slide__038.png",
        "caption": "Structured hardware specification workflow from TIA Selection Tool and ECAD schedules into TIA Portal"
      }
    },
    {
      "kind": "concept",
      "title": "Counting the Signals: The I/O List",
      "points": [
        "List every sensor, push button and switch: these are the inputs",
        "List every contactor, valve, lamp and drive command: these are the outputs",
        "Mark each signal as digital or analog and note its voltage or range",
        "Add 15 to 20 percent spare channels for later changes"
      ],
      "explain": "The I/O list is the central document of a PLC project: the CPU, the modules, the terminals and the tag table are all derived from it. Spare channels are not waste. Almost every machine receives an additional sensor or lamp during commissioning, and a spare channel then costs minutes where an additional module costs days.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_019.png",
        "caption": "Inductive proximity switch detecting parts on a conveyor and reporting to a PLC"
      }
    },
    {
      "kind": "concept",
      "title": "Matching the Devices to the PLC",
      "points": [
        "The sensor output (NPN or PNP) must suit the input circuit of the PLC",
        "The output type (relay or transistor) must suit the load and its switching rate",
        "Fast signals such as encoder pulses need high-speed inputs",
        "Read the technical data in the manual of each device before ordering"
      ],
      "explain": "Each connection between a field device and the PLC has two sides, and both data sheets must agree: voltage level, current, polarity and speed. Practise extracting these few figures from a data sheet quickly. The values that matter are usually found in the table of ratings, and the wiring diagram shows which terminal is which.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_021.png",
        "caption": "Data sheet of the 2SC1815 transistor with its table of maximum ratings"
      }
    },
    {
      "kind": "concept",
      "title": "What a Wrong Selection Costs",
      "points": [
        "Wrong sensor type: the input never switches, or it stays on permanently",
        "Relay output on a pulse signal: the contacts cannot follow and wear out quickly",
        "Undersized supply: the PLC resets or sensors drop out under load",
        "Too few channels: a module must be added, and the cabinet may lack the space"
      ],
      "explain": "Selection faults are expensive because they are found late, when the cabinet is already built. Asking for each device what would happen if it were the wrong one is a cheap review that catches most of them on paper. The same question is useful later in fault finding: many faults in service turn out to be marginal selections.",
      "figure": {
        "src": "/images/diagrams/output-relay-vs-transistor.svg",
        "caption": "Preventing late cabinet rework by matching PNP/NPN polarity, transistor pulse outputs, and 24 VDC supply margins"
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
