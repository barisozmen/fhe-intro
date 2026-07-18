import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const readJson = (name) => JSON.parse(fs.readFileSync(path.join(dirname, name), "utf8"));

const history = readJson("history.json").sort((a, b) => a.year - b.year || a.id.localeCompare(b.id));
const schemes = readJson("schemes.json");
const eras = readJson("eras.json");
const graph = readJson("graph.json");
const math = readJson("math.json");
const paths = readJson("paths.json");
const papers = readJson("papers.json").map((paper, index) => ({
  ...paper,
  canon: index + 1
}));

const minYear = Math.min(...history.map((event) => event.year));
const maxYear = Math.max(...history.map((event) => event.year));
const featured = history.filter((event) => event.featured);
const kinds = [...new Set(history.map((event) => event.kind))];
const sources = history.map((event) => ({
  title: event.title,
  year: event.dateLabel,
  label: event.sourceLabel,
  url: event.source
}));

const client = {
  history: history.map(({ id, year, dateLabel, title, kicker, summary, mechanism, era, family, kind, source, sourceLabel, featured }) => ({
    id, year, dateLabel, title, kicker, summary, mechanism, era, family, kind, source, sourceLabel, featured: Boolean(featured)
  })),
  eras,
  graph,
  minYear,
  maxYear
};

export default {
  history,
  schemes,
  eras,
  graph,
  math,
  paths,
  papers,
  paperTracks: [...new Map(papers.map((paper) => [paper.track, {
    id: paper.track,
    label: paper.trackLabel
  }])).values()],
  paperMinYear: Math.min(...papers.map((paper) => paper.year)),
  paperMaxYear: Math.max(...papers.map((paper) => paper.year)),
  featured,
  kinds,
  sources,
  minYear,
  maxYear,
  span: maxYear - minYear,
  client
};
