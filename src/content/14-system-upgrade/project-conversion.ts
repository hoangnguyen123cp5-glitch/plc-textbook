import { TopicContent } from '@/types/content';

export default {
  "slug": "project-conversion",
  "title": "Converting an Existing Project",
  "durationMinutes": 12,
  "summary": "Converting a legacy project using the TIA Migration Tool requires a systematic 6-step engineering methodology: Step 1: Project Cleanup in STEP 7 V5.5.",
  "body": [
    {
      "heading": "Converting an Existing Project",
      "text": "Converting a legacy project using the TIA Migration Tool requires a systematic 6-step engineering methodology: Step 1: Project Cleanup in STEP 7 V5.5. Open the legacy project in SIMATIC Manager, execute 'Check Block Consistency' (Ctrl+Alt+K) to recompile all dependent blocks, remove obsolete temporary blocks, and verify that symbolic tables contain no duplicate identifiers. Step 2: Intermediate File Generation. Run the TIA Migration Tool to generate an intermediate migration file (.am19 / .sea). Step 3: Import into TIA Portal. In TIA Portal, select 'Migrate project', choose the source file, and map the hardware target (e.g. mapping CPU 315-2 PN/DP to CPU 1515-2 PN). Step 4: Compiling and Resolving Red Errors. Execute full compilation (Ctrl+Shift+B). The compiler will generate error and warning messages flagging unconverted instructions. Step 5: Recoding Complex Logic. Legacy Statement List (STL) code utilizing accumulator tricks and indirect memory addressing (such as Address Registers AR1/AR2 and pointer constants P#DBX) cannot run efficiently on S7-1500; rewrite these sections in modern Structured Control Language (SCL). Step 6: Virtual Verification. Download the migrated project into PLCSIM Advanced to validate 100% of logic prior to physical panel installation.",
      "keyPoints": [
        "Step 1 (Cleanup): Check block consistency in STEP 7 V5.5, eliminate duplicate symbols, and verify all hardware modules exist in the catalog",
        "Step 2 (Export): Generate intermediate migration archive (.am19) using the standalone Migration Tool",
        "Step 3 (Import & Map): Import archive into TIA Portal; select target S7-1500 CPU and ET 200SP hardware equivalents",
        "Step 4 (Compile & Debug): Compile software; inspect the compiler message log; resolve all red error markers systematically",
        "Step 5 (STL to SCL Conversion): Replace cryptic accumulator-based STL indirect pointer code with structured, symbolic SCL statements (e.g. arrays and loops)",
        "Step 6 (DB Optimization): Convert legacy standard DBs (byte-offset addressing) to Optimized Block Access for 5x execution speed improvements",
        "Step 7 (Virtual Emulation): Simulate full machine operation in S7-PLCSIM Advanced with virtual HMI screens to verify sequence logic"
      ],
      "note": "Do not leave converted Data Blocks in 'Standard' (non-optimized) mode on the S7-1500 unless strictly required for legacy communication! Standard DBs force the 64-bit S7-1500 CPU to emulate legacy 16-bit byte alignment, significantly degrading execution speed and disabling individual variable retain settings."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/14-system-upgrade/PLC___Slide__020.png",
      "caption": "Migrate project form in TIA Portal with the option Include hardware configuration marked"
    }
  ],
  "quiz": [
    {
      "q": "What tool does Siemens provide to migrate classic STEP 7 V5.x projects into TIA Portal?",
      "options": [
        "TIA Portal Project Migration Tool (*.s7p conversion)",
        "Windows Media Player",
        "AutoCAD Electrical",
        "Notepad++"
      ],
      "answer": 0,
      "explain": "The Migration Tool parses legacy STEP 7 V5.x project files (*.s7p), converting hardware configurations and user blocks into TIA Portal format."
    }
  ],
  "narration": {
    "vi": "Quy trình chuyển đổi project gồm nhiều bước. Đầu tiên xuất project từ phần mềm cũ sang định dạng mà Migration Tool nhận được. Tiếp theo chạy tool và xem log để biết phần nào chuyển thành công, phần nào cần làm tay. Sau đó biên dịch lại toàn bộ trong TIA Portal và xử lý lỗi từng cái một. Lỗi thường gặp là kiểu dữ liệu không khớp, hàm không còn tồn tại, hoặc địa chỉ tuyệt đối không hợp lệ.",
    "durationSec": 31,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Migrating a STEP 7 V5.x Project in TIA Portal",
      "points": [
        "Open TIA Portal and choose Migrate project",
        "Select the source project",
        "Tick Include hardware configuration if the devices are to be taken over",
        "Check the result in the migration log",
        "Adapt the program, compile it and correct all errors"
      ],
      "explain": "The migration creates a new TIA Portal project and leaves the original untouched, so it can be repeated as often as necessary. The log lists everything that could not be taken over unchanged. Work through it before compiling: its messages name the exact objects concerned, which the compiler errors that follow do not always do.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__020.png",
        "caption": "Migrate project form in TIA Portal with the option Include hardware configuration marked"
      }
    },
    {
      "kind": "concept",
      "title": "When the Two Programs Are on Different Computers",
      "points": [
        "The migration tool is run on the computer that has STEP 7 V5.x",
        "It writes the project to an intermediate file with the extension .am13",
        "Include HW and network data adds the hardware to the file",
        "The file is copied to the computer with TIA Portal",
        "There, Migrate project is started with this file as the source"
      ],
      "explain": "Old and new engineering software are often not installed on the same computer, and sometimes cannot be. The intermediate file bridges the gap: it contains everything that TIA Portal needs from the old project, in a form that does not require the old software. The remaining steps are the same as for a direct migration.",
      "figure": {
        "src": "/images/diagrams/two-pc-am13-migration-flow.svg",
        "caption": "Exporting an intermediate .am13 migration file (including HW and network data) from the legacy STEP 7 PG to the TIA Portal PC"
      }
    },
    {
      "kind": "concept",
      "title": "From the Migrated S7-300 to an S7-1500",
      "points": [
        "After the migration the project still contains the S7-300 CPU",
        "Migrate to S7-1500 replaces it with a suitable S7-1500 CPU",
        "Only the CPU is converted; the other modules are adapted by hand",
        "After compiling, both CPUs are contained in the project",
        "Then optimise: optimised blocks, new instructions, symbolic programming"
      ],
      "explain": "The work is done in two separate stages, first the software environment and then the hardware. Keeping them apart makes faults easier to assign: if the migrated program compiles for the S7-300, any later error belongs to the change of CPU. Optimisation comes last and is optional, though it is what finally makes the program take advantage of the new controller.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__019.png",
        "caption": "Message Migration completed with warnings, above the project tree of the migrated project"
      }
    },
    {
      "kind": "concept",
      "title": "Converting an S7-200 Program: What Becomes What",
      "points": [
        "The main program becomes the cycle program OB1",
        "A subroutine SBR becomes an FC; SBR0 becomes FC1",
        "An interrupt routine INT becomes a hardware or cyclic interrupt OB",
        "V memory becomes data block DB1; timers and counters receive their own DBs",
        "Functions that used SM memory are set in the CPU properties instead"
      ],
      "explain": "The structure of the program survives the conversion; the memory model does not. Every V address turns into an element of DB1, and addresses that overlapped in V memory cannot be represented there. Code generated by Micro/WIN wizards, library code and protected blocks are not converted at all and have to be written again.",
      "figure": {
        "src": "/images/diagrams/s7-200-to-s7-1200-mapping.svg",
        "caption": "Mapping S7-200 MAIN, SBR subroutines, INT routines, V-memory, and SM flags into S7-1200 OBs, FCs, DB1, and CPU properties"
      }
    },
    {
      "kind": "concept",
      "title": "After the Conversion: Compare, Complete, Test",
      "points": [
        "Rebuild all blocks, then configure the real CPU and its modules",
        "Compare the converted blocks and tags with the original program",
        "Write replacement logic for everything that was not converted",
        "Some I/O may be on different channels: reassign and rewire the terminals",
        "Download, debug and verify the program in real operation"
      ],
      "explain": "The program is first converted for an unspecified CPU, so the hardware is added afterwards. The comparison with the original is the core of the work: block by block and symbol by symbol, it shows what arrived complete, what arrived partly and what is missing. Only a test on the machine proves that the new program behaves like the old one.",
      "figure": {
        "src": "/images/diagrams/post-conversion-verification.svg",
        "caption": "Five post-conversion engineering steps: real CPU setup, block-by-block comparison, manual gap rewrite, terminal rewiring, and live testing"
      }
    },
    {
      "kind": "diagram",
      "title": "The Migrate Project Dialog",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__004.png",
        "caption": "TIA Portal start page with Migrate project selected and the fields for source and target project"
      },
      "explain": "Enter the path of the source project, then a name and a path for the new project. Whether the hardware configuration is included decides if only the program or also the devices are migrated. The source project itself is not changed."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
