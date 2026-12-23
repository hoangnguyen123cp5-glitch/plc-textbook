import { TopicContent } from '@/types/content';

export default {
  "slug": "encoder-basics",
  "sourceRef": "4.1",
  "title": "Encoder Construction and Operating Principle",
  "durationMinutes": 11,
  "summary": "A rotary encoder converts mechanical angular displacement and rotational velocity into digital electrical pulse trains.",
  "body": [
    {
      "heading": "4.1 Encoder Construction and Operating Principle",
      "text": "A rotary encoder converts mechanical angular displacement and rotational velocity into digital electrical pulse trains. In factory automation, incremental optical rotary encoders are the predominant feedback device for conveyor synchronization, web winders, and motor shafts. The physical construction comprises a precision stainless-steel shaft, an optical glass or etched metal disk patterned with radial transparent and opaque slits, an array of infrared light-emitting diodes (LEDs), and matching photodiode receivers. As the shaft rotates, the grating chops the infrared beams, generating two square-wave electrical signals: Channel A and Channel B. Crucially, the optical masks for Channel A and Channel B are physically offset by 90 electrical degrees: a geometric relationship known as Quadrature. By examining the phase relationship, the controller detects direction: when rotating clockwise (CW), Channel A leads Channel B; when rotating counter-clockwise (CCW), Channel B leads Channel A. A third channel—the Z Index channel—generates exactly one narrow pulse per full 360-degree mechanical revolution, establishing an absolute physical zero reference marker for machine homing.",
      "keyPoints": [
        "Optical Grating Mechanics: Etched glass/metal disk with alternating transparent slits; optical resolution rated in Pulses Per Revolution (PPR, e.g. 1024 or 2048 PPR)",
        "Quadrature Phase Shift (90°): Channel A leads Channel B during forward rotation; Channel B leads Channel A during reverse rotation, enabling directional sensing",
        "Z Index Marker Channel: Fires exactly one pulse per 360° mechanical turn; provides precision zero-datum homing reference independent of tooth count",
        "Electrical Output Interfaces: Push-Pull (HTL 24VDC, standard for PLC inputs), Open Collector (NPN/PNP), or Differential Line Driver (RS422 / TTL 5VDC for high noise immunity)",
        "Velocity Calculation Formula: Rotational Velocity (RPM) = (Pulses Counted per second / PPR) * 60",
        "Incremental vs Absolute Encoders: Incremental encoders lose position upon power loss (requiring homing at startup); absolute encoders report true position immediately via Gray code"
      ],
      "note": "Never use 24VDC push-pull (HTL) single-ended encoder signals over cable runs longer than 20 meters near powerful VFD cables! Fast switching edges degrade over cable capacitance. For long distances, use differential RS422 (line driver) encoders paired with an S7-1200 high-speed differential signal board (SB 1221 200kHz)."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/09-high-speed-counting/PL___Slide_4_009.jpg",
      "caption": "Incremental rotary encoder with its shaft and connecting cable"
    }
  ],
  "quiz": [
    {
      "q": "Why are the A and B pulse channels of an incremental optical encoder shifted by 90 electrical degrees (quadrature)?",
      "options": [
        "To allow the controller to determine both rotation speed and direction of rotation",
        "To double the supply voltage",
        "To provide electrical redundancy",
        "To reduce mechanical vibration"
      ],
      "answer": 0,
      "explain": "Phase quadrature allows phase detection: if A leads B, rotation is clockwise; if B leads A, rotation is counter-clockwise.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_009.jpg",
        "caption": "Optical rotary encoder slotted code disc and quadrature photo-detector assembly"
      }
    }
  ],
  "narration": {
    "vi": "Encoder tăng dần là cảm biến vị trí phổ biến nhất trong tự động hóa. Nó tạo ra hai kênh xung lệch pha 90 độ, gọi là A và B, để PLC biết chiều quay. Kênh Z là xung zero — xuất hiện đúng một lần mỗi vòng, dùng để căn chỉnh điểm gốc. Độ phân giải thường tính bằng xung mỗi vòng, ví dụ 1000 PPR nghĩa là mỗi vòng có 1000 xung.",
    "durationSec": 30,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "What an Encoder Does",
      "points": [
        "An encoder is a motion sensor that generates digital signals as it moves",
        "It converts mechanical motion into pulses that a controller can count",
        "A linear encoder responds to motion along a path",
        "A rotary encoder responds to rotation of a shaft",
        "The pulses give the speed and the position of a machine axis"
      ],
      "explain": "A PLC cannot see a shaft turning; it can only count pulses. The encoder provides them: a fixed number for every revolution or every millimetre of travel. Counting the pulses gives the position, and counting them per unit of time gives the speed, which is why almost every positioning or speed-controlled axis carries an encoder.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_009.jpg",
        "caption": "Incremental rotary encoder with its shaft and connecting cable"
      }
    },
    {
      "kind": "concept",
      "title": "How an Optical Encoder Generates Pulses",
      "points": [
        "A light source shines onto a code disc that turns with the shaft",
        "The disc carries a track of evenly spaced slots",
        "A photo sensor behind the disc receives a light pulse for each slot",
        "A squaring circuit turns the sensor signal into clean rectangular pulses",
        "The number of slots is the resolution, in pulses per revolution"
      ],
      "explain": "The principle is simple and has no parts in contact, which makes optical encoders accurate and durable. Resolution is fixed by the disc, so an encoder is ordered for a certain number of pulses per revolution. A higher resolution measures more finely, but it also produces a higher pulse frequency at the same shaft speed, and the counter must be able to follow.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_008.jpg",
        "caption": "Optical encoder principle: LED, code disk, photo sensor and squaring circuit, with an exploded view"
      }
    },
    {
      "kind": "concept",
      "title": "Incremental Encoders: Tracks A, B and Index",
      "points": [
        "The disc has one, two or at most three tracks",
        "Tracks A and B are offset by a quarter of a period, that is 90 degrees",
        "Which of A and B leads tells the controller the direction of rotation",
        "An index track gives one pulse per revolution as a reference mark",
        "Cheap and simple, but lost pulses accumulate as a position error"
      ],
      "explain": "An incremental encoder reports changes, not positions. The controller keeps the position by counting, so any pulse that is missed makes the count wrong from then on, and after a power failure the position is unknown. For this reason a machine with incremental encoders performs a reference run to a known mark before it starts work.",
      "figure": {
        "src": "/images/diagrams/encoder-quadrature-abz.svg",
        "caption": "90-degree phase-shifted A/B quadrature pulse tracks for direction sensing plus the once-per-revolution Z index pulse"
      }
    },
    {
      "kind": "concept",
      "title": "Absolute Encoders and Other Technologies",
      "points": [
        "An absolute encoder delivers the exact position directly, as a code",
        "The position is available at once after power-up, with no reference run",
        "By technology: optical, magnetic, mechanical and resistive encoders",
        "Optical types offer the highest resolution"
      ],
      "explain": "Where a reference run is impossible or too slow, for example on a robot joint or a crane, an absolute encoder is used in spite of its higher price. The technology is chosen for the environment as much as for accuracy: the light path of an optical encoder suffers from dust and oil, which magnetic encoders tolerate much better.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PL___Slide_4_026.jpg",
        "caption": "Rotary encoders of several sizes and shaft types"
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
