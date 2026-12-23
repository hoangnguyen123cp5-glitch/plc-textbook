import { TopicContent } from '@/types/content';

export default {
  "slug": "s7-300-instructions",
  "sourceRef": "8.2",
  "title": "S7-300 Instruction Set",
  "durationMinutes": 12,
  "summary": "While the S7-300 supports Ladder Diagram (LAD) and Function Block Diagram (FBD), a vast proportion of legacy European machinery was programmed in Statement List (STL / AWL in German).",
  "body": [
    {
      "heading": "8.2 S7-300 Instruction Set",
      "text": "While the S7-300 supports Ladder Diagram (LAD) and Function Block Diagram (FBD), a vast proportion of legacy European machinery was programmed in Statement List (STL / AWL in German). STL is a low-level, machine-oriented language that operates on two 32-bit hardware data registers known as Accumulator 1 (ACCU1) and Accumulator 2 (ACCU2), coordinated by a 9-bit Status Word register. The fundamental data transfer sequence is Load and Transfer: 'L MW10' pushes the old content of ACCU1 into ACCU2 and loads the value of MW10 into ACCU1; 'T MW12' copies the content of ACCU1 into memory word MW12 without disturbing ACCU1. Binary logic operations evaluate into the Result of Logic Operation (RLO) bit of the Status Word: 'A I0.0' evaluates Boolean AND; 'AN I0.1' evaluates AND-NOT; 'O I0.2' evaluates Boolean OR; and '= Q0.0' assigns the evaluated RLO to the output. Mathematical instructions operate directly between accumulators: '+I' adds the 16-bit integer in ACCU2 to ACCU1 and stores the result in ACCU1. Program flow is controlled via unconditional jumps ('JU Target') or conditional jumps ('JC Target', executed only if RLO=1).",
      "keyPoints": [
        "Accumulator Architecture: ACCU1 (primary working register) and ACCU2 (secondary operand register) execute 16-bit and 32-bit arithmetic",
        "Load and Transfer Syntax: 'L [address]' loads value into ACCU1 (shifts old ACCU1 into ACCU2); 'T [address]' transfers ACCU1 to destination memory",
        "Status Word Bits: RLO (Result of Logic Operation), STA (Status of evaluated bit), OR (Or logic memory), OS (Overflow Stored), OV (Overflow)",
        "Boolean Mnemonics: A (AND), AN (AND-NOT), O (OR), ON (OR-NOT), X (XOR), = (Assign), S (Set), R (Reset)",
        "Arithmetic Mnemonics: +I (Add Int), -I (Subtract Int), *I (Multiply Int), /I (Divide Int); for floating point: +R, -R, *R, /R",
        "Conditional Flow Control: JC (Jump if RLO=1), JCN (Jump if RLO=0), JU (Jump Unconditional); jumps skip intermediate STL instructions",
        "Pointer Indirect Addressing: Address Registers (AR1, AR2) and pointer constants (e.g. P#DBX10.0) allow dynamic runtime memory indexing"
      ],
      "note": "When troubleshooting STL logic online, always monitor the RLO column! A rung in STL does not display colored power flow lines; instead, STEP 7 displays the instantaneous binary state of the evaluated contact (STA column) and the resulting running logic state (RLO column)."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/13-s7-300/PLC___Slide__010.png",
      "caption": "Time base coding of a timer: 00 = 10 ms, 01 = 100 ms, 10 = 1 s, 11 = 10 s"
    }
  ],
  "quiz": [
    {
      "q": "In S7-300 Statement List (STL / AWL), what CPU registers hold numerical values for arithmetic operations?",
      "options": [
        "ACCU1 and ACCU2 (32-bit Accumulators)",
        "The Graphic Card Framebuffer",
        "The PROFINET PHY Chip",
        "The Flash Memory Card"
      ],
      "answer": 0,
      "explain": "S7-300 CPUs utilize two 32-bit accumulators (ACCU1 and ACCU2) with load (L) and transfer (T) operations for numerical manipulation.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_028.png",
        "caption": "SIMATIC S7-300 modular CPU and multi-rack I/O hardware architecture"
      }
    }
  ],
  "narration": {
    "vi": "S7-300 dùng ngôn ngữ STL — còn gọi là AWL trong tiếng Đức — gần giống ngôn ngữ assembly. Thanh ghi trung tâm là ACCU, dùng để chứa kết quả tính toán tạm thời. Lệnh L nạp giá trị vào ACCU, lệnh T chuyển ACCU ra vùng nhớ đích. Cú pháp tường minh, hiệu quả cao, nhưng đòi hỏi người lập trình hiểu rõ kiến trúc CPU hơn so với Ladder hay FBD.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Three Languages: STL, LAD and FBD",
      "points": [
        "Statement list (STL): each line holds one instruction and its operand",
        "Ladder logic (LAD): graphical, in the style of a relay circuit",
        "Function block diagram (FBD): graphical, in the style of logic gates",
        "A large share of existing S7-300 programs is written in STL"
      ],
      "explain": "On the S7-300, STL is the most powerful of the three: everything can be written in it, and some programs cannot be displayed in LAD or FBD at all. For anyone who maintains or migrates older machines, a reading knowledge of STL is therefore essential, although new programs are normally written in LAD, FBD or SCL.",
      "figure": {
        "src": "/images/diagrams/s7-300-stl-lad-fbd-compare.svg",
        "caption": "Equivalent motor interlock logic expressed in S7-300 Statement List (STL), Ladder Logic (LAD), and Function Block Diagram (FBD)"
      }
    },
    {
      "kind": "concept",
      "title": "The Status Word",
      "points": [
        "The CPU records the state of each operation in a 16-bit status word",
        "Nine of its bits are used",
        "RLO: the result of the logic operation just executed",
        "STA: the state of the bit addressed by the instruction",
        "OV and OS report an overflow; CC0 and CC1 code the result of an operation"
      ],
      "explain": "The status word is the working memory of the logic. Each instruction of a rung combines its operand with the RLO, and an assignment finally writes the RLO to the output. Seeing how the RLO develops line by line is the key to reading STL, and the STL monitor displays exactly these bits next to each statement.",
      "figure": {
        "src": "/images/diagrams/s7-300-stl-status-accu.svg",
        "caption": "Bit layout of the 16-bit S7-300 Status Word highlighting RLO, STA, OR, /FC, OV, OS, CC0, and CC1"
      }
    },
    {
      "kind": "concept",
      "title": "Accumulators: How STL Calculates",
      "points": [
        "L loads a value into ACCU1; the previous content moves to ACCU2",
        "A math instruction such as +I combines ACCU2 and ACCU1",
        "The result is left in ACCU1",
        "T transfers the content of ACCU1 to an address",
        "Example: L MW100, L MW102, +I, T MW104"
      ],
      "explain": "Numbers are processed in two 32-bit registers, the accumulators, in the manner of a pocket calculator with a stack. A LAD box such as ADD_I performs the same steps, hidden behind its inputs and outputs. Knowing the sequence of load, operate and transfer explains what the boxes do and makes it possible to read STL in existing programs.",
      "figure": {
        "src": "/images/diagrams/s7-300-accu1-accu2-stack.svg",
        "caption": "Step-by-step trace of L MW100, L MW102, +I, and T MW104 across the 32-bit ACCU1 and ACCU2 registers"
      }
    },
    {
      "kind": "concept",
      "title": "Math, Compare and Conversion",
      "points": [
        "ADD_I, SUB_I, MUL_I, DIV_I work on 16-bit integers; the _DI versions on 32 bits",
        "EQ_I and NE_I compare two integers for equal and not equal",
        "BCD_I converts a three-digit BCD number, range +/-999, to an integer",
        "INV_I inverts every bit of a 16-bit integer",
        "MOVE copies a value; SHR_I and SHL_W shift a word by N bits"
      ],
      "explain": "The instruction names follow a pattern: the operation, an underscore and the data type. I stands for a 16-bit integer, DI for a 32-bit integer and R for a real number. The S7-1200 has the same operations, but there the data type is selected on the box instead of being part of the name.",
      "figure": {
        "src": "/images/diagrams/s7-300-math-bcd-shift-boxes.svg",
        "caption": "Type-suffixed S7-300 arithmetic (_I, _DI, _R), integer comparison, BCD_I conversion, and word-shift instruction blocks"
      }
    },
    {
      "kind": "concept",
      "title": "Timers, Counters and Jumps",
      "points": [
        "Five timer types; the delay is the time base multiplied by PV, with PV 0 to 999",
        "Up to 256 counters, C0 to C255",
        "Counter inputs: CU and CD count, S loads the preset value PV, R clears the count",
        "Counter outputs: Q, the count CV as an integer, and CV_BCD",
        "JMP jumps to a label if RLO = 1; JMPN jumps if RLO = 0"
      ],
      "explain": "Timers and counters on the S7-300 are numbered resources of the CPU, not blocks with their own data as on the S7-1200. Their number is limited, and the same timer number must not be used in two places. This is checked when programs are converted to a newer controller, where each timer and counter receives its own instance data.",
      "figure": {
        "src": "/images/slides/13-s7-300/PLC___Slide__010.png",
        "caption": "Time base coding of a timer: 00 = 10 ms, 01 = 100 ms, 10 = 1 s, 11 = 10 s"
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
