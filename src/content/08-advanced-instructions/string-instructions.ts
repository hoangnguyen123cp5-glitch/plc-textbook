import { TopicContent } from '@/types/content';

export default {
  "slug": "string-instructions",
  "sourceRef": "3.2",
  "title": "String and Character Instructions",
  "durationMinutes": 12,
  "summary": "Modern automated manufacturing requires interfacing with peripheral devices that transmit textual information: handheld barcode scanners, optical vision inspection cameras, RFID tag transponders, l...",
  "body": [
    {
      "heading": "3.2 String and Character Instructions",
      "text": "Modern automated manufacturing requires interfacing with peripheral devices that transmit textual information: handheld barcode scanners, optical vision inspection cameras, RFID tag transponders, laser marking printers, and weigh-scale indicators. TIA Portal handles text data via the CHAR (8-bit ASCII), WCHAR (16-bit Unicode), STRING, and WSTRING data types. A standard STRING variable in S7-1200 occupies n+2 bytes of memory: Byte 0 defines the maximum declared string capacity (up to 254 characters); Byte 1 defines the current actual length of valid text; Bytes 2 through n+1 store the ASCII character bytes. TIA Portal provides a rich suite of string processing instructions: CONCAT combines two strings into one; LEFT extracts n characters from the beginning of a string; RIGHT extracts n characters from the end; MID extracts a substring from any specified character offset; LEN returns the actual character count; and FIND searches for the first occurrence of a substring within a text string. To convert between numeric values and text strings, the VAL_STRG instruction converts an INT or REAL into an ASCII string (e.g. for printing on a packaging label), while STRG_VAL parses an incoming barcode string into a numeric part number.",
      "keyPoints": [
        "STRING Memory Architecture: Allocated as max_length (Byte 0) + current_length (Byte 1) + ASCII character bytes; default capacity is 254 characters",
        "CONCAT Block: Concatenates two source strings (IN1 + IN2) into a single destination string; truncates if destination capacity is exceeded",
        "Substring Extraction: LEFT (extracts leftmost n characters), RIGHT (extracts rightmost n characters), MID (extracts n characters starting at offset p)",
        "Search and Inspection: LEN (returns current string length), FIND (searches for sub-string; returns 1-based character position, or 0 if not found)",
        "VAL_STRG (Value to String): Converts numeric INT/REAL variables into formatted ASCII strings with configurable decimal places and sign characters",
        "STRG_VAL (String to Value): Parses incoming ASCII text strings into numeric integer or floating-point variables for PLC logic evaluation",
        "DELETE and INSERT Blocks: Dynamically delete character spans or insert prefixes/suffixes into serialized production tracking strings"
      ],
      "note": "Remember that STRING manipulation instructions consume significant CPU processing time and memory bandwidth! Never execute string search and concatenation blocks cyclically on every single scan. Always trigger string instructions on the rising edge of a communication receive flag (e.g. when a barcode scanner successfully finishes scanning)."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/08-advanced-instructions/PLC___Slide__030.png",
      "caption": "S_CONV instruction box with the parameters EN, IN, ENO and OUT"
    }
  ],
  "quiz": [
    {
      "q": "In Siemens S7 string architecture, what is stored in Byte 0 and Byte 1 of a STRING variable?",
      "options": [
        "The first two ASCII characters",
        "Byte 0: Maximum declared length; Byte 1: Current actual string length",
        "A checksum and parity bit",
        "The CPU serial number"
      ],
      "answer": 1,
      "explain": "Siemens strings use a 2-byte header: the first byte defines allocated capacity, and the second byte holds the actual character count.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__030.png",
        "caption": "Siemens String variable declaration and character storage in a Data Block"
      }
    }
  ],
  "narration": {
    "vi": "S7-1200 hỗ trợ kiểu dữ liệu STRING để lưu chuỗi ký tự tối đa hai trăm năm mươi tư ký tự. Lệnh LEN trả về độ dài thực của chuỗi. CONCAT nối hai chuỗi lại với nhau. S_CONV chuyển đổi giữa STRING và các kiểu số. Các lệnh này thường dùng khi PLC cần giao tiếp với màn hình HMI, máy in nhãn hoặc thiết bị đọc mã vạch. Xử lý chuỗi tốn nhiều thời gian hơn xử lý số nên tránh dùng trong vòng lặp tốc độ cao.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "How a String Is Stored",
      "points": [
        "A String has a 2-byte header followed by up to 254 character bytes",
        "First header byte: the maximum length; second header byte: the current length",
        "The memory used is the maximum length plus 2 bytes",
        "A string must hold valid header values before any string instruction uses it",
        "Strings cannot be placed in the I or Q memory areas"
      ],
      "explain": "Text arrives in a controller from barcode readers, scales and operator panels, and leaves it on labels and reports. Unlike a number, a string has a variable length, and the two header bytes are how the CPU keeps track of it. Most string errors come from a destination that was declared too short for the text written into it.",
      "figure": {
        "src": "/images/diagrams/s7-string-memory-layout.svg",
        "caption": "Siemens String memory structure: Byte 0 (Max Length), Byte 1 (Current Length), followed by up to 254 ASCII characters"
      }
    },
    {
      "kind": "concept",
      "title": "S_CONV: Simple Conversion Between Text and Numbers",
      "points": [
        "S_CONV converts a number string to a value, or a value to a number string",
        "It has no format options, which makes it simple but less flexible",
        "Reading stops at the first character that is not 0-9, +, - or a period",
        "The decimal point must be a period; leading spaces are ignored",
        "If the value does not fit the data type of OUT: OUT = 0 and ENO = FALSE"
      ],
      "explain": "S_CONV is the first choice when the format is not critical, for example when a quantity typed by an operator must become an integer. Always evaluate ENO after the conversion. A string that does not contain a valid number produces 0 at OUT, and without the check the program would continue as if the operator had entered zero.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__030.png",
        "caption": "S_CONV instruction box with the parameters EN, IN, ENO and OUT"
      }
    },
    {
      "kind": "concept",
      "title": "STRG_VAL and VAL_STRG: Conversion with Format Control",
      "points": [
        "STRG_VAL converts a number string to a value, starting at character position P",
        "Its FORMAT selects fixed-point or exponential notation, and period or comma",
        "VAL_STRG writes a value into the OUT string at position P, SIZE characters long",
        "PREC sets the number of digits after the decimal point",
        "Example: placing 120 into the text Pump pressure = 120 psi"
      ],
      "explain": "These two instructions are used when a number is part of a longer text. Because VAL_STRG writes into an existing string at a chosen position, a message can be prepared once and only the number is refreshed. The comma option matters for devices and countries that write decimal numbers with a comma instead of a period.",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__029.png",
        "caption": "VAL_STRG instruction box with the parameters IN, SIZE, PREC, FORMAT, P and OUT"
      }
    },
    {
      "kind": "concept",
      "title": "Taking Strings Apart: LEN, LEFT, RIGHT, MID, FIND",
      "points": [
        "LEN returns the current length; an empty string has the length 0",
        "LEFT returns the first L characters; RIGHT returns the last L characters",
        "MID returns L characters starting at position P",
        "FIND returns the position of the first occurrence of IN2 in IN1, or 0"
      ],
      "explain": "A barcode usually carries several pieces of information in fixed positions: a product type, a batch and a serial number. MID extracts each field so that it can be compared or converted. FIND is used when the position is not fixed but a separator character is known; a result of 0 means that the separator is missing and the code should be rejected.",
      "figure": {
        "src": "/images/diagrams/string-parse-edit-blocks.svg",
        "caption": "Extracting fixed-position barcode fields and delimiters using LEN, LEFT, RIGHT, MID, and FIND"
      }
    },
    {
      "kind": "concept",
      "title": "Building and Editing Strings: CONCAT, INSERT, DELETE, REPLACE",
      "points": [
        "CONCAT joins IN1 and IN2; IN1 becomes the left part of the result",
        "INSERT places IN2 into IN1 after the character at position P",
        "DELETE removes L characters from IN, starting at position P",
        "REPLACE overwrites L characters of IN1 from position P with IN2",
        "With L = 0, REPLACE inserts IN2 without deleting anything"
      ],
      "explain": "These instructions assemble the texts a machine sends out, such as a label line or a message for a display. All of them report through ENO whether the result fitted into the destination string. If it did not, the result is cut off at the maximum length, so a string that is declared too short produces truncated text and not a stop of the CPU.",
      "figure": {
        "src": "/images/diagrams/string-concat-replace-pipeline.svg",
        "caption": "Assembling outbound printer labels and display messages with CONCAT, INSERT, DELETE, REPLACE, and ENO checks"
      }
    },
    {
      "kind": "diagram",
      "title": "The FORMAT Word of VAL_STRG",
      "figure": {
        "src": "/images/slides/08-advanced-instructions/PLC___Slide__027.png",
        "caption": "Bit layout of the FORMAT word: all bits 0 except the three lowest, labelled s, f and r"
      },
      "explain": "Only the three lowest bits are used. Bit r selects a period or a comma as the decimal point, bit f selects fixed-point or exponential notation, and bit s decides whether a plus sign is written. All other bits must be 0."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
