import { TopicContent } from '@/types/content';

export default {
  "slug": "diagnostic-buffer",
  "title": "Reading the Diagnostic Buffer",
  "durationMinutes": 7,
  "summary": "The Diagnostic Buffer is the definitive forensic authority inside every SIMATIC CPU.",
  "body": [
    {
      "heading": "Reading the Diagnostic Buffer",
      "text": "The Diagnostic Buffer is the definitive forensic authority inside every SIMATIC CPU. It is a non-volatile, circular event memory buffer that continuously logs significant operating system and hardware events in chronological order with microsecond timestamps synchronized to the CPU real-time clock. Events recorded include: CPU operating mode transitions (STOP to RUN, RUN to STOP), hardware component failures (broken sensor wire, missing expansion module, power supply dropout), PROFINET network node disconnections, and software programming errors (division by zero, array index out of bounds, memory address area length errors, cycle execution time exceeded). To access it in TIA Portal, select the CPU in the Project Tree and click 'Online & Diagnostics' -> 'Diagnostic Buffer'. Each entry displays an event number, precise timestamp, clear-text description, and a 'Help on event' button explaining the probable root cause and recommended corrective action. Crucially, the diagnostic buffer records the exact Organization Block, Function, and Network number where a runtime software exception occurred, allowing engineers to jump directly to the faulty line of code.",
      "keyPoints": [
        "Non-Volatile Event Memory: Retains the last 50 to 500 system events (depending on CPU model) across complete power interruptions",
        "Detailed Event Anatomy: Event ID, Date & Timestamp (synchronized via RTC/NTP), Operating Mode, Clear-Text Event Description, and Block Call Stack",
        "One-Click Fault Navigation: Clicking 'Open in editor' jumps directly to the exact ladder network or SCL line that triggered the runtime exception",
        "Error Organization Blocks: If a programming or hardware fault occurs, the CPU attempts to call a specific error OB (e.g. OB82, OB86, OB122)",
        "Preventing CPU STOP Trips: If the corresponding error OB is present in the CPU, the controller executes the error handler and remains in RUN mode",
        "Fatal Watchdog Trips (OB80): Triggered when cyclic program execution time exceeds the configured cycle monitoring time (default 150 ms)",
        "Exporting Diagnostic Logs: Diagnostic buffer records can be exported directly to text or CSV files for vendor warranty claims and incident reports"
      ],
      "note": "When an S7-1200 CPU trips unexpectedly into STOP mode, do NOT immediately cycle the power supply or press the RUN button! Cycling power can erase secondary temporary fault markers. Always connect with TIA Portal first and inspect the Diagnostic Buffer to read the exact timestamped cause of the trip."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/12-fault-diagnostics/PLC___Slide__008.jpeg",
      "caption": "Go online dialog listing the accessible device with its address before the connection is made"
    }
  ],
  "quiz": [
    {
      "q": "How is event information organized inside the CPU Diagnostic Buffer?",
      "options": [
        "Chronologically with precise millisecond timestamps, operating state transitions, and hexadecimal event codes",
        "Alphabetically by tag name",
        "Grouped by ladder rung number",
        "Randomly"
      ],
      "answer": 0,
      "explain": "The diagnostic buffer is a ring buffer recording system events, OB executions, wire breaks, and power losses in strict chronological sequence.",
      "figure": {
        "src": "/images/slides/02-s7-1200-tia-portal/PLC___Slide__022.png",
        "caption": "TIA Portal Online & Diagnostics view showing the numbered CPU event log"
      }
    }
  ],
  "narration": {
    "vi": "Diagnostic Buffer là nhật ký sự kiện lưu trong CPU, ghi lại tất cả lỗi và cảnh báo theo thứ tự thời gian. Khi có sự cố, đây là nơi đầu tiên bạn nên xem. Mỗi mục gồm nhãn thời gian, loại sự kiện và mô tả nguyên nhân. Nhờ buffer này bạn biết lỗi xảy ra lúc mấy giờ, lỗi gì, và module nào gây ra — rất quan trọng khi cần phân tích sau sự cố.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "What the Diagnostic Buffer Records",
      "points": [
        "Every diagnostic event of the CPU and its modules creates an entry",
        "Every change of operating state is recorded: power-up, STOP, RUN",
        "Each entry carries the date, the time and a description of the event",
        "The newest entry is at the top of the list",
        "The 50 most recent events are kept; a new one replaces the oldest"
      ],
      "explain": "The diagnostic buffer is the logbook of the controller. Unlike the LEDs, which show only the present state, it shows what happened and in which order. This makes it the main source for faults that have already disappeared, such as a machine that stopped during the night and ran again after it was switched off and on.",
      "figure": {
        "src": "/images/slides/02-s7-1200-tia-portal/PLC___Slide__022.png",
        "caption": "TIA Portal Diagnostics Buffer displaying timestamped CPU mode changes and module I/O fault events newest-first"
      }
    },
    {
      "kind": "concept",
      "title": "Opening and Reading the Buffer",
      "points": [
        "Go online and open Online & diagnostics of the CPU",
        "Select Diagnostics > Diagnostics buffer",
        "Select an entry to display the details of the event",
        "Read from the fault backwards: the entries just below it show what led to it"
      ],
      "explain": "A transition to STOP is rarely a single entry. It is usually preceded by the event that caused it, such as a module that failed or an access to an address that does not exist. Reading the entries around the stop in their order of time turns a list of messages into a sequence of cause and effect.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__008.jpeg",
        "caption": "Go online dialog listing the accessible device with its address before the connection is made"
      }
    },
    {
      "kind": "concept",
      "title": "Time Stamps Need a Correct Clock",
      "points": [
        "Each entry is stamped with the date and time of the CPU clock",
        "The clock is displayed and set under Functions > Set time of day",
        "Take from PG/PC copies the time of the programming device",
        "With a wrong clock, events cannot be matched to what happened in the plant"
      ],
      "explain": "The buffer is most useful when its entries can be compared with other information: the shift report, the alarm list of the HMI, the time a motor tripped. This works only if the clock is right. Setting the time is a small task at commissioning that is easily forgotten and is regretted at the first serious fault.",
      "figure": {
        "src": "/images/slides/12-fault-diagnostics/PLC___Slide__006.png",
        "caption": "Set time of day dialog with the PG/PC time, the module time and the option Take from PG/PC"
      }
    },
    {
      "kind": "concept",
      "title": "From Entry to Cause",
      "points": [
        "An entry names the event; the cause still has to be found",
        "Hardware events name the module concerned",
        "Program errors name the block in which the error occurred",
        "Compare the time of the event with what the machine was doing"
      ],
      "explain": "The buffer points to the place of the fault, not always to the reason. A module that is reported as failed may be without power; a program error in a block is often the result of a wrong value coming from elsewhere. Use the entry to decide where to look next, with the status LEDs, a meter or a watch table.",
      "figure": {
        "src": "/images/diagrams/diagnostic-entry-to-cause.svg",
        "caption": "Tracing a Diagnostic Buffer event entry to its underlying physical power, field-wiring, or block-logic root cause"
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
