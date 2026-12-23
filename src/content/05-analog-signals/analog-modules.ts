import { TopicContent } from '@/types/content';

export default {
  "slug": "analog-modules",
  "sourceRef": "4.3",
  "title": "S7-1200 Analog Modules",
  "durationMinutes": 8,
  "summary": "The S7-1200 hardware architecture provides both integrated and expandable analog processing capabilities.",
  "body": [
    {
      "heading": "4.3 S7-1200 Analog Modules",
      "text": "The S7-1200 hardware architecture provides both integrated and expandable analog processing capabilities. All CPU models (1211C through 1217C) feature two integrated analog input channels on the CPU terminal strip, mapped to peripheral word addresses %IW64 and %IW66. These on-board channels measure 0–10V DC with 10-bit resolution (1,024 discrete steps) and an input impedance of 100 k-ohms. To expand capacity or introduce analog outputs, engineers install Signal Boards (SB) or Signal Modules (SM). The SB 1231 provides 1 AI channel (12-bit), while the SB 1232 provides 1 AQ channel (12-bit). Dense modular expansion is achieved via SM 1231 analog input modules (available in 4-channel or 8-channel variants with 13-bit or 16-bit resolution supporting 0–10V, ±10V, 0–20mA, and 4–20mA), SM 1232 analog output modules (2 or 4 channels, 14-bit), and SM 1234 combo modules (4 AI / 2 AQ). Siemens uses a standardized internal integer representation: regardless of whether a module has 10-bit, 12-bit, or 16-bit hardware resolution, the ADC firmware automatically left-shifts the conversion result into a standardized 16-bit integer spanning 0 to 27648 for nominal range.",
      "keyPoints": [
        "Integrated CPU Analog Inputs: 2 channels (0–10V DC only), 10-bit hardware resolution, mapped by default to addresses %IW64 and %IW66",
        "Siemens Standard Integer Range: Nominal full-scale signal (0–10V or 4–20mA) corresponds to integer values 0 to 27648",
        "Overrange and Underrange Limits: 27649 to 32511 represents overrange (linear up to 118.5%); 32512 to 32767 represents digital overflow saturation",
        "Negative Limits (Bipolar): Nominal bipolar range (-10V to +10V) spans integer values -27648 to +27648",
        "Signal Board Expansion: SB 1231 (1 AI, 12-bit) or SB 1232 (1 AQ, 12-bit) snaps into the CPU faceplate without altering DIN-rail width",
        "Signal Module Expansion: SM 1231 (4AI/8AI, 13/16-bit), SM 1232 (2AQ/4AQ, 14-bit), SM 1234 (4AI/2AQ combo), and RTD/TC temperature modules",
        "Hardware Smoothing Filters: TIA Portal module properties configure digital RC smoothing (None, Weak, Medium, Strong) to reject 50Hz/60Hz line noise"
      ],
      "note": "Remember that the on-board analog inputs on the S7-1200 CPU only measure 0–10V! If you need to connect a 4–20mA sensor to %IW64, you must wire a high-precision 500-ohm resistor (tolerance 0.1%, 1/4W) across the input terminals to convert 4–20mA into 2–10V."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/05-analog-signals/05-ana_carved_019.png",
      "caption": "Block diagram of an analog module: ADC for the inputs, DAC for the outputs, backplane bus interface"
    }
  ],
  "quiz": [
    {
      "q": "What raw integer range represents nominal 0–10V or 4–20mA in standard Siemens S7-1200 analog input channels?",
      "options": [
        "0 to 1024",
        "0 to 4095",
        "0 to 27648",
        "0 to 65535"
      ],
      "answer": 2,
      "explain": "Siemens standardizes the full nominal analog scale to 0–27648 counts across all 12-bit, 13-bit, and 16-bit analog input cards."
    }
  ],
  "narration": {
    "vi": "Module SM 1231 là analog input của S7-1200, có bốn hoặc tám kênh, hỗ trợ cả tín hiệu dòng và điện áp. SM 1232 là analog output dùng để điều khiển van tỷ lệ hay biến tần. Trong TIA Portal, sau khi thêm module vào Device Configuration, bạn cấu hình từng kênh riêng biệt — chọn loại tín hiệu, dải đo và bộ lọc nhiễu. Địa chỉ vùng nhớ analog tự động được gán và hiển thị ngay trong giao diện cấu hình.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "From Process to Program: The Analog Chain",
      "points": [
        "Sensor and transmitter turn the physical quantity into a standard signal",
        "The analog input module converts the signal into a number (ADC)",
        "The program reads that number from an input word such as %IW64",
        "For an output, the module converts a number into a signal (DAC)"
      ],
      "explain": "Each link of the chain can be checked separately when a value looks wrong: the sensor with a meter, the input word in a watch table, the scaled value in the program. Following the signal from the field to the program, or back from the program to the actuator, is the standard method for commissioning any analog channel.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_019.png",
        "caption": "Block diagram of an analog module: ADC for the inputs, DAC for the outputs, backplane bus interface"
      }
    },
    {
      "kind": "concept",
      "title": "Rated Range: 0 to 27648",
      "points": [
        "A unipolar range is converted to 0 ... 27648, whatever the kind of signal",
        "Examples: 0 V = 0 and 10 V = 27648; 4 mA = 0 and 20 mA = 27648",
        "A bipolar range of +/-10 V is converted to -27648 ... +27648",
        "On a 0-20 mA range, a 4-20 mA sensor gives about 5530 ... 27648",
        "The value occupies a 16-bit word, whatever the resolution of the module"
      ],
      "explain": "Because every range ends at 27648, a program does not need to know whether a channel measures volts or milliamperes. What it must know is the range selected for the channel. The most frequent mistake is a 4-20 mA sensor on a channel set to 0-20 mA: the reading never falls below about 5530, and the scaled value is wrong at the lower end.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_026.png",
        "caption": "Bit pattern of an analog value for resolutions from 8 to 15 bits plus sign"
      }
    },
    {
      "kind": "concept",
      "title": "Overrange, Underrange and Overflow",
      "points": [
        "The rated range ends at 27648; the overrange continues up to 32511",
        "Overflow is reported as 32767 and underflow as -32768",
        "On 4-20 mA, a negative value means the current has fallen below 4 mA",
        "The program can test for these values to detect a sensor or wiring fault"
      ],
      "explain": "The space above 27648 is deliberate. A sensor that slightly exceeds its range still delivers a usable measurement instead of an error, and a value of 32767 states clearly that the input can no longer follow the signal. Testing the raw value for these limits before it is scaled is a simple way to stop a broken wire from being displayed as a plausible number.",
      "figure": {
        "src": "/images/slides/05-analog-signals/05-ana_carved_027.png",
        "caption": "Value table for resistance ranges: nominal range up to 27648 (6C00 hex), overshoot range, overflow"
      }
    },
    {
      "kind": "concept",
      "title": "Addresses and Channel Settings in TIA Portal",
      "points": [
        "Each analog channel occupies one word, that is two bytes, of the I or Q area",
        "Example: the two analog inputs built into the CPU are %IW64 and %IW66",
        "In the device configuration each channel is set to voltage or to current",
        "The measuring range is then selected to match the connected sensor"
      ],
      "explain": "The address of a channel is assigned when the module is placed in the device configuration and can be read in its properties. The signal type and range are settings of the channel, not of the program, so they must be correct before the first measurement is trusted. After any change, the hardware configuration has to be compiled and downloaded again.",
      "figure": {
        "src": "/images/diagrams/tia-analog-channel-cfg.svg",
        "caption": "Configuring word addresses (%IW64, %IW66) and voltage/current measuring ranges in TIA Portal Device Configuration"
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
