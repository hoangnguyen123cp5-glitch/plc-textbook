import { TopicContent } from '@/types/content';

export default {
  "slug": "interrupt-instructions",
  "sourceRef": "3.3",
  "title": "Interrupt-Handling Instructions",
  "durationMinutes": 12,
  "summary": "Standard cyclic execution in OB1 is governed by the scan cycle time (typically 2 ms to 15 ms).",
  "body": [
    {
      "heading": "3.3 Interrupt-Handling Instructions",
      "text": "Standard cyclic execution in OB1 is governed by the scan cycle time (typically 2 ms to 15 ms). However, high-speed industrial events—such as optical print-mark registration, emergency crash detection, and high-precision closed-loop PID control—cannot tolerate cyclic scan jitter. Siemens S7-1200 controllers solve this through an asynchronous interrupt architecture that preempts OB1 to execute specialized Organization Blocks immediately. Three major classes of interrupts exist: (1) Hardware Interrupts (OB40–OB47): Configured in digital input properties to trigger within microseconds upon a rising edge, falling edge, or both edges on high-speed input pins (%I0.0–%I0.3). (2) Cyclic Interrupts (OB30–OB38): Scheduled by high-precision internal hardware timers to execute at deterministic periodic intervals (e.g. every 10.0 ms), providing the jitter-free timebase required for PID control. (3) Diagnostic and Error Interrupts: OB82 (Diagnostic Interrupt, triggered by wire breaks or short circuits on analog/digital modules), OB86 (Rack/Station Failure, triggered by loss of a PROFINET node), and OB80 (Time Error, triggered if OB1 scan exceeds the watchdog timeout). Without error OBs in the project, field faults force the CPU into STOP mode.",
      "keyPoints": [
        "Preemptive Execution Architecture: An interrupt immediately pauses OB1 user code execution, executes the interrupt OB to completion, and resumes OB1 seamlessly",
        "Hardware Interrupts (OB40–OB47): Triggered by digital input signal transitions; response latency is typically < 50 microseconds; ideal for print mark sensors",
        "Cyclic Interrupts (OB30–OB38): Deterministic execution at microsecond/millisecond intervals (e.g. 10 ms for PID_Compact); unaffected by variations in OB1 cycle time",
        "Diagnostic Interrupt (OB82): Invoked when an expansion module detects an internal hardware fault, wire break, or power supply failure",
        "Module/Station Failure (OB86): Invoked when a remote PROFINET IO device or PROFIBUS slave drops offline, allowing the system to execute safe shutdown routines",
        "Time Error Interrupt (OB80): Invoked when cycle time exceeds configured watchdog limit (default 150 ms) or when cyclic interrupts overlap",
        "ATTACH and DETACH Instructions: Programmatically bind or unbind hardware interrupt events to specific OBs during machine mode transitions"
      ],
      "note": "To prevent minor field sensor wire breaks from shutting down an entire multi-million dollar plant, always insert empty or diagnostic OB82 and OB86 blocks into your TIA Portal project! If these error OBs are present in the CPU, the controller logs the fault and stays in RUN mode instead of immediately tripping into catastrophic STOP."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/08-advanced-instructions/PLC___Slide__021.jpeg",
      "caption": "ATTACH and DETACH instruction boxes with the parameters OB_NR, EVENT, ADD and RET_VAL"
    }
  ],
  "quiz": [
    {
      "q": "Why are Hardware Edge Interrupts (OB40) essential for high-speed part rejection sensors on bottling lines?",
      "options": [
        "OB40 immediately preempts OB1 to respond within microseconds, bypassing the delay of the normal cyclic scan",
        "OB40 uses less electrical energy",
        "OB40 increases memory capacity",
        "OB40 operates without sensors"
      ],
      "answer": 0,
      "explain": "Hardware interrupts trigger instantly on electrical signal edges, ensuring zero-latency response for high-speed sorting mechanisms."
    }
  ],
  "narration": {
    "vi": "Ngắt cho phép CPU tạm dừng OB1 để xử lý sự kiện khẩn cấp ngay lập tức. Ngắt thời gian dùng OB30 đến OB38, mỗi OB được gọi theo chu kỳ cố định bất kể vòng quét chính. Ví dụ OB35 mặc định gọi mỗi một trăm mili giây, dùng cho điều khiển PID. Ngắt phần cứng OB40 được kích khi có cạnh tín hiệu tại đầu vào ngắt chỉ định. Dùng ngắt khi cần phản hồi tức thời mà vòng quét thông thường không đáp ứng được yêu cầu thời gian.",
    "durationSec": 32,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Events That Cannot Wait for the Scan",
      "points": [
        "The cyclic program reacts to an input only once per scan",
        "An interrupt OB preempts the cyclic program as soon as its event occurs",
        "Hardware interrupts are triggered by an input edge or a high-speed counter event",
        "On the S7-1200, hardware interrupt OBs are numbered from OB40",
        "After the interrupt OB has finished, the cyclic program continues where it stopped"
      ],
      "explain": "Most signals in a machine change slowly compared with the scan, and the cyclic program handles them well. A few do not: a reject sensor on a fast line or a position mark on a moving web must be answered within a fraction of a millisecond. An interrupt gives such an event its own small program that runs at once, independent of the scan time.",
      "figure": {
        "src": "/images/diagrams/hardware-interrupt-preemption.svg",
        "caption": "Hardware interrupt OB40 immediately preempting cyclic OB1 execution upon a rising input edge or HSC event"
      }
    },
    {
      "kind": "concept",
      "title": "ATTACH and DETACH: Linking an Event to an OB",
      "points": [
        "ATTACH enables the execution of an interrupt OB for a hardware interrupt event",
        "DETACH disables the execution of the OB for that event",
        "OB_NR names the hardware interrupt OB; EVENT names the event",
        "The event must be enabled in the device configuration of the input or counter",
        "ADD = 0 replaces earlier attachments of the OB; ADD = 1 adds the event to them"
      ],
      "explain": "The link between an event and its OB is first made in the device configuration. ATTACH and DETACH allow the program to change that link while the CPU runs. This is useful when a machine has operating modes: the same sensor edge can start one routine during production and a different one, or none at all, during setup.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__021.jpeg",
        "caption": "ATTACH and DETACH instruction boxes with the parameters OB_NR, EVENT, ADD and RET_VAL"
      }
    },
    {
      "kind": "concept",
      "title": "Time-Delay Interrupts: SRT_DINT and CAN_DINT",
      "points": [
        "A time-delay interrupt is a one-time event that occurs after a set delay",
        "SRT_DINT starts the delay; when it has elapsed, the assigned OB is executed",
        "DTIME sets the delay, from 1 to 60000 ms",
        "CAN_DINT cancels a delay that has been started; the OB is then not executed",
        "Longer delays are built with a counter inside the time-delay OB"
      ],
      "explain": "A timer in the cyclic program is only evaluated once per scan, so its accuracy is no better than the scan time. A time-delay interrupt is executed when the delay expires, whatever the cyclic program is doing at that moment. It is the right tool when an action must follow an event after an exact time, such as ejecting a part a fixed time after it was detected.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__019.jpeg",
        "caption": "SRT_DINT box with OB_NR, DTIME and SIGN, and CAN_DINT box with OB_NR"
      }
    },
    {
      "kind": "concept",
      "title": "DIS_AIRT and EN_AIRT: Protecting a Critical Section",
      "points": [
        "DIS_AIRT delays the processing of new interrupt events",
        "EN_AIRT enables the processing of the events that were delayed",
        "DIS_AIRT can be executed more than once in an OB",
        "Each DIS_AIRT must be matched by an EN_AIRT"
      ],
      "explain": "An interrupt can occur between any two instructions of the cyclic program. If both the cyclic program and an interrupt OB work on the same data, the cyclic program may be interrupted when the data is only half updated. Enclosing those few instructions between DIS_AIRT and EN_AIRT keeps them together. Keep the section short, because every interrupt waits until it ends.",
      "figure": {
        "src": "/images/diagrams/critical-section-dis-en-airt.svg",
        "caption": "Queueing asynchronous interrupt OBs across a critical multi-tag update with matched DIS_AIRT and EN_AIRT calls"
      }
    },
    {
      "kind": "concept",
      "title": "RE_TRIGR: Restarting the Scan-Cycle Watchdog",
      "points": [
        "The CPU monitors the scan time and reports an error if the maximum is exceeded",
        "RE_TRIGR restarts this monitoring time during a scan",
        "The permitted time is extended by one maximum cycle time from that moment",
        "It is effective only in the program cycle: OB1 and the blocks it calls",
        "In a startup, interrupt or error OB, ENO is FALSE and the time is not restarted"
      ],
      "explain": "The watchdog protects the machine against a program that hangs, for example in an endless loop. Occasionally a scan is legitimately long, such as when a large data area is processed once. RE_TRIGR tells the CPU that the program is still alive. Use it sparingly: a program that needs it in every scan has a design problem, not a watchdog problem.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__020.png",
        "caption": "RE_TRIGR instruction box with EN and ENO"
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
