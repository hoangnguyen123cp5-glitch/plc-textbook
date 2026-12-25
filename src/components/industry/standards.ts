/* Standards and guidelines introduced in the chapter "PLCs in industry". Editions checked in December 2026. */

export interface Standard {
  name: string;
  question: string;
  text: string;
  edition: string;
  url: string;
}

export const STANDARDS: { group: string; items: Standard[] }[] = [
  {
    group: 'Writing the program',
    items: [
      {
        name: 'IEC 61131-3',
        question: 'How PLC languages work',
        text: 'Defines ST (Siemens calls it SCL), LD, FBD, and SFC for sequences, together with data types, functions and function blocks. This is why your LAD knowledge carries over to other brands.',
        edition: 'Edition 4, 2025',
        url: 'https://webstore.iec.ch/en/publication/68533',
      },
      {
        name: 'PLCopen Coding Guidelines',
        question: 'How to write readable code',
        text: '63 rules on names, comments and coding practice for any brand. Free to download.',
        edition: 'Version 1.0, 2016',
        url: 'https://www.automation.com/article/plcopen-releases-coding-guidelines-for-industrial',
      },
      {
        name: 'Siemens Programming Guideline and Styleguide',
        question: 'How to do it in TIA Portal',
        text: 'When to use an FB or an FC, why to prefer data blocks to bit memory, how to name tags. Recommendations from the manufacturer, not a standard.',
        edition: 'Guideline 1.6, 2018; Styleguide 2.0, 2020',
        url: 'https://support.industry.siemens.com/cs/attachments/90885040/81318674_Programming_guideline_DOC_v16_en.pdf',
      },
    ],
  },
  {
    group: 'Structuring the machine',
    items: [
      {
        name: 'ISA-88',
        question: 'How to divide a plant and a recipe',
        text: 'Separates the equipment (what the plant can do) from the recipe (what to make today). A new product then needs a new recipe, not a new program.',
        edition: 'Part 1, 2010',
        url: 'https://www.isa.org/standards-and-publications/isa-standards/find-isa-standards-by-topic',
      },
      {
        name: 'ISA-TR88.00.02 (PackML)',
        question: 'Which states a machine can be in',
        text: 'Gives every machine the same states, modes and tag names, so that a line built from many suppliers behaves in one way.',
        edition: '2022',
        url: 'https://www.isa.org/standard/isa-tr88-00-02',
      },
    ],
  },
  {
    group: 'Helping the operator',
    items: [
      {
        name: 'ISA-101',
        question: 'How to design HMI screens',
        text: 'Covers the whole life of an HMI: a common style, a screen hierarchy, and displays that make the abnormal stand out.',
        edition: '2015',
        url: 'https://www.isa.org/standards-and-publications/isa-standards/find-isa-standards-by-topic',
      },
      {
        name: 'ISA-18.2 and IEC 62682',
        question: 'When something deserves an alarm',
        text: 'An alarm must need an action from the operator. Everything else is a message. Each alarm gets a priority and a written response.',
        edition: 'ISA 2016; IEC edition 2, 2022',
        url: 'https://webstore.ansi.org/standards/iec/iec62682ed2022',
      },
    ],
  },
  {
    group: 'Keeping people safe',
    items: [
      {
        name: 'IEC 60204-1',
        question: 'How to wire a machine safely',
        text: 'Electrical equipment of machines: supply disconnection, protection, control circuits, stop and emergency stop.',
        edition: '2016 with amendment 2021',
        url: 'https://webstore.iec.ch/en/publication/71256',
      },
      {
        name: 'ISO 13849-1 and IEC 62061',
        question: 'How reliable a safety function must be',
        text: 'Start from the risk. The result is a performance level (PL a to e) or a safety integrity level (SIL) that the whole chain must reach: sensor, logic and contactor.',
        edition: 'ISO 2023; IEC 2021 with amendments 2024 and 2026',
        url: 'https://www.pilz.com/en-GB/support/law-standards-norms/functional-safety',
      },
      {
        name: 'IEC 61508',
        question: 'The parent standard of functional safety',
        text: 'Mostly for those who develop safety devices, such as a fail-safe CPU. Machine builders normally use the two standards above.',
        edition: 'Edition 2, 2010; edition 3 expected in 2027',
        url: 'https://61508.org/wp-content/uploads/2026/12/03A-IEC-61508-Ed3-Update_V2a.pdf',
      },
    ],
  },
  {
    group: 'Connecting the plant',
    items: [
      {
        name: 'ISA-95',
        question: 'Who talks to whom',
        text: 'Describes the levels from sensor to business system and the data they exchange. You met it as the automation pyramid in Lesson 15.',
        edition: 'Part 1, 2025',
        url: 'https://www.isa.org/standards-and-publications/isa-standards/find-isa-standards-by-topic',
      },
      {
        name: 'ISA/IEC 62443',
        question: 'How to protect it from attack',
        text: 'Divides duties between operator, integrator and manufacturer. For a PLC programmer it means access levels, passwords, no unused services, and separate network zones.',
        edition: 'A series; Part 2-1 is from 2024',
        url: 'https://www.isa.org/web/acom/article/understanding-isa-iec-62443-series-standards',
      },
    ],
  },
];
