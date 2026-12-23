import { TopicContent } from '@/types/content';

export default {
  "slug": "rotate-shift",
  "sourceRef": "3.3",
  "title": "Rotate and Shift Functions",
  "durationMinutes": 8,
  "summary": "Shift and rotate instructions manipulate the individual bit positions within BYTE, WORD, or DWORD registers.",
  "body": [
    {
      "heading": "3.3 Rotate and Shift Functions",
      "text": "Shift and rotate instructions manipulate the individual bit positions within BYTE, WORD, or DWORD registers. Shift Left (SHL) shifts bits toward the most significant bit (MSB) by n positions, filling evacuated low-order bit positions with binary zeros; each 1-bit left shift effectively multiplies an unsigned integer by 2. Shift Right (SHR) shifts bits toward the least significant bit (LSB) by n positions, filling evacuated high-order bits with zeros; each 1-bit right shift divides an unsigned integer by 2. Rotate Left (ROL) and Rotate Right (ROR) operate as closed circular registers: bits pushed out of one end are looped back into the opposite end without bit loss. In manufacturing, shift registers are widely used for parts tracking along indexed conveyor lines: a binary shift register represents consecutive conveyor pockets. When an inspection camera detects a defective part at Station 1, it shifts a logic '1' into bit 0. As the conveyor advances, an encoder proximity pulse triggers an SHL instruction, moving the defect bit down the register until it reaches the reject pusher station, which fires automatically.",
      "keyPoints": [
        "Shift Left (SHL): Shifts bit pattern left by n positions; vacated low-order bits filled with 0; equivalent to multiplying unsigned values by 2^n",
        "Shift Right (SHR): Shifts bit pattern right by n positions; vacated high-order bits filled with 0; equivalent to integer division by 2^n",
        "Rotate Left (ROL): Circular shift left; bit shifted out of MSB re-enters at LSB position; no bits are destroyed",
        "Rotate Right (ROR): Circular shift right; bit shifted out of LSB re-enters at MSB position",
        "Parts Tracking Shift Register: Each bit represents a mechanical station along a transfer line; clock pulses advance the register synchronously with conveyor motion",
        "Bit Masking Operations: Combining bit shifts with logical AND/OR operations allows engineers to pack and unpack multiple binary flags into single communication words",
        "Byte Swapping (SWAP): Reverses the byte order within a WORD or DWORD to convert between Big-Endian and Little-Endian network telegrams"
      ],
      "note": "Always trigger SHL and SHR instructions using a one-shot rising edge pulse (P_TRIG)! If a shift instruction is energized with a continuous TRUE signal, it will execute on every single PLC scan cycle, shifting all bits to zero within a few milliseconds."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/04-numeric-operations/04-num_carved_006.jpg",
      "caption": "LAD network with two parallel contacts and a coil numbered 1 to 3 in order of execution"
    }
  ],
  "quiz": [
    {
      "q": "What bit instruction is typically used to track parts moving along a multi-station index table or conveyor belt?",
      "options": [
        "SHL / SHR (Shift Left / Right) register bit tracking",
        "DTL real-time clock",
        "SQRT math block",
        "TOF timer"
      ],
      "answer": 0,
      "explain": "Shift registers (SHL/SHR) shift bits synchronously with conveyor index pulses, tracking part inspection results across workstations."
    }
  ],
  "narration": {
    "vi": "Trong mục này ta học lệnh dịch và quay bit. SHL dịch trái, SHR dịch phải — bit tràn ra ngoài sẽ mất và được bù bằng bit không. ROL quay trái, ROR quay phải — bit tràn được đưa vào đầu bên kia thay vì mất đi. Các lệnh này thường dùng để điều khiển đèn LED dạng quét tuần tự hoặc trích xuất các trường bit trong một từ dữ liệu nhận từ thiết bị ngoại vi.",
    "durationSec": 28,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "The Scan Cycle and What Sets the Scan Time",
      "points": [
        "The CPU repeats the program from top to bottom; one pass is one scan",
        "Each scan: read the inputs, execute the instructions, write the outputs",
        "On a Siemens PLC the cyclic program is normally in OB1",
        "More instructions, or a slower CPU, give a longer scan time"
      ],
      "explain": "Moving and converting data only makes sense once it is clear when each instruction runs. A value copied in one network is available to the networks below it in the same scan, and to the networks above it only in the next scan. Estimating the scan time also tells you how old an input value can be when the program reacts to it.",
      "figure": {
        "src": "/images/diagrams/plc-scan-cycle.jpg",
        "caption": "Top-to-bottom cyclic OB1 execution showing how data moved in one network is available to subsequent networks"
      }
    },
    {
      "kind": "concept",
      "title": "Execution Order: Top to Bottom, Left to Right",
      "points": [
        "Networks are processed from top to bottom",
        "Inside one branch the instruction on the left runs before those to its right",
        "In the example the elements are executed in the order 1, 2, 3"
      ],
      "explain": "The order matters whenever two instructions use the same memory location. If a MOVE writes a value and a compare reads it, the result depends on which of them is reached first. Reading a network in the same order as the CPU does, left to right along each branch, is the quickest way to predict what the program will do.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_006.jpg",
        "caption": "LAD network with two parallel contacts and a coil numbered 1 to 3 in order of execution"
      }
    },
    {
      "kind": "diagram",
      "title": "Execution Order in a Network with Two Output Branches",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_007.jpg",
        "caption": "LAD network with two output branches, elements numbered 1 to 5 in order of execution"
      },
      "explain": "Follow the red numbers. The upper branch is completed first, including its output, before the CPU processes the lower branch. An output on the lower branch therefore sees the result that the upper branch has just written."
    },
    {
      "kind": "concept",
      "title": "MOVE Copies a Value to a New Address",
      "points": [
        "EN enables the instruction; IN is the source; OUT1 is the destination",
        "Example: when EN is 1, the value of %MD10 is copied to %MD20",
        "The source value is not changed by the copy",
        "IN and OUT1 should have the same data type"
      ],
      "explain": "MOVE is the most frequently used data instruction: it loads a setpoint, saves a measured value or initialises a counter preset. It copies only while EN carries signal flow, so an unconditional MOVE overwrites the destination in every scan. Put a condition in front of it when the value should be transferred only once.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_008.jpg",
        "caption": "MOVE box copying 16#0000_0123 from %MD10 to %MD20"
      }
    },
    {
      "kind": "concept",
      "title": "Type Mismatch on MOVE: Only the Low Word Arrives",
      "points": [
        "If IN is a DWord and OUT1 is a Word, only the low word is copied",
        "Example: 16#0012_3456 in %MD10 arrives as 16#3456 in %MW20",
        "MOVE_BLK and UMOVE_BLK copy blocks of data and apply to arrays",
        "Single bits are handled with S, R, SET_BF, RESET_BF or a coil, not MOVE"
      ],
      "explain": "The CPU does not warn you when the destination is too small; it simply drops the upper part of the value. A program that worked with small test numbers then fails as soon as the real value exceeds 65535. Checking that source and destination have the same size is a habit worth forming with the first MOVE you program.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_009.jpg",
        "caption": "MOVE from %MD10 holding 16#0012_3456 to %MW20, which receives only 16#3456"
      }
    },
    {
      "kind": "concept",
      "title": "CONV and ROUND Change the Data Type",
      "points": [
        "CONV converts IN to the selected type, e.g. DInt in %MD10 to Char in %MB1",
        "CONV accepts bit strings, integers, Real, LReal, BCD16 and BCD32",
        "ROUND turns a Real or LReal into an integer: 23.23 becomes 23",
        "TRUNC removes the fractional part and returns the integer part"
      ],
      "explain": "Calculations often mix types: an analog value arrives as an integer, the formula needs a real number, and the HMI wants an integer again. Conversion instructions make each of these steps explicit. Decide deliberately between ROUND and TRUNC, because for a value such as 23.9 the two instructions deliver different results.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_011.jpg",
        "caption": "ROUND box of type Real to DInt: 23.23 in %MD10 becomes 23 in %MD20"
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
