import { TopicContent } from '@/types/content';

export default {
  "slug": "profinet-profibus",
  "sourceRef": "6.2",
  "title": "PROFINET and PROFIBUS",
  "durationMinutes": 15,
  "summary": "For high-performance plant-wide coordination, modern automated manufacturing relies on standardized fieldbus and Industrial Ethernet protocols: PROFIBUS and PROFINET.",
  "body": [
    {
      "heading": "6.2 PROFINET and PROFIBUS",
      "text": "For high-performance plant-wide coordination, modern automated manufacturing relies on standardized fieldbus and Industrial Ethernet protocols: PROFIBUS and PROFINET. PROFIBUS-DP (Decentralized Periphery) is an RS485-based token-ring master-slave fieldbus operating at speeds up to 12 Mbps over purple shielded cables. The S7-1200 interfaces to PROFIBUS via the CM 1243-5 (DP Master) or CM 1242-5 (DP Slave) modules. Today, PROFINET IO (Industrial Ethernet based on IEEE 802.3 standard at 100 Mbps full duplex) is the global standard for industrial networking, integrated natively onto every S7-1200 CPU. PROFINET replaces cyclic token-passing with deterministic Ethernet frames: Real-Time (RT) communication bypasses the standard TCP/IP protocol stack directly at Layer 2 (MAC level), delivering deterministic cycle update times under 1 ms with microsecond jitter. A PROFINET IO network comprises three device roles: the IO Controller (the PLC CPU executing logic), IO Devices (distributed remote I/O racks like ET 200SP, valve manifolds, and SINAMICS drives), and IO Supervisors (engineering workstations running TIA Portal). Devices are identified globally by unique symbolic PROFINET Device Names assigned in TIA Portal and resolved to IP addresses via the Discovery and Configuration Protocol (DCP). Third-party devices are integrated into TIA Portal by importing standardized XML-based GSDML (General Station Description Markup Language) device profile files.",
      "keyPoints": [
        "PROFINET Industrial Ethernet: Standard 100 Mbps full duplex; Cat5e shielded twisted pair with green industrial jacket; standard RJ45 or M12 connectors",
        "Real-Time (RT) Communication: Layer 2 priority tagging (IEEE 802.1Q) bypasses TCP/IP stack overhead, delivering deterministic cyclic data exchange (< 1 ms)",
        "Isochronous Real-Time (IRT): Hardware-synchronized Ethernet utilizing dedicated ASIC switches for jitter < 1 µs; essential for multi-axis coordinated motion",
        "PROFINET Device Naming: Devices are addressed by symbolic names (e.g. 'et200sp-conveyor1') rather than static IPs; DCP protocol resolves names to IP addresses automatically",
        "GSDML Device Description Files: Standardized XML device description files downloaded from manufacturers to integrate third-party drives and sensors into TIA Portal",
        "Media Redundancy Protocol (MRP): Ring network topology providing bumpless recovery (< 200 ms) in the event of a severed Ethernet cable",
        "PROFIBUS-DP Comparison: Legacy 12 Mbps token-ring fieldbus; requires specialized 9-pin Sub-D connectors with built-in terminating resistors and diagnostic LEDs"
      ],
      "note": "Always assign unique PROFINET Device Names to all distributed stations using TIA Portal before connecting them to the plant network! Unlike commercial office networks where IP addresses are primary, a PROFINET IO Controller will refuse to communicate with a remote I/O rack if its internal device name does not match the project configuration."
    }
  ],
  "figures": [
    {
      "src": "/images/diagrams/profinet-network-diagram.jpg",
      "caption": "Figure 11.2: PROFINET Real-Time (RT/IRT) Industrial Ethernet Topology with S7-1200 & ET 200SP I/O"
    }
  ],
  "quiz": [
    {
      "q": "What is the primary architectural advantage of PROFINET Industrial Ethernet over legacy PROFIBUS-DP?",
      "options": [
        "100 Mbps to 1 Gbps full-duplex bandwidth, standard CAT5e/CAT6 RJ45 cabling, integrated IT web services, and ring redundancy (MRP)",
        "PROFINET does not use IP addresses",
        "PROFINET requires purple serial cables",
        "PROFINET runs on 9V batteries"
      ],
      "answer": 0,
      "explain": "PROFINET combines high-speed real-time determinism with ubiquitous Ethernet hardware, fiber optic media, and enterprise network integration."
    }
  ],
  "narration": {
    "vi": "PROFIBUS-DP là chuẩn trường truyền thống của Siemens, dùng cáp hai dây xoắn, tốc độ tối đa 12 Mbps. PROFINET là thế hệ kế tiếp chạy trên Ethernet công nghiệp, nhanh hơn và hỗ trợ đến mức độ thời gian thực IRT. Trong TIA Portal, bạn kéo thả thiết bị vào Network View, gán địa chỉ, rồi TIA tự sinh cấu hình truyền thông. Không cần lập trình thêm cho dữ liệu I/O chu kỳ.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "PROFINET: Industrial Ethernet for Automation",
      "points": [
        "PROFINET stands for Process Field Net",
        "It is an industrial standard for data transmission over Industrial Ethernet",
        "Data is delivered within tight time limits, in the order of 1 ms or less",
        "Topologies: star and ring, with electrical, optical or wireless links",
        "It uses standard Ethernet cabling and switches"
      ],
      "explain": "PROFINET brings the technology of office networks to the machine and adds what a machine needs: guaranteed timing. One cable carries the cyclic I/O data, the engineering access and the diagnostic information. For the S7-1200 it is the native network: the port on the CPU serves programming, HMI panels, distributed I/O and other controllers alike.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__007.png",
        "caption": "PROFINET devices connected in a star through a standard Ethernet switch"
      }
    },
    {
      "kind": "concept",
      "title": "What PROFINET Offers",
      "points": [
        "Real-time performance for automation",
        "A faulty device can be replaced without an engineering tool",
        "A topology map and diagnostics shorten commissioning and fault finding",
        "PROFIsafe: safety-related and standard data share the same network",
        "Existing fieldbus systems are integrated through proxies"
      ],
      "explain": "The practical benefits appear in maintenance more than in programming. When a device fails, its replacement takes over name and parameters from the controller, so a technician can exchange it without a laptop. Proxies protect earlier investment: a plant with working PROFIBUS segments can add PROFINET step by step instead of replacing everything.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__004.jpeg",
        "caption": "PROFINET backbone linked through proxies to a PROFIBUS segment and another fieldbus"
      }
    },
    {
      "kind": "concept",
      "title": "PROFIBUS: The Classic Fieldbus",
      "points": [
        "A serial fieldbus on twisted-pair cable with the RS485 interface",
        "Several masters pass a token; each master polls its slaves",
        "DP (decentralised periphery): 9.6 kbit/s to 12 Mbit/s over 100 to 1200 m",
        "PA: process instruments at 31.25 kbit/s, up to 1900 m, intrinsically safe",
        "FMS: peer-to-peer at control level, now replaced by Ethernet solutions"
      ],
      "explain": "PROFIBUS DP made distributed I/O practical and is installed in very large numbers, so it will be met in existing plants for many years. Speed and distance are traded against each other: the higher the transmission rate, the shorter the permitted segment. PA devices are not connected to the controller directly; a coupler links them to the faster DP network.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__018.png",
        "caption": "PROFIBUS line with S7-400 and S7-300 controllers, an ET 200S station and a DP/PA coupler"
      }
    },
    {
      "kind": "concept",
      "title": "PROFIBUS and PROFINET Compared",
      "points": [
        "PROFIBUS: serial transmission at up to 12 Mbit/s on a terminated bus line",
        "PROFINET: Ethernet at 100 Mbit/s and more, full duplex, through switches",
        "A PROFINET message can carry more information than a PROFIBUS message",
        "PROFINET runs standard IT services next to the real-time data",
        "Both can be combined in one plant through a proxy"
      ],
      "explain": "For a new machine PROFINET is the normal choice today: it is faster, has more bandwidth, needs no bus termination and allows free topologies. PROFIBUS remains relevant for existing installations and for process instruments in hazardous areas. An automation engineer should therefore be able to read both in a network diagram.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__020.jpeg",
        "caption": "A PROFINET network and a PROFIBUS network joined in one installation"
      }
    },
    {
      "kind": "concept",
      "title": "Data Exchange Between Two PLCs with PUT and GET",
      "points": [
        "Step 1: call PUT and GET from the S7 communication folder",
        "Step 2: create an S7 connection between the two CPUs in the network view",
        "Step 3: enter the connection ID and the data areas at the blocks",
        "ADDR points to the memory area in the partner; SD and RD name the local areas",
        "The partner CPU must permit access with PUT/GET communication"
      ],
      "explain": "PUT writes data into the partner CPU and GET reads data from it; the partner needs no program for this. That makes the method easy, and also a point to handle with care, since any connected controller may change the addressed data. Current CPUs therefore block PUT and GET until the access is explicitly permitted in their protection settings.",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__002.png",
        "caption": "PUT and GET blocks in a network, beside the S7 communication folder of the instruction list"
      }
    },
    {
      "kind": "diagram",
      "title": "Checking the S7 Connection",
      "figure": {
        "src": "/images/slides/11-communication/PLC___Slide__025.png",
        "caption": "Connections table listing the S7 connections between PLC_1 and PLC_2 with their local IDs"
      },
      "explain": "Each row is one connection: its name, the local CPU, the partner and the local ID. The ID shown here is the value entered at the ID input of PUT and GET. If the blocks report an error, compare this table with the block parameters first."
    },
    {
      "kind": "quiz",
      "title": "Quick Check",
      "questionIndex": 0
    }
  ],
  "status": "review"
} satisfies TopicContent;
