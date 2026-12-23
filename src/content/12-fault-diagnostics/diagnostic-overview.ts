import { TopicContent } from '@/types/content';

export default {
  "slug": "diagnostic-overview",
  "title": "Diagnostic Tools Overview",
  "durationMinutes": 7,
  "summary": "Siemens TIA Portal integrates an exhaustive suite of diagnostic utilities that provide real-time visibility into the health of the automation system.",
  "body": [
    {
      "heading": "Diagnostic Tools Overview",
      "text": "Siemens TIA Portal integrates an exhaustive suite of diagnostic utilities that provide real-time visibility into the health of the automation system. Navigating 'Go Online' (Ctrl+M) connects the engineering workstation to all networked controllers, immediately populating the Project Tree and Network View with intuitive color-coded diagnostic icons: a green checkmark denotes healthy execution; a blue/orange circle indicates a difference between online CPU code and offline project files; a red wrench icon flags a severe hardware fault; and a flashing red icon highlights a communication loss. In Device View, clicking on any specific module reveals channel-level diagnostic telemetry: identifying blown fuses, disconnected sensor loops, or supply voltage dropouts. Furthermore, TIA Portal provides the Cross-Reference List (Shift+F11) to instantly trace all occurrences of a variable across the entire logic program, and the Call Structure view to visualize block nesting and execution hierarchy. These integrated software tools eliminate guesswork, enabling maintenance engineers to isolate faulty field components within seconds.",
      "keyPoints": [
        "Color-Coded Status Icons: Green (Healthy/OK), Blue/Orange (Online/Offline mismatch), Red Wrench (Hardware diagnostic fault), Red Cross (Device offline)",
        "Go Online Mode (Ctrl+M): Establishes live telemetry session between TIA Portal and CPU; enables ladder rung power flow visualization in real time",
        "Channel-Level Hardware Diagnostics: Clicking a module in Device View exposes individual channel faults (e.g. Channel 2 wire break on SM 1231)",
        "Cross-Reference List (Shift+F11): Comprehensive matrix showing every block, network, and contact where a specific tag or memory address is referenced",
        "Assignment List View: Visual bit-map showing which memory bytes (%I, %Q, %M, timers, counters) are allocated or free in the project",
        "Call Structure Hierarchy: Graphical tree diagram showing the sequential execution call order of all OBs, FCs, and FBs in the program",
        "Web Server Diagnostics: S7-1200 integrated HTTP/HTTPS web server allows plant maintenance staff to view diagnostics via standard web browsers without TIA Portal"
      ],
      "note": "Before downloading new code to a running production PLC, always perform an 'Online/Offline Comparison' (Ctrl+Alt+C)! This comparison highlights exact network differences between your laptop project and the running CPU, preventing accidental overwriting of recent field modifications made by night-shift technicians."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/12-fault-diagnostics/PLC___Slide__009.jpeg",
      "caption": "S7-1200 signal module with its terminal blocks and the status LEDs on the front"
    }
  ],
  "quiz": [
    {
      "q": "What does a red exclamation mark badge on an S7-1200 module icon in the TIA Portal hardware tree signify?",
      "options": [
        "The module is operating normally",
        "A hardware or communication fault has occurred on that specific module (e.g. wire break, missing 24V supply)",
        "A software update is recommended",
        "The module is in simulation mode"
      ],
      "answer": 1,
      "explain": "TIA Portal overlays diagnostic status icons directly on hardware topologies, allowing instant identification of faulted channels."
    }
  ],
  "narration": {
    "vi": "TIA Portal tích hợp bộ công cụ chẩn đoán rất mạnh giúp bạn tìm lỗi nhanh mà không cần thiết bị đo ngoài. Bạn có thể xem trạng thái online của CPU, kiểm tra lỗi module, đọc buffer sự kiện, và giám sát tín hiệu I/O ngay trong phần mềm. Các công cụ này hoạt động kể cả khi chương trình đang chạy, nên rất phù hợp để xử lý sự cố trong sản xuất mà không cần dừng máy.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Status LEDs on the CPU",
      "points": [
        "STOP/RUN: solid yellow in STOP, solid green in RUN",
        "STOP/RUN flashes yellow and green during startup, self-test or firmware update",
        "ERROR flashes red on an error; solid red means defective hardware",
        "MAINT is lit yellow when maintenance is requested",
        "Link (green) and Rx/Tx (yellow) show the state of the PROFINET port"
      ],
      "explain": "The LEDs are the diagnostic tool that is always available: they need no computer, no cable and no password. Reading them correctly narrows a problem down in seconds, to a CPU that is in STOP, a hardware defect or a network cable that is not connected. Only after that is it worth connecting the programming device.",
      "figure": {
        "src": "/images/slides/01-programmable-control/PLC_Slide_1__017.jpeg",
        "caption": "Close-up of S7-1200 RUN/STOP, ERROR, and MAINT diagnostic LEDs alongside PROFINET LINK and Rx/Tx indicators"
      }
    },
    {
      "kind": "concept",
      "title": "Status LEDs on the Signal Modules",
      "points": [
        "DIAG green: the module is configured and operating without error",
        "DIAG flashing green: not configured, or an update is in progress",
        "DIAG flashing red: an error, or the field-side supply is missing",
        "Each digital channel has an LED that shows its state",
        "Analog channel LED: green = configured and active, red = error on the channel"
      ],
      "explain": "The module LEDs divide the fault picture further. A module that flashes green has no configuration, which points to a mismatch between project and hardware. A module that flashes red while its neighbours are green usually lacks its 24 V field supply. A channel LED that does not follow its sensor points to the wiring, before the program is even considered.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__009.jpeg",
        "caption": "S7-1200 signal module with its terminal blocks and the status LEDs on the front"
      }
    },
    {
      "kind": "concept",
      "title": "Going Online with the CPU",
      "points": [
        "An online connection is needed to load programs and to test them",
        "Online, the operating mode of the CPU can be displayed and changed",
        "Offline and online blocks can be compared and synchronised",
        "Each module shows a status icon: a green tick when in order, red on a fault",
        "Orange title bars indicate that the connection is online"
      ],
      "explain": "Going online turns the project into a live view of the controller. The status icons in the project tree lead directly to the module that reports a problem, so there is no need to search. The comparison of offline and online blocks answers a question that must be settled before any change: is the project on the computer the one that is running in the machine?",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__004.png",
        "caption": "TIA Portal with the Go online button and the entry Online & diagnostics marked"
      }
    },
    {
      "kind": "concept",
      "title": "Online & Diagnostics: Address, Clock and Factory Reset",
      "points": [
        "The IP address of the online CPU can be displayed and assigned",
        "The date and time of day of the CPU can be displayed and set",
        "A reset to factory settings is found under Functions",
        "Conditions for the reset: no memory card inserted, CPU online and in STOP"
      ],
      "explain": "These functions act on the device itself, not on the project. Assigning the IP address is the first step with a new CPU, because without a matching address no download is possible. The factory reset is the last resort for a CPU in an unknown state. It erases the program and the address, so make sure that the project is available before it is used.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__005.png",
        "caption": "Assign IP address dialog with the MAC address, IP address and subnet mask of the CPU"
      }
    },
    {
      "kind": "concept",
      "title": "The Memory Card as a Program Card",
      "points": [
        "In the project view, open Card Reader/USB memory and select the memory card",
        "In its properties, set the card type to Program",
        "A program card holds the project; the CPU runs the program from the card",
        "Insert or remove the card only when the CPU is switched off"
      ],
      "explain": "A SIMATIC memory card is not an ordinary storage card: formatting it with the tools of the computer makes it unusable for the CPU. As a program card it carries a tested program to a machine without a programming device, which is convenient for series machines and for service. Remember that a factory reset requires the card to be removed first.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__016.png",
        "caption": "SIMATIC memory card, 12 MB, order number 6ES7954-8LE01-0AA0"
      }
    },
    {
      "kind": "diagram",
      "title": "Where to Find the Factory Reset",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__002.png",
        "caption": "Online & diagnostics: Functions, Reset to factory settings and the Reset button, numbered 1 to 3"
      },
      "explain": "After going online, open Online & diagnostics. Under Functions (1) select Reset to factory settings (2), choose whether the IP address is to be kept or deleted, and click Reset (3). If the CPU is in RUN, it is set to STOP after a confirmation."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
