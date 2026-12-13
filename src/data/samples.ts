import type { Flashcard, Question } from '../lib/types'

/**
 * SAMPLE CONTENT ONLY. Original items written for testing the app.
 * Dr. Ramirez reviews, edits or replaces all of them before launch.
 * Never add items recalled from any ATCB examination.
 */
export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 's-tr-1', domain: 'treatment', subtopic: 'Media and the ETC', sample: true, difficulty: 2,
    stem: 'An adult client with flat affect rarely shows feeling in sessions. The art therapist offers watercolor and wet-on-wet painting. On the Expressive Therapies Continuum, which component is this media choice most likely to engage?',
    options: ['Kinesthetic', 'Affective', 'Cognitive', 'Symbolic'],
    answer: 1,
    rationale: 'Fluid, less controllable media such as watercolor tend to evoke emotion, engaging the Affective component of the Perceptual/Affective level. Resistive media and planned tasks lean toward the Perceptual and Cognitive components.',
  },
  {
    id: 's-tr-2', domain: 'treatment', subtopic: 'Group art therapy', sample: true, difficulty: 1,
    stem: 'In the first session of a new adolescent group, members are guarded and keep asking the art therapist what to do. What is the most helpful approach?',
    options: [
      'Offer an open studio with no directive so members can find their own way',
      'Ask each member to share a personal trauma to build trust quickly',
      'Provide a structured, low-risk directive and clear group guidelines',
      'Pair members off for confrontation exercises to reduce defensiveness',
    ],
    answer: 2,
    rationale: 'Early in group development members need safety and structure. A clear, low-risk directive with agreed guidelines lowers anxiety; deep disclosure and confrontation come later, once cohesion forms.',
  },
  {
    id: 's-tr-3', domain: 'treatment', subtopic: 'Intake and risk', sample: true, difficulty: 2,
    stem: 'A client draws a figure alone under a dark sky and says, "That is how it will end for me." What should the art therapist do first?',
    options: [
      'Interpret the symbolism of the dark sky with the client',
      'Ask directly about suicidal thoughts, plans and means',
      'Document the image and raise it at the next session',
      'Call emergency services immediately without speaking further',
    ],
    answer: 1,
    rationale: 'A statement like this calls for a direct risk assessment before anything else. Asking about thoughts, plan, intent and means guides the next step; interpretation or waiting delays safety.',
  },
  {
    id: 's-et-1', domain: 'ethics', subtopic: 'Confidentiality of art', sample: true, difficulty: 1,
    stem: 'A hospital asks to include client artwork from an art therapy group in a public lobby exhibit. What must the art therapist obtain first?',
    options: [
      'Approval from the hospital administrator',
      'Written informed consent from each client or legal guardian',
      'Verbal permission from the group as a whole',
      'Nothing, if names are removed from the artwork',
    ],
    answer: 1,
    rationale: 'Client artwork is confidential clinical material. Displaying or reproducing it requires the written informed consent of the client, or a guardian for a minor; removing names does not replace consent.',
  },
  {
    id: 's-et-2', domain: 'ethics', subtopic: 'Telehealth', sample: true, difficulty: 2,
    stem: 'An art therapist licensed in New York is asked to continue video sessions with a client who has moved to another state. What should the therapist do first?',
    options: [
      'Continue as before, since the license follows the therapist',
      'Check the licensure rules of the state where the client is located',
      'Switch to phone sessions, which are exempt from licensure rules',
      'Ask the client to keep a New York mailing address',
    ],
    answer: 1,
    rationale: 'Telehealth jurisdiction generally follows where the client is physically located. The therapist must confirm that state\'s rules before continuing, and refer or transition care if practice there is not permitted.',
  },
  {
    id: 's-as-1', domain: 'assessment', subtopic: 'Rating scales', sample: true, difficulty: 2,
    stem: 'The Formal Elements Art Therapy Scale (FEATS) is designed to rate which drawing?',
    options: ['A house, a tree and a person', 'A person picking an apple from a tree', 'A bridge from one place to another', 'A family doing something together'],
    answer: 1,
    rationale: 'FEATS rates formal elements (such as color, logic and problem-solving) in the Person Picking an Apple from a Tree (PPAT) drawing, rather than interpreting content.',
  },
  {
    id: 's-as-2', domain: 'assessment', subtopic: 'Assessment tools', sample: true, difficulty: 1,
    stem: 'Which three drawings make up the Diagnostic Drawing Series (DDS)?',
    options: [
      'A free picture, a tree picture and a feeling picture',
      'A house, a tree and a person',
      'A self-portrait, a family portrait and a dream picture',
      'A scribble, a bridge and a road',
    ],
    answer: 0,
    rationale: 'The DDS asks for a free picture, a picture of a tree and a picture of how you are feeling using lines, shapes and colors, usually with a standard pastel set and paper.',
  },
  {
    id: 's-th-1', domain: 'theory', subtopic: 'Pioneers', sample: true, difficulty: 1,
    stem: 'Which pioneer is most associated with "art as therapy," stressing the healing value of the creative process and sublimation?',
    options: ['Margaret Naumburg', 'Edith Kramer', 'Florence Cane', 'Hanna Kwiatkowska'],
    answer: 1,
    rationale: 'Edith Kramer emphasized the art-making process itself as therapeutic, drawing on the idea of sublimation. Naumburg is linked with dynamically oriented art psychotherapy, where art is used like verbal free association.',
  },
  {
    id: 's-th-2', domain: 'theory', subtopic: 'Pioneers', sample: true, difficulty: 2,
    stem: 'An art therapist encourages spontaneous imagery and invites the client to free-associate to the finished image. This approach most closely follows which pioneer?',
    options: ['Margaret Naumburg', 'Viktor Lowenfeld', 'Edith Kramer', 'Janie Rhyne'],
    answer: 0,
    rationale: 'Naumburg\'s dynamically oriented art therapy treats spontaneous art as symbolic speech, with the client\'s own associations at the center of understanding the image.',
  },
  {
    id: 's-re-1', domain: 'research', subtopic: 'Research designs', sample: true, difficulty: 2,
    stem: 'A researcher measures anxiety before and after a 6-week art therapy group, with no comparison group. Which design is this?',
    options: ['Randomized controlled trial', 'One-group pretest-posttest design', 'Quasi-experimental nonequivalent groups design', 'Single-case multiple baseline design'],
    answer: 1,
    rationale: 'Measuring one group before and after an intervention with no comparison group is a one-group pretest-posttest (pre-experimental) design. It cannot rule out other causes of change.',
  },
  {
    id: 's-re-2', domain: 'research', subtopic: 'Qualitative methods', sample: true, difficulty: 2,
    stem: 'Which method best fits a study of how bilingual clients describe the meaning of their own artwork?',
    options: ['Phenomenological qualitative interviews', 'A randomized controlled trial', 'A correlational survey of art supply use', 'A meta-analysis of outcome studies'],
    answer: 0,
    rationale: 'Questions about lived experience and personal meaning fit a phenomenological approach, which gathers rich first-person accounts rather than testing a hypothesis.',
  },
  {
    id: 's-ad-1', domain: 'admin', subtopic: 'Studio safety', sample: true, difficulty: 1,
    stem: 'An art therapist wants to introduce a solvent-based medium in a shared studio. What is the best first step?',
    options: [
      'Review the product\'s Safety Data Sheet and confirm adequate ventilation',
      'Let clients decide whether they feel comfortable using it',
      'Use it only with adult clients',
      'Store it with other supplies in an open cabinet for easy access',
    ],
    answer: 0,
    rationale: 'Safety Data Sheets list hazards, ventilation and handling needs. Reviewing them, ensuring ventilation, and considering safer alternatives come before any client use.',
  },
  {
    id: 's-ad-2', domain: 'admin', subtopic: 'Program evaluation', sample: true, difficulty: 2,
    stem: 'A funder asks an art therapy program to show its impact. What should the program do first?',
    options: [
      'Collect client testimonials at the end of the year',
      'Define measurable outcomes tied to the program\'s goals before collecting data',
      'Report the total number of sessions delivered',
      'Ask staff to rate how effective they think the program is',
    ],
    answer: 1,
    rationale: 'Evaluation starts by defining measurable outcomes linked to program goals, so data collection can show change. Session counts measure output, not impact.',
  },
]

