export const historyPath = "/evolution-of-peptide-hormones";
const insulin = {
  label:"FDA · 100 Years of Insulin",
  href:"https://www.fda.gov/about-fda/fda-history-exhibits/100-years-insulin",
};

export const eras = [
  {
    id:"extraction", year:1921, name:"Extraction", subject:"Pancreas",
    question:"Where does the signal come from?",
    gain:"A pancreatic extract showed biological activity in diabetic animals.",
    limit:"The material still contained a mixture. Its effect could be observed before the active molecule could be described.",
    title:"The effect came first",
    text:"In Toronto, Frederick Banting and Charles Best began studying pancreatic extracts in 1921 in J. J. R. Macleod’s laboratory. An extract could lower blood sugar in an animal with diabetes. The first clue to what the pancreas made was a change measured somewhere else, in the blood.",
    insight:"An extract carries some of the history of the organ it came from. Along with the substance of interest come other materials from the same tissue. That made the next discovery a question of separation.",
    sources:[insulin],
  },
  {
    id:"purification", year:1922, name:"Purification", subject:"Insulin",
    question:"What else came with the hormone?",
    gain:"James Collip improved the purity of the Toronto extracts. Clinical observations in January 1922 included lower blood sugar.",
    limit:"A purer product still depended on animal tissue. The source of supply remained a problem for decades.",
    title:"A milestone measured in what went missing",
    text:"Biochemist James Collip joined the Toronto team in December 1921. By January, the team had clinical evidence that a more purified preparation lowered a patient’s blood sugar. Removing material had changed what the researchers could learn about the material they kept.",
    insight:"Purity kept changing long after insulin became available. The FDA’s history describes further improvements in the 1970s that reduced the risk of antibodies to insulin. A single discovery date hides another half century of work on the contents of the vial.",
    sources:[insulin],
  },
  {
    id:"synthesis", year:1953, name:"Synthesis", subject:"Oxytocin",
    question:"Could a proposed structure account for the activity?",
    gain:"Vincent du Vigneaud and colleagues reported the chemical synthesis of oxytocin, a pituitary hormone.",
    limit:"Making one hormone answered a question about that molecule. Larger hormones still posed their own production problems.",
    title:"A structure becomes a prediction",
    text:"Oxytocin took the story in a different direction. Purification starts with a substance that already has an effect and asks what it contains. Chemical synthesis allowed the Cornell team to start with a proposed molecular structure and ask whether the resulting substance would reproduce the activity.",
    insight:"In 1953 the team reported the first synthesis of a polypeptide hormone. The experiment gave a drawing on paper a demanding test. Could it account for the properties of a hormone that came from a gland?",
    sources:[
      {label:"American Chemical Society · 1953 announcement",href:"https://pubs.acs.org/doi/10.1021/cen-v031n040.p4108"},
      {label:"Du Vigneaud · Nobel lecture, 1955",href:"https://www.nobelprize.org/uploads/2018/06/vigneaud-lecture.pdf"},
    ],
  },
  {
    id:"recombinant", year:1982, name:"Recombinant DNA", subject:"Human insulin",
    question:"Could the source change while the product matched human insulin?",
    gain:"Recombinant production made human insulin available without depending on animal pancreases.",
    limit:"Changing the source did not eliminate the need to establish identity, purity and biological activity.",
    title:"The year after 23,500 animals",
    text:"In 1981, one pound of insulin required glands from roughly 23,500 animals, according to the FDA. On October 28, 1982, the agency approved Humulin. The new product used recombinant DNA technology to produce human insulin. The number of available pancreases no longer determined how much of this insulin could be made.",
    insight:"Growth hormone tells a second version of the story. The early recombinant product somatrem carried an extra amino acid. Moving away from donor tissue and matching the 191 amino acids of the principal mature human hormone were separate achievements.",
    sources:[insulin,
      {label:"Somatrem · 1986 account",href:"https://pubmed.ncbi.nlm.nih.gov/3296632/"},
      {label:"Somatropin · DailyMed, section 11",href:"https://dailymed.nlm.nih.gov/dailymed/fda/fdaDrugXsl.cfm?setid=ffebf88b-d257-4542-9808-74d9b7167765"},
    ],
  },
  {
    id:"engineering", year:1996, name:"Molecular engineering", subject:"Insulin analogues",
    question:"What if the property to change is time?",
    gain:"Insulin lispro separated into individual molecules faster than regular human insulin. Decades later, insulin icodec pursued prolonged action.",
    limit:"Speed and persistence answer different physiological needs. Neither property alone ranks the products.",
    title:"Two clocks for one hormone",
    text:"After decades spent making human insulin, researchers deliberately departed from its sequence. For lispro, the order of two neighboring amino acids was reversed. The molecules separate from one another more readily after injection. That helps explain its rapid action.",
    insight:"The opposite design goal came into focus with insulin icodec. Reversible binding to albumin, a protein in blood, helps prolong its action. The two designs make time visible as a property of the molecule and its interactions.",
    sources:[
      {label:"FDA · Lispro pharmacology review, p. 14",href:"https://www.accessdata.fda.gov/drugsatfda_docs/nda/99/21017_Humalog_pharmr.pdf#page=14"},
      {label:"EMA · Icodec authorization",href:"https://www.ema.europa.eu/en/medicines/human/EPAR/awiqli"},
      {label:"EMA · Icodec product information, section 5",href:"https://www.ema.europa.eu/en/documents/product-information/awiqli-epar-product-information_en.pdf"},
    ],
  },
];
