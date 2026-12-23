import { TopicContent } from '@/types/content';

export default {
  "slug": "common-instructions",
  "sourceRef": "5.5",
  "title": "Other Common Instructions",
  "durationMinutes": 9,
  "summary": "Beyond elementary contacts, coils, timers, and counters, every PLC manufacturer provides functional instruction blocks for data transfer, arithmetic, comparison, program jumps, and scan termination.",
  "body": [
    {
      "heading": "5.5 Other Common Instructions",
      "text": "Beyond elementary contacts, coils, timers, and counters, every PLC manufacturer provides functional instruction blocks for data transfer, arithmetic, comparison, program jumps, and scan termination. In Mitsubishi GX Works, instructions are enclosed in horizontal bracketed boxes: [MOV D10 D20] transfers the 16-bit contents of register D10 to D20; arithmetic operations appear as [+ D0 D2 D4] (adds D0 + D2 and writes the sum to D4); comparisons appear as inline contact blocks: [= D0 K100] conducts power flow when D0 equals 100. In Omron CX-Programmer, instructions use three-letter mnemonics with operands: MOV(021) 10 D100 copies channel 10 to data memory D100; CMP(020) compares two values and sets dedicated internal comparison flags (P_GT, P_EQ, P_LT). Both Japanese platforms implement Master Control Relay zones (Mitsubishi [MC N0 M100] / [MCR N0]; Omron MILH / MILR) to conditionally de-energize entire sections of ladder code. Crucially, both Mitsubishi and Omron require a mandatory END instruction at the termination of the ladder logic; without an END instruction, the CPU scan cannot return, triggering an immediate execution watchdog fault.",
      "keyPoints": [
        "Data Transfer (MOVE): Siemens MOVE ≡ Mitsubishi [MOV D0 D10] ≡ Omron MOV(021) D0 D10",
        "Inline Mathematical Blocks: Mitsubishi [+ D0 D2 D4] adds operands; Omron utilizes ADD(030) with carry flag management",
        "Master Control Relay (MC/MCR): De-energizes an entire block of ladder rungs without evaluating individual contact conditions",
        "Conditional Program Jumps: Mitsubishi [CJ P1] skips rungs directly to label P1; Omron JMP(004) / JME(005) skips networks to minimize scan time",
        "Subroutine Execution: Mitsubishi [CALL P10] -> [SRET] ≡ Omron SBS(091) -> SBN(092) -> RET(093); modularizes repetitive routines",
        "Mandatory END Instruction: Mitsubishi [FEND] / [END] and Omron END(001) must terminate the ladder program; missing END trips watchdog error",
        "Pulse Execution Prefix: In Mitsubishi, prefixing an instruction with 'P' (e.g. [MOVP D0 D10]) causes it to execute strictly on a rising edge"
      ],
      "note": "Never omit the END instruction when writing ladder logic for Mitsubishi or Omron controllers! Unlike Siemens TIA Portal where the cyclic scan boundary is managed transparently by the operating system, a missing END statement in GX Works will trigger an immediate CPU execution fault (error code 6400)."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/06-other-plc-brands/06-oth_carved_041.png",
      "caption": "LAD example: network 1 with contacts and a coil, network 2 with move and swap boxes"
    }
  ],
  "quiz": [
    {
      "q": "What is the function of a Master Control Relay (MC / MCR) zone in PLC programming?",
      "options": [
        "To de-energize and inhibit an entire block of rungs simultaneously when a master condition is FALSE",
        "To measure CPU temperature",
        "To communicate with SCADA",
        "To reset the timer prescaler"
      ],
      "answer": 0,
      "explain": "MCR zones permit a single master contact to disable all non-retentive coils inside the zone, functioning as an operational sub-master."
    }
  ],
  "narration": {
    "vi": "Dù mỗi hãng có ngôn ngữ riêng, các lệnh cốt lõi đều tương đương nhau. MOV chuyển dữ liệu từ nguồn sang đích. ADD và SUB thực hiện cộng và trừ số nguyên. CMP so sánh hai giá trị và đặt cờ trạng thái. JUMP nhảy đến một nhãn trong chương trình, thường dùng để bỏ qua khối lệnh khi điều kiện không thỏa. Khi chuyển từ hãng này sang hãng khác, hãy lập bảng đối chiếu lệnh để tránh nhầm lẫn.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Instruction Groups Found on Every PLC",
      "points": [
        "Bit logic, timers and counters",
        "Math: add, subtract, multiply and divide; copying of data",
        "Shift and rotate of registers",
        "Program control: loops and interrupts",
        "High-speed counters for reading an encoder"
      ],
      "explain": "The instruction set of any PLC can be sorted into these few groups. When facing an unfamiliar controller, do not try to learn every instruction; find the counterpart of each instruction you already use. The manufacturers differ in names and in the order of operands far more than in what the instructions actually do.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_041.png",
        "caption": "LAD example: network 1 with contacts and a coil, network 2 with move and swap boxes"
      }
    },
    {
      "kind": "concept",
      "title": "Data Transfer with MOV",
      "points": [
        "MOV copies a value from a source to a destination; the source is unchanged",
        "Siemens: MOVE box with the parameters IN and OUT1",
        "Mitsubishi: MOV K100 D0 writes the constant 100 to data register D0",
        "Omron: MOV(021) with a source word and a destination word"
      ],
      "explain": "The move instruction is the workhorse of data handling on every brand: it loads presets, saves measured values and initialises registers. Only the notation changes. Siemens draws a box with named parameters, while Mitsubishi and Omron write the instruction followed by its operands, with the source first and the destination second.",
      "figure": {
        "src": "/images/diagrams/cross-brand-mov-comparison.svg",
        "caption": "Side-by-side comparison of Siemens MOVE, Mitsubishi [MOV K100 D0], and Omron MOV(021) data copy instructions"
      }
    },
    {
      "kind": "concept",
      "title": "Master Control: Switching Off a Block of Rungs",
      "points": [
        "A master control zone encloses a group of rungs",
        "Mitsubishi: MC opens the zone and MCR closes it",
        "Omron provides the same function with IL and ILC",
        "When the master condition is false, the outputs in the zone are de-energised"
      ],
      "explain": "A master control zone works like the main contactor of a relay panel: one condition releases or blocks a whole section of the program. It saves repeating the same enabling contact in every rung of that section. Typical uses are disabling a machine section in manual mode and switching off a group of outputs after a fault.",
      "figure": {
        "src": "/images/diagrams/master-control-zone-mcr.svg",
        "caption": "Enclosing a group of ladder rungs inside a Mitsubishi MC/MCR or Omron IL/ILC master control zone"
      }
    },
    {
      "kind": "concept",
      "title": "Jumps and the End of the Scan",
      "points": [
        "A jump skips a group of rungs while its condition is true",
        "Mitsubishi: CJ jumps to a pointer; Omron: JMP and JME mark the skipped block",
        "Siemens S7-1200: JMP jumps to a LABEL in the same block",
        "END closes the program; on Mitsubishi, FEND ends the main routine"
      ],
      "explain": "Jumps shorten the scan by leaving out code that is not needed at the moment, for example the manual-mode rungs while the machine runs in automatic. They must be used with care: a rung that is skipped is not evaluated, so its outputs keep their last state instead of being switched off.",
      "figure": {
        "src": "/images/diagrams/mov-mcr-jump-rungs.svg",
        "caption": "Skipping inactive program sections with conditional CJ / JMP pointers and closing the cyclic scan with END"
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