export const SAMPLE_CARDS: Flashcard[] = [
  { id: 'c-1', domain: 'treatment', sample: true, front: 'Expressive Therapies Continuum: the three levels', back: 'Kinesthetic/Sensory, Perceptual/Affective, Cognitive/Symbolic, with the Creative level able to occur at any of them.' },
  { id: 'c-2', domain: 'treatment', sample: true, front: 'Resistive vs. fluid media', back: 'Resistive media (pencil, clay that holds form) offer control and structure. Fluid media (watercolor, wet clay) loosen control and tend to evoke affect.' },
  { id: 'c-3', domain: 'theory', sample: true, front: 'Edith Kramer', back: 'Art as therapy: healing through the creative process; sublimation; the "third hand" of the therapist.' },
  { id: 'c-4', domain: 'theory', sample: true, front: 'Margaret Naumburg', back: 'Dynamically oriented art therapy: spontaneous art as symbolic speech, with the client\'s free associations to the image.' },
  { id: 'c-5', domain: 'assessment', sample: true, front: 'PPAT and FEATS', back: 'Person Picking an Apple from a Tree drawing, rated with the Formal Elements Art Therapy Scale (Gantt and Tabone).' },
  { id: 'c-6', domain: 'assessment', sample: true, front: 'Diagnostic Drawing Series (DDS)', back: 'Three drawings: free picture, tree picture, feeling picture (Barry Cohen).' },
  { id: 'c-7', domain: 'assessment', sample: true, front: 'Kinetic Family Drawing (KFD)', back: '"Draw everyone in your family doing something" (Burns and Kaufman).' },
  { id: 'c-8', domain: 'assessment', sample: true, front: 'Magazine Photo Collage', back: 'Collage assessment using pre-cut magazine images (Helen Landgarten).' },
  { id: 'c-9', domain: 'assessment', sample: true, front: 'Lowenfeld\'s stages of artistic development', back: 'Scribbling, preschematic, schematic, dawning realism (gang age), pseudo-naturalistic, then adolescent crisis.' },
  { id: 'c-10', domain: 'ethics', sample: true, front: 'Duty to warn or protect', back: 'From Tarasoff (California, 1976): a therapist may need to act to protect an identifiable person from a client\'s serious threat. Rules vary by state.' },
  { id: 'c-11', domain: 'ethics', sample: true, front: 'HIPAA vs. FERPA', back: 'HIPAA covers health information held by health care providers and plans. FERPA covers education records, including many records kept by schools.' },
  { id: 'c-12', domain: 'research', sample: true, front: 'Internal vs. external validity', back: 'Internal: did the intervention cause the change? External: do results generalize to other people and settings?' },
]
