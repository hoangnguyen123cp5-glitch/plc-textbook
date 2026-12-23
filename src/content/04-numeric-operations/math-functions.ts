import { TopicContent } from '@/types/content';

export default {
  "slug": "math-functions",
  "sourceRef": "3.4",
  "title": "Arithmetic Functions",
  "durationMinutes": 9,
  "summary": "The S7-1200 instruction set includes full mathematical capabilities for integer and floating-point computations: ADD (Addition), SUB (Subtraction), MUL (Multiplication), DIV (Division), and MOD (Mo...",
  "body": [
    {
      "heading": "3.4 Arithmetic Functions",
      "text": "The S7-1200 instruction set includes full mathematical capabilities for integer and floating-point computations: ADD (Addition), SUB (Subtraction), MUL (Multiplication), DIV (Division), and MOD (Modulo / Integer Division Remainder). Arithmetic blocks execute when enabled (EN = TRUE) and pass power to the output (ENO = TRUE) if the calculation completes successfully without numeric exceptions. In addition to basic two-operand blocks, TIA Portal provides the compound CALCULATE instruction, which allows engineers to write complete algebraic expressions (e.g. ((IN1 * 1.8) + 32.0) for Celsius-to-Fahrenheit conversion) within a single ladder box. Arithmetic operations are susceptible to two major industrial runtime errors: Numeric Overflow (when a calculation exceeds the maximum representable limit of the target data type) and Division by Zero (attempting to divide by a variable that equals zero). If an integer divides by zero, the CPU asserts the overflow status flag and, depending on configuration, can fault the controller into STOP mode unless protected by upstream logic.",
      "keyPoints": [
        "Elementary Math Blocks: ADD (IN1 + IN2), SUB (IN1 - IN2), MUL (IN1 * IN2), DIV (IN1 / IN2), MOD (remainder of integer division)",
        "CALCULATE Block: Evaluates multi-term mathematical formulas directly in LAD without chaining dozens of individual math boxes",
        "Data Type Promotion: When multiplying two 16-bit INTs, the product can exceed 32,767; convert operands to 32-bit DINT prior to multiplication to prevent overflow",
        "Division by Zero Protection: Always precede a DIV instruction with a comparison contact verifying that the divisor is not equal to zero (Divisor <> 0)",
        "ENO Enable Output Behavior: ENO evaluates FALSE if a mathematical fault occurs (overflow, underflow, NaN, division by zero), allowing safe fault handling",
        "Rounding Functions: ROUND (rounds floating point to nearest integer), TRUNC (truncates fractional digits toward zero), CEIL (rounds up), FLOOR (rounds down)",
        "Advanced Math Blocks: SQR (square), SQRT (square root), LN (natural logarithm), EXP (exponential), and trigonometric functions (SIN, COS, TAN)"
      ],
      "note": "Never perform division without a safety interlock! In LAD, place a contact [ Divisor <> 0.0 ] immediately before the DIV block. If a field sensor fails and outputs zero, an unprotected DIV block will trigger a CPU math exception and drop the line offline."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/04-numeric-operations/04-num_carved_012.jpg",
      "caption": "ADD box adding 12 in %MD1 and 14 in %MD5 and storing 26 in %MD9"
    }
  ],
  "quiz": [
    {
      "q": "What occurs if an integer division (DIV) instruction executes with an input value of 0 in the divisor?",
      "options": [
        "The result is safely set to 9999",
        "A division-by-zero math fault triggers; without an error handler, the CPU may enter STOP mode",
        "The CPU ignores the instruction",
        "The divisor is automatically incremented to 1"
      ],
      "answer": 1,
      "explain": "Division by zero is an illegal arithmetic condition that sets system error flags and can halt CPU execution."
    }
  ],
  "narration": {
    "vi": "S7-1200 hỗ trợ đầy đủ các phép tính số học trong LAD. ADD cộng, SUB trừ, MUL nhân, DIV chia và MOD lấy phần dư. Các khối này hoạt động với nhiều kiểu dữ liệu khác nhau gồm INT, DINT và REAL. Lưu ý khi chia số nguyên, kết quả bị cắt cụt phần thập phân. Nếu cần độ chính xác, hãy chuyển sang REAL trước khi tính. Overflow khi tính toán sẽ kích bit lỗi trong thanh ghi trạng thái.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "ADD: Parameters and Permitted Data Types",
      "points": [
        "EN enables the box; IN1 and IN2 are the operands; OUT receives the result",
        "Example: %MD1 + %MD5 is stored in %MD9",
        "Operands: SInt, Int, DInt, USInt, UInt, UDInt, Real, LReal or a constant",
        "Result: SInt, Int, DInt, USInt, UInt, UDInt, Real or LReal"
      ],
      "explain": "All four basic math boxes share the same layout, so ADD is the pattern for the rest. The box calculates only while EN carries signal flow and writes its result to OUT in that same scan. With the data type set on the box, the CPU interprets all operands as that type; operands and result should therefore be declared with the same type.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_012.jpg",
        "caption": "ADD box adding 12 in %MD1 and 14 in %MD5 and storing 26 in %MD9"
      }
    },
    {
      "kind": "concept",
      "title": "SUB: The Result Can Be Negative",
      "points": [
        "SUB calculates IN1 - IN2 and stores the difference in OUT",
        "IN1 is the minuend and IN2 the subtrahend",
        "Example: 18 in %MD20 minus 2 in %MD24 gives 16 in %MD28",
        "A negative result needs a signed data type to be displayed correctly"
      ],
      "explain": "Subtraction is the first operation where the choice between signed and unsigned types becomes visible. With an unsigned type, a small number minus a larger one does not produce a negative value on the monitor. Whenever a difference can fall below zero, for example a deviation between setpoint and actual value, use Int, DInt or Real.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_013.jpg",
        "caption": "SUB box subtracting 2 in %MD24 from 18 in %MD20 and storing 16 in %MD28"
      }
    },
    {
      "kind": "concept",
      "title": "MUL and DIV",
      "points": [
        "MUL: IN1 and IN2 are the factors; OUT stores the product",
        "MUL example: %MD30 multiplied by %MD34 is stored in %MD38",
        "DIV: IN1 is the dividend, IN2 the divisor, OUT the quotient",
        "DIV example: 28 in %MD40 divided by 4 in %MD44 gives 7 in %MD48"
      ],
      "explain": "Multiplication makes values grow quickly, so check that the result still fits the data type of OUT. Division needs attention at the other end: with integer types the fractional part of the quotient is lost, and the divisor must never be zero. Program a compare in front of a DIV whenever the divisor comes from a sensor or from an operator input.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_015.jpg",
        "caption": "DIV box dividing 28 in %MD40 by 4 in %MD44 and storing 7 in %MD48"
      }
    },
    {
      "kind": "diagram",
      "title": "Reading a Math Box: MUL as an Example",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_014.jpg",
        "caption": "MUL box multiplying 16 in %MD30 by 50 in %MD34 and storing 800 in %MD38"
      },
      "explain": "Read the box from left to right: EN at the top left, the two operands with their online values at IN1 and IN2, and the result at OUT on the right. The type shown under the name applies to every operand of the box."
    },
    {
      "kind": "concept",
      "title": "INC, DEC, ABS, MIN and MAX",
      "points": [
        "INC increases the value of a memory location by 1",
        "DEC decreases the value of a memory location by 1",
        "ABS returns the absolute value",
        "MIN returns the smallest and MAX the largest of the input values"
      ],
      "explain": "These instructions replace small constructions that would otherwise need several boxes. INC and DEC are used for step numbers and simple counts, and should be triggered by an edge so that they act once per event instead of once per scan. MIN and MAX are a compact way to limit a value to the range that a drive or valve can accept.",
      "figure": {
        "src": "/images/diagrams/math-inc-dec-min-max.svg",
        "caption": "Edge-triggered INC/DEC step counters, ABS magnitude conversion, and MIN/MAX value selection blocks"
      }
    },
    {
      "kind": "concept",
      "title": "Counters Deliver the Values to Calculate With",
      "points": [
        "CTU: CV rises on each 0-to-1 edge at CU; Q is 1 when CV reaches PV",
        "CTD: CV falls on each edge at CD; LD loads PV; Q is 1 when CV reaches 0",
        "CTUD: CU counts up and CD counts down; QU is 1 at PV, QD is 1 at 0",
        "R resets the current count value CV to 0"
      ],
      "explain": "In most small machines the numbers that enter a calculation come from counters: pieces produced, pieces rejected, cycles completed. The current value CV is an ordinary integer and can be compared, added or scaled with the instructions of this lesson. The counter outputs Q, QU and QD are the binary results that go back into the logic.",
      "figure": {
        "src": "/images/slides/04-numeric-operations/04-num_carved_019.jpg",
        "caption": "CTUD counter box with inputs CU, CD, R and LD and outputs QU, QD and CV"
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
