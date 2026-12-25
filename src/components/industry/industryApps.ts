/* Data and drawings for the seven applications in the chapter "PLCs in industry".
   The drawings are SVG strings built only from the constants in this file. */

/** State of a drawing: levels and counts are numbers, on/off signals are 1 or missing. */
export type State = Record<string, number>;
export type Flag = number | boolean | undefined;

export interface Situation {
  label: string;
  reads: string;
  acts: string;
  state: State;
}
export interface IndustryApp {
  name: string;
  heading: string;
  intro: string;
  draw: (c: State) => string;
  situations: Situation[];
  signals: [string, string][];
  never: string[];
  real: string;
  sources: [string, string][];
  /** Lesson slug, topic slug and link text. */
  lessons: [string, string][];
  /** Name of the matching machine in the PLC Compiler. */
  machine?: string;
}

export const INK = '#17191b',
  ST = '#c3c9ce',
  DK = '#7d868e',
  ON = '#22b14c',
  BAD = '#c0271a',
  W = '#4a90c8';
export const t = (x: number, y: number, s: string, a = 'middle', c = INK, w = 400) =>
  `<text x="${x}" y="${y}" text-anchor="${a}" fill="${c}" font-weight="${w}" font-size="14" font-family="Segoe UI,Arial,sans-serif">${s}</text>`;
export const pipe = (d: string, on: Flag, c = W, w = 12) =>
  `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 3}"/><path d="${d}" fill="none" stroke="${on ? c : '#e8ebed'}" stroke-width="${w}"/>${on ? `<path class="flow" d="${d}" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5"/>` : ''}`;
export const cross = (x: number, y: number, r = 22) =>
  `<path d="M${x - r} ${y - r}L${x + r} ${y + r}M${x + r} ${y - r}L${x - r} ${y + r}" stroke="${BAD}" stroke-width="5"/>`;
// pump seen from the side: volute, discharge upwards, finned motor on the left
const pump = (x: number, y: number, on: Flag, n: string, bad?: Flag) =>
  `<g stroke="${INK}" stroke-width="1.5"><path d="M${x - 78} ${y + 34}H${x + 30}V${y + 26}H${x - 78}Z" fill="${DK}"/><rect x="${x - 76}" y="${y - 19}" width="50" height="38" rx="4" fill="${on ? ON : ST}"/><path d="M${x - 68} ${y - 10}H${x - 34}M${x - 68} ${y - 2}H${x - 34}M${x - 68} ${y + 6}H${x - 34}" stroke-width="1"/><rect x="${x - 26}" y="${y - 5}" width="12" height="10" fill="${DK}"/><circle cx="${x + 4}" cy="${y}" r="24" fill="${ST}"/><circle cx="${x + 4}" cy="${y}" r="9" fill="#fff"/></g>${bad ? cross(x - 50, y) : ''}${t(x - 50, y - 28, n)}`;
const valve = (x: number, y: number, on: Flag, n: string, dy = 30) =>
  `<g stroke="${INK}" stroke-width="1.5"><path d="M${x - 15} ${y - 11}L${x + 15} ${y + 11}V${y - 11}L${x - 15} ${y + 11}Z" fill="${on ? ON : '#fff'}"/><path d="M${x} ${y}V${y - 18}"/><path d="M${x - 13} ${y - 18}a13 11 0 0 1 26 0Z" fill="${DK}"/></g>${t(x, y + dy, n)}`;
export const sens = (x: number, y: number, n: string, al?: Flag) =>
  `<circle cx="${x}" cy="${y}" r="17" fill="#fff" stroke="${al ? BAD : INK}" stroke-width="${al ? 3.5 : 1.5}"/>${t(x, y + 5, n, 'middle', al ? BAD : INK, 600)}`;
