import { TopicContent } from '@/types/content';

export default {
  "slug": "migration-paths",
  "title": "Migration Paths and Tooling",
  "durationMinutes": 12,
  "summary": "Siemens establishes formal, well-defined hardware replacement paths and software migration tools to assist engineers during modernization.",
  "body": [
    {
      "heading": "Migration Paths and Tooling",
      "text": "Siemens establishes formal, well-defined hardware replacement paths and software migration tools to assist engineers during modernization. The official hardware migration matrix dictates: (1) SIMATIC S7-200 micro-controllers migrate to SIMATIC S7-1200. Because S7-200 used the proprietary STEP 7 Micro/WIN software with a unique memory architecture, there is no direct automatic project converter; applications require a structured manual rewrite using the legacy program printout and I/O list as a functional specification. (2) SIMATIC S7-300 and S7-400 systems migrate to SIMATIC S7-1500. For this path, Siemens provides the automated TIA Portal Migration Tool (or the integrated 'Migrate Project' function in TIA Portal V13 through V19). The tool parses original STEP 7 Classic projects (*.s7p), automatically converting hardware racks, symbolic tag tables, standard Data Blocks, and most Ladder/FBD logic blocks into equivalent TIA Portal objects. (3) Decentralized Periphery: Legacy ET 200M remote racks migrate to modern ET 200MP or high-density ET 200SP stations, cutting physical panel footprint by up to 50% while upgrading communication from PROFIBUS-DP to PROFINET.",
      "keyPoints": [
        "S7-200 to S7-1200 Migration Path: No automated code converter; requires manual code re-engineering utilizing standardized IEC logic blocks",
        "S7-300/400 to S7-1500 Migration Path: Supported by the automated TIA Migration Tool; converts hardware, tags, DBs, and standard OB/FC/FB rungs",
        "TIA Migration Tool Software: Standalone utility executed on the computer hosting STEP 7 Classic; exports project into an intermediate '*.am19' migration file",
        "Automated Conversion Scope: Converts standard LAD/FBD blocks, DB structures, and symbol tables; leaves complex indirect addressing for manual review",
        "Non-Convertible Technologies: Siemens GRAPH (SFC), HiGraph, legacy communication FBs, and non-standard vendor libraries require manual recoding",
        "ET 200M to ET 200SP / MP: High-density modular distributed I/O modules provide push-in terminal blocks and integrated PROFINET switches"
      ],
      "note": "Before executing project migration in TIA Portal, all proprietary add-on software packages (such as S7-GRAPH, S7-SCL, or Distributed Safety) that were installed in the original STEP 7 Classic environment must be installed or cleanly removed, or the migration tool will reject the source file."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/14-system-upgrade/PLC___Slide__013.png",
      "caption": "S7-1500, S7-1200 and ET 200SP on PROFINET, connected to a PC station running WinCC"
    }
  ],
  "quiz": [
    {
      "q": "What is the direct, officially recommended Siemens migration path for legacy S7-300 automation systems?",
      "options": [
        "Upgrade to SIMATIC S7-1500 and TIA Portal",
        "Downgrade to S7-200",
        "Replace with relays",
        "Switch to standard Arduino boards"
      ],
      "answer": 0,
      "explain": "The SIMATIC S7-1500 family is the direct technological successor to the S7-300, delivering high-speed backplane communication and seamless TIA integration."
    }
  ],
  "narration": {
    "vi": "Siemens hỗ trợ hai lộ trình chuyển đổi phổ biến: S7-200 lên S7-1200, và S7-300 lên S7-1500. TIA Migration Tool giúp tự động chuyển đổi một phần cấu hình phần cứng và chương trình. Tuy nhiên không phải tất cả đều chuyển được tự động — một số block đặc thù, địa chỉ ký hiệu và cấu trúc dữ liệu cần người kỹ sư xem xét và điều chỉnh thủ công sau khi tool chạy xong.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Two Standard Paths",
      "points": [
        "S7-200 to S7-1200: from STEP 7-Micro/WIN to STEP 7 in TIA Portal",
        "A conversion tool translates the S7-200 program",
        "S7-300 to S7-1500: from STEP 7 V5.x to TIA Portal",
        "The function Migrate project takes over the STEP 7 V5.x project",
        "In both cases the result must be completed and tested by an engineer"
      ],
      "explain": "Each old family has a designated successor, and the tools are built for exactly these paths. Choosing the designated path means that most of the program is carried over by the tool. Any other combination, for instance from an S7-200 directly to an S7-1500, means rewriting far more of the program by hand.",
      "figure": {
        "src": "/images/diagrams/plc-upgrade-paths.svg",
        "caption": "Official Siemens hardware and software migration paths: S7-200 to S7-1200 and S7-300/400 to S7-1500 in TIA Portal"
      }
    },
    {
      "kind": "concept",
      "title": "Hardware Migration: What Has to Be Selected",
      "points": [
        "The CPU",
        "The I/O modules",
        "Process monitoring and control, including the HMI software and hardware",
        "The communication standards",
        "Only the CPU is converted automatically; other modules are adapted by hand"
      ],
      "explain": "Software tools do not choose hardware. For every module of the old station a current equivalent has to be found, with the same signals, the same number of channels and, ideally, the same terminal arrangement. The hardware configuration of a STEP 7 V5.x project can be imported into the TIA Selection Tool, which proposes replacements.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__013.png",
        "caption": "S7-1500, S7-1200 and ET 200SP on PROFINET, connected to a PC station running WinCC"
      }
    },
    {
      "kind": "concept",
      "title": "Requirements for Converting an S7-200 Program",
      "points": [
        "STEP 7-Micro/WIN V4.0 SP6 or later and the conversion tool are installed",
        "STEP 7 Basic V10.5 SP2, or STEP 7 V11 SP2 or later, is installed",
        "The program was created in SIMATIC mode; IEC mode is not supported",
        "The program is saved in LAD and compiles without errors",
        "Password protection is removed; protected blocks are not converted"
      ],
      "explain": "The tool converts what it can read, and it reads only clean LAD programs. Preparing the old program is therefore the first step of the conversion: remove the protection, switch every block to LAD and compile until no error remains. Each problem solved in the familiar old software is one that does not have to be found in the new one.",
      "figure": {
        "src": "/images/slides/03-binary-operations/03-bin_carved_028.png",
        "caption": "Legacy S7-200 SIMATIC-mode timer network (T37) in LAD and STL — clean unencrypted SIMATIC LAD is required before conversion"
      }
    },
    {
      "kind": "concept",
      "title": "Checks Before Migrating a STEP 7 V5.x Project",
      "points": [
        "The required software packages are installed and licensed",
        "The structure of the project is known",
        "It is known whether the project contains WinCC or WinCC flexible parts",
        "It is checked whether message numbers are used",
        "The source project is consistent and can be compiled"
      ],
      "explain": "A migration transfers a project in the state in which it is found. Inconsistencies that the old software tolerated become errors in TIA Portal, where they are harder to trace back. An hour spent checking and cleaning the source project typically saves several hours of interpreting the migration log afterwards.",
      "figure": {
        "src": "/images/slides/14-system-upgrade/PLC___Slide__007.png",
        "caption": "Verifying block consistency and message numbers inside STEP 7 V5.x SIMATIC Manager prior to running TIA Migration"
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
