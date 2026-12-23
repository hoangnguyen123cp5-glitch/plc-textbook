import { TopicContent } from '@/types/content';

export default {
  "slug": "real-world-case",
  "title": "Real-World Application Case Study",
  "durationMinutes": 12,
  "summary": "This comprehensive case study synthesizes every automation principle mastered across the course into a complete, operational industrial facility: an Automated Liquid Chemical Blending and Dispensin...",
  "body": [
    {
      "heading": "Real-World Application Case Study",
      "text": "This comprehensive case study synthesizes every automation principle mastered across the course into a complete, operational industrial facility: an Automated Liquid Chemical Blending and Dispensing Plant. The process architecture comprises three raw ingredient storage tanks (Tanks A, B, and C) and a main heated jacketed mixing reactor (Tank D). The system is engineered using a Siemens S7-1200 CPU 1214C DC/DC/DC, an SM 1234 combo analog module (4 AI / 2 AQ), an SM 1221 digital expansion card, and a SIMATIC KTP700 Basic HMI panel connected via PROFINET. Continuous fluid level in Tank D is measured by an ultrasonic 4–20mA level transmitter wired to %IW64, scaled via NORM_X and SCALE_X into 0.0 to 10.0 cubic meters. Temperature in the jacketed reactor is regulated at 65.0°C by a PID_Compact Technology Object executing in Cyclic Interrupt OB30, commanding an analog modulating steam valve via %QW64. Ingredients are metered using high-speed pulse turbine flowmeters tracked via High-Speed Counters (HSC1 and HSC2). Agitator speed is controlled by an incremental encoder feedback loop driving a 3-phase motor via a variable frequency drive over PROFINET. The entire plant is governed by an automated state machine, full emergency stop interlocking, and historical recipe batch logging.",
      "keyPoints": [
        "Multi-Tier System Architecture: Fully integrated S7-1200 CPU 1214C, distributed PROFINET remote I/O, VFD motor drives, and KTP700 touchscreen",
        "High-Speed Metering: High-Speed Counter (HSC1) processes pulses from turbine flowmeters to meter precise ingredient volumes into the reactor",
        "Continuous Level Scaling: NORM_X and SCALE_X transform 4–20mA ultrasonic transmitter readings into accurate volumetric fluid levels (0.0 to 10.0 m³)",
        "Closed-Loop Thermal Regulation: PID_Compact Technology Object in OB30 regulates reactor temperature at 65.0°C via analog steam valve modulation",
        "Finite State Machine Sequence: Automatic batch sequence: Tank Flushing -> Ingredient A Fill -> Ingredient B Fill -> Heating & Agitation -> Drain & Clean",
        "Tri-Tier Safety Interlocking: Hardwired dual-channel emergency stop relay de-energizes main motor contactors; software safety rungs inhibit auto sequencing",
        "Commissioning and Handover Dossier: Complete project delivery documentation: Master I/O Schedule, As-Built Electrical Schematics, Tag Cross-Reference, Factory Acceptance Test (FAT) protocol, and Operator Maintenance Manual"
      ],
      "note": "The mark of an exceptional automation engineer is not just writing code that functions when everything is perfect, but engineering a system that behaves predictably, safely, and informatively when components fail! Always design thorough fault diagnostics, clear alarm banners, and fail-safe fallback states into every industrial project."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/15-system-integration/PLC___Slide__001.png",
      "caption": "Extruder with three heating zones, each with its own PID temperature controller and setpoint"
    }
  ],
  "quiz": [
    {
      "q": "In an automated chemical liquid blending plant, how do the various PLC subsystems collaborate in real time?",
      "options": [
        "Digital inputs detect safety doors, Analog modules measure vat levels, PID loops govern steam heating valves, High-Speed Counters track flow meters, and HMI visualizes recipes",
        "Only timers are used for all functions",
        "The system operates with zero sensors",
        "The PLC only turns on an indicator light"
      ],
      "answer": 0,
      "explain": "Real-world industrial installations orchestrate the entire curriculum stack: discrete interlocks, analog measurement, closed-loop PID, high-speed pulse tracking, and HMI supervision."
    }
  ],
  "narration": {
    "vi": "Hãy xét một dây chuyền đóng gói trong nhà máy thực phẩm. PLC điều khiển băng tải, cân định lượng, và máy hàn miệng túi. HMI cho phép thay đổi trọng lượng đặt và tốc độ dây chuyền mà không cần kỹ sư. SCADA theo dõi năng suất theo giờ và ghi nhận lỗi để báo cáo cuối ca. Toàn bộ hệ thống liên thông giúp quản lý nhà máy ra quyết định dựa trên dữ liệu thực, không phải ước tính.",
    "durationSec": 32,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Extrusion: Temperature Zones Under PID Control",
      "points": [
        "The barrel of an extruder is divided into several heating zones",
        "Each zone has its own temperature sensor and its own heater",
        "Each zone is controlled by its own PID temperature controller",
        "The setpoints differ from zone to zone along the barrel"
      ],
      "explain": "The extruder shows why closed-loop control is rarely a single loop. The zones influence one another through the material that passes through them, so each controller treats its neighbours as disturbances. In the program this means several instances of the same controller, each with its own parameters, called together in a cyclic interrupt.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__001.png",
        "caption": "Extruder with three heating zones, each with its own PID temperature controller and setpoint"
      }
    },
    {
      "kind": "concept",
      "title": "Rolling: High-Speed Counting and Pulse Output",
      "points": [
        "An encoder on a roll delivers pulses in proportion to the length of material",
        "A high-speed counter counts them independently of the scan",
        "The reference value of the counter triggers an interrupt at the target length",
        "Pulse outputs command the drives that feed and position the material"
      ],
      "explain": "In a rolling or cutting line the product moves continuously, and accuracy is a question of microseconds. The cyclic program is too slow for this, so the task is handed to the hardware functions of the CPU. The program sets them up, supplies the targets and handles the exceptions; the counting itself never passes through the scan.",
      "figure": {
        "src": "/images/diagrams/rolling-mill-hsc-pressure-loop.svg",
        "caption": "Encoder length tracking via hardware HSC + OB40 interrupt coordinated with PTO roll-feed motion and analog pressure control"
      }
    },
    {
      "kind": "concept",
      "title": "Pressure Control: Analog In, Analog Out",
      "points": [
        "A pressure transmitter delivers 4-20 mA to an analog input",
        "The raw value is normalised and scaled to the pressure in engineering units",
        "A controller compares it with the setpoint",
        "An analog output adjusts a valve or the speed of a pump",
        "Limit values on the measured pressure raise alarms"
      ],
      "explain": "A pressure loop uses the complete analog chain in both directions: measurement, scaling, control, output. It also shows why monitoring belongs with control. A transmitter with a broken wire reports a low pressure, the controller responds by opening fully, and only a check of the raw value prevents the fault from becoming an incident.",
      "figure": {
        "src": "/images/diagrams/pid-block-diagram.jpg",
        "caption": "Closed-loop 4–20 mA pressure transmitter, NORM_X/SCALE_X conversion, PID regulator, and analog valve/pump output loop"
      }
    },
    {
      "kind": "concept",
      "title": "Plant Level: Communication and SCADA",
      "points": [
        "The controllers of the plant exchange data over PROFINET",
        "A SCADA system collects process values, states and alarms from them",
        "Operators supervise the plant and enter setpoints from the control room",
        "Time-stamped data from several controllers requires synchronised clocks"
      ],
      "explain": "At plant level the individual machine becomes one participant among many. What it must provide is agreed in advance: which values, which alarms, which commands it accepts. A controller that is well structured internally, with clear blocks and one consistent set of tags, is also the one that is easiest to connect to the system above it.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__015.png",
        "caption": "PROFINET plant network connecting S7-1200 controllers, CSM 1277 Ethernet switch, HMI panels, and central engineering/SCADA stations"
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
