import { TopicContent } from '@/types/content';

export default {
  "slug": "analog-in-motion",
  "sourceRef": "4.5",
  "title": "Analog Signal Handling in Motion Applications",
  "durationMinutes": 9,
  "summary": "While pulse-train output (PTO) is dominant for stepper and low-cost servo drives, heavy industrial motion applications—including large conveyor drives, centrifugal extruders, web unwinders, and ove...",
  "body": [
    {
      "heading": "4.5 Analog Signal Handling in Motion Applications",
      "text": "While pulse-train output (PTO) is dominant for stepper and low-cost servo drives, heavy industrial motion applications—including large conveyor drives, centrifugal extruders, web unwinders, and overhead bridge cranes—frequently utilize variable frequency drives (VFDs) and heavy-duty AC servodrives commanded via analog velocity setpoints. The S7-1200 interfaces to these drives via high-resolution analog output modules (SM 1232, 14-bit) generating bipolar ±10V DC speed commands where polarity dictates motor rotation direction (-10V = full speed reverse, 0V = standstill, +10V = full speed forward). Closed-loop position regulation is implemented within the PLC: the controller reads instantaneous position feedback from an incremental encoder connected to an HSC channel or an absolute magnetostrictive linear transducer connected to an analog input channel. In software, a position error comparator continuously computes: e = Target_Position - Actual_Position, multiplying error by a position proportional gain to generate the analog speed setpoint. To ensure smooth motion, software S-curve ramp generators profile the speed demand, preventing abrupt acceleration steps that cause mechanical backlash and belt slipping.",
      "keyPoints": [
        "Bipolar Analog Interface (±10V): Industry standard velocity reference; voltage magnitude commands speed, polarity commands direction",
        "High-Resolution Analog Output: 14-bit SM 1232 module provides 16,384 discrete steps, ensuring smooth acceleration without velocity stepping",
        "Closed-Loop Position Loop: PLC executes closed-loop algorithm: reads position via HSC or linear transducer, computes error, outputs analog speed demand",
        "Linear Displacement Transducers: Magnetostrictive or optical linear scales outputting 0–10V or 4–20mA provide absolute carriage position feedback",
        "Software Velocity Profiling: Ramping algorithms govern acceleration, steady-state run, deceleration, and creep-to-target phases to prevent mechanical overshoot",
        "Analog Torque Limiting: Secondary analog output channels command drive torque limits to protect sensitive web materials from breaking during winding",
        "Drive Ready/Fault Interlocks: Digital handshake lines (Drive Enabled, Drive Running, Drive Faulted) wired to PLC discrete I/O supervise drive safety"
      ],
      "note": "Always bond the shield of the ±10V analog speed reference cable directly to the metal enclosure grounding bar using a high-conductivity saddle clamp. Electrical noise induced by the adjacent motor power inverter will cause analog speed setpoint jitter, leading to motor hunting and rough bearing vibration."
    }
  ],
  "figures": [
    {
      "src": "/images/slides/09-high-speed-counting/PLC___Slide__008.png",
      "caption": "NORM_X and SCALE_X converting a setpoint into an integer from 0 to 27648 for the output word %QW80"
    }
  ],
  "quiz": [
    {
      "q": "What analog signal format is conventionally used to command bidirectional velocity on AC Variable Frequency Drives?",
      "options": [
        "0–10V unipolar",
        "±10V bipolar voltage signal",
        "0–20mA current loop",
        "5V TTL logic"
      ],
      "answer": 1,
      "explain": "A ±10V bipolar command represents full reverse speed at −10V, standstill at 0V, and full forward speed at +10V."
    }
  ],
  "narration": {
    "vi": "Trong ứng dụng motion control, tín hiệu analog thường dùng để đặt tốc độ hoặc lực. Ví dụ, joystick 0–10V có thể ánh xạ sang tốc độ 0–3000 vòng mỗi phút. PLC đọc giá trị analog qua module AI, chuẩn hóa về đơn vị kỹ thuật, rồi truyền xuống drive. Điều quan trọng là lọc nhiễu và giới hạn tốc độ thay đổi để tránh giật cơ học.",
    "durationSec": 29,
    "by": "ai",
    "updatedAt": "2026-10-19"
  },
  "slides": [
    {
      "kind": "concept",
      "title": "Analog Setpoints for Drives",
      "points": [
        "Many drives take their speed setpoint as an analog voltage",
        "A bipolar +/-10 V signal gives the direction by its sign and the speed by its size",
        "The output word for +/-10 V runs from -27648 to +27648",
        "For a bipolar voltage output, the MIN of SCALE_X is therefore -27648, not 0"
      ],
      "explain": "A pulse train suits steppers and small servos; larger drives are commonly commanded by an analog setpoint. The program computes the speed in engineering units and converts it with NORM_X and SCALE_X into the raw value of the output. Forgetting the negative half of a bipolar range is a typical error: the drive then runs in one direction only.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__008.png",
        "caption": "NORM_X and SCALE_X converting a setpoint into an integer from 0 to 27648 for the output word %QW80"
      }
    },
    {
      "kind": "concept",
      "title": "Worked Example: Monitoring the Level of a Tank",
      "points": [
        "A sensor measures the level and delivers 0 to 10 V",
        "0 V corresponds to 100 litres and 10 V to 1000 litres",
        "The sensor is connected to the first analog input of the CPU, %IW64",
        "Tank1_max (%Q0.0) indicates a level above 990 litres",
        "Tank1_min (%Q0.1) indicates a level below 110 litres"
      ],
      "explain": "The example brings together everything needed for an analog measurement: wiring to an input, a tag table, a conversion to engineering units and a comparison with limits. Note that the range does not start at zero. A level of 100 litres at 0 V means the offset must appear in the scaling, otherwise the readings are too low, by 100 litres when the tank is at its lowest level.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__010.png",
        "caption": "Assignment list: %IW64 level of tank 1, %Q0.0 above 990 liters, %Q0.1 below 110 liters"
      }
    },
    {
      "kind": "concept",
      "title": "Normalise and Scale the Level in a Function",
      "points": [
        "A function FC1, Filling_level_tank1, is created in LAD",
        "Local tags: tank_level_AI as input, tank_level_real and tank_level_norm as temp",
        "NORM_X with MIN 0 and MAX 27648 delivers a real number from 0.0 to 1.0",
        "SCALE_X with MIN 100.0 and MAX 1000.0 delivers the level in litres"
      ],
      "explain": "Putting the conversion into a function with its own local tags makes it reusable: a second tank needs only a second call with other addresses. The limits of SCALE_X are the physical values at the two ends of the sensor range, 100 and 1000 litres. If the sensor is exchanged for one with another range, only these two numbers change.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__044.png",
        "caption": "Network 1: NORM_X from 0 to 27648, followed by SCALE_X to the range 100.0 to 1000.0"
      }
    },
    {
      "kind": "concept",
      "title": "Compare with the Limits and Call the Function",
      "points": [
        "tank_max is set when the level is at or above 990.0 litres",
        "tank_min is set when the level is at or below 110.0 litres",
        "FC1 must be called in OB1, otherwise it is never executed",
        "At the call, %IW64 and the two outputs are connected to the parameters",
        "After the download, monitoring shows the level and both indications online"
      ],
      "explain": "The comparisons work on the scaled value, so the limits appear in the program in litres, exactly as in the specification. A block that is written but not called is a common beginner's error: it compiles without complaint and simply does nothing. Checking the call structure is therefore the first step when a function appears to have no effect.",
      "figure": {
        "src": "/images/slides/09-high-speed-counting/PLC___Slide__042.png",
        "caption": "Networks 2 and 3: the level is compared with 990.0 and 110.0 to set tank_max and tank_min"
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
