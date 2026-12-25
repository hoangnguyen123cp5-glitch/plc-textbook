import { TopicContent } from '@/types/content';

export default {
  "slug": "programming-console",
  "sourceRef": "5.3",
  "title": "Programming Console",
  "durationMinutes": 8,
  "summary": "In industrial environments where portable laptops are prohibited or unavailable during emergency breakdowns, handheld programming consoles (HPP) provide direct, ruggedized access to PLC memory.",
  "body": [
    {
      "heading": "5.3 Programming Console",
      "text": "In industrial environments where portable laptops are prohibited or unavailable during emergency breakdowns, handheld programming consoles (HPP) provide direct, ruggedized access to PLC memory. Devices like the Omron CQM1-PRO01 or Mitsubishi FX-20P connect directly to the CPU's serial communication port without requiring operating system booting or license activations. The programming console features a liquid crystal display (LCD) and a tactile keypad labeled with direct machine mnemonics: LD (Load), AND, OR, OUT, SET, RST, TIM, CNT, and numeric keys. The console operates across three primary functional modes: PROGRAM mode (for entering or modifying mnemonic ladder statements while the CPU scan is halted), MONITOR mode (which allows live online monitoring of contact states, modifying bit registers, forcing outputs, and reading current timer/counter values while the machine executes), and RUN mode (for dedicated execution with edit operations locked out). Technicians frequently use consoles to clear CPU memory faults or force an output coil to test a suspect contactor.",
      "keyPoints": [
        "Handheld Programmer Purpose: Portable, battery-free field diagnostic unit powered directly from the PLC backplane serial communication bus",
        "Mode Selector Switch: PROGRAM (CPU stopped, full memory editing), MONITOR (CPU executing, live data monitoring & bit forcing), RUN (read-only execution)",
        "Direct Mnemonic Entry: Programs entered in Statement List format (e.g. LD X000 -> AND X001 -> OUT Y000) directly into internal RAM",
        "Live Diagnostic Monitoring: Displays real-time boolean states, accumulated timer ticks, and error fault codes on multi-line LCD screens",
        "Emergency Forcing: Allows immediate software overriding of physical inputs and outputs to diagnose suspected field contact failures",
        "Modern Transition: Modern facilities replace dedicated consoles with ruggedized industrial tablets running Web-based diagnostic servers"
      ],
      "note": "Always return the programming console mode switch to RUN before disconnecting the cable! Leaving a PLC in MONITOR mode permits accidental keystrokes from unauthorized operators to modify active registers or force machine actuators."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/06-other-plc-brands/06-oth_carved_037.png",
      "caption": "Omron programming console with its LCD, mode selector and keypad"
    }
  ],
  "quiz": [
    {
      "q": "What instruction mnemonic is used on legacy handheld consoles to start a new ladder rung from the power rail?",
      "options": [
        "LOAD (LD)",
        "OUT",
        "AND",
        "OR"
      ],
      "answer": 0,
      "explain": "The LD (Load) mnemonic loads a contact directly connected to the left power rail."
    }
  ],
  "narration": {
    "vi": "Console lập trình cầm tay cho phép lập trình PLC trực tiếp mà không cần máy tính, rất hữu ích khi bảo trì tại hiện trường. Với Omron, bạn nhập lệnh bằng cách gõ mã lệnh và địa chỉ toán hạng qua bàn phím nhỏ trên console. Màn hình hiển thị từng dòng lệnh theo dạng mnemonic. Thứ tự thao tác thường là chọn chế độ Program, nhập địa chỉ ô nhớ, gõ lệnh rồi bấm Enter để xác nhận từng bước.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Programming Without a Computer",
      "points": [
        "A hand-held console connects directly to the PLC; no computer is needed",
        "The program is entered as instruction lines, not as a diagram",
        "Memory capacity and user interface are limited compared with PC software",
        "Suited to small changes at the machine and to older controllers"
      ],
      "explain": "Before laptops were common on the shop floor, the console was the only way to program a PLC. It survives where a small correction must be made at the machine or where an older controller has no modern interface. Its small display shows one instruction at a time, so the user must be able to picture the ladder diagram from the list.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_037.png",
        "caption": "Omron programming console with its LCD, mode selector and keypad"
      }
    },
    {
      "kind": "concept",
      "title": "Entering a Rung as Instruction Lines",
      "points": [
        "LD starts a new rung with a normally open contact",
        "AND adds a contact in series; OR adds a contact in parallel",
        "OUT writes the result of the rung to an output or an internal bit",
        "Example: LD X1, OR X2, OUT Y0 switches Y0 on when X1 or X2 is on"
      ],
      "explain": "Each key press on the console corresponds to one element of the ladder diagram, read from left to right and from top to bottom. The mnemonics are close to the instruction list of IEC 61131-3 and are nearly the same on Omron and Mitsubishi. Being able to read them is still useful today, since many manuals document examples in this form.",
      "figure": {
        "src": "/images/diagrams/handheld-programmer-fx10p.svg",
        "caption": "Hand-held programmer in the style of the Mitsubishi FX-10P-E, with the keys for LD X1, OR X2, OUT Y0"
      }
    },
    {
      "kind": "concept",
      "title": "Finding Instruction Help in CX-Programmer",
      "points": [
        "Help > Instruction Reference describes each instruction of the selected family",
        "Help > FB Library Reference documents ready-made function blocks",
        "The library includes sample code for common PLCs, drives and servos",
        "View > Toolbars selects which toolbars the window shows"
      ],
      "explain": "With a new brand, the fastest way to become productive is to know where the reference is. Instruction names and operand order differ between manufacturers even when the function is identical, so guessing costs more time than looking up. The built-in reference always matches the installed software version, which a search on the internet does not guarantee.",
      "figure": {
        "src": "/images/slides/06-other-plc-brands/06-oth_carved_022.jpg",
        "caption": "Start screen of Omron CX-Programmer, version 9.1"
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
