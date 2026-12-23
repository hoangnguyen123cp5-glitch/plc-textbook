import { TopicContent } from '@/types/content';

export default {
  "slug": "time-instructions",
  "sourceRef": "3.1",
  "title": "Time-Handling Instructions",
  "durationMinutes": 14,
  "summary": "Precision time tracking and calendar-based automation are fundamental requirements across food & beverage, pharmaceutical, and batch processing industries.",
  "body": [
    {
      "heading": "3.1 Time-Handling Instructions",
      "text": "Precision time tracking and calendar-based automation are fundamental requirements across food & beverage, pharmaceutical, and batch processing industries. The S7-1200 provides dedicated instructions for measuring high-speed operational durations and computing calendar differences. The TIME_TCK (Time Tick) instruction reads the internal CPU system timer: an unsigned 32-bit millisecond counter that increments continuously from 0 to 2,147,483,647 ms, allowing microsecond-accurate benchmark timing of machine cycles by evaluating: Elapsed_Time = End_Tick - Start_Tick. For calendar dates and times, TIA Portal provides temporal arithmetic functions operating on the DTL (Date and Time Long) and TIME data types: T_ADD adds a duration (TIME) to a timestamp (DTL); T_SUB subtracts a duration from a timestamp or computes the difference between two timestamps; and T_DIFF calculates the exact time difference (in TIME format) between two DTL dates. Furthermore, Time-of-Day Interrupts (OB10) can be configured in CPU properties to trigger cyclic or one-shot program execution at exact calendar dates and times (e.g. running an automated clean-in-place CIP sequence every Sunday at 02:00:00).",
      "keyPoints": [
        "TIME_TCK Instruction: Reads the continuous internal millisecond clock; wraps around after ~24.8 days; ideal for calculating machine cycle execution time",
        "T_ADD Block: Adds a time interval (TIME) to a calendar date/time (DTL) yielding a future DTL timestamp",
        "T_SUB Block: Subtracts a time interval from a DTL timestamp, or subtracts two DTL timestamps yielding the elapsed interval as a TIME value",
        "T_DIFF Block: Computes the precise temporal duration between two DTL calendar dates; output is formatted in TIME (milliseconds)",
        "Time-of-Day Organization Block (OB10): Operating system interrupt invoked automatically at a configured calendar time; supports Daily, Weekly, or Monthly repetition",
        "SET_TINT and ACT_TINT Instructions: Dynamically configure and activate time-of-day interrupt parameters directly from runtime PLC ladder code",
        "Equipment Runtime Tracking: Measure pump and compressor operating hours by accumulating running seconds into retentive double-word registers"
      ],
      "note": "When using TIME_TCK to benchmark execution durations, always account for counter rollover! Because the 32-bit counter rolls over from +2,147,483,647 to 0, compute elapsed time using unsigned modular subtraction to avoid negative duration errors."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/08-advanced-instructions/PLC___Slide__009.png",
      "caption": "Extended pulse timer S_PEXT as a LAD box and as an FBD box, with S, TV, R, Q, BI and BCD"
    }
  ],
  "quiz": [
    {
      "q": "Which organization block executes automatically at a specific scheduled time of day (e.g. daily at 02:00)?",
      "options": [
        "OB1 (Main Cycle)",
        "OB10 (Time-of-Day Interrupt)",
        "OB82 (Diagnostic Interrupt)",
        "OB100 (Startup)"
      ],
      "answer": 1,
      "explain": "OB10 is a Time-of-Day interrupt configured to execute periodically at exact calendar dates or daily scheduled timestamps."
    }
  ],
  "narration": {
    "vi": "Trong mục này, chúng ta học các lệnh xử lý thời gian nâng cao. RD_SYS_T đọc thời gian hệ thống hiện tại kiểu DTL. T_ADD cộng thêm một khoảng thời gian TIME vào giá trị DTL, hữu ích khi cần tính thời điểm hết hạn. T_DIFF tính khoảng cách giữa hai mốc thời gian DTL và trả về kiểu TIME. Kết hợp ba lệnh này, bạn có thể xây dựng lịch vận hành tự động theo ngày giờ thực mà không cần thêm module đồng hồ ngoài.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "S5 Timers: Five Types, One Time Word",
      "points": [
        "A timer creates a delay between an input signal and an output signal",
        "The S7-300 provides five types: SD, SS, SP, SE and SF",
        "The delay is the preset value PV multiplied by the time base",
        "Time base: 10 ms, 100 ms, 1 s or 10 s; PV: a BCD number from 0 to 999",
        "A timer is addressed as Tx; the same name gives its bit and its current value"
      ],
      "explain": "These timers come from the S5 and S7-300 generation and are still found in a great many running plants, so anyone who maintains or migrates older programs must be able to read them. When a timer is started, PV is loaded into its time word and counted down; the delay has elapsed when the current value reaches zero.",
      "figure": {
        "src": "/images/diagrams/s5-timer-five-types-overview.svg",
        "caption": "The five legacy S7-300 S5 timer behaviors (SP, SE, SD, SS, SF) and BCD preset × time-base architecture"
      }
    },
    {
      "kind": "concept",
      "title": "Writing a Time Value",
      "points": [
        "Direct format: S5T#00h05m20s00ms gives a delay of 5 minutes 20 seconds",
        "Time-base format: W#16#2127 means time base 1 s and PV 127, that is 127 s",
        "The value is loaded with L before the timer instruction",
        "A coarser time base reaches longer delays at a lower resolution"
      ],
      "explain": "The direct S5T# format is what is normally written, and the software chooses the time base. The hexadecimal form shows what is actually stored: one digit for the time base and three BCD digits for the value. With only three digits, the longest delay is 999 times 10 s, and the resolution becomes coarser as the delay grows.",
      "figure": {
        "src": "/images/diagrams/s5time-16bit-word.svg",
        "caption": "Bit-level layout of a 16-bit S5TIME word (S5T# vs W#16#2127) encoding time base and 3-digit BCD preset"
      }
    },
    {
      "kind": "concept",
      "title": "On-Delay Timers: SD and SS",
      "points": [
        "SD starts on the rising edge of the input; its bit is 1 once the delay has elapsed",
        "If the input returns to 0, an SD timer and its bit are cleared at once",
        "SS, the retentive on-delay, keeps timing even if the input returns to 0",
        "An SS timer can only be cleared with a reset signal",
        "Reset: while R is 1, the time value and the timer bit are held at 0"
      ],
      "explain": "SD is the everyday delay: the output follows the input, but late. It suits a start-up warning or the debouncing of a signal. SS remembers that it was triggered, so a short pulse is enough to obtain an output after the delay. Because it does not clear itself, a program that uses SS must always contain a reset for it.",
      "figure": {
        "src": "/images/diagrams/s5-sd-ss-timers-iec.svg",
        "caption": "Standard S5 On-Delay (SD) versus Retentive On-Delay (SS) timing waveforms requiring an explicit Reset (R)"
      }
    },
    {
      "kind": "concept",
      "title": "Pulse and Off-Delay Timers: SP, SE and SF",
      "points": [
        "SP: the bit is 1 during the delay, but only while the input stays 1",
        "SE, the extended pulse: the bit stays 1 for the whole delay, whatever the input",
        "SF, the off-delay: the bit goes to 1 with the input",
        "After the falling edge of the input, an SF timer holds its bit for the delay"
      ],
      "explain": "The three types answer different questions. SP limits how long an output may be on. SE turns a short trigger into a pulse of a defined length. SF keeps something running after its command has gone, such as a fan that runs on after the motor has stopped. Drawing the timing diagram is the reliable way to choose between them.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__009.png",
        "caption": "Extended pulse timer S_PEXT as a LAD box and as an FBD box, with S, TV, R, Q, BI and BCD"
      }
    },
    {
      "kind": "concept",
      "title": "From S5 Timers to IEC Timers and Timed Events",
      "points": [
        "The S7-1200 has no S5 timers; it uses the IEC timers TON, TOF, TP and TONR",
        "Counterparts: SD and TON, SF and TOF, SE and TP",
        "IEC timers use the Time data type, written T#5s, and an instance data block",
        "A time-of-day interrupt OB (OB10) runs a block at a set date and time"
      ],
      "explain": "On the S7-1200 the same tasks are solved with IEC timers, which have no numbered timer addresses and no time base to select. Timers measure durations. When something has to happen at a particular time of day, such as a nightly cleaning cycle, the controller offers a different mechanism: an organisation block that the CPU calls at the configured time.",
      "figure": {
        "src": "/images/diagrams/s5-to-iec-timer-mapping.svg",
        "caption": "Mapping S5 timers to S7-1200 IEC_Timer DB blocks (TON, TOF, TP, TONR) and OB10 Time-of-Day interrupts"
      }
    },
    {
      "kind": "diagram",
      "title": "Example: An On-Delay Timer Started by a Coil",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__019.png",
        "caption": "Three LAD networks: I0.0 starts SD timer T4 with S5T#5S, T4 switches Q8.0, I0.1 resets T4"
      },
      "explain": "Network 1 starts timer T4 when I0.0 becomes 1. Five seconds later the contact T4 in network 2 closes and Q8.0 is switched on. A 1 at I0.1 in network 3 resets the timer. Started in this way, the timer has no BI and BCD outputs, so its current value cannot be read."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
