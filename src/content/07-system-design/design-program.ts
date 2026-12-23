import { TopicContent } from '@/types/content';

export default {
  "slug": "design-program",
  "sourceRef": "6.2",
  "title": "Designing and Programming the System",
  "durationMinutes": 13,
  "summary": "Once hardware is selected, engineering proceeds into concurrent electrical design and software architecture development.",
  "body": [
    {
      "heading": "6.2 Designing and Programming the System",
      "text": "Once hardware is selected, engineering proceeds into concurrent electrical design and software architecture development. Electrical design produces complete CAD schematic drawings (using tools such as EPLAN Electric P8 or AutoCAD Electrical): power distribution single-line diagrams, emergency stop safety circuits, PLC rack layouts, terminal strip diagrams, and point-to-point field wiring schematics. Concurrently, software development begins with modular process decomposition. Complex automated processes are modeled as finite state machines (FSM) or sequential function charts (SFC / Grafcet), breaking the machine cycle into distinct operational states: Initializing, Ready/Idle, Auto Running, Paused, Manual Jog, and Fault/E-Stop. Programs are structured hierarchically: OB1 invokes specialized Functions (FCs) for stateless math and standard device drivers, and Function Blocks (FBs) with dedicated Instance DBs for complex equipment (pumps, conveyors, pneumatic indexers). Standardized tag naming conventions (e.g. using camelCase or Hungarian notation: 'iStartButton', 'qConveyorMotor', 'rTankTemperature') ensure readability and maintainability.",
      "keyPoints": [
        "Electrical CAD Schematics: Formal drawings detailing 3-phase power distribution, 24VDC control rails, PLC terminal pins, and field wiring cables",
        "Finite State Machine (FSM) Architecture: Structures machine logic into explicit states governed by transition conditions, preventing unexpected state jumps",
        "Modular Program Decomposition: Segregates code into functional blocks: FCs for stateless algorithms; FBs for stateful equipment control",
        "Standardized Tag Tables: Define global symbolic tags with consistent prefixes (e.g. di_, do_, ai_, aq_, st_) before writing ladder rungs",
        "Safety Interlock Separation: Hardwired safety relays govern the master control contactors; software rungs provide secondary operational interlocking",
        "HMI Interface Tag Blocks: Dedicated Global Data Blocks consolidate all supervisory setpoints, status words, and alarm bits in contiguous memory",
        "Revision Control and Documentation: Document all block headers with author, date, functional description, and revision change logs"
      ],
      "note": "Never write an entire machine program as a single massive ladder rung list inside OB1! Monolithic ladder programs are unmaintainable and dangerous to commission. Always divide the application into modular FCs and FBs representing physical machine subsystems."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/07-system-design/PLC__Slide_7_018.png",
      "caption": "Flowchart symbols: input, process, output, decision, flow line, call, begin/end, connector"
    }
  ],
  "quiz": [
    {
      "q": "Why should complex machine sequences be modeled as a Finite State Machine (FSM) before writing ladder rungs?",
      "options": [
        "To guarantee only one defined state is active at a time and eliminate race conditions and latch lockups",
        "To reduce PLC cost",
        "Because TIA Portal cannot compile ladder without it",
        "To invert the AC supply phase"
      ],
      "answer": 0,
      "explain": "State machines provide deterministic, predictable execution where state transitions occur only when strict safety and process criteria are met."
    }
  ],
  "narration": {
    "vi": "Chương trình PLC tốt nên được tổ chức theo cấu trúc rõ ràng. OB1 là khối chính được gọi mỗi vòng quét, chứa các lời gọi đến FC và FB theo chức năng. FC là hàm không có bộ nhớ nội, phù hợp cho các tính toán thuần túy. FB có Instance Data Block riêng để lưu trạng thái giữa các lần gọi, dùng cho điều khiển thiết bị cần nhớ trạng thái. Cách phân chia này giúp code dễ đọc, dễ kiểm thử và tái sử dụng được.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Five Steps from Design to Operation",
      "points": [
        "Step 1: describe the sequence as a flowchart or function chart",
        "Step 2: design the control circuit and the power circuit to match it",
        "Step 3: write the control program",
        "Step 4: test and debug, first by simulation, then device by device",
        "Step 5: operate the system online"
      ],
      "explain": "The order matters. The flowchart comes first because both the circuit and the program are derived from it; if either is started earlier, the two tend to disagree. Testing offline before the machine is powered separates program errors from wiring errors, which makes each of them far easier to find.",
      "figure": {
        "src": "/images/diagrams/five-steps-plc-design-flow.svg",
        "caption": "Five-stage PLC engineering lifecycle from process flowchart to electrical schematics, coding, simulation, and online run"
      }
    },
    {
      "kind": "concept",
      "title": "A Flowchart Makes the Sequence Visible",
      "points": [
        "A flowchart shows each step of handling the problem, in order",
        "Rectangles are actions; diamonds are decisions with two exits",
        "Each condition in the written description becomes one decision",
        "The chart is agreed before wiring or programming starts"
      ],
      "explain": "A written requirement is easily read in two ways; a flowchart is not. Drawing it forces every question to be answered: what happens if Stop is pressed here, where does the sequence go after a fault? Because it uses no PLC terms, the chart can be checked by the person who knows the machine, even if that person has never written a program.",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_018.png",
        "caption": "Flowchart symbols: input, process, output, decision, flow line, call, begin/end, connector"
      }
    },
    {
      "kind": "concept",
      "title": "One Step Active at a Time",
      "points": [
        "Divide the sequence into steps; exactly one step is active at any moment",
        "A transition condition moves the sequence from one step to the next",
        "Each output is assigned to the steps in which it must be on",
        "Stop and fault conditions lead to a defined step from anywhere"
      ],
      "explain": "Treating the machine as a set of states removes the most common defect of hand-written ladder logic, which is two parts of the program commanding contradictory actions at once. With a single active step, every output has a clear reason to be on. Finding a fault reduces to two questions: which step is active, and which condition is it waiting for?",
      "figure": {
        "src": "/images/diagrams/grafcet-sequential-steps.svg",
        "caption": "GRAFCET / state-machine sequential design ensuring mutually exclusive active steps and clean fault recovery"
      }
    },
    {
      "kind": "concept",
      "title": "Worked Example: Loading 12 Bags of Rice",
      "points": [
        "Bags drop from a silo onto a conveyor that carries them to a truck",
        "A sensor counts the bags; the truck takes 12",
        "At 12 bags the loading stops and the lamp for a full truck lights",
        "Stop interrupts the loading; Start lets it continue"
      ],
      "explain": "Small as it is, this exercise contains every element of a real project: a motor to switch, sensors to wire, a count to keep and an operator who may interrupt at any time. Before programming, decide what Stop means for the count. The description says that loading continues after Start, so the number of bags already loaded must not be lost.",
      "figure": {
        "src": "/images/diagrams/rice-bag-loading-workcell.svg",
        "caption": "Automated 12-bag rice truck conveyor station showing Start/Stop controls, bag counter %I0.2, and Full lamp %Q0.1"
      }
    },
    {
      "kind": "diagram",
      "title": "Exercise Layout: A Carriage with Three Positions",
      "figure": {
        "src": "/images/slides/07-system-design/PLC__Slide_7_014.png",
        "caption": "Motor-driven carriage with a home sensor, sensors for positions 1 and 2 and two limit switches"
      },
      "explain": "The table runs from home to position 1, waits 3 s, returns and waits 4 s, then runs to position 2, waits 2 s and returns. The limit switches at both ends stop the motor if it overruns. List these devices as inputs and outputs before drawing the flowchart."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
