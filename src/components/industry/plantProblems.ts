interface PlantProblem {
  name: string;
  what: string;
  action: string;
  /** Link text and address. */
  source?: [string, string];
}

export const PLANT_PROBLEMS: PlantProblem[] = [
  {
    name: 'A server stops the factory',
    what: 'In August 2023 Toyota stopped its plants in Japan. During maintenance, the disks of servers that process parts orders ran full. The backup ran on the same system and failed as well.',
    action: 'Keep a backup that does not share the same weakness, watch disk space, and let each line finish its stored orders without the server.',
    source: ['Toyota, 2023', 'https://global.toyota/en/newsroom/corporate/39732568.html'],
  },
  {
    name: 'A PLC is open to the internet',
    what: 'From November 2023, attackers broke into at least 75 Unitronics PLCs in the USA, at least 34 of them in water supply, and deleted the original ladder program. The devices could be reached from the internet and had the default password or none.',
    action: 'Never connect a PLC directly to the internet. Change every default password, divide the network into zones, use a VPN for remote service, and keep a backup offline.',
    source: ['CISA, AA23-335A', 'https://www.cisa.gov/news-events/cybersecurity-advisories/aa23-335a'],
  },
  {
    name: 'The controller is no longer sold',
    what: 'The S7-300 was discontinued on 1 October 2025. It is now supplied only as a spare part, while many plants still run on it.',
    action: 'List all controllers with their age, keep spare parts for the critical ones, and plan the change to the S7-1500 for a planned stop. Lesson 14 shows the way.',
    source: [
      'Eichler, a service company',
      'https://www.eichler-service.com/en/magazine/article-search/articles/simatic-s7-300-et-200m-type-discontinuation-pm410-effective-october-2025',
    ],
  },
  {
    name: 'Every machine is programmed differently',
    what: 'A plant buys machines from dozens of builders. If each one uses its own block structure and its own alarm texts, the technicians must learn each machine from the beginning.',
    action: 'Write one standard and make it part of each order. For car makers there are ready-made libraries and templates such as Siemens SICAR.',
    source: ['Siemens, SICAR', 'https://www.siemens.com/fi-fi/industries/automotive/automation-production-standardization/'],
  },
  {
    name: 'There is no time to test',
    what: 'The mechanical parts arrive late, but the start of production stays fixed. Faults in the program are then found on the finished line, where each hour is expensive.',
    action: 'Test the program on a virtual model of the line before the line exists. This is called virtual commissioning. PLCSIM is the first small step towards it.',
    source: ['Siemens, virtual commissioning', 'https://www.siemens.com/en-gb/industries/automotive/commissioning/'],
  },
  {
    name: 'Fifty alarms at once',
    what: 'One motor protection switch trips, and all machines behind it report a fault too. The first alarm, the one that matters, disappears in the list.',
    action: 'Synchronise the clocks of all CPUs, for example with NTP, so that the order of the alarms is correct. Suppress alarms that only follow from another one.',
  },
  {
    name: 'Nobody knows which program is right',
    what: 'Someone changed a timer online at night to keep the line running. Next month an old backup is downloaded, and the fault is back.',
    action: 'Compare the project with the CPU before each download. Store each change in a versioned project with name, date and reason.',
  },
  {
    name: 'The fault appears once a week',
    what: 'A loose terminal, a worn cable in a moving chain, or interference from a frequency converter. It is gone when the technician arrives.',
    action: 'Record the signals with a trace that starts on the fault, read the diagnostic buffer, and count faults for each device to see which one stands out.',
  },
];
