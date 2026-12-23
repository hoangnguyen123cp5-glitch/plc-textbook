import { TopicContent } from '@/types/content';

export default {
  "slug": "integration-walkthrough",
  "title": "Integrating PLC, HMI and Supervision",
  "durationMinutes": 13,
  "summary": "Integrating a programmable controller with an operator touchscreen (HMI) or SCADA system in TIA Portal represents a unified engineering workflow.",
  "body": [
    {
      "heading": "Integrating PLC, HMI and Supervision",
      "text": "Integrating a programmable controller with an operator touchscreen (HMI) or SCADA system in TIA Portal represents a unified engineering workflow. Rather than manually exporting and re-typing memory addresses across separate software packages—which introduces severe addressing mismatch errors—TIA Portal combines STEP 7 and WinCC into a single shared database. In TIA Portal, the engineer creates an HMI device (e.g. SIMATIC KTP700 Basic or Unified Comfort Panel) and establishes an S7-subnet connection to the PLC in Network View with a single drag-and-drop link. Tags defined in the PLC Tag Table or Global Data Blocks are dragged directly onto HMI screen graphics: pushbuttons, status pilot lights, analog gauge bars, and numerical input boxes automatically bind to the underlying PLC tag. Alarm management is structured according to ISA-18.2: Discrete Alarms (triggered by PLC boolean fault bits, such as thermal motor overloads) and Analog Alarms (triggered when continuous process variables breach low-low, low, high, or high-high warning thresholds) are automatically logged, timestamped by the CPU clock, and presented in priority-ranked alarm banners requiring operator acknowledgment.",
      "keyPoints": [
        "Unified Engineering Database: STEP 7 PLC logic and WinCC HMI screens reside within the same TIA Portal project; tags are synchronized automatically",
        "Symbolic Addressing Integration: Renaming a tag in the PLC Tag Table (e.g. 'Pump_Speed') instantly updates all bound HMI screens, scripts, and trend charts without breaking links",
        "ISA-101 High-Performance HMI Guidelines: Utilize clean, low-contrast grayscale backgrounds; reserve bright saturated colors (red, yellow) exclusively for abnormal alarm conditions",
        "ISA-18.2 Alarm Architecture: Categorize alarms into Warning (Yellow), Critical (Orange), and Emergency (Red); implement required operator acknowledgment sequences",
        "Real-Time Trend Recording: High-speed cyclic polling buffers historical analog data (temperatures, pressures) into continuous trend graphs for operator analysis",
        "Recipe Management: Pre-configured parameter tables (e.g. blending proportions) stored in HMI memory and downloaded as complete datasets to PLC Data Blocks",
        "User Access Security: Multi-tier password authorization restricting sensitive calibration and tuning screens to certified maintenance engineers"
      ],
      "note": "Follow the ISA-101 standard for HMI design: avoid flashy 3D graphics, spinning animations, and garish background colors! A professional industrial HMI should resemble an aircraft cockpit: muted, clear grayscale displays where an illuminated red warning immediately captures the operator's attention during an emergency."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/15-system-integration/PLC___Slide__018.png",
      "caption": "Add new block dialog with the block type Function selected"
    }
  ],
  "quiz": [
    {
      "q": "What is the key advantage of unified engineering inside TIA Portal when integrating an S7-1200 PLC with a KTP Comfort HMI panel?",
      "options": [
        "Shared global tag database: HMI variables link directly to symbolic PLC tags with automatic synchronization when tag names or data types change",
        "The HMI screen can run without power",
        "The PLC no longer needs ladder code",
        "It eliminates all wiring"
      ],
      "answer": 0,
      "explain": "Unified database architecture eliminates manual tag re-typing, preventing communication address mismatches between PLC logic and graphical HMI screens."
    }
  ],
  "narration": {
    "vi": "Trong mục này, chúng ta đi qua một ví dụ tích hợp thực tế. PLC S7-1500 giao tiếp với biến tần qua PROFINET, đọc tốc độ động cơ và trạng thái lỗi. HMI WinCC kết nối với PLC qua Ethernet, hiển thị thông số và cho phép vận hành viên đặt tốc độ. SCADA thu thập dữ liệu lịch sử từ nhiều PLC, vẽ xu hướng và gửi cảnh báo qua email khi có bất thường.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Structure the Program into Functions",
      "points": [
        "A function (FC) is a subprogram that carries out one specific task",
        "Program blocks > Add new block > Function, then enter a name",
        "Select LAD or FBD as the language and confirm",
        "The new block FC1 appears below Main [OB1] in the project tree",
        "Functions are numbered: FC1, FC2 and so on"
      ],
      "explain": "An integrated system contains many more functions than a single exercise: several drives, several loops, communication, alarms. Written into OB1 as one list, such a program cannot be maintained. Giving each machine function its own block keeps every part small, lets it be tested separately and allows it to be reused.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__018.png",
        "caption": "Add new block dialog with the block type Function selected"
      }
    },
    {
      "kind": "concept",
      "title": "Local Tags Make a Function Reusable",
      "points": [
        "The interface of the function declares inputs, outputs and temporary tags",
        "Inside the function, only these local names are used",
        "In OB1 the function is called and real addresses are connected",
        "Example: I0.0 to on, I0.1 to off and Q0.0 to light",
        "A second lamp needs only a second call with other addresses"
      ],
      "explain": "Because the function uses no fixed address, it is a template and not a single-purpose program. The addresses are supplied at each call, so ten motors need one function and ten calls. Local tags also save global memory: intermediate results live in the temporary tags of the function and occupy no memory bits.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__014.png",
        "caption": "OB1 network: %I0.0 enables the call of FC1 with the parameters on, off and light"
      }
    },
    {
      "kind": "concept",
      "title": "A Common Clock: RD_SYS_T and WR_SYS_T",
      "points": [
        "RD_SYS_T reads the current time of the CPU and outputs it as a DTL value",
        "WR_SYS_T sets the clock of the CPU with the DTL value at its input IN",
        "RET_VAL reports the status of the execution",
        "The time is stored in a data block tag of the data type DTL",
        "A DTL tag automatically contains YEAR, MONTH, DAY, HOUR, MINUTE and more"
      ],
      "explain": "As soon as several devices work together, they need the same idea of time: for schedules, for the time stamps of alarms and for comparing the records of the PLC with those of the HMI. Reading the clock once per scan into a data block makes the time available to the whole program as ordinary numbers.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__007.png",
        "caption": "RD_SYS_T in OB1 writing the system time to the tag Current_Time of Data_block_1"
      }
    },
    {
      "kind": "concept",
      "title": "Using the Time: A Daily Schedule",
      "points": [
        "Task: switch lamp Q0.0 on at 19:30 and off at 05:10",
        "Compare the element HOUR with 19 and the element MINUTE with 30",
        "When both are equal, set the output",
        "A second network compares with 5 and 10 and resets the output"
      ],
      "explain": "A schedule turns out to be nothing more than two comparisons and a set or reset. The same pattern serves for the start of a shift, a nightly cleaning cycle or a weekly report. Because the comparison is true for a whole minute, set and reset instructions are used; a plain coil would switch the lamp on for that one minute only.",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__004.png",
        "caption": "Network comparing HOUR with 19 and MINUTE with 30 to set the output %Q0.0"
      }
    },
    {
      "kind": "concept",
      "title": "One Tag Database for PLC and HMI",
      "points": [
        "PLC and HMI are configured in the same TIA Portal project",
        "An HMI tag is linked to a PLC tag by its symbolic name",
        "If the PLC tag is renamed, the link in the HMI is updated",
        "The connection between HMI and PLC is drawn in the network view"
      ],
      "explain": "The largest source of errors in integration used to be the address list that was kept by hand between the PLC program and the operator panel. With both devices in one project there is only one definition of each tag. The panel displays exactly what the program calculates, and a change made on one side cannot silently break the other.",
      "figure": {
        "src": "/images/slides/02-s7-1200-tia-portal/PLC___Slide__008.png",
        "caption": "SIMATIC Basic Touch Panel HMI process screen bound directly to symbolic S7-1200 PLC tags inside one shared TIA Portal project"
      }
    },
    {
      "kind": "diagram",
      "title": "Inside the Function: Set and Reset with Local Tags",
      "figure": {
        "src": "/images/slides/15-system-integration/PLC___Slide__015.png",
        "caption": "Network of the function: #ON sets and #OFF resets a flip-flop that drives #MOTOR"
      },
      "explain": "The names with the number sign are local tags of the function. Nothing in this network says which input or output is meant; that is decided at the call in OB1. The same network therefore serves every motor or lamp to which the function is applied."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
