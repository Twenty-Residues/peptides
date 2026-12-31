export const discoveryPath = "/the-molecules-that-changed-their-minds";

export type Route = {
  id: string;
  title: string;
  headline: string;
  question: string;
  turn: string;
  finding: string;
  limit: string;
  onward: {href:string; label:string};
  stations: [Station,Station,Station];
};
type Station = {date:string; label:string; evidence:string; href:string; source:string};

export const routes: Route[] = [
  {
    id:"desmopressin",title:"Desmopressin",headline:"From urine volume to bleeding",
    question:"Could a hormone analogue used to conserve water also help control bleeding?",
    turn:"In central diabetes insipidus, the kidneys lose too much water because the body lacks sufficient vasopressin. Early accounts of desmopressin, also known as DDAVP, focused on this problem. A different line of research followed a change in blood clotting.",
    finding:"Desmopressin can raise circulating factor VIII and von Willebrand factor. In 1977, Mannucci and colleagues reported its use in patients with bleeding disorders. A drug familiar to endocrinologists had become a subject for hematologists.",
    limit:"The US injection label specifies selected patients with hemophilia A or mild to moderate type 1 von Willebrand disease. The diagnosis alone does not establish eligibility. Factor levels and other clinical criteria matter.",
    onward:{href:"/the-hormones-we-forgot#secretin",label:"Another unexpected use for a hormone"},
    stations:[
      {date:"1976",label:"Water balance",evidence:"An early pediatric report studied DDAVP for diabetes insipidus, a disorder of water regulation.",source:"Clinical report · 1976",href:"https://pubmed.ncbi.nlm.nih.gov/766613/"},
      {date:"1977",label:"Clotting factors",evidence:"A Lancet report examined the same vasopressin analogue in hemophilia and von Willebrand disease.",source:"The Lancet · 1977",href:"https://pubmed.ncbi.nlm.nih.gov/67283/"},
      {date:"US label",label:"Selected uses",evidence:"The injection label lists central diabetes insipidus and specific bleeding disorders. Each use has its own criteria.",source:"DailyMed · Sections 1 and 12",href:"https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=2a2a6eba-c5bf-4ee4-bb18-c992ae59dce5"},
    ],
  },
  {
    id:"semaglutide",title:"Semaglutide",headline:"When a blood test gives way to an event",
    question:"Would fewer people have a heart attack or stroke, or die from cardiovascular causes?",
    turn:"The FDA approved Ozempic for type 2 diabetes in 2017. The SELECT trial asked a question that a glucose measurement could never answer on its own. It enrolled 17,604 adults aged 45 or older with established cardiovascular disease, a body mass index of at least 27 and no history of diabetes.",
    finding:"Over an average 39.8 months of follow-up, 569 of 8,803 participants receiving semaglutide and 701 of 8,801 receiving placebo had a first primary event. The composite included cardiovascular death, nonfatal heart attack or nonfatal stroke. Adverse events led to permanent discontinuation in 16.6% and 8.2%, respectively.",
    limit:"The FDA’s 2024 decision applied to Wegovy injection in adults with cardiovascular disease and overweight or obesity. SELECT excluded people with diabetes. The FDA indication does not impose that exclusion. The trial population and the wording of the approval answer different questions.",
    onward:{href:"/peptides/semaglutide",label:"Read the semaglutide monograph"},
    stations:[
      {date:"2017",label:"Blood glucose",evidence:"The US approval of Ozempic concerned glycemic control in adults with type 2 diabetes.",source:"FDA · Ozempic approval",href:"https://www.accessdata.fda.gov/drugsatfda_docs/nda/2017/209637Orig1s000Approv.pdf"},
      {date:"2023",label:"Heart events",evidence:"SELECT reported fewer major cardiovascular events with semaglutide than placebo in adults with established cardiovascular disease and no diabetes.",source:"SELECT · NEJM",href:"https://pubmed.ncbi.nlm.nih.gov/37952131/"},
      {date:"2024",label:"New indication",evidence:"The FDA approved Wegovy injection to reduce cardiovascular risk in adults with cardiovascular disease and overweight or obesity.",source:"FDA · March 2024 decision",href:"https://www.fda.gov/news-events/press-announcements/fda-approves-first-treatment-reduce-risk-serious-heart-problems-specifically-adults-obesity-or"},
    ],
  },
  {
    id:"exenatide",title:"Exenatide",headline:"A promising difference disappears",
    question:"Could a diabetes medicine slow the progression of Parkinson’s disease?",
    turn:"Exenatide entered US diabetes care as Byetta in 2005. In 2017, a randomized Parkinson’s trial involving 62 participants reported a motor score difference favoring exenatide at 60 weeks. A difference in symptoms left open whether the underlying disease had slowed.",
    finding:"The UK phase 3 trial randomized 194 participants. After 96 weeks, motor scores measured off usual Parkinson’s medication worsened in both groups. The adjusted difference was 0.92 points, with a 95% confidence interval from −1.56 to 3.39. The trial found no significant advantage for exenatide.",
    limit:"The larger study did not support exenatide as a disease-modifying treatment for Parkinson’s disease. Its result concerns the drug, population and endpoint studied. Other molecules require their own evidence.",
    onward:{href:"/evidence-illusion#independence",label:"What counts as independent confirmation?"},
    stations:[
      {date:"2005",label:"Type 2 diabetes",evidence:"The FDA approved Byetta for use in type 2 diabetes.",source:"FDA · Byetta approval",href:"https://www.accessdata.fda.gov/drugsatfda_docs/nda/2005/021773_Byetta_approv.PDF"},
      {date:"2017",label:"Motor signal",evidence:"A small randomized trial found a motor score difference at 60 weeks. The investigators could not distinguish symptom relief from disease modification.",source:"The Lancet · 2017",href:"https://pubmed.ncbi.nlm.nih.gov/28781108/"},
      {date:"2025",label:"No confirmation",evidence:"The phase 3 trial found no significant benefit on its 96-week motor endpoint. The earlier signal did not hold up.",source:"The Lancet · 2025",href:"https://pubmed.ncbi.nlm.nih.gov/39919773/"},
    ],
  },
];
