import { TopicContent } from '@/types/content';

export default {
  "slug": "high-speed-counter",
  "sourceRef": "4.2",
  "title": "S7-1200 High-Speed Counters",
  "durationMinutes": 12,
  "summary": "Standard digital inputs read during the cyclic input scan are limited by the PLC scan cycle time (frequencies above 50–100 Hz are completely aliased and missed).",
  "body": [
    {
      "heading": "4.2 S7-1200 High-Speed Counters",
      "text": "Standard digital inputs read during the cyclic input scan are limited by the PLC scan cycle time (frequencies above 50–100 Hz are completely aliased and missed). To process high-speed signals from encoders and flow meters, the S7-1200 integrates up to 6 dedicated on-board hardware High-Speed Counters (HSC1 through HSC6). These counters operate entirely independent of the CPU scan cycle, accumulating pulses directly into hardware registers at frequencies up to 100 kHz on standard CPU inputs (or up to 200 kHz when using 24VDC/5VDC Signal Boards). In TIA Portal, each HSC is parameterized for its specific operating mode: Single Phase (simple count up/down with external direction input), Two Phase (independent up and down clock inputs), or AB Quadrature (1x, 2x, or 4x mode). In AB Quadrature 4x mode, the hardware increments on both the rising and falling edges of both Channel A and Channel B, effectively quadrupling the encoder's angular resolution (e.g. converting a 1,000 PPR encoder into 4,000 counts per revolution). Current count values are read continuously from assigned memory double-words (%ID1000 for HSC1), while the CTRL_HSC instruction block dynamically updates presets, resets counts, and enables gate controls.",
      "keyPoints": [
        "Independent Hardware Architecture: Operates directly in silicon logic outside the OB1 scan cycle; eliminates pulse loss at high shaft speeds",
        "Frequency Capabilities: On-board inputs support up to 100 kHz (HSC1/HSC2 on CPU 1214C/1215C); 200 kHz supported via Signal Board (SB 1221)",
        "Operating Modes: Single Phase (clock + direction), Two Phase (Clock Up + Clock Down), and A/B Quadrature (1x, 2x, or 4x resolution multiplication)",
        "Quadrature 4x Multiplication: Samples all 4 transitions (rising & falling edges of A and B) per cycle, delivering 4x mechanical resolution",
        "Direct Process Image Reading: Read the instantaneous 32-bit signed count value directly from assigned double-word memory: %ID1000:P",
        "Hardware Comparison Interrupts: HSC hardware compares current count against a reference value in silicon, triggering a hardware interrupt (OB40) within microseconds",
        "CTRL_HSC Function Block: System block used to dynamically write new reference presets, change counting direction, or reset the accumulator"
      ],
      "note": "When using high-speed counter inputs (%I0.0–%I0.5), remember to lower the digital input hardware filter time in CPU properties! The factory default input filter is 6.4 ms (which blocks all frequencies above ~78 Hz). Change the filter time to 0.8 µs to permit 100 kHz pulses to pass into the HSC circuitry."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/09-high-speed-counting/PL___Slide_4_015.jpeg",
      "caption": "HSC properties, Hardware inputs page with the clock, direction and reset inputs"
    }
  ],
  "quiz": [
    {
      "q": "Why cannot standard digital input addresses (%I0.0) be used in ladder logic to count 50 kHz encoder pulses?",
      "options": [
        "Because the normal PLC scan cycle (5–20 ms) is far too slow and will alias/miss virtually 100% of the pulses",
        "Because encoders only output analog signals",
        "Because 50 kHz trips the circuit breaker",
        "Because Ladder logic does not support integers"
      ],
      "answer": 0,
      "explain": "A 50 kHz pulse arrives every 20 microseconds; a 10 ms CPU scan would skip 500 pulses per cycle without dedicated HSC hardware."
    }
  ],
  "narration": {
    "vi": "Trong mục này, chúng ta cấu hình bộ đếm tốc độ cao — HSC — trong TIA Portal. CPU S7-1200 tích hợp sẵn sáu HSC, đếm được tới 100 kHz. Bạn khai báo HSC trong Device Configuration, chọn chế độ đếm và gán chân vào. Instruction CTRL_HSC trong chương trình cho phép reset giá trị đếm, thay giá trị so sánh, hoặc bật tắt HSC ngay khi đang chạy.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Why Normal Counters Are Too Slow",
      "points": [
        "CTU, CTD and CTUD see an input only once per scan",
        "They count correctly only if a pulse lasts longer than one scan cycle",
        "Pulses with a shorter period must be counted with a high-speed counter (HSC)",
        "An HSC counts in the hardware of the CPU, independently of the scan",
        "The on-board inputs of a CPU 1214C count up to 100 kHz"
      ],
      "explain": "An encoder with 1000 pulses per revolution on a shaft turning at 600 revolutions per minute delivers 10000 pulses per second, one every 0.1 ms. A program with a scan time of 10 ms would see about one pulse in a hundred. The high-speed counter solves this by counting in dedicated hardware; the program only reads the result.",
      "figure": {
        "src": "/images/diagrams/software-ctu-vs-hardware-hsc.svg",
        "caption": "Scan-limited software CTU aliasing fast pulses versus dedicated 100 kHz on-chip HSC counting hardware"
      }
    },
    {
      "kind": "concept",
      "title": "Configuring an HSC in the CPU Properties",
      "points": [
        "Select HSC1 under High speed counters and tick Enable",
        "Function: counting or frequency measurement; single phase or two phase",
        "Set the initial values and the reset behaviour",
        "Event configuration: an interrupt when the count equals the reference value",
        "Assign the hardware inputs for clock, direction and reset"
      ],
      "explain": "A high-speed counter is a function of the CPU hardware, so it is switched on in the device configuration and not in the program. The configuration decides which inputs carry the pulses and how they are interpreted. These inputs are then reserved for the counter, and the settings take effect only after the hardware configuration has been downloaded.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_015.jpeg",
        "caption": "HSC properties, Hardware inputs page with the clock, direction and reset inputs"
      }
    },
    {
      "kind": "concept",
      "title": "Reading the Count: Address ID1000",
      "points": [
        "Counting starts as soon as the configured HSC receives pulses",
        "The current count of HSC1 is available at input address %ID1000",
        "It is a double integer (DInt) and can be compared or moved like any value",
        "The address is shown, and can be changed, under I/O addresses"
      ],
      "explain": "No instruction is needed merely to count: the hardware counts, and the program reads the value like an input. This keeps the cyclic program simple. The value read is the count at the moment of the access, so with fast pulses it has already moved on by the time the next network uses it; for an exact reaction use the reference value and an interrupt.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_016.jpeg",
        "caption": "HSC properties, I/O addresses page: input start address 1000, end address 1003"
      }
    },
    {
      "kind": "concept",
      "title": "CTRL_HSC: Changing Counter Values from the Program",
      "points": [
        "HSC: the hardware identifier of the counter to be controlled",
        "DIR with NEW_DIR: set the direction, 1 = count up, -1 = count down",
        "CV with NEW_CV: load a new current value, from which counting continues",
        "RV with NEW_RV: load a new reference value for the interrupt",
        "STATUS: 0 means no error; BUSY: the request is still being processed"
      ],
      "explain": "CTRL_HSC is needed only when the program must change something on a running counter, typically to set it to zero at a reference mark or to load the next target count. Each new value is accepted with a pulse at its request input, so the request bits should be set for one scan only, not permanently.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_011.jpeg",
        "caption": "CTRL_HSC instruction box with the request inputs DIR, CV, RV, PERIOD and their NEW values"
      }
    },
    {
      "kind": "concept",
      "title": "Reacting at an Exact Count",
      "points": [
        "Event: the count equals the reference value",
        "The event calls a hardware interrupt OB, for example OB40",
        "The OB runs at once, without waiting for the cyclic program",
        "Typical actions in the OB: switch an output, load the next reference value"
      ],
      "explain": "This is the combination that makes cutting to length or stopping at a position accurate: the counter detects the target in hardware, and the interrupt reacts within a fraction of a millisecond. A comparison in the cyclic program would react up to one scan time late, and at high speed that delay becomes a visible position error.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_017.jpeg",
        "caption": "Configuring an S7-1200 HSC CV = RV reference-value event in TIA Portal to trigger Hardware Interrupt OB40"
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
