export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/css": "fhe-intro/css" });
  eleventyConfig.addPassthroughCopy({ "src/js": "fhe-intro/js" });
  eleventyConfig.addPassthroughCopy({ "src/assets": "fhe-intro/assets" });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/stix-two-text/files": "fhe-intro/fonts/stix-two-text"
  });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource-variable/ibm-plex-sans/files": "fhe-intro/fonts/ibm-plex-sans"
  });
  eleventyConfig.addPassthroughCopy({
    "node_modules/@fontsource/ibm-plex-mono/files": "fhe-intro/fonts/ibm-plex-mono"
  });

  eleventyConfig.addFilter("jsonify", (value) =>
    JSON.stringify(value).replace(/</g, "\\u003c")
  );

  eleventyConfig.addFilter("pad2", (value) => String(value).padStart(2, "0"));

  return {
    dir: {
      input: "src",
      output: process.env.ELEVENTY_OUTPUT_DIR || "_site",
      includes: "_includes",
      data: "_data"
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
}
