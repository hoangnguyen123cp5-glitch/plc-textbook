import { TopicContent } from '@/types/content';

export default {
  "slug": "omron-mitsubishi",
  "sourceRef": "5.1",
  "title": "Omron and Mitsubishi PLCs",
  "durationMinutes": 11,
  "summary": "In Vietnamese, Japanese, and Asian automotive, semiconductor, and consumer electronics manufacturing plants, Omron Corporation and Mitsubishi Electric represent the dominant control platforms along...",
  "body": [
    {
      "heading": "5.1 Omron and Mitsubishi PLCs",
      "text": "In Vietnamese, Japanese, and Asian automotive, semiconductor, and consumer electronics manufacturing plants, Omron Corporation and Mitsubishi Electric represent the dominant control platforms alongside Siemens. Omron's micro-PLC portfolio is spearheaded by the CP series (CP1E economical, CP1H high-speed, and CP2E modern IoT-ready), programmed via CX-Programmer within the CX-One engineering suite or modern Sysmac Studio. Mitsubishi Electric dominates with the MELSEC FX series: the legendary FX3U (the world's most widely cloned compact PLC) and the modern FX5U (MELSEC iQ-F series) featuring integrated Ethernet and high-speed motion control, programmed via GX Works2 or GX Works3. Both Japanese brands adopt a compact brick-chassis form factor with expandable right-side bus extensions. While core CPU execution loops (input scan -> logic execution -> output scan) and IEC 61131-3 compliance are universal, each manufacturer utilizes proprietary tag syntax, register boundaries, and engineering software paradigms that require systematic cross-referencing.",
      "keyPoints": [
        "Omron CP Series Architecture: Compact DIN-rail form factor; USB/Ethernet programming ports; expandable with CPM1A-style expansion I/O blocks",
        "Mitsubishi MELSEC FX Series: FX3U (RS422 mini-DIN programming port, modular expansion) and FX5U (embedded Ethernet, 4-axis 200kHz motion control)",
        "Power Supply Engineering: Both brands offer 100–240VAC line supply or 24VDC control supply models with integrated 24VDC auxiliary sensor supplies",
        "Engineering Software Suites: Omron CX-One (CX-Programmer) and Sysmac Studio; Mitsubishi GX Works2 (legacy FX) and GX Works3 (iQ-F and iQ-R)",
        "IEC 61131-3 Compliance: All three platforms support Ladder Diagram (LAD) and Structured Text (ST), but proprietary dialects persist",
        "Global Market Coexistence: A single factory floor frequently runs Siemens on packaging machines, Mitsubishi on CNC tooling, and Omron on robotics"
      ],
      "note": "When inspecting an unfamiliar Japanese machine, check the CPU model label carefully. Omron CP1H CPUs use standard USB Type-B cables, whereas older Mitsubishi FX3U controllers require an RS422-to-USB programming cable with specialized drivers."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/06-other-plc-brands/06-oth_carved_032.png",
      "caption": "Omron family tree: modular PLCs (CJ2), compact PLCs (CP1) and rack PLCs (CS1) with their capacities"
    }
  ],
  "quiz": [
    {
      "q": "In Mitsubishi MELSEC FX PLCs, what addressing prefixes denote physical digital inputs and physical digital outputs?",
      "options": [
        "%I and %Q",
        "X for physical inputs and Y for physical outputs",
        "D and M",
        "IN and OUT"
      ],
      "answer": 1,
      "explain": "Mitsubishi uses octal addressing prefixed by X for inputs (X0, X1...) and Y for outputs (Y0, Y1...)."
    }
  ],
  "narration": {
    "vi": "Ngoài Siemens, hai hãng PLC phổ biến tại Việt Nam là Omron và Mitsubishi. Omron dòng CP1H và CP1L rất thông dụng trong máy móc vừa và nhỏ, phần mềm lập trình là CX-Programmer. Mitsubishi dòng FX3U và FX5U mạnh về tốc độ xử lý và tích hợp nhiều lệnh chuyên dụng, dùng phần mềm GX Works. Cả hai đều hỗ trợ LAD và có thể lập trình bằng console cầm tay mà không cần máy tính.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Omron PLC Families: Compact, Modular, Rack",
      "points": [
        "Compact (CP1 family): about 180 to 320 I/O; program memory 2K to 20K steps",
        "Modular (CJ2 family): up to 2560 I/O; program memory 60K to 400K steps",
        "Rack (CS1 family): up to 5120 I/O; program memory up to 250K steps",
        "Compact suits a single machine, modular a production line, rack a whole plant"
      ],
      "explain": "Every manufacturer arranges its range in the same three tiers, so the Omron families map directly onto what you know from Siemens: the CP1 plays the role of the S7-1200. Choosing a family is a question of scale, meaning how many signals must be connected and how large the program will be, not a question of which family is better.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_032.png",
        "caption": "Omron family tree: modular PLCs (CJ2), compact PLCs (CP1) and rack PLCs (CS1) with their capacities"
      }
    },
    {
      "kind": "concept",
      "title": "Parts of an Omron Compact CPU",
      "points": [
        "Input terminal block along the top, output terminal block along the bottom",
        "Battery and memory cassette keep the program and data",
        "Mode switch, option board slots and communication ports on the front",
        "Supply versions: 24 V DC or 220 V AC",
        "Order code suffix: -A usually means AC supply, -D means 24 V DC"
      ],
      "explain": "The layout will look familiar: inputs on one edge, outputs on the other, communication and expansion in between. What differs from brand to brand is where the details are found. Always identify the supply version from the order code or the nameplate before wiring, because the two versions of a model look almost identical from the front.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_033.png",
        "caption": "Omron CP1H CPU unit with terminal blocks, battery, memory cassette, option board slots and USB port"
      }
    },
    {
      "kind": "concept",
      "title": "Mitsubishi MELSEC Families",
      "points": [
        "FX and iQ-F: compact PLCs with the I/O integrated on the CPU",
        "Q and iQ-R: modular controllers; the iQ-R holds 10K to 1200K program steps",
        "L series: the functions of a modular controller in a compact package",
        "QS and WS: safety controllers to ISO 13849-1 PL e and IEC 61508 SIL 3",
        "Alpha: fewer than 30 I/O, with LCD and keys for programming on the device"
      ],
      "explain": "Mitsubishi offers more families than the other two brands, which can be confusing at first. Sorting them by size helps: Alpha for the smallest tasks, FX and iQ-F for machines, L, Q and iQ-R for lines and plants, and QS and WS where the controller itself must be certified for safety functions.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_008.jpg",
        "caption": "Mitsubishi controller range, from small compact units to modular rack-mounted systems"
      }
    },
    {
      "kind": "concept",
      "title": "The FX Series: A Compact PLC with Built-In Functions",
      "points": [
        "Program memory of 2K to 8K steps, or 64K steps with external memory",
        "Built in: two-axis pulse output, high-speed counter, PID, real-time clock",
        "Up to 256 I/O in total, 384 for the FX3U; up to 8 expansion modules",
        "Addresses: X for the physical inputs and Y for the physical outputs",
        "Languages: ladder, instruction list and SFC"
      ],
      "explain": "The FX series is the Mitsubishi controller met most often on small machines in Asian factories, so it is the one worth recognising first. Its addressing is the main thing to relearn: where Siemens writes I0.0 and Q0.0, Mitsubishi writes X0 and Y0. The logic behind a program is unchanged.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_013.jpg",
        "caption": "Mitsubishi FX series compact PLC with terminal rows along the top and bottom"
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
