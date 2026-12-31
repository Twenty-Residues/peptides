export const archivePath = "/the-hormones-we-forgot";

const pubmed = (id:string) => "https://pubmed.ncbi.nlm.nih.gov/"+id+"/";

export const portraits = [
  {
    id:"gip", name:"GIP", year:1973, thread:"A name changed",
    paper:"Stimulation of insulin secretion by gastric inhibitory polypeptide in man",
    original:pubmed("4749457"),
    heading:"Three letters, two meanings",
    opening:"Read the title slowly. It says stimulation and inhibition in the same breath. The apparent contradiction disappears when you ask which organ is listening.",
    history:"The original name, gastric inhibitory polypeptide, came from work on stomach acid. In 1973, Dupré and colleagues reported that GIP also stimulated insulin secretion in people. The stomach had supplied the name. The pancreas supplied a second meaning.",
    legacy:"Today GIP commonly stands for glucose-dependent insulinotropic polypeptide. The initials survived a change in scientific emphasis. The two names can lead a reader into different decades of the literature on the same hormone.",
    now:"Tirzepatide activates the receptors for GIP and GLP-1. Reading the older name helps explain why a paper about a gut hormone and a modern account of insulin release belong on the same shelf. Tirzepatide is a distinct molecule.",
    path:"/peptides/tirzepatide", link:"Read the tirzepatide monograph",
    refs:[
      {label:"GIP and gastric secretion",href:pubmed("31536259")},
      {label:"Cho and Kieffer · The history of GIP",href:pubmed("21094898")},
      {label:"EMA · Tirzepatide, section 5.1",href:"https://www.ema.europa.eu/en/documents/product-information/mounjaro-epar-product-information_en.pdf"},
    ],
  },
  {
    id:"secretin", name:"Secretin", year:1902, thread:"A signal became a test",
    paper:"The mechanism of pancreatic secretion",
    original:pubmed("16992627"),
    heading:"A message arrived through the blood",
    opening:"Acid enters the first part of the small intestine. Somewhere else, the pancreas begins to release digestive fluid. How did the news travel?",
    history:"In 1902, William Bayliss and Ernest Starling showed that a chemical signal could travel from the intestine through the circulation to the pancreas. They called it secretin. A nervous reflex alone could no longer account for the observations.",
    legacy:"The word hormone came three years later. It took decades more to isolate secretin and measure the very small amounts circulating in blood. The physiological observation was older than both its category and the tools that could quantify it.",
    now:"The original question can be turned around. If the signal is supplied, how well does the pancreas respond? The US label for human secretin describes stimulating pancreatic secretions to help evaluate exocrine function. The response itself becomes a measurement.",
    path:"/evolution-of-peptide-hormones#extraction", link:"Follow the pancreas into the insulin era",
    refs:[
      {label:"Endocrine history · 1902 to the hormone concept",href:pubmed("11816326")},
      {label:"Secretin in plasma · Measurement",href:pubmed("11713970")},
      {label:"DailyMed · Human secretin, indications",href:"https://dailymed.nlm.nih.gov/dailymed/lookup.cfm?setid=b4dfe70f-0a86-4488-9ba1-dcd8f86cbfcd"},
    ],
  },
  {
    id:"somatostatin", name:"Somatostatin", year:1973, thread:"An unexpected result",
    paper:"Hypothalamic polypeptide that inhibits the secretion of immunoreactive pituitary growth hormone",
    original:pubmed("4682131"),
    heading:"They went looking for a rise",
    opening:"A search for a signal that would release growth hormone turned up a peptide that made its release fall. The experiment had answered a question in the opposite direction.",
    history:"In 1973, Roger Guillemin’s group reported a 14-amino-acid peptide from the hypothalamus. They named it somatostatin. A fall in growth hormone release was evidence of an active inhibitory signal.",
    legacy:"That changes the reading of a quiet interval between growth hormone pulses. Low output alone cannot distinguish a weak stimulus from strong inhibition. The measured hormone is only one part of the control system.",
    now:"Somatostatin disappears rapidly from circulation. Octreotide, a longer-acting analogue with eight amino acids, reproduces some of its effects, including suppression of growth hormone release. The shorter chain lasts longer. Counting residues alone cannot predict duration.",
    path:"/guides/recombinant-human-growth-hormone", link:"Explore growth hormone and its pulses",
    refs:[
      {label:"The history of somatostatin analogs",href:pubmed("16625837")},
      {label:"Endotext · Growth hormone physiology",href:"https://www.ncbi.nlm.nih.gov/books/NBK279056/"},
      {label:"Octreotide · Pharmacology review",href:pubmed("2558839")},
    ],
  },
  {
    id:"amylin", name:"Amylin", year:1987, thread:"A deposit revealed a hormone",
    paper:"Islet amyloid formed from diabetes-associated peptide may be pathogenic in type-2 diabetes",
    original:pubmed("2441214"),
    heading:"What insulin shared a cell with",
    opening:"The first clue was something left behind. Pathologists had seen deposits in pancreatic islets long before researchers knew the identity of the peptide in them.",
    history:"In 1987, researchers identified the structure of a 37-amino-acid peptide associated with those deposits. Its two familiar names tell different parts of the story. Islet amyloid polypeptide, or IAPP, records where investigators found it. Amylin is the name often used in accounts of its physiology.",
    legacy:"Pancreatic beta cells release amylin alongside insulin in response to nutrients. Finding a peptide in a deposit and finding it in normal secretion are compatible observations. The deposit alone cannot tell us what the circulating hormone does.",
    now:"The analogue pramlintide grew out of efforts to address human amylin’s solubility and tendency to aggregate. A later laboratory study found that pramlintide could still form fibrils under some conditions. That finding describes a laboratory observation. It cannot establish what happens in a patient.",
    path:"/museum-of-failed-peptides#insulin", link:"Visit the museum’s insulin exhibit",
    refs:[
      {label:"Amylin · History and overview",href:pubmed("9212323")},
      {label:"Amylin and glucose regulation",href:pubmed("9628238")},
      {label:"Pramlintide · In vitro study",href:pubmed("27665170")},
    ],
  },
];
