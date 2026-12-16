// Independent of sitemap generation so a missing sitemap row cannot hide an orphan.
import { peptides } from "../src/lib/peptides";
import { comparisons } from "../src/lib/comparisons";
import { categoriesFor } from "../src/lib/categories";
import { news } from "../src/lib/news";
import { sharedTopics } from "../src/lib/related";
import { site } from "../src/lib/site";
import { loadData } from "../data/catalog";

const { offers } = loadData();
const compounds = peptides.map(p => ({
  slug: p.slug,
  categories: categoriesFor(p).map(c => c.slug),
  eligible: peptides.filter(q => sharedTopics(p, q).length).map(q => q.slug),
  listed: offers.some(o => o.compound_id === p.slug),
}));

console.log(JSON.stringify({
  origin: site.url, compounds, pairs: comparisons.map(c => c.pair), news: news.map(n => n.slug),
}));
