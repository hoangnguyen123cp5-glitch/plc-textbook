import { TopicContent } from '@/types/content';

export default {
  "slug": "norm-scale",
  "title": "Normalising and Scaling (NORM_X / SCALE_X)",
  "durationMinutes": 8,
  "summary": "Converting a raw analog integer (%IW64) into meaningful engineering units (such as degrees Celsius, bars of pressure, or cubic meters per hour) requires a two-step mathematical transformation in TI...",
  "body": [
    {
      "heading": "Normalising and Scaling (NORM_X / SCALE_X)",
      "text": "Converting a raw analog integer (%IW64) into meaningful engineering units (such as degrees Celsius, bars of pressure, or cubic meters per hour) requires a two-step mathematical transformation in TIA Portal using the NORM_X and SCALE_X instruction blocks. Step 1: Normalization (NORM_X). The NORM_X block converts the raw integer count (0 to 27648) into a dimensionless floating-point ratio spanning 0.0 to 1.0. The mathematical equation executed is: OUT = (VALUE - MIN) / (MAX - MIN). When raw input VALUE = 0, OUT = 0.0; when VALUE = 27648, OUT = 1.0; when VALUE = 13824, OUT = 0.5. Step 2: Scaling (SCALE_X). The SCALE_X block takes the normalized floating-point ratio and maps it onto the real-world physical engineering range defined by MIN and MAX. The equation executed is: OUT = VALUE * (MAX - MIN) + MIN. For example, to scale a 4–20mA pressure transmitter measuring 0.0 to 10.0 bar: NORM_X normalizes %IW64 from [0, 27648] to a temporary REAL variable [0.0, 1.0]; SCALE_X then scales this ratio with MIN = 0.0 and MAX = 10.0 bar. Conversely, to drive an analog output (%QW64) from an engineering setpoint, the order is reversed: NORM_X maps the setpoint to [0.0, 1.0], and SCALE_X maps [0.0, 1.0] to [0, 27648].",
      "keyPoints": [
        "Two-Step Standard Pipeline: Raw Input (%IW) -> [NORM_X] -> Normalized Ratio (0.0 to 1.0 REAL) -> [SCALE_X] -> Engineering Units (REAL)",
        "NORM_X Mathematical Formula: OUT = (VALUE - MIN) / (MAX - MIN); converts raw integers into normalized floating-point range",
        "SCALE_X Mathematical Formula: OUT = VALUE * (MAX - MIN) + MIN; projects normalized ratio onto physical engineering boundaries",
        "Input Parameter Configuration: For nominal unipolar inputs: MIN = 0, MAX = 27648; for bipolar inputs (±10V): MIN = -27648, MAX = +27648",
        "Engineering Units Real World Example: Temperature sensor 0–150°C: MIN = 0.0, MAX = 150.0; at raw count 13824, scaled temperature = 75.0°C",
        "Analog Output Scaling Pipeline: Engineering Setpoint (REAL) -> [NORM_X with Eng Units] -> Ratio [0.0, 1.0] -> [SCALE_X with 0, 27648] -> %QW64",
        "Value Clamping with LIMIT: Precede or follow scaling with a LIMIT block to clamp out-of-range sensor spikes caused by electrical noise surges"
      ],
      "note": "Never perform manual integer arithmetic to scale analog signals (e.g. dividing by 276)! Integer division truncates all decimal remainders, resulting in stepped, coarse measurements. Always normalize to a 32-bit REAL variable first using NORM_X and SCALE_X."
    }
  ],
  "figures": [
    {
      "src": "/images/diagrams/transmitter-zero-span.svg",
      "caption": "Pressure transmitter with zero and span: they set the start and the end of the 4 to 20 mA line"
    }
  ],
  "quiz": [
    {
      "q": "What is the output range of the NORM_X instruction in TIA Portal?",
      "options": [
        "A normalized REAL number between 0.0 and 1.0",
        "An integer between 0 and 27648",
        "A temperature in Celsius",
        "A current in milliamperes"
      ],
      "answer": 0,
      "explain": "NORM_X performs linear normalization: OUT = (VALUE − MIN) / (MAX − MIN), yielding a dimensionless ratio from 0.0 to 1.0."
    },
    {
      "q": "To convert a raw sensor count (0–27648) into a 0.0–150.0°C temperature, what sequence of blocks is standard?",
      "options": [
        "SCALE_X followed by NORM_X",
        "NORM_X (converting raw to 0.0–1.0) followed by SCALE_X (converting 0.0–1.0 to 0.0–150.0°C)",
        "DIV block only",
        "TON timer block"
      ],
      "answer": 1,
      "explain": "The standard Siemens analog pipeline chains NORM_X (raw integer to 0.0–1.0 REAL) directly into SCALE_X (0.0–1.0 REAL to engineering units).",
      "figure": {
        "src": "/images/diagrams/tia-analog-channel-cfg.svg",
        "caption": "Analog input channel word %IW64 delivering 0..27648 raw ADC counts to the user program"
      }
    }
  ],
  "narration": {
    "vi": "Giá trị raw từ module analog là số nguyên trong khoảng không đến hai mươi bảy nghìn sáu trăm bốn mươi tám. Để chuyển về đơn vị thực như độ C hay bar, dùng hai lệnh. NORM_X chuẩn hóa giá trị raw về dải không đến một kiểu REAL. SCALE_X nhân kết quả đó với dải thực tế của cảm biến. Ví dụ cảm biến nhiệt độ không đến một trăm độ C, ta chỉ cần đặt MIN bằng không và MAX bằng một trăm là ra ngay giá trị độ C thực tế.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Raw Values Must Become Engineering Units",
      "points": [
        "The input word delivers a raw integer, for example 0 ... 27648",
        "The process is described in units: degrees Celsius, bar, litres per minute",
        "The conversion takes two steps: normalise, then scale",
        "TIA Portal provides the instructions NORM_X and SCALE_X for the two steps"
      ],
      "explain": "A raw value of 13824 means nothing to an operator, and a limit written as 13824 in a program means little to the next programmer. Converting the value to engineering units once, immediately after it is read, lets every later network work with numbers that can be checked against the instrument on the machine.",
      "figure": {
        "src": "/images/diagrams/norm-x-scale-x-pipeline.svg",
        "caption": "Two-stage conversion from raw ADC counts (0..27648) at %IW64 to engineering units via NORM_X and SCALE_X"
      }
    },
    {
      "kind": "concept",
      "title": "NORM_X: From the Raw Value to 0.0 ... 1.0",
      "points": [
        "OUT = (VALUE - MIN) / (MAX - MIN)",
        "For an analog input: MIN = 0 and MAX = 27648",
        "The result is a Real number: 0.0 at MIN and 1.0 at MAX",
        "Example: a raw value of 13824 gives 0.5"
      ],
      "explain": "Normalising answers one question: where in its range is the signal, expressed as a fraction? The fraction no longer depends on the kind of input or on its resolution. If the channel is a 4-20 mA sensor read on a 0-20 mA range, MIN must be set to 5530 instead of 0, so that 4 mA is normalised to 0.0.",
      "figure": {
        "src": "/images/diagrams/norm-x-formula-curve.svg",
        "caption": "Linear NORM_X normalization mapping raw integer 13824 at midpoint of 0..27648 to 0.5 Real"
      }
    },
    {
      "kind": "concept",
      "title": "SCALE_X: From 0.0 ... 1.0 to the Measuring Range",
      "points": [
        "OUT = VALUE x (MAX - MIN) + MIN",
        "MIN and MAX are the limits of the measuring range of the sensor",
        "Example: 0.5 scaled to 0.0 ... 150.0 degrees C gives 75.0 degrees C",
        "The data type of OUT is selected on the box, usually Real"
      ],
      "explain": "MIN and MAX of SCALE_X are taken from the sensor: they are the physical values at which the transmitter delivers the start and the end of its signal, often called zero and span. If a sensor is replaced by one with a different range, only these two numbers change, and the rest of the program is untouched.",
      "figure": {
        "src": "/images/diagrams/transmitter-zero-span.svg",
        "caption": "Pressure transmitter with zero and span: they set the start and the end of the 4 to 20 mA line"
      }
    },
    {
      "kind": "concept",
      "title": "The Same Two Blocks Drive an Analog Output",
      "points": [
        "NORM_X converts the setpoint in engineering units to 0.0 ... 1.0",
        "SCALE_X converts that fraction to an integer 0 ... 27648",
        "Example: a valve opening of 50 percent becomes 13824 at %QW80",
        "Limit the setpoint before scaling so that it stays inside the rated range"
      ],
      "explain": "For an output the direction is reversed: the program calculates in percent or in engineering units, and the module needs a raw integer. Using the same pair of instructions in both directions keeps the program consistent. Without a limit, a setpoint above 100 percent would produce a raw value above 27648 and drive the output into its overrange.",
      "figure": {
        "src": "/images/diagrams/analog-output-unscale.svg",
        "caption": "Reversing NORM_X and SCALE_X to convert a 0.0..100.0% valve command into 0..27648 at %QW80"
      }
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 1
    }
  ],
  "status": "review"
} satisfies TopicContent;
