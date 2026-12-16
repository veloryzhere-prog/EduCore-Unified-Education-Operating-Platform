// Original, small front-end demonstration bank. Not actual previous-year questions.
export type Question={id:string;lesson:string;subject:string;chapter:string;difficulty:string;prompt:string;options:string[];answer:string;explanation:string;type:'mcq'|'numerical'};
export const questions:Question[]=[
  {
    "id": "q01",
    "lesson": "motion",
    "subject": "Physics",
    "chapter": "Kinematics",
    "difficulty": "Easy",
    "prompt": "A car travels 60 m in 5 s at constant speed. Find its speed (m/s).",
    "options": [],
    "answer": "12",
    "explanation": "Speed = distance/time = 60/5 = 12 m/s.",
    "type": "numerical"
  },
  {
    "id": "q02",
    "lesson": "motion",
    "subject": "Physics",
    "chapter": "Kinematics",
    "difficulty": "Easy",
    "prompt": "A particle starts at rest with constant acceleration 2 m/s². Its velocity after 6 s is:",
    "options": [
      "3 m/s",
      "8 m/s",
      "12 m/s",
      "36 m/s"
    ],
    "answer": "2",
    "explanation": "v = u + at = 0 + 2 × 6 = 12 m/s.",
    "type": "mcq"
  },
  {
    "id": "q03",
    "lesson": "motion",
    "subject": "Physics",
    "chapter": "Kinematics",
    "difficulty": "Medium",
    "prompt": "A body moving at 10 m/s stops uniformly in 5 s. Find the magnitude of its acceleration (m/s²).",
    "options": [],
    "answer": "2",
    "explanation": "Magnitude = |0 − 10|/5 = 2 m/s².",
    "type": "numerical"
  },
  {
    "id": "q04",
    "lesson": "motion",
    "subject": "Physics",
    "chapter": "Kinematics",
    "difficulty": "Medium",
    "prompt": "For constant acceleration, the area under a velocity–time graph gives:",
    "options": [
      "Acceleration",
      "Displacement",
      "Speed",
      "Force"
    ],
    "answer": "1",
    "explanation": "Integrating velocity over time gives signed displacement.",
    "type": "mcq"
  },
  {
    "id": "q05",
    "lesson": "forces",
    "subject": "Physics",
    "chapter": "Laws of motion",
    "difficulty": "Easy",
    "prompt": "A net force of 18 N acts on a 3 kg body. Find acceleration (m/s²).",
    "options": [],
    "answer": "6",
    "explanation": "a = F/m = 18/3 = 6 m/s².",
    "type": "numerical"
  },
  {
    "id": "q06",
    "lesson": "forces",
    "subject": "Physics",
    "chapter": "Laws of motion",
    "difficulty": "Medium",
    "prompt": "A 5 kg block is pulled rightward by 30 N and leftward by 10 N. Its acceleration is:",
    "options": [
      "8 m/s² left",
      "4 m/s² right",
      "6 m/s² right",
      "0 m/s²"
    ],
    "answer": "1",
    "explanation": "Net force = 20 N rightward; acceleration = 20/5 = 4 m/s².",
    "type": "mcq"
  },
  {
    "id": "q07",
    "lesson": "forces",
    "subject": "Physics",
    "chapter": "Laws of motion",
    "difficulty": "Easy",
    "prompt": "Action and reaction forces act on:",
    "options": [
      "The same body",
      "Different bodies",
      "Only stationary bodies",
      "Only massive bodies"
    ],
    "answer": "1",
    "explanation": "Newton’s third law relates forces on two interacting bodies.",
    "type": "mcq"
  },
  {
    "id": "q08",
    "lesson": "forces",
    "subject": "Physics",
    "chapter": "Laws of motion",
    "difficulty": "Medium",
    "prompt": "A 2 kg object has constant velocity in an inertial frame. Its net external force (N) is:",
    "options": [],
    "answer": "0",
    "explanation": "Constant velocity implies zero acceleration and hence zero net force.",
    "type": "numerical"
  },
  {
    "id": "q09",
    "lesson": "energy",
    "subject": "Physics",
    "chapter": "Work and energy",
    "difficulty": "Easy",
    "prompt": "Find kinetic energy (J) of a 4 kg body moving at 3 m/s.",
    "options": [],
    "answer": "18",
    "explanation": "K = ½mv² = ½ × 4 × 9 = 18 J.",
    "type": "numerical"
  },
  {
    "id": "q10",
    "lesson": "energy",
    "subject": "Physics",
    "chapter": "Work and energy",
    "difficulty": "Medium",
    "prompt": "A constant 10 N force acts perpendicular to a 5 m displacement. Work done is:",
    "options": [
      "50 J",
      "10 J",
      "5 J",
      "0 J"
    ],
    "answer": "3",
    "explanation": "W = Fs cos 90° = 0.",
    "type": "mcq"
  },
  {
    "id": "q11",
    "lesson": "energy",
    "subject": "Physics",
    "chapter": "Work and energy",
    "difficulty": "Medium",
    "prompt": "A 2 kg body speeds up from 2 m/s to 4 m/s. Find net work done (J).",
    "options": [],
    "answer": "12",
    "explanation": "Net work = ΔK = ½ × 2 × (16 − 4) = 12 J.",
    "type": "numerical"
  },
  {
    "id": "q12",
    "lesson": "energy",
    "subject": "Physics",
    "chapter": "Work and energy",
    "difficulty": "Easy",
    "prompt": "If speed triples at fixed mass, kinetic energy becomes:",
    "options": [
      "3 times",
      "6 times",
      "9 times",
      "Unchanged"
    ],
    "answer": "2",
    "explanation": "K ∝ v², so the ratio is 3² = 9.",
    "type": "mcq"
  },
  {
    "id": "q13",
    "lesson": "powers",
    "subject": "Mathematics",
    "chapter": "Exponents",
    "difficulty": "Easy",
    "prompt": "Evaluate 2⁵.",
    "options": [],
    "answer": "32",
    "explanation": "2 × 2 × 2 × 2 × 2 = 32.",
    "type": "numerical"
  },
  {
    "id": "q14",
    "lesson": "powers",
    "subject": "Mathematics",
    "chapter": "Exponents",
    "difficulty": "Medium",
    "prompt": "Simplify x⁷ / x³ for x ≠ 0.",
    "options": [
      "x¹⁰",
      "x⁴",
      "x²¹",
      "x³"
    ],
    "answer": "1",
    "explanation": "Subtract exponents for the same nonzero base.",
    "type": "mcq"
  },
  {
    "id": "q15",
    "lesson": "powers",
    "subject": "Mathematics",
    "chapter": "Exponents",
    "difficulty": "Medium",
    "prompt": "Evaluate 5⁰ + 2³.",
    "options": [],
    "answer": "9",
    "explanation": "5⁰ = 1 and 2³ = 8.",
    "type": "numerical"
  },
  {
    "id": "q16",
    "lesson": "powers",
    "subject": "Mathematics",
    "chapter": "Exponents",
    "difficulty": "Easy",
    "prompt": "For nonzero a, (a²)³ equals:",
    "options": [
      "a⁵",
      "a⁶",
      "a⁸",
      "a"
    ],
    "answer": "1",
    "explanation": "Multiply exponents: 2 × 3 = 6.",
    "type": "mcq"
  },
  {
    "id": "q17",
    "lesson": "chemistry-atom",
    "subject": "Chemistry",
    "chapter": "Atomic structure",
    "difficulty": "Easy",
    "prompt": "An atom has 11 protons. Its atomic number is:",
    "options": [],
    "answer": "11",
    "explanation": "Atomic number is the proton count.",
    "type": "numerical"
  },
  {
    "id": "q18",
    "lesson": "chemistry-atom",
    "subject": "Chemistry",
    "chapter": "Atomic structure",
    "difficulty": "Medium",
    "prompt": "A neutral atom has mass number 23 and atomic number 11. How many neutrons?",
    "options": [],
    "answer": "12",
    "explanation": "Neutrons = mass number − atomic number = 12.",
    "type": "numerical"
  },
  {
    "id": "q19",
    "lesson": "chemistry-atom",
    "subject": "Chemistry",
    "chapter": "Atomic structure",
    "difficulty": "Easy",
    "prompt": "Isotopes of the same element have the same:",
    "options": [
      "Neutron count",
      "Mass number",
      "Proton count",
      "Nucleon count"
    ],
    "answer": "2",
    "explanation": "An element is defined by its atomic number, the proton count.",
    "type": "mcq"
  },
  {
    "id": "q20",
    "lesson": "chemistry-atom",
    "subject": "Chemistry",
    "chapter": "Atomic structure",
    "difficulty": "Medium",
    "prompt": "A sodium ion Na⁺ has atomic number 11. How many electrons does it have?",
    "options": [],
    "answer": "10",
    "explanation": "The neutral atom has 11 electrons; the +1 ion has lost one.",
    "type": "numerical"
  },
  {
    "id": "q21",
    "lesson": "biology-cell",
    "subject": "Biology",
    "chapter": "Cell structure",
    "difficulty": "Easy",
    "prompt": "Which structure controls passage of substances into and out of the cell?",
    "options": [
      "Cell membrane",
      "Nucleolus",
      "Ribosome",
      "Chromosome"
    ],
    "answer": "0",
    "explanation": "The cell membrane is a selectively permeable boundary.",
    "type": "mcq"
  },
  {
    "id": "q22",
    "lesson": "biology-cell",
    "subject": "Biology",
    "chapter": "Cell structure",
    "difficulty": "Easy",
    "prompt": "Which organelle is associated with protein synthesis?",
    "options": [
      "Lysosome",
      "Ribosome",
      "Vacuole",
      "Centrosome"
    ],
    "answer": "1",
    "explanation": "Ribosomes translate messenger RNA to synthesize proteins.",
    "type": "mcq"
  },
  {
    "id": "q23",
    "lesson": "biology-cell",
    "subject": "Biology",
    "chapter": "Cell structure",
    "difficulty": "Medium",
    "prompt": "Which organelle is the main site of aerobic ATP production in typical eukaryotic cells?",
    "options": [
      "Golgi apparatus",
      "Nucleus",
      "Mitochondrion",
      "Cell wall"
    ],
    "answer": "2",
    "explanation": "Mitochondria support aerobic respiration and oxidative phosphorylation.",
    "type": "mcq"
  },
  {
    "id": "q24",
    "lesson": "biology-cell",
    "subject": "Biology",
    "chapter": "Cell structure",
    "difficulty": "Medium",
    "prompt": "Which structure is characteristic of plant cells but absent from animal cells?",
    "options": [
      "Cell membrane",
      "Ribosome",
      "Mitochondrion",
      "Cellulose cell wall"
    ],
    "answer": "3",
    "explanation": "Plant cell walls contain cellulose; animal cells lack cell walls.",
    "type": "mcq"
  },
  {
    "id": "q25",
    "lesson": "recall",
    "subject": "Study skills",
    "chapter": "Active recall",
    "difficulty": "Easy",
    "prompt": "Which activity is an example of retrieval practice?",
    "options": [
      "Highlighting a paragraph",
      "Recalling a definition without notes",
      "Copying a page",
      "Watching without questions"
    ],
    "answer": "1",
    "explanation": "Retrieval practice requires recalling knowledge from memory.",
    "type": "mcq"
  },
  {
    "id": "q26",
    "lesson": "recall",
    "subject": "Study skills",
    "chapter": "Active recall",
    "difficulty": "Easy",
    "prompt": "After getting a practice question wrong, the most useful next step is:",
    "options": [
      "Ignore it",
      "Memorize the option letter",
      "Review the concept and retry",
      "Skip the whole chapter"
    ],
    "answer": "2",
    "explanation": "Targeted correction and retrieval help identify and address gaps.",
    "type": "mcq"
  }
];
export const subjects=['Physics','Chemistry','Mathematics','Biology','Study skills'];
export const books=[{id:'physics',title:'Physics essentials',subject:'Physics',lessons:['motion','forces','energy'],color:'#32265d'},{id:'chemistry',title:'Chemistry foundations',subject:'Chemistry',lessons:['chemistry-atom'],color:'#205c51'},{id:'mathematics',title:'Mathematics essentials',subject:'Mathematics',lessons:['powers'],color:'#425e94'},{id:'biology',title:'Biology foundations',subject:'Biology',lessons:['biology-cell'],color:'#844963'},{id:'revision',title:'Revision skills',subject:'Study skills',lessons:['recall'],color:'#755723'}];
export const formulaSheets=[{subject:'Physics',chapter:'Kinematics',items:[['Uniform acceleration','v = u + at; s = ut + ½at²'],['Velocity-displacement','v² = u² + 2as']]},{subject:'Physics',chapter:'Laws of motion',items:[['Newton’s second law','F_net = ma (constant mass)']]},{subject:'Physics',chapter:'Work and energy',items:[['Work','W = Fs cos θ (constant force)'],['Kinetic energy','K = ½mv²'],['Work-energy theorem','W_net = ΔK']]},{subject:'Mathematics',chapter:'Exponents',items:[['Product rule','aᵐ × aⁿ = aᵐ⁺ⁿ'],['Quotient rule','aᵐ / aⁿ = aᵐ⁻ⁿ, a ≠ 0'],['Power rule','(aᵐ)ⁿ = aᵐⁿ for integer powers, a ≠ 0']]},{subject:'Chemistry',chapter:'Atomic structure',items:[['Atomic number','Z = number of protons'],['Mass number','A = Z + N'],['Neutral atom','Electrons = Z']]}];
export const flashcards=questions.filter(q=>q.type==='mcq').map(q=>({id:q.id,subject:q.subject,front:q.prompt,back:q.options[Number(q.answer)],explanation:q.explanation}));
export type Exam={id:string;title:string;category:string;description:string;minutes:number;questionIds:string[];positive:number;negative:number};
const ids=(s:string)=>questions.filter(q=>q.subject===s).map(q=>q.id);
export const exams:Exam[]=[
{id:'jee-mini',title:'JEE Main — Mini Mock',category:'JEE',description:'Original PCM practice set; not a full-length official examination.',minutes:25,questionIds:[...ids('Physics'),...ids('Chemistry'),...ids('Mathematics')],positive:4,negative:1},
{id:'neet-mini',title:'NEET — Mini Mock',category:'NEET',description:'Original PCB practice set. Includes demo numerical questions, not an official NEET format.',minutes:25,questionIds:[...ids('Physics'),...ids('Chemistry'),...ids('Biology')],positive:4,negative:1},
{id:'physics-chapter',title:'Physics — Mechanics checkpoint',category:'Chapter test',description:'Motion, laws of motion and work-energy practice.',minutes:15,questionIds:ids('Physics'),positive:4,negative:1},
{id:'foundation-mini',title:'Foundation — Concept check',category:'Foundation',description:'A short mixed-subject practice assessment.',minutes:10,questionIds:['q02','q05','q10','q13','q17','q21'],positive:4,negative:0}];
export const getQuestion=(id:string)=>questions.find(q=>q.id===id);
export const getExam=(id:string)=>exams.find(e=>e.id===id);
export const examQuestions=(exam:Exam)=>exam.questionIds.flatMap(id=>{const q=getQuestion(id);return q?[q]:[]});
export function isCorrect(q:Question,value:string|undefined){if(value===undefined||value.trim()==='')return false;if(q.type==='mcq')return value===q.answer;const n=Number(value);return /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value.trim())&&Number.isFinite(n)&&Math.abs(n-Number(q.answer))<1e-8}
export function hasAnswer(value:string|undefined){return typeof value==='string'&&value.trim()!==''}
export function scoreQuestions(qs:Question[],answers:Record<string,string>,positive=4,negative=1){let correct=0,incorrect=0,unanswered=0;for(const q of qs){const a=answers[q.id];if(!hasAnswer(a))unanswered++;else if(isCorrect(q,a))correct++;else incorrect++}return {correct,incorrect,unanswered,answered:correct+incorrect,total:qs.length,score:positive*correct-negative*incorrect,max:positive*qs.length,accuracy:correct+incorrect?Math.round(100*correct/(correct+incorrect)):null}}