export const fan = (x: number, y: number, r: number, on: Flag) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="2"/><g class="${on ? 'spin' : ''}"><circle cx="${x}" cy="${y}" r="${r - 3}" fill="none"/>${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a} ${x} ${y})" d="M${x} ${y}q${r * 0.55} ${-r * 0.2} ${r * 0.35} ${-r * 0.8}q${-r * 0.4} ${-r * 0.05} ${-r * 0.35} ${r * 0.8}" fill="${on ? ON : ST}" stroke="${INK}"/>`).join('')}</g><circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="${DK}" stroke="${INK}"/>`;
export const lamp = (x: number, y: number, c: string, r = 8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;
export const svg = (l: string, b: string) => `<svg viewBox="0 0 900 360" role="img" aria-label="${l}">${b}</svg>`;
export const ground = (y: number) => `<path d="M0 ${y}H900V360H0Z" fill="#dfe3e6"/><path d="M0 ${y}H900" stroke="${INK}" stroke-width="1.5"/>`;

export const INDUSTRY_APPS: IndustryApp[] = [
  {
    name: 'Water supply',
    heading: 'A booster station keeps the water tank filled',
    intro:
      'Homes use little water at night and a lot in the morning. The tank covers the difference, and the PLC decides when one or two pumps must refill it. The two pumps take turns as first pump, so that they wear equally.',
    draw: (c) => {
      const y = 215 - c.lv * 1.5;
      return svg(
        'Supply tank, two booster pumps and a raised storage tank',
        ground(300) +
          `<rect x="30" y="190" width="150" height="110" fill="#fff"/><rect x="30" y="${c.dry ? 288 : 215}" width="150" height="${c.dry ? 12 : 85}" fill="${W}"/><rect x="30" y="190" width="150" height="110" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
          t(105, 180, 'Supply tank') +
          pipe('M180 282H270V130H424', c.p1) +
          pipe('M270 282H270V250H424', c.p2) +
          pipe('M452 106V60H640', c.p1 || c.p2) +
          pipe('M452 226V166H510V60', c.p2) +
          pump(448, 130, c.p1, 'Pump 1', c.bad) +
          pump(448, 250, c.p2, 'Pump 2') +
          `<g stroke="${INK}" stroke-width="2.5"><path d="M655 220L640 300M785 220L800 300M655 262H785" fill="none" stroke="${DK}" stroke-width="7"/><rect x="640" y="50" width="160" height="170" fill="#fff"/><rect x="640" y="${y}" width="160" height="${220 - y}" fill="${W}"/><rect x="640" y="50" width="160" height="170" fill="none"/><path d="M632 50Q720 14 808 50Z" fill="${ST}"/></g>` +
          sens(720, 128, 'LT') +
          t(720, 164, c.lv + ' %', 'middle', INK, 700) +
          pipe('M800 205H850V300', true, W, 9) +
          t(845, 325, 'To homes') +
          sens(222, 235, 'LS', c.dry),
      );
    },
    situations: [
      {
        label: 'Tank is full',
        reads: 'Level 95 %, above the upper limit.',
        acts: 'Both pumps are off. The town is supplied from the tank.',
        state: { lv: 95 },
      },
      {
        label: 'Level is falling',
        reads: 'Level 55 %, below the start limit of pump 1.',
        acts: 'Pump 1 starts and runs until the upper limit. The gap between the start and stop limits keeps it from switching on and off all the time.',
        state: { lv: 55, p1: 1 },
      },
      {
        label: 'Morning peak',
        reads: 'Level 30 %, still falling although pump 1 runs.',
        acts: 'Pump 2 starts as well.',
        state: { lv: 30, p1: 1, p2: 1 },
      },
      {
        label: 'Pump 1 fails',
        reads: 'The overload relay of pump 1 has tripped.',
        acts: 'Pump 1 is switched off and locked, pump 2 takes over, and the operator gets an alarm.',
        state: { lv: 50, p2: 1, bad: 1 },
      },
    ],
    signals: [
      ['Level transmitter, 4–20 mA', 'Analog input'],
      ['Low-level switch in the supply tank', 'Digital input'],
      ['Overload contacts of both pumps', 'Digital inputs'],
      ['Pump contactors 1 and 2', 'Digital outputs'],
      ['Level and alarms to the control room', 'Network'],
    ],
    never: [
      'No pump runs when the supply tank is empty, because a dry pump is soon damaged.',
      'A tripped pump stays off until someone has checked it and pressed Reset.',
    ],
    real: 'Tega Cay, South Carolina, is a town of about 8,000 people. An S7-1200 system at four remote sites monitors and controls two booster pumps that fill the town’s water tanks.',
    sources: [
      [
        'Siemens, Kinard case study',
        'https://assets.new.siemens.com/siemens/assets/api/uuid:271f5355-9801-4a1b-b04e-a1fa48a114e5/kinard-case-study-final.pdf',
      ],
    ],
    lessons: [
      ['3.2 Set and reset', '03-binary-operations/set-reset'],
      ['4.1 Comparison', '04-numeric-operations/comparison'],
      ['5.4 Scaling analog values', '05-analog-signals/norm-scale'],
    ],
  },
  {
    name: 'Packaging',
    heading: 'A packing line counts products into cartons',
    intro:
      'Factories pack thousands of identical products per hour. The PLC counts them with a light sensor, stops the belt at the right moment and moves the full carton away. Most of the program is a sequence: wait for a signal, act, wait for the next one.',
    draw: (c) =>
      svg(
        'Conveyor with light sensor, dropping products into a carton that a cylinder pushes out',
        ground(320) +
          `<g stroke="${INK}" stroke-width="1.5"><rect x="50" y="150" width="500" height="34" rx="17" fill="${c.run ? ON : ST}"/><rect x="58" y="157" width="484" height="20" rx="10" fill="#fff"/>${[70, 185, 300, 415, 530].map((x) => `<circle cx="${x}" cy="167" r="9" fill="${DK}"/>`).join('')}<path d="M100 184V320M112 184V320M480 184V320M492 184V320" stroke-width="3"/></g>` +
          (c.jam ? [90, 180, 392, 420, 448] : [90, 180, 270, 360, 450])
            .map(
              (x, i) =>
                `<g stroke="${INK}" stroke-width="1.5" transform="${c.jam && i > 2 ? `rotate(${(i - 3) * 22} ${x} 130)` : ''}"><path d="M${x - 14} 149V112q0-9 7-13V88h14v11q7 4 7 13V149Z" fill="#f2b632"/><rect x="${x - 8}" y="80" width="16" height="10" fill="#fff"/><path d="M${x - 14} 118h28v18h-28Z" fill="#fff"/></g>`,
            )
            .join('') +
          `<g stroke="${INK}" stroke-width="1.5"><path d="M420 150V66M420 66H436" fill="none"/><rect x="408" y="52" width="38" height="20" fill="${c.jam ? BAD : DK}"/></g>` +
          t(427, 42, 'Light sensor') +
          t(300, 212, 'Conveyor motor') +
          `<path d="M548 168L600 214" stroke="${INK}" stroke-width="3"/>` +
          `<g stroke="${INK}" stroke-width="1.5"><rect x="560" y="296" width="320" height="10" fill="${ST}"/><path d="M570 306V320M868 306V320" stroke-width="3"/><g transform="translate(${c.push ? 120 : 0} 0)"><path d="M606 220H706V296H606Z" fill="#c99a62"/><path d="M606 220L588 204M706 220L724 204" stroke-width="3"/><path d="M656 220V296" stroke="#8f6a3d"/></g><rect x="500" y="250" width="66" height="26" fill="${c.push ? ON : ST}"/><path d="M566 263H${c.push ? 718 : 598}" stroke="${INK}" stroke-width="6"/><path d="M${c.push ? 722 : 602} 248V280" stroke-width="7"/></g>` +
          t(533, 242, 'Cylinder') +
          t(c.push ? 776 : 656, 265, c.count + ' / 12', 'middle', INK, 700) +
          `<g stroke="${INK}" stroke-width="2"><path d="M770 60H870V190H770Z" fill="none"/><g transform="${c.open ? 'translate(34 0)' : ''}"><path d="M776 66H864V184H776Z" fill="#dfeaf3" fill-opacity=".8"/><path d="M790 116V138" stroke-width="5"/></g></g>` +
          t(820, 48, 'Guard door') +
          (c.open ? t(820, 212, 'Open', 'middle', BAD, 700) : t(820, 212, c.push ? '' : 'Closed')),
      ),
    situations: [
      {
        label: 'Filling',
        reads: 'The light beam is interrupted once per product. The counter stands at 7.',
        acts: 'The belt runs. The cylinder stays back.',
        state: { run: 1, count: 7 },
      },
      {
        label: 'Carton is full',
        reads: 'The counter has reached 12.',
        acts: 'The belt stops, the cylinder pushes the carton away, and the counter is reset for the next one.',
        state: { push: 1, count: 12 },
      },
      {
        label: 'Products jam',
        reads: 'The light beam has been blocked for longer than a product needs to pass.',
        acts: 'The belt stops and an alarm shows where the jam is. A timer found it.',
        state: { jam: 1, count: 9 },
      },
      {
        label: 'Guard is opened',
        reads: 'The safety switch on the door has opened.',
        acts: 'A safety circuit cuts the power to the motor and the cylinder. The PLC is informed, but people do not depend on the standard program.',
        state: { open: 1, count: 7 },
      },
    ],
    signals: [
      ['Light sensor at the end of the belt', 'Digital input'],
      ['Cylinder position switches', 'Digital inputs'],
      ['Guard door, second contact', 'Digital input'],
      ['Conveyor motor, cylinder valve', 'Digital outputs'],
      ['Pieces per hour to the factory system', 'Network'],
    ],
    never: [
      'The belt runs only when the cylinder is back.',
      'After the guard was open, the line does not start by itself. Someone must press Start.',
    ],
    real: 'Carioca makes felt-tip pens in Settimo Torinese, Italy, with assembly and packaging lines. Its S7-1200 controllers act as OPC UA servers and pass machine data to the higher-level systems.',
    sources: [['Siemens, Carioca', 'https://www.siemens.com/en-gb/customer-success-stories/carioca-simatic-s7-1200-opc-ua/']],
    lessons: [
      ['3.3 Timers', '03-binary-operations/timers'],
      ['3.4 Counters', '03-binary-operations/counters'],
      ['9.2 High-speed counting', '09-high-speed-counting/high-speed-counter'],
    ],
    machine: 'Part feeder',
  },
  {
    name: 'Brewery',
    heading: 'A fermentation tank is held at the right temperature',
    intro:
      'Yeast turns sugar into alcohol and gives off heat. If the beer becomes too warm, its taste changes. The PLC measures the temperature for days without a break and lets cold liquid through the jacket of the tank when needed.',
    draw: (c) =>
      svg(
        'Fermentation tank with cooling jacket, temperature sensor and cooling valve',
        ground(325) +
          pipe('M90 120H375', c.cool, '#7fb8e0') +
          pipe('M525 215H820', c.cool, '#7fb8e0') +
          t(150, 100, 'Cold liquid in') +
          t(760, 242, 'Back to the chiller') +
          valve(250, 120, c.cool, 'Cooling valve', 32) +
          `<g stroke="${INK}" stroke-width="2.5"><path d="M385 240L365 325M515 240L535 325" stroke="${DK}" stroke-width="8"/><path d="M375 80Q450 20 525 80V235L462 305H438L375 235Z" fill="#eef1f3"/><path d="M388 104H512V230L458 290H442L388 230Z" fill="#e0a02e" stroke-width="1.5"/><path d="M375 105H388V225H375ZM512 105H525V225H512Z" fill="${c.cool ? '#7fb8e0' : ST}" stroke-width="1.5"/><path d="M450 42V22H500" fill="none" stroke-width="5"/></g>` +
          t(508, 27, 'CO₂ out', 'start') +
          [
            [420, 250],
            [440, 215],
            [475, 235],
            [462, 180],
            [430, 165],
            [480, 150],
          ]
            .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" fill-opacity=".8"/>`)
            .join('') +
          `<path d="M450 165H600" stroke="${INK}" stroke-width="3"/>` +
          sens(617, 165, 'TT', c.bad) +
          t(645, 160, c.bad ? 'No valid value' : c.T.toFixed(1) + ' °C', 'start', c.bad ? BAD : INK, 700) +
          t(645, 180, c.bad ? '' : 'Setpoint 20.0 °C', 'start') +
          t(450, 350, 'Fermentation tank'),
      ),
    situations: [
      { label: 'On temperature', reads: '20.0 °C, equal to the setpoint.', acts: 'The cooling valve stays closed.', state: { T: 20 } },
      {
        label: 'Too warm',
        reads: '20.6 °C. The yeast is active and heats the beer.',
        acts: 'The cooling valve opens and cold liquid flows through the jacket.',
        state: { T: 20.6, cool: 1 },
      },
      {
        label: 'Cooled down',
        reads: '19.8 °C, slightly below the setpoint.',
        acts: 'The valve closes early enough. A large tank reacts slowly, so the controller must not wait for the last tenth of a degree.',
        state: { T: 19.8 },
      },
      {
        label: 'Sensor is broken',
        reads: 'The analog value lies outside the valid range, a sign of a broken wire.',
        acts: 'The controller stops using the value, closes the valve and calls the operator. Without this check it could cool the tank for hours.',
        state: { T: 0, bad: 1 },
      },
    ],
    signals: [
      ['Temperature sensor', 'Analog input'],
      ['Valve position switches', 'Digital inputs'],
      ['Cooling valve', 'Digital output'],
      ['Setpoint and recipe', 'HMI'],
      ['Temperature record', 'Network'],
    ],
    never: [
      'Cooling is not opened while the tank is being cleaned with hot water.',
      'The outlet valve cannot be opened from the panel during fermentation.',
    ],
    real: 'Lakefront Brewery in Milwaukee monitors temperature and time in 32 fermentation tanks with an S7-1500. JRH Brewing in Johnson City runs its 10-barrel brew house with the smaller S7-1200.',
    sources: [
      [
        'Siemens, Lakefront Brewery',
        'https://assets.new.siemens.com/siemens/assets/api/uuid:d3a65453-514e-4339-ab90-e40ee164590d/lakefront-brewery-case-study.pdf',
      ],
      ['JRH Brewing', 'https://assets.new.siemens.com/siemens/assets/api/uuid:42cb1ebf-e631-49e9-82e4-aff26ae6d628/JRH-Case-Study-final.pdf'],
    ],
    lessons: [
      ['5.1 Analog signals', '05-analog-signals/analog-signals'],
      ['10.1 Closed-loop design', '10-closed-loop-pid/closed-loop-design'],
    ],
    machine: 'Mixing station',
  },
  {
    name: 'Heating plant',
    heading: 'A boiler burns wood chips and heats a town',
    intro:
      'A district heating plant sends hot water through pipes to homes. The PLC balances three things: fuel, air and water. The order matters more than anything else, because fuel without air or water is dangerous.',
    draw: (c) =>
      svg(
        'Fuel hopper, screw conveyor, boiler with air fan and water pump',
        ground(320) +
          `<g stroke="${INK}" stroke-width="2"><path d="M40 60H190L140 190H90Z" fill="#fff"/><path d="M${c.low ? 82 : 52} ${c.low ? 168 : 92}H${c.low ? 148 : 178}L140 190H90Z" fill="#b98146" stroke="none"/><path d="M40 60H190L140 190H90Z" fill="none"/><rect x="88" y="190" width="272" height="34" fill="${c.fuel ? ON : ST}"/><path d="${Array.from({ length: 12 }, (_, i) => `M${98 + i * 22} 222L${110 + i * 22} 192`).join('')}" stroke-width="3"/></g>` +
          t(115, 45, 'Wood chips') +
          t(230, 248, 'Screw conveyor') +
          `<g stroke="${INK}" stroke-width="2.5"><path d="M480 80V10H525V80" fill="${ST}"/><rect x="360" y="70" width="210" height="250" fill="#d9dee2"/><rect x="380" y="170" width="170" height="135" fill="#3b3f44"/>${c.fire ? `<path d="M400 300Q392 250 420 262Q414 215 448 236Q452 190 478 232Q505 212 506 258Q534 250 526 300Z" fill="#f08a24" stroke="none"/><path d="M430 300Q428 265 448 272Q458 240 474 272Q496 262 494 300Z" fill="#ffd84a" stroke="none"/>` : ''}<path d="M385 95H545M385 118H545M385 141H545" stroke="${INK}" stroke-width="15"/><path d="M385 95H545M385 118H545M385 141H545" stroke="${c.w ? (c.fire ? '#d9573b' : W) : '#e8ebed'}" stroke-width="11"/></g>` +
          pipe('M545 95H860', c.w, c.fire ? '#d9573b' : W) +
          pipe('M545 141H640V200H700', c.w) +
          pipe('M724 200H860', c.w) +
          t(800, 80, 'To homes') +
          t(822, 184, 'Return') +
          pump(720, 200, c.w, '') +
          t(720, 252, 'Water pump') +
          sens(630, 95, 'TT') +
          sens(590, 141, 'FS', c.nf) +
          pipe('M640 300H570', c.air, '#aab4bd', 16) +
          fan(668, 298, 28, c.air) +
          t(704, 304, 'Air fan', 'start') +
          sens(166, 120, 'LS', c.low),
      ),
    situations: [
      {
        label: 'Starting',
        reads: 'The flow switch and the fan report that they are running.',
        acts: 'Water and air come first. The fuel screw is released only after both are confirmed.',
        state: { w: 1, air: 1 },
      },
      {
        label: 'Heating',
        reads: 'The water temperature is below its setpoint.',
        acts: 'The screw feeds chips. A control loop adjusts fuel and air together to hold the temperature.',
        state: { w: 1, air: 1, fuel: 1, fire: 1 },
      },
      {
        label: 'Fuel runs low',
        reads: 'The level switch in the hopper is no longer covered.',
        acts: 'The PLC requests chips from the store while the boiler continues on what is left.',
        state: { w: 1, air: 1, fuel: 1, fire: 1, low: 1 },
      },
      {
        label: 'Water flow stops',
        reads: 'The flow switch has opened although the pump should run.',
        acts: 'The fuel screw stops at once and the emergency pump is called. The fire is still burning out, so heat must still be carried away.',
        state: { air: 1, nf: 1, fire: 1 },
      },
    ],
    signals: [
      ['Water temperature, 4–20 mA', 'Analog input'],
      ['Flow switch, hopper level switch', 'Digital inputs'],
      ['Screw and fan speed', 'Analog outputs or network'],
      ['Pumps', 'Digital outputs'],
      ['Data from the other controllers', 'Network'],
    ],
    never: [
      'No fuel without air and water flow.',
      'Excess temperature or pressure stops the fuel through separate safety devices, not only through the program.',
    ],
    real: 'The Kortowo BIO plant in Olsztyn, Poland, burns about 10 tonnes of wood chips per hour at full load. Its S7-1500 master supervises several dozen smaller S7-1500 and S7-1200 controllers.',
    sources: [['Siemens, Kortowo BIO', 'https://www.siemens.com/en-gb/company/insights/kortowo-bio-heating-plant-control-system/']],
    lessons: [
      ['3.1 Logic and interlocks', '03-binary-operations/logic-links'],
      ['10.2 PID_Compact', '10-closed-loop-pid/pid-compact'],
      ['11.2 PROFINET', '11-communication/profinet-profibus'],
    ],
  },
  {
    name: 'Road tunnel',
    heading: 'A tunnel keeps its air clear and its drivers safe',
    intro:
      'A driver sees only lights and signs. Behind them, controllers watch the air, the traffic and the temperature along the whole tube. Most days they adjust the fans. On the worst day they must close the tunnel within seconds.',
    draw: (c) =>
      svg(
        'Road tunnel with jet fans, lights, sensors, signs and vehicles',
        `<path d="M0 0H900V360H0Z" fill="#8a7f72"/><path d="M60 300V60H900V300Z" fill="#f4f1ea"/><path d="M60 300H900V326H60Z" fill="#4b4f54"/><path d="M80 313H900" stroke="#fff" stroke-width="3" stroke-dasharray="34 24"/><path d="M60 326V60H900" fill="none" stroke="${INK}" stroke-width="3"/>` +
          [130, 290, 450, 610, 770]
            .map((x) => `<rect x="${x}" y="62" width="70" height="8" fill="${c.fire ? '#fff2a8' : '#ffe26b'}" stroke="${INK}"/>`)
            .join('') +
          [250, 570]
            .map((x, i) => {
              const on = c.fans > i;
              return `<g stroke="${INK}" stroke-width="1.5"><path d="M${x - 30} 62V88M${x + 30} 62V88"/><rect x="${x - 52}" y="88" width="104" height="38" rx="6" fill="${on ? ON : ST}"/><path d="M${x - 36} 88V126M${x + 36} 88V126"/></g>${on ? `<path class="flow" d="M${x + 60} 107H${x + 150}" stroke="#2f6fb3" stroke-width="3"/>` : ''}${t(x, 146, 'Jet fan ' + (i + 1))}`;
            })
            .join('') +
          (c.haze
            ? `<g fill="#6d6f72" fill-opacity="${c.fire ? 0.55 : 0.28}"><ellipse cx="640" cy="200" rx="${c.fire ? 190 : 240}" ry="48"/><ellipse cx="740" cy="170" rx="130" ry="38"/><ellipse cx="560" cy="225" rx="120" ry="28"/></g>`
            : '') +
          sens(430, 175, c.fire ? 'FD' : 'VIS', c.haze) +
          (
            [
              [180, '#2f6fb3'],
              [360, '#c9a227'],
              [660, '#b23a2e'],
            ] as [number, string][]
          )
            .filter((_, i) => !c.fire || i !== 1)
            .map(
              ([x, f]) =>
                `<g stroke="${INK}" stroke-width="1.5"><path d="M${x - 55} 296V274L${x - 34} 268L${x - 18} 248H${x + 22}L${x + 42} 270L${x + 56} 276V296Z" fill="${f}"/><path d="M${x - 26} 268L${x - 14} 253H${x}V268ZM${x + 5} 253H${x + 19}L${x + 32} 268H${x + 5}Z" fill="#dfeaf3"/><circle cx="${x - 32}" cy="297" r="11" fill="#222"/><circle cx="${x + 32}" cy="297" r="11" fill="#222"/></g>`,
            )
            .join('') +
          (c.fire ? `<path d="M690 268Q680 236 700 240Q700 208 718 232Q738 220 732 268Z" fill="#f08a24" stroke="${INK}"/>` : '') +
          `<g><rect x="72" y="150" width="34" height="70" rx="5" fill="#222"/>${lamp(89, 168, c.fire ? '#e8251a' : '#555', 11)}${lamp(89, 200, c.fire ? '#555' : ON, 11)}</g>` +
          `<g stroke="${INK}"><rect x="790" y="180" width="80" height="112" fill="#fff"/><rect x="798" y="188" width="30" height="58" fill="${c.stby ? ST : ON}"/><rect x="832" y="188" width="30" height="58" fill="${c.stby ? ON : ST}"/></g>${t(813, 222, 'A', 'middle', INK, 700)}${t(847, 222, 'B', 'middle', INK, 700)}${c.stby ? cross(813, 217, 14) : ''}${t(830, 276, 'CPU pair')}`,
      ),
    situations: [
      {
        label: 'Normal traffic',
        reads: 'Visibility is good and traffic flows.',
        acts: 'One fan group is enough. The lamps follow the daylight at the entrance.',
        state: { fans: 1 },
      },
      {
        label: 'Air gets hazy',
        reads: 'Exhaust from slow traffic lowers the visibility.',
        acts: 'The second fan group starts. When the air is clear again, it stops after a delay.',
        state: { fans: 2, haze: 1 },
      },
      {
        label: 'Fire',
        reads: 'The heat detector and the camera report a fire.',
        acts: 'The signs turn red, the lights go to full, the fans change to the smoke programme and the control centre is called.',
        state: { fans: 2, haze: 1, fire: 1 },
      },
      {
        label: 'A CPU fails',
        reads: 'CPU B no longer receives an answer from CPU A.',
        acts: 'CPU B, which had been following the same program, takes over. The drivers notice nothing.',
        state: { fans: 1, stby: 1 },
      },
    ],
    signals: [
      ['Visibility and air quality', 'Analog inputs'],
      ['Heat detection, emergency call points', 'Digital inputs or network'],
      ['Jet fans, lighting', 'Digital outputs'],
      ['Signs and signals', 'Network'],
      ['Control centre', 'Network'],
    ],
    never: [
      'The smoke programme has priority over energy saving and over manual mode.',
      'The tunnel opens again only after an operator has confirmed it.',
    ],
    real: 'The Karawanks Tunnel links Austria and Slovenia and is almost eight kilometres long. 50 redundant S7-1500H controllers and more than 200 I/O modules handle its lighting, ventilation and emergency calls.',
    sources: [
      ['Siemens, Karawanks Tunnel', 'https://www.siemens.com/en-us/customer-success-stories/control-technology-karawanks-tunnel-asfinag-strabag/'],
    ],
    lessons: [
      ['7.5 Fault handling', '07-system-design/fault-handling'],
      ['11.2 PROFINET', '11-communication/profinet-profibus'],
      ['12.1 Diagnostics', '12-fault-diagnostics/diagnostic-overview'],
    ],
    machine: 'Traffic lights at a crossroads',
  },
  {
    name: 'Swimming pool',
    heading: 'A ventilation unit keeps a pool hall dry and warm',
    intro:
      'Water evaporates from a pool all day. Damp air harms the building, and dry air must be heated, which costs energy. The PLC mixes outside air with hall air so that the humidity stays right at the lowest cost.',
    draw: (c) =>
      svg(
        'Air handling unit with damper, filter, heater and fan, supplying a pool hall',
        ground(325) +
          `<g stroke="${INK}" stroke-width="2"><rect x="40" y="90" width="430" height="110" fill="#eef1f3"/><path d="M470 120H560V170H470" fill="#eef1f3"/><path d="M560 60H870V325H560Z" fill="#f7fafc"/><path d="M545 60L715 18L885 60Z" fill="${ST}"/></g>` +
          `<path d="M300 200V255H560" fill="none" stroke="${INK}" stroke-width="29"/><path d="M300 198V255H563" fill="none" stroke="#eef1f3" stroke-width="25"/>` +
          `<path class="flow" d="M10 145H60" stroke="#2f6fb3" stroke-width="${c.out * 2 + 2}"/><path class="flow" d="M430 145H620" stroke="${c.heat ? '#d9573b' : '#2f6fb3'}" stroke-width="4"/><path class="flow" d="M555 255H300V205" fill="none" stroke="#6b7785" stroke-width="4"/>` +
          [105, 130, 155, 180]
            .map((y) => {
              const a = (4 - c.out) * 22;
              return `<path d="M62 ${y - 9}V${y + 9}" transform="rotate(${90 - a} 62 ${y})" stroke="${INK}" stroke-width="5"/>`;
            })
            .join('') +
          t(74, 80, 'Damper') +
          t(28, 222, 'Outside air', 'start') +
          `<g stroke="${INK}" stroke-width="1.5"><path d="${Array.from({ length: 5 }, (_, i) => `M140 ${95 + i * 20}L165 ${105 + i * 20}L140 ${115 + i * 20}`).join('')}" fill="none" stroke="${c.dirty ? BAD : DK}" stroke-width="4"/><rect x="215" y="98" width="30" height="94" fill="${c.heat ? '#d9573b' : '#fff'}"/><path d="M220 106H240M220 120H240M220 134H240M220 148H240M220 162H240M220 176H240"/></g>` +
          t(152, 80, 'Filter') +
          t(230, 80, 'Heater') +
          fan(395, 145, 42, true) +
          t(395, 80, 'Fan') +
          sens(152, 225, 'dP', c.dirty) +
          `<path d="M590 285H840V325H590Z" fill="${W}" stroke="${INK}" stroke-width="2"/><path d="M590 292q10-7 20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0t20 0" fill="none" stroke="#fff" stroke-width="2.5"/>` +
          (c.busy
            ? [640, 710, 780]
                .map(
                  (x) =>
                    `<circle cx="${x}" cy="276" r="9" fill="#e0ac84" stroke="${INK}"/><path d="M${x - 17} 293q17-14 34 0" fill="#e0ac84" stroke="${INK}"/>`,
                )
                .join('')
            : '') +
          sens(700, 120, 'RH', c.busy) +
          t(726, 125, c.rh + ' % humidity', 'start', INK, 700) +
          sens(700, 170, 'TT') +
          t(726, 175, '30 °C', 'start', INK, 700),
      ),
    situations: [
      {
        label: 'Closed at night',
        reads: 'Nobody is in the hall and the humidity is within its limit.',
        acts: 'The damper is nearly closed. The unit circulates hall air and saves heat.',
        state: { out: 0, rh: 55 },
      },
      {
        label: 'Many swimmers',
        reads: 'Humidity rises to 68 % because wet people and moving water evaporate more.',
        acts: 'The damper opens and brings in drier outside air.',
        state: { out: 4, busy: 1, rh: 68 },
      },
      {
        label: 'Cold outside',
        reads: 'The outside air is cold and would cool the hall.',
        acts: 'The heater warms the mixed air. The damper opens no further than the humidity requires.',
        state: { out: 2, heat: 1, rh: 58 },
      },
      {
        label: 'Filter is blocked',
        reads: 'The pressure difference across the filter is too high.',
        acts: 'The unit keeps running and asks for a new filter. Not every fault is a reason to stop.',
        state: { out: 2, dirty: 1, rh: 60 },
      },
    ],
    signals: [
      ['Humidity and temperature', 'Analog inputs'],
      ['Filter pressure switch', 'Digital input'],
      ['Damper and heater valve', 'Analog outputs'],
      ['Fan', 'Digital output or drive'],
      ['Opening hours', 'Clock in the CPU'],
    ],
    never: ['The heater works only while the fan moves air.', 'The outside damper closes when the heater could freeze.'],
    real: 'At the swimming centre in Saterland, Germany, a model on an industrial computer predicts the demand and works through the PLC of the ventilation unit. The report gives about 20 % energy saved over four months.',
    sources: [['Siemens, HANSA Klimasysteme', 'https://www.siemens.com/en-gb/company/insights/industrial-edge-ventilation-control-technology']],
    lessons: [
      ['4.4 Real-time clock', '04-numeric-operations/real-time-clock'],
      ['5.4 Scaling analog values', '05-analog-signals/norm-scale'],
      ['10.1 Closed-loop design', '10-closed-loop-pid/closed-loop-design'],
    ],
  },
  {
    name: 'Launch pad',
    heading: 'A rocket is filled with liquid oxygen',
    intro:
      'Liquid oxygen boils at about −183 °C. The pipes and the tank must be cooled slowly before the full flow may begin, and part of the liquid keeps boiling away until launch. Nobody may stand near the rocket, so everything is done from a control room.',
    draw: (c) => {
      const h = c.lv * 1.15;
      return svg(
        'Rocket on the pad with liquid oxygen store, pump, fill valve and vent',
        `<path d="M0 0H900V360H0Z" fill="#dcecf5"/>` +
          ground(315) +
          `<g stroke="${INK}" stroke-width="2"><circle cx="110" cy="215" r="78" fill="#fff"/><path d="M60 275L48 315M160 275L172 315M110 293V315" stroke-width="6" stroke="${DK}"/><path d="M58 157Q110 128 162 157" fill="none" stroke="${ST}" stroke-width="3"/></g>` +
          t(110, 212, 'Liquid', 'middle', INK, 600) +
          t(110, 230, 'oxygen', 'middle', INK, 600) +
          pipe('M180 262H640V214H706', c.flow, '#8cc4e6', 10) +
          pump(330, 262, c.flow > 1, 'Transfer pump') +
          valve(470, 262, c.flow > 1, 'Main valve', 32) +
          pipe('M405 262V200H535V262', c.flow === 1, '#8cc4e6', 6) +
          valve(470, 200, c.flow === 1, 'Small valve', -38) +
          `<g stroke="${INK}" stroke-width="2"><path d="M600 315V40H650V315M600 80L650 120M650 80L600 120M600 120L650 160M650 120L600 160M600 160L650 200M650 160L600 200M600 80H650M600 120H650M600 160H650M600 200H650" fill="none" stroke="#8a4b3a" stroke-width="4"/><path d="M700 288V95Q704 45 740 16Q776 45 780 95V288Z" fill="#fff"/><path d="M700 240L672 300H700ZM780 240L808 300H780Z" fill="#d9573b"/><path d="M718 288L708 308H772L762 288Z" fill="${DK}"/></g>` +
          `<rect x="710" y="120" width="60" height="120" fill="#eef1f3" stroke="${INK}"/><rect x="710" y="${240 - h}" width="60" height="${h}" fill="#8cc4e6"/>` +
          t(740, 185, c.lv + ' %', 'middle', INK, 700) +
          `<path d="M780 126H812" stroke="${INK}" stroke-width="7"/>` +
          valve(826, 126, c.vent, 'Vent', 30) +
          (c.vent
            ? `<g fill="#fff" stroke="#9fb4c2"><circle cx="856" cy="106" r="11"/><circle cx="872" cy="90" r="14"/><circle cx="850" cy="84" r="10"/></g>`
            : '') +
          sens(850, 220, 'PT', c.hi) +
          `<path d="M780 220H833" stroke="${INK}" stroke-width="2"/>` +
          (c.hi ? t(850, 258, 'Too high', 'middle', BAD, 700) : t(850, 258, 'Pressure')),
      );
    },
    situations: [
      {
        label: 'Cooling down',
        reads: 'The temperature sensors show that the pipe and the tank are still warm.',
        acts: 'Only the small valve is open. Oxygen gas from the first liquid leaves through the vent.',
        state: { lv: 2, flow: 1, vent: 1 },
      },
      {
        label: 'Fast fill',
        reads: 'Pipe and tank are cold. The level is 60 %.',
        acts: 'The pump runs and the main valve opens. The vent stays open.',
        state: { lv: 60, flow: 2, vent: 1 },
      },
      {
        label: 'Topping up',
        reads: 'The level is 98 % and falls slowly, because oxygen boils away.',
        acts: 'The small valve replaces what is lost until shortly before launch.',
        state: { lv: 98, flow: 1, vent: 1 },
      },
      {
        label: 'Pressure too high',
        reads: 'The tank pressure is above its limit.',
        acts: 'Pump and fill valves are shut off at once, the vent stays open, and the countdown is held.',
        state: { lv: 60, vent: 1, hi: 1 },
      },
    ],
    signals: [
      ['Level, pressure, temperature', 'Analog inputs'],
      ['Valve open and closed switches', 'Digital inputs'],
      ['Fill valves, vent valve', 'Digital outputs'],
      ['Transfer pump', 'Drive on the network'],
      ['Commands from the control room', 'Network'],
    ],
    never: [
      'The main valve cannot open until the pipe is cold and the vent is confirmed open.',
      'If the connection to the control room is lost, the system goes to a safe state by itself.',
    ],
    real: 'NASA engineers at the Kennedy Space Center describe PLCs in the field that drive valves, heaters and motors of the launch equipment and read its sensors. Their example program loads a fluid into a tank while it watches the pressure.',
    sources: [['NASA, 2008', 'https://ntrs.nasa.gov/api/citations/20130010435/downloads/20130010435.pdf']],
    lessons: [
      ['3.1 Logic and interlocks', '03-binary-operations/logic-links'],
      ['5.4 Scaling analog values', '05-analog-signals/norm-scale'],
      ['7.5 Fault handling', '07-system-design/fault-handling'],
    ],
    machine: 'Mixing station',
  },
];
